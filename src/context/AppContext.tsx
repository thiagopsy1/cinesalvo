import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MediaItem, UserProfile } from '../types';
import { enrichWatchlistWithTMDB } from '../services/tmdb';
import { CineModal, PopupConfig } from '../components/CineModal';
import { BACKUP_FORMAT, BACKUP_VERSION, BackupData } from '../services/backup';

// O app não tem login nem servidor: tudo fica salvo apenas neste aparelho.

interface AppContextData {
  user: UserProfile;
  updateProfile: (updated: Partial<UserProfile>) => Promise<void>;
  watchlist: MediaItem[];
  addToWatchlist: (item: MediaItem) => Promise<void>;
  removeFromWatchlist: (id: string) => Promise<void>;
  removeByTmdbId: (tmdbId: number) => Promise<void>;
  toggleWatchlistItem: (item: MediaItem) => Promise<'added' | 'removed'>;
  toggleWatchedMedia: (id: string) => Promise<void>;
  isInWatchlist: (tmdbId: number) => boolean;
  lastAddedId: string | null;
  clearLastAddedId: () => void;
  autoplayEnabled: boolean;
  setAutoplayEnabled: (enabled: boolean) => Promise<void>;
  catalogViewMode: 'grid' | 'list';
  setCatalogViewMode: (mode: 'grid' | 'list') => Promise<void>;
  buildBackup: () => BackupData;
  restoreBackup: (data: BackupData, mode: 'merge' | 'replace') => Promise<number>;
  showPopup: (config: PopupConfig) => void;
  hidePopup: () => void;
  loading: boolean;
}

const STORAGE_KEYS = {
  USER: '@cinesalvo:user',
  WATCHLIST: '@cinesalvo:watchlist',
  AUTOPLAY: '@cinesalvo:autoplay',
  VIEW_MODE: '@cinesalvo:view_mode',
};

// O app se chamava CineLista: move os dados salvos com o prefixo antigo para as
// chaves novas, para ninguém perder a lista ao atualizar.
const LEGACY_PREFIX = '@cinelista:';
const NEW_PREFIX = '@cinesalvo:';

const migrateLegacyStorage = async () => {
  const keys = Object.values(STORAGE_KEYS);
  const legacyKeys = keys.map((key) => key.replace(NEW_PREFIX, LEGACY_PREFIX));
  const [current, legacy] = await Promise.all([
    AsyncStorage.multiGet(keys),
    AsyncStorage.multiGet(legacyKeys),
  ]);

  const toWrite: [string, string][] = [];
  legacy.forEach(([, value], index) => {
    if (value !== null && current[index][1] === null) {
      toWrite.push([keys[index], value]);
    }
  });

  if (toWrite.length > 0) {
    await AsyncStorage.multiSet(toWrite);
  }
  const existingLegacy = legacy.filter(([, value]) => value !== null).map(([key]) => key);
  if (existingLegacy.length > 0) {
    await AsyncStorage.multiRemove(existingLegacy);
  }
};

const EMPTY_USER_PROFILE: UserProfile = {
  id: 'local',
  username: '',
  avatarUrl: '',
};

const saveWatchlist = (list: MediaItem[]) => {
  AsyncStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(list)).catch(() => {});
};

