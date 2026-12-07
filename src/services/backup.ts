import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { MediaItem, UserProfile } from '../types';

// Backup da lista em um arquivo .json, já que tudo fica salvo só no aparelho.

export const BACKUP_FORMAT = 'cinesalvo-backup';
export const BACKUP_VERSION = 1;

export interface BackupData {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  watchlist: MediaItem[];
  profile?: Omit<UserProfile, 'id' | 'avatarUrl'>;
  settings?: {
    autoplayEnabled?: boolean;
    catalogViewMode?: 'grid' | 'list';
  };
}

export class BackupError extends Error {}

const isMediaItem = (value: unknown): value is MediaItem => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.tmdbId === 'number' &&
    (item.mediaType === 'movie' || item.mediaType === 'tv') &&
    typeof item.title === 'string'
  );
};

const asString = (value: unknown) => (typeof value === 'string' ? value : '');

/** Confere o conteúdo do arquivo e devolve só os dados válidos. */
export const parseBackup = (text: string): BackupData => {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupError('O arquivo escolhido não é um backup válido do CineSalvo.');
  }

  const data = raw as Record<string, unknown> | null;
  if (!data || data.format !== BACKUP_FORMAT || !Array.isArray(data.watchlist)) {
    throw new BackupError('O arquivo escolhido não é um backup válido do CineSalvo.');
  }
  if (typeof data.version !== 'number' || data.version > BACKUP_VERSION) {
    throw new BackupError(
      'Este backup foi feito por uma versão mais nova do CineSalvo. Atualize o app e tente de novo.'
    );
  }

  const watchlist = data.watchlist
    .filter(isMediaItem)
    .map((item) => ({ ...item, isNew: false }));

  const rawProfile = data.profile as Record<string, unknown> | undefined;
  const profile = rawProfile
    ? {
        name: asString(rawProfile.name),
        phone: asString(rawProfile.phone),
        email: asString(rawProfile.email),
        username: asString(rawProfile.username),
      }
    : undefined;

  const rawSettings = data.settings as Record<string, unknown> | undefined;
  const settings: BackupData['settings'] = rawSettings
    ? {
        autoplayEnabled:
          typeof rawSettings.autoplayEnabled === 'boolean' ? rawSettings.autoplayEnabled : undefined,
        catalogViewMode:
          rawSettings.catalogViewMode === 'grid' || rawSettings.catalogViewMode === 'list'
            ? rawSettings.catalogViewMode
            : undefined,
      }
    : undefined;

  return {
    format: BACKUP_FORMAT,
    version: data.version,
    exportedAt: asString(data.exportedAt),
    watchlist,
    profile,
    settings,
  };
};

const backupFileName = () => {
  const date = new Date().toISOString().slice(0, 10);
  return `cinesalvo-backup-${date}.json`;
};

/**
 * Gera o arquivo de backup. No celular abre o compartilhamento nativo
 * (salvar no Drive, mandar por e-mail etc.); no navegador baixa o arquivo.
 */
export const exportBackupFile = async (data: BackupData): Promise<void> => {
  const content = JSON.stringify(data, null, 2);
  const fileName = backupFileName();

  if (Platform.OS === 'web') {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  if (!(await Sharing.isAvailableAsync())) {
    throw new BackupError('Este aparelho não permite compartilhar arquivos.');
  }

  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(content);
  await Sharing.shareAsync(file.uri, {
    mimeType: 'application/json',
    dialogTitle: 'Salvar backup do CineSalvo',
    UTI: 'public.json',
  });
};

/** Abre o seletor de arquivos. Devolve null se a pessoa cancelar. */
export const pickBackupFile = async (): Promise<BackupData | null> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const asset = result.assets[0];
  let text: string;
  try {
    if (Platform.OS === 'web') {
      text = asset.file ? await asset.file.text() : await (await fetch(asset.uri)).text();
    } else {
      text = await new File(asset.uri).text();
    }
  } catch {
    throw new BackupError('Não foi possível ler o arquivo escolhido.');
  }

  return parseBackup(text);
};
