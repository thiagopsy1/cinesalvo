import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppBackground } from '../components/AppBackground';
import { GlobalHeader } from '../components/GlobalHeader';
import {
  BookmarkPlusIcon,
  ClapperStarsIcon,
  FilmStripIcon,
} from '../components/CustomIcons';
import { ThreeDotsLoader } from '../components/ThreeDotsLoader';
import { HomeContent } from './HomeScreen';
import { useApp } from '../context/AppContext';
import { searchMediaTMDB } from '../services/tmdb';
import { COLORS } from '../theme/colors';
import { MediaItem, RootStackParamList } from '../types';

export const SearchScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isInWatchlist, toggleWatchlistItem } = useApp();

  const [query, setQuery] = useState('');
  const [liveResults, setLiveResults] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clean = query.trim();
    if (!clean) {
      setLiveResults([]);
      setLoading(false);
      return;
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    setLoading(true);
    debounceTimer.current = setTimeout(async () => {
      try {
        const found = await searchMediaTMDB(clean);
        setLiveResults(found.slice(0, 5));
      } finally {
        setLoading(false);
      }
    }, 260);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query]);

  const handleSelectMedia = (item: MediaItem) => {
    Keyboard.dismiss();
    navigation.navigate('Detalhes', { item });
  };

  const handleBookmarkPress = async (item: MediaItem) => {
    await toggleWatchlistItem(item);
  };

  const hasQuery = query.trim().length > 0;

  return (
    <AppBackground>
      <View style={styles.safeArea}>
        {/* Topo Vermelho Expansível Nítido */}
        <GlobalHeader />

        {/* Área Abaixo do Topo: Fundo da Página Inicial Borrado + Modal de Busca 35px abaixo do topo */}
        <View style={styles.bodyWrapper}>
          {/* Fundo da Página Inicial com Desfoque (Blur) */}
          <View
            style={[
              styles.blurredHomeBackground,
              { filter: [{ blur: 10 }] } as any,
            ]}
            pointerEvents="none"
          >
            <HomeContent />
          </View>

          {/* Camada de Escurecimento Translúcido + Barra de Busca no Topo (35px abaixo do GlobalHeader) */}
          <Pressable
            style={styles.modalOverlay}
            onPress={() => {
              Keyboard.dismiss();
            }}
          >
            <View style={styles.topSearchContainer}>
              {/* Barra de Pesquisa (350 x 45, 35px abaixo do topo, 20px nas laterais — Anexo 1 e 2) */}
              <View style={styles.searchPillBar}>
                <Ionicons
                  name="search-outline"
                  size={20}
                  color="#9CA3AF"
                  style={styles.searchIcon}
                />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Pesquisar filme ou série..."
                  placeholderTextColor="#9CA3AF"
                  value={query}
                  onChangeText={setQuery}
                  autoFocus={true}
                  returnKeyType="search"
                  selectionColor={COLORS.primary}
                />
                {loading && (
                  <View style={{ marginLeft: 8 }}>
                    <ThreeDotsLoader size={20} color={COLORS.primary} />
                  </View>
                )}
                {query.length > 0 && !loading && (
                  <TouchableOpacity
                    onPress={() => setQuery('')}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close-circle" size={19} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Resultados da Pesquisa (exibidos somente quando o usuário digita — Anexo 1) */}
              {hasQuery && liveResults.length > 0 && (
                <View style={styles.resultsCard}>
                  {liveResults.map((item, idx) => {
                    const saved = isInWatchlist(item.tmdbId);
                    const typeLabel = item.mediaType === 'tv' ? 'Série' : 'Filme';
                    const isLast = idx === liveResults.length - 1;

                    return (
                      <View key={`${item.mediaType}-${item.tmdbId}-${idx}`}>
                        <View style={styles.resultRow}>
                          <TouchableOpacity
                            style={styles.resultMainClick}
                            activeOpacity={0.75}
                            onPress={() => handleSelectMedia(item)}
                          >
                            <View style={styles.leftTypeIcon}>
                              {item.mediaType === 'tv' ? (
                                <ClapperStarsIcon
                                  size={28}
                                  color={COLORS.primary}
                                  cutoutColor="#26262B"
                                />
                              ) : (
                                <FilmStripIcon
                                  size={28}
                                  color={COLORS.primary}
                                  cutoutColor="#26262B"
                                />
                              )}
                            </View>

                            <View style={styles.resultTextColumn}>
                              <Text style={styles.resultTitle} numberOfLines={1}>
                                {item.title}
                              </Text>

                              <Text style={styles.resultMeta} numberOfLines={1}>
                                {typeLabel} • {item.category} • {item.year}
                              </Text>
                            </View>
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.bookmarkBtn}
                            activeOpacity={0.7}
                            onPress={() => handleBookmarkPress(item)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                          >
                            <BookmarkPlusIcon
                              size={30}
                              color={saved ? COLORS.badgeNewGreen : COLORS.primary}
                              cutoutColor="#26262B"
                              saved={saved}
                            />
                          </TouchableOpacity>
                        </View>

                        {!isLast && <View style={styles.divider} />}
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </Pressable>
        </View>
      </View>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  bodyWrapper: {
    flex: 1,
    position: 'relative',
  },
  blurredHomeBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.72,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 9, 24, 0.42)',
    paddingHorizontal: 20,
    paddingTop: 35,
  },
  topSearchContainer: {
    width: '100%',
  },
  searchPillBar: {
    width: '100%',
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#26262B',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 8,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '400',
    paddingVertical: 0,
  },
  resultsCard: {
    width: '100%',
    backgroundColor: '#26262B',
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  resultMainClick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  leftTypeIcon: {
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTextColumn: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },
  resultTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    fontStyle: 'italic',
    marginBottom: 3,
  },
  resultMeta: {
    color: '#D1D5DB',
    fontSize: 12,
    fontStyle: 'italic',
  },
  bookmarkBtn: {
    paddingLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    marginLeft: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
});
