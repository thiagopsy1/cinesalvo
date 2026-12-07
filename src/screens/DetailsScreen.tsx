import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useRoute } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import { GlobalHeader } from '../components/GlobalHeader';
import { AppBackground } from '../components/AppBackground';
import { StandaloneBottomTabBar } from '../components/AnimatedWaveTabBar';
import {
  ClapperStarsIcon,
  FilmStripIcon,
  PaperPlaneSendIcon,
} from '../components/CustomIcons';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useApp } from '../context/AppContext';
import { DEFAULT_PROVIDERS_BR, INITIAL_WATCHLIST } from '../data/mockData';
import { fetchMediaDetailsTMDB } from '../services/tmdb';
import { COLORS, RADIUS, SPACING } from '../theme/colors';
import { MediaItem, RootStackParamList } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PADDED_WIDTH = SCREEN_WIDTH - 40;
const POSTER_GAP = 14;
const POSTER_WIDTH = Math.min(126, Math.round(PADDED_WIDTH * 0.34));
const POSTER_HEIGHT = Math.round(POSTER_WIDTH * 1.48);

// Largura da coluna da direita (Bio / Ícones das plataformas)
const RIGHT_COL_WIDTH = PADDED_WIDTH - POSTER_WIDTH - POSTER_GAP;
// Altura única para o shape "Onde assistir:" e para os 5 círculos das plataformas (Anexo 2)
const PROVIDER_CIRCLE_SIZE = Math.min(
  38,
  Math.floor((RIGHT_COL_WIDTH - 4 * 6) / 5)
);