const AppContext = createContext<AppContextData>({} as AppContextData);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(EMPTY_USER_PROFILE);
  const [watchlist, setWatchlist] = useState<MediaItem[]>([]);
  const [autoplayEnabled, setAutoplayEnabledState] = useState<boolean>(true);
  const [catalogViewMode, setCatalogViewModeState] = useState<'grid' | 'list'>('grid');
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [popupConfig, setPopupConfig] = useState<PopupConfig | null>(null);
  const [popupVisible, setPopupVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const showPopup = (config: PopupConfig) => {
    setPopupConfig(config);
    setPopupVisible(true);
  };

  const hidePopup = () => {
    setPopupVisible(false);
  };

  useEffect(() => {
    const loadInitialState = async () => {
      try {
        await migrateLegacyStorage().catch(() => {});

        const [savedUser, savedWatchlist, savedAutoplay, savedViewMode] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.USER),
          AsyncStorage.getItem(STORAGE_KEYS.WATCHLIST),
          AsyncStorage.getItem(STORAGE_KEYS.AUTOPLAY),
          AsyncStorage.getItem(STORAGE_KEYS.VIEW_MODE),
        ]);

        if (savedAutoplay !== null) {
          setAutoplayEnabledState(JSON.parse(savedAutoplay));
        }
        if (savedViewMode === 'grid' || savedViewMode === 'list') {
          setCatalogViewModeState(savedViewMode);
        }
        if (savedUser) {
          const parsedUser: Partial<UserProfile> = JSON.parse(savedUser);
          // Perfil antigo de visitante não é dado do usuário: começa em branco
          if (parsedUser.id !== 'guest-user') {
            const profile: UserProfile = {
              id: parsedUser.id ?? EMPTY_USER_PROFILE.id,
              username: parsedUser.username ?? '',
              avatarUrl: parsedUser.avatarUrl ?? '',
            };
            setUser(profile);
            // Versões antigas guardavam nome, telefone e email: regrava sem eles
            const serialized = JSON.stringify(profile);
            if (serialized !== savedUser) {
              AsyncStorage.setItem(STORAGE_KEYS.USER, serialized).catch(() => {});
            }
          }
        }
        if (savedWatchlist) {
          const parsedList = JSON.parse(savedWatchlist);
          if (Array.isArray(parsedList)) {
            setWatchlist(parsedList);
            if (parsedList.length > 0) {
              enrichWatchlistWithTMDB(parsedList)
                .then((enriched) => {
                  setWatchlist(enriched);
                  saveWatchlist(enriched);
                })
                .catch(() => {});
            }
          }
        }
      } catch {
        // Mantém estado padrão
      } finally {
        setLoading(false);
      }
    };

    loadInitialState();
  }, []);

  // Assistidos aparecem no fim. A ordem salva não muda, então desmarcar devolve
  // o título ao lugar de antes.
  const orderedWatchlist = useMemo(
    () => [
      ...watchlist.filter((item) => !item.watched),
      ...watchlist.filter((item) => item.watched),
    ],
    [watchlist]
  );

  const clearLastAddedId = () => {
    setLastAddedId(null);
  };

  const addToWatchlist = async (item: MediaItem) => {
    const newItem: MediaItem = { ...item, isNew: true };
    setLastAddedId(newItem.id);
    setWatchlist((prev) => {
      const exists = prev.some((i) => i.tmdbId === item.tmdbId || i.id === item.id);
      const updated = exists
        ? prev.map((i) => (i.tmdbId === item.tmdbId || i.id === item.id ? newItem : i))
        : [newItem, ...prev];
      saveWatchlist(updated);
      return updated;
    });
  };

  const removeFromWatchlist = async (id: string) => {
    setWatchlist((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveWatchlist(updated);
      return updated;
    });
  };

  const removeByTmdbId = async (tmdbId: number) => {
    const target = watchlist.find((w) => w.tmdbId === tmdbId);
    if (target) {
      await removeFromWatchlist(target.id);
    }
  };

  const toggleWatchlistItem = async (item: MediaItem): Promise<'added' | 'removed'> => {
    const existing = watchlist.find((w) => w.tmdbId === item.tmdbId || w.id === item.id);
    if (existing) {
      await removeFromWatchlist(existing.id);
      return 'removed';
    }
    await addToWatchlist(item);
    return 'added';
  };

  const toggleWatchedMedia = async (id: string) => {
    setWatchlist((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, watched: !item.watched } : item
      );
      saveWatchlist(updated);
      return updated;
    });
  };

  const isInWatchlist = (tmdbId: number): boolean => {
    return watchlist.some((item) => item.tmdbId === tmdbId);
  };

  const updateProfile = async (updated: Partial<UserProfile>) => {
    const nextProfile: UserProfile = { ...user, ...updated };
    setUser(nextProfile);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(nextProfile));
  };

  const setAutoplayEnabled = async (enabled: boolean) => {
    setAutoplayEnabledState(enabled);
    await AsyncStorage.setItem(STORAGE_KEYS.AUTOPLAY, JSON.stringify(enabled));
  };

  const setCatalogViewMode = async (mode: 'grid' | 'list') => {
    setCatalogViewModeState(mode);
    await AsyncStorage.setItem(STORAGE_KEYS.VIEW_MODE, mode);
  };

  const buildBackup = (): BackupData => {
    const { id: _id, avatarUrl: _avatar, ...profile } = user;
    return {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      watchlist: watchlist.map(({ isNew: _isNew, ...item }) => item),
      profile,
      settings: { autoplayEnabled, catalogViewMode },
    };
  };

  /**
   * Restaura um backup e devolve quantos títulos entraram na lista.
   * - merge: acrescenta os títulos que faltam e marca como assistidos os que o backup marca.
   * - replace: troca a lista, o perfil e as configurações pelos do backup (a foto do perfil fica).
   */
  const restoreBackup = async (data: BackupData, mode: 'merge' | 'replace'): Promise<number> => {
    let added = 0;

    if (mode === 'replace') {
      added = data.watchlist.length;
      setWatchlist(data.watchlist);
      await AsyncStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(data.watchlist));
      if (data.profile) {
        await updateProfile(data.profile);
      }
      if (data.settings?.autoplayEnabled !== undefined) {
        await setAutoplayEnabled(data.settings.autoplayEnabled);
      }
      if (data.settings?.catalogViewMode) {
        await setCatalogViewMode(data.settings.catalogViewMode);
      }
    } else {
      const byTmdbId = new Map(data.watchlist.map((item) => [item.tmdbId, item]));
      const current = watchlist.map((item) =>
        byTmdbId.get(item.tmdbId)?.watched ? { ...item, watched: true } : item
      );
      const currentIds = new Set(watchlist.map((item) => item.tmdbId));
      const missing = data.watchlist.filter((item) => !currentIds.has(item.tmdbId));
      added = missing.length;
      const merged = [...current, ...missing];
      setWatchlist(merged);
      await AsyncStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(merged));
    }

    return added;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        updateProfile,
        watchlist: orderedWatchlist,
        addToWatchlist,
        removeFromWatchlist,
        removeByTmdbId,
        toggleWatchlistItem,
        toggleWatchedMedia,
        isInWatchlist,
        lastAddedId,
        clearLastAddedId,
        autoplayEnabled,
        setAutoplayEnabled,
        catalogViewMode,
        setCatalogViewMode,
        buildBackup,
        restoreBackup,
        showPopup,
        hidePopup,
        loading,
      }}
    >
      {children}
      <CineModal visible={popupVisible} config={popupConfig} onClose={hidePopup} />
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
