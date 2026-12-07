import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ClapperStarsIcon, FilmStripIcon } from './CustomIcons';
import { AnimatedPressable } from './AnimatedPressable';
import { useApp } from '../context/AppContext';
import { fetchTrendingTMDB, searchMediaTMDB } from '../services/tmdb';
import { COLORS, RADIUS } from '../theme/colors';
import { MediaItem, RootStackParamList } from '../types';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
  onSelectItem?: (item: MediaItem) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onSubmit,
  onSelectItem,
  placeholder = 'Adicione o seu filme/série interessante',
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isInWatchlist, toggleWatchlistItem } = useApp();

  const [isFocused, setIsFocused] = useState(false);
  const [trendingItems, setTrendingItems] = useState<MediaItem[]>([]);
  const [previewResults, setPreviewResults] = useState<MediaItem[]>([]);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Carrega os 5 filmes e séries mais procurados do TMDB ("Em Destaque")
  useEffect(() => {
    let active = true;
    fetchTrendingTMDB(5).then((items) => {
      if (active) {
        setTrendingItems(items.slice(0, 5));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Previsão de resultados em tempo real conforme o usuário digita
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    const trimmed = value.trim();
    if (!trimmed) {
      setPreviewResults([]);
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      const results = await searchMediaTMDB(trimmed);
      setPreviewResults(results.slice(0, 5));
    }, 180);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [value]);

  const cancelPendingBlur = () => {
    if (blurTimeout.current) {
      clearTimeout(blurTimeout.current);
      blurTimeout.current = null;
    }
  };

  const handleSelectMedia = (item: MediaItem) => {
    cancelPendingBlur();
    setIsFocused(false);
    Keyboard.dismiss();
    onChangeText(item.title);
    if (onSelectItem) {
      onSelectItem(item);
    } else {
      navigation.navigate('Detalhes', {
        item,
        initialQuery: item.title,
      });
    }
  };

  const handleToggleQuickSave = async (item: MediaItem) => {
    cancelPendingBlur();
    const result = await toggleWatchlistItem(item);
    if (result === 'added') {
      setIsFocused(false);
      Keyboard.dismiss();
      navigation.navigate('MainTabs', { screen: 'Inicio' });
    }
  };

  const showTrendingDropdown =
    isFocused && value.trim().length === 0 && trendingItems.length > 0;
  const showAutocompleteDropdown =
    isFocused && value.trim().length > 0 && previewResults.length > 0;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, isFocused && styles.containerFocused]}>
        <AnimatedPressable
          onPress={() => {
            setIsFocused(false);
            Keyboard.dismiss();
            if (onSubmit) onSubmit();
          }}
          scaleTo={0.9}
          style={styles.iconContainer}
        >
          <Ionicons name="search-outline" size={22} color={COLORS.textPrimary} />
        </AnimatedPressable>

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={(txt) => {
            cancelPendingBlur();
            if (!isFocused) setIsFocused(true);
            onChangeText(txt);
          }}
          onFocus={() => {
            cancelPendingBlur();
            setIsFocused(true);
          }}
          onBlur={() => {
            // Timeout amplo para garantir que o toque em qualquer item da sugestão dispare antes de fechar
            blurTimeout.current = setTimeout(() => {
              setIsFocused(false);
            }, 350);
          }}
          onSubmitEditing={() => {
            setIsFocused(false);
            if (onSubmit) onSubmit();
          }}
          placeholder={placeholder}
          placeholderTextColor={COLORS.placeholder}
          returnKeyType="search"
          selectionColor={COLORS.primary}
        />

        {value.length > 0 && (
          <Pressable
            onPressIn={cancelPendingBlur}
            onPress={() => {
              onChangeText('');
              setPreviewResults([]);
            }}
            style={styles.clearBtn}
            hitSlop={10}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.placeholder} />
          </Pressable>
        )}
      </View>

      {/* Ao clicar na barra de pesquisa vazia: 5 filmes e séries mais procurados pelo TMDB ("Em Destaque") */}
      {showTrendingDropdown && (
        <View style={styles.dropdownBox}>
          <View style={styles.trendingHeaderRow}>
            <Ionicons
              name="trending-up"
              size={18}
              color={COLORS.primary}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.trendingHeaderText}>Em Destaque</Text>
          </View>

          {trendingItems.map((item, idx) => (
            <View key={`trend-${item.id}-${idx}`}>
              <View style={styles.trendingDivider} />
              <Pressable
                style={({ pressed }) => [
                  styles.trendingItemRow,
                  pressed && styles.rowPressed,
                ]}
                onPressIn={cancelPendingBlur}
                onPress={() => handleSelectMedia(item)}
              >
                <Ionicons
                  name="search-outline"
                  size={15}
                  color={COLORS.textSecondary}
                  style={{ marginRight: 10 }}
                />
                <Text style={styles.trendingItemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.trendingItemMeta}>
                  {item.mediaType === 'tv' ? 'Série' : 'Filme'} • {item.year}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {/* Ao começar a digitar: Previsão de resultados com ícone Filme/Série, Título em itálico negrito, Metadados e Bookmark */}
      {showAutocompleteDropdown && (
        <View style={styles.autocompleteBox}>
          {previewResults.map((item, idx) => {
            const saved = isInWatchlist(item.tmdbId);
            const typeLabel = item.mediaType === 'tv' ? 'Série' : 'Filme';

            return (
              <View key={`auto-${item.id}-${idx}`}>
                {idx > 0 && <View style={styles.autocompleteDivider} />}
                <View style={styles.autocompleteRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.autocompleteMainClick,
                      pressed && styles.rowPressed,
                    ]}
                    onPressIn={cancelPendingBlur}
                    onPress={() => handleSelectMedia(item)}
                  >
                    <View style={styles.autocompleteLeftIcon}>
                      {item.mediaType === 'tv' ? (
                        <ClapperStarsIcon size={18} color={COLORS.textPrimary} />
                      ) : (
                        <FilmStripIcon size={18} color={COLORS.textPrimary} />
                      )}
                    </View>

                    <Text style={styles.autocompleteTitle} numberOfLines={1}>
                      {item.title}
                    </Text>

                    <Text style={styles.autocompleteMetadata} numberOfLines={1}>
                      {typeLabel} • {item.category} • {item.year}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.bookmarkBtn}
                    hitSlop={10}
                    onPressIn={cancelPendingBlur}
                    onPress={() => handleToggleQuickSave(item)}
                  >
                    <MaterialCommunityIcons
                      name={saved ? 'bookmark-check' : 'bookmark-plus'}
                      size={22}
                      color={saved ? COLORS.primary : COLORS.textPrimary}
                    />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 20,
    zIndex: 100,
    elevation: 10,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: RADIUS.search,
    height: 50,
    paddingHorizontal: 14,
  },
  containerFocused: {
    borderColor: COLORS.primary,
  },
  iconContainer: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 13.5,
    fontWeight: '400',
    paddingVertical: 0,
  },
  clearBtn: {
    marginLeft: 6,
  },
  rowPressed: {
    opacity: 0.7,
  },

  // Em Destaque (5 sugestões TMDB)
  dropdownBox: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    overflow: 'hidden',
  },
  trendingHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#15171E',
  },
  trendingHeaderText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  trendingDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
  },
  trendingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  trendingItemTitle: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '500',
    marginRight: 8,
  },
  trendingItemMeta: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
  },

  // Previsão de resultados ao digitar
  autocompleteBox: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  autocompleteDivider: {
    height: 1,
    backgroundColor: COLORS.surfaceBorder,
  },
  autocompleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  autocompleteMainClick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  autocompleteLeftIcon: {
    marginRight: 10,
  },
  autocompleteTitle: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 13.5,
    fontWeight: '700',
    fontStyle: 'italic',
    marginRight: 8,
  },
  autocompleteMetadata: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    marginRight: 10,
  },
  bookmarkBtn: {
    paddingLeft: 6,
    paddingVertical: 4,
  },
});