export const DetailsScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'Detalhes'>>();
  const { isInWatchlist, addToWatchlist, removeFromWatchlist, autoplayEnabled } = useApp();

  const fallbackItem = route.params?.item || INITIAL_WATCHLIST[0];

  const [currentItem, setCurrentItem] = useState<MediaItem>({
    ...fallbackItem,
    providers: [],
  });
  const [playingInlineTrailer, setPlayingInlineTrailer] = useState(false);
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const openedExternalRef = useRef(false);

  useEffect(() => {
    let active = true;
    const baseItem = route.params?.item || INITIAL_WATCHLIST[0];
    setCurrentItem({
      ...baseItem,
      providers: [],
    });
    setPlayingInlineTrailer(Boolean(autoplayEnabled && baseItem.trailerKey));
    setEmbedBlocked(false);
    openedExternalRef.current = false;

    const enrichData = async () => {
      const details = await fetchMediaDetailsTMDB({
        ...baseItem,
        providers: [],
      });
      if (active) {
        setCurrentItem((prev) => ({
          ...prev,
          trailerKey: details.trailerKey,
          providers: details.providers,
          overview: details.overview || prev.overview,
        }));
        if (autoplayEnabled && details.trailerKey) {
          setPlayingInlineTrailer(true);
        }
      }
    };
    enrichData();

    return () => {
      active = false;
    };
  }, [route.params?.item, autoplayEnabled]);

  const saved = isInWatchlist(currentItem.tmdbId);

  const displayProviders = useMemo(() => {
    return (currentItem.providers || []).slice(0, 5);
  }, [currentItem.providers]);

  const handleToggleWatchlist = async () => {
    if (saved) {
      await removeFromWatchlist(currentItem.id);
    } else {
      await addToWatchlist(currentItem);
    }
  };

  const openTrailerOnYouTubeApp = () => {
    const typeLabel = currentItem.mediaType === 'tv' ? 'Série' : 'Filme';
    const query = encodeURIComponent(
      `${currentItem.title} ${typeLabel} ${currentItem.category} ${currentItem.year} trailer`
    );
    const url = currentItem.trailerKey
      ? `https://www.youtube.com/watch?v=${currentItem.trailerKey}`
      : `https://www.youtube.com/results?search_query=${query}`;

    Linking.openURL(url).catch(() => {});
  };

  const handlePressPlayTrailer = () => {
    if (currentItem.trailerKey && !embedBlocked) {
      openedExternalRef.current = false;
      setPlayingInlineTrailer(true);
    } else {
      openTrailerOnYouTubeApp();
    }
  };

  // Enviar: abre o compartilhamento nativo do aparelho (WhatsApp, Telegram, e-mail...)
  const handleShare = async () => {
    const typeLabel = currentItem.mediaType === 'movie' ? 'este filme' : 'esta série';
    const trailerLink = currentItem.trailerKey
      ? `
🎬 Trailer: https://www.youtube.com/watch?v=${currentItem.trailerKey}`
      : '';

    const message = `🍿 Olha ${typeLabel} que salvei no CineSalvo:

*${currentItem.title}* (${currentItem.category} • ${currentItem.year})
${currentItem.overview}${trailerLink}`;

    try {
      await Share.share({
        title: `CineSalvo - ${currentItem.title}`,
        message,
      });
    } catch {
      // Silencioso caso o usuário feche o menu de compartilhamento
    }
  };

  const trailerThumbnail =
    currentItem.backdropUrl ||
    (currentItem.trailerKey
      ? `https://img.youtube.com/vi/${currentItem.trailerKey}/hqdefault.jpg`
      : currentItem.posterUrl);

  const trailerHtml = currentItem.trailerKey
    ? `<!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            html, body { width: 100%; height: 100%; background-color: #000; overflow: hidden; }
            #player { width: 100%; height: 100%; border: 0; }
          </style>
        </head>
        <body>
          <div id="player"></div>
          <script src="https://www.youtube.com/iframe_api"></script>
          <script>
            var player;
            function onYouTubeIframeAPIReady() {
              player = new YT.Player('player', {
                width: '100%',
                height: '100%',
                videoId: '${currentItem.trailerKey}',
                host: 'https://www.youtube-nocookie.com',
                playerVars: {
                  autoplay: 1,
                  playsinline: 1,
                  rel: 0,
                  modestbranding: 1,
                  origin: 'https://www.youtube-nocookie.com'
                },
                events: {
                  onReady: function(e) {
                    e.target.playVideo();
                  },
                  onError: function(e) {
                    if (window.ReactNativeWebView) {
                      window.ReactNativeWebView.postMessage('YT_ERROR_' + e.data);
                    }
                  }
                }
              });
            }
          </script>
        </body>
      </html>`
    : '';

  return (
    <AppBackground>
      <View style={styles.rootContainer}>
        {/* Header Global Expansível */}
        <GlobalHeader />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.paddedContent}>
            {/* Duas Colunas 35px abaixo do topo: Poster à Esquerda + Título/Categoria/Ícone/Bio à Direita (Anexo 2) */}
            <View style={[styles.twoColumnsRow, { height: POSTER_HEIGHT }]}>
              <View
                style={[
                  styles.posterCard,
                  {
                    width: POSTER_WIDTH,
                    height: POSTER_HEIGHT,
                    marginRight: POSTER_GAP,
                  },
                ]}
              >
                <Image
                  source={{ uri: currentItem.posterUrl }}
                  style={styles.posterImage}
                  resizeMode="cover"
                />
              </View>

              <View style={[styles.rightColumn, { height: POSTER_HEIGHT }]}>
                {/* Topo da área de Bio: Título + Categoria/Ano à esquerda e Ícone Filme/Série à direita */}
                <View style={styles.bioHeaderRow}>
                  <View style={styles.bioTitleGroup}>
                    <Text style={styles.movieTitle} numberOfLines={1}>
                      {currentItem.title}
                    </Text>
                    <Text style={styles.movieMetadata} numberOfLines={1}>
                      {currentItem.mediaType === 'movie' ? 'Filme' : 'Série'} •{' '}
                      {currentItem.category} • {currentItem.year}
                    </Text>
                  </View>

                  <View style={styles.bioRightIcon}>
                    {currentItem.mediaType === 'movie' ? (
                      <FilmStripIcon size={24} color={COLORS.primary} />
                    ) : (
                      <ClapperStarsIcon size={24} color={COLORS.primary} />
                    )}
                  </View>
                </View>

                <Text style={styles.aboutHeading}>Sobre</Text>
                <ScrollView
                  style={styles.synopsisScroll}
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={styles.synopsisText}>{currentItem.overview}</Text>
                </ScrollView>
              </View>
            </View>

            {/* Faixa Horizontal "Onde assistir:" alinhada à largura do pôster + 5 ícones na mesma altura (Anexo 2) */}
            <View style={styles.platformsBannerRow}>
              <View
                style={[
                  styles.platformsRedBadge,
                  {
                    width: POSTER_WIDTH,
                    height: PROVIDER_CIRCLE_SIZE,
                    marginRight: POSTER_GAP,
                  },
                ]}
              >
                <Text style={styles.platformsBadgeText}>Onde assistir:</Text>
              </View>

              <View style={styles.providersRow}>
                {displayProviders.map((provider) => (
                  <View
                    key={provider.provider_id}
                    style={[
                      styles.providerCircle,
                      {
                        width: PROVIDER_CIRCLE_SIZE,
                        height: PROVIDER_CIRCLE_SIZE,
                        borderRadius: PROVIDER_CIRCLE_SIZE / 2,
                      },
                    ]}
                  >
                    {provider.logo_path ? (
                      <Image
                        source={{ uri: provider.logo_path }}
                        style={styles.providerLogo}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.providerFallbackText} numberOfLines={2}>
                        {provider.provider_name}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </View>

            {/* Seção: Assista ao trailer */}
            <View style={styles.trailerSection}>
              <View style={styles.trailerHeaderRow}>
                <Ionicons
                  name="videocam"
                  size={22}
                  color={COLORS.primary}
                  style={styles.trailerHeaderIcon}
                />
                <Text style={styles.trailerHeading}>Assista ao trailer</Text>
              </View>

              <View style={styles.trailerContainer}>
                {playingInlineTrailer && currentItem.trailerKey ? (
                  Platform.OS === 'web' ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${currentItem.trailerKey}?autoplay=1&playsinline=1&rel=0`}
                      style={{ width: '100%', height: '100%', border: 'none' }}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <WebView
                      source={{
                        html: trailerHtml,
                        baseUrl: 'https://www.youtube-nocookie.com',
                      }}
                      style={styles.webview}
                      javaScriptEnabled={true}
                      domStorageEnabled={true}
                      allowsInlineMediaPlayback={true}
                      mediaPlaybackRequiresUserAction={false}
                      allowsFullscreenVideo={true}
                      originWhitelist={['*']}
                      onMessage={(event) => {
                        const data = event.nativeEvent.data || '';
                        if (data.startsWith('YT_ERROR_') && !openedExternalRef.current) {
                          openedExternalRef.current = true;
                          setEmbedBlocked(true);
                          setPlayingInlineTrailer(false);
                          openTrailerOnYouTubeApp();
                        }
                      }}
                    />
                  )
                ) : (
                  <TouchableOpacity
                    style={styles.trailerThumbnailButton}
                    activeOpacity={0.85}
                    onPress={handlePressPlayTrailer}
                  >
                    {trailerThumbnail ? (
                      <Image
                        source={{ uri: trailerThumbnail }}
                        style={styles.trailerThumbnailImage}
                        resizeMode="cover"
                      />
                    ) : null}

                    <View style={styles.trailerOverlay}>
                      <View style={styles.playCircle}>
                        <Ionicons
                          name="play"
                          size={18}
                          color={COLORS.white}
                          style={{ marginLeft: 2 }}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Linha Única com os 2 Botões */}
            <View style={styles.actionsSingleRow}>
              {/* Botão 1: Adicionar / Remover */}
              <View style={styles.halfColumn}>
                <AnimatedPressable
                  style={[styles.pillActionBtn, saved && styles.pillActionBtnSaved]}
                  scaleTo={0.94}
                  onPress={handleToggleWatchlist}
                >
                  <Ionicons
                    name={saved ? 'checkmark-circle' : 'add'}
                    size={18}
                    color={COLORS.textPrimary}
                    style={styles.actionIcon}
                  />
                  <Text style={styles.actionBtnText} numberOfLines={1}>
                    {saved ? 'Remover' : 'Adicionar'}
                  </Text>
                </AnimatedPressable>
              </View>

              {/* Botão 2: Enviar */}
              <View style={styles.halfColumn}>
                <AnimatedPressable
                  style={styles.pillActionBtn}
                  scaleTo={0.94}
                  onPress={handleShare}
                >
                  <View style={styles.actionIcon}>
                    <PaperPlaneSendIcon size={16} color={COLORS.textPrimary} />
                  </View>
                  <Text style={styles.actionBtnText} numberOfLines={1}>
                    Enviar
                  </Text>
                </AnimatedPressable>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Menu Inferior com Onda Fluida */}
        <StandaloneBottomTabBar
          activeTab={currentItem.mediaType === 'tv' ? 'Series' : 'Filmes'}
        />
      </View>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 35,
    paddingBottom: SPACING.bottomTabPadding + 16,
  },
  paddedContent: {
    paddingHorizontal: 20,
  },
  twoColumnsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: 18,
  },
  posterCard: {
    borderRadius: RADIUS.posterLarge,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    overflow: 'hidden',
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  rightColumn: {
    flex: 1,
  },
  bioHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bioTitleGroup: {
    flex: 1,
    marginRight: 8,
  },
  bioRightIcon: {
    paddingTop: 2,
  },
  movieTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 23,
  },
  movieMetadata: {
    color: '#E5E7EB',
    fontSize: 11.5,
    fontStyle: 'italic',
    fontWeight: '400',
    marginTop: 2,
  },
  aboutHeading: {
    color: COLORS.textPrimary,
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 5,
  },
  synopsisScroll: {
    flex: 1,
  },
  synopsisText: {
    color: '#D1D5DB',
    fontSize: 11.5,
    lineHeight: 16.5,
    textAlign: 'left',
  },
  platformsBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },
  platformsRedBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformsBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '500',
  },
  providersRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 6,
  },
  providerCircle: {
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  providerLogo: {
    width: '100%',
    height: '100%',
  },
  providerFallbackText: {
    color: COLORS.textSecondary,
    fontSize: 8.5,
    textAlign: 'center',
    padding: 3,
  },
  trailerSection: {
    marginBottom: 18,
  },
  trailerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  trailerHeaderIcon: {
    marginRight: 8,
  },
  trailerHeading: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  trailerContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: RADIUS.trailer,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  trailerThumbnailButton: {
    flex: 1,
    position: 'relative',
  },
  trailerThumbnailImage: {
    width: '100%',
    height: '100%',
    opacity: 0.65,
  },
  trailerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(7, 9, 24, 0.85)',
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsSingleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  halfColumn: {
    flex: 1,
  },
  pillActionBtn: {
    width: '100%',
    height: 46,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(13, 17, 38, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(42, 49, 82, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pillActionBtnSaved: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  actionIcon: {
    marginRight: 6,
  },
  actionBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
