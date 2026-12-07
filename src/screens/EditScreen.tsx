import React, { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GlobalHeader } from '../components/GlobalHeader';
import { MediaCard } from '../components/MediaCard';
import { AnimatedPressable } from '../components/AnimatedPressable';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';
import { MediaItem, RootStackParamList } from '../types';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export const EditScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width: screenWidth } = useWindowDimensions();
  const { watchlist, removeFromWatchlist } = useApp();
  const [activeTab, setActiveTab] = useState<'movies' | 'series'>('movies');
  const pagerRef = useRef<any>(null);

  const horizontalPadding = 20;
  const cardGap = 10;
  const availableWidth = screenWidth - horizontalPadding * 2;
  const cardWidth = Math.floor((availableWidth - cardGap * 2) / 3);

  const moviesList = useMemo(() => {
    const movies = watchlist.filter((item) => item.mediaType === 'movie');
    const gabinete = watchlist.find((item) =>
      item.title.toLowerCase().includes('gabinete')
    );

    const ordered: MediaItem[] = [];
    const aCoisa = movies.find((m) => m.title.toLowerCase().includes('coisa'));
    if (aCoisa) ordered.push({ ...aCoisa, isNew: true });
    if (gabinete) ordered.push({ ...gabinete, isNew: false });

    movies.forEach((m) => {
      if (
        !ordered.some((o) => o.id === m.id) &&
        !m.title.toLowerCase().includes('dívida de honra')
      ) {
        ordered.push(m);
      }
    });

    return ordered;
  }, [watchlist]);

  const seriesList = useMemo(
    () => watchlist.filter((item) => item.mediaType === 'tv'),
    [watchlist]
  );

  const handleSelectTab = (tab: 'movies' | 'series') => {
    setActiveTab(tab);
    pagerRef.current?.scrollTo({
      x: tab === 'movies' ? 0 : screenWidth,
      animated: true,
    });
  };

  const handleHorizontalMomentumEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const pageIndex = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    const nextTab = pageIndex === 1 ? 'series' : 'movies';
    if (nextTab !== activeTab) {
      setActiveTab(nextTab);
    }
  };

  const handleDelete = (item: MediaItem) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    removeFromWatchlist(item.id);
  };

  const handleOpenDetails = (item: MediaItem) => {
    navigation.navigate('Detalhes', {
      item,
      initialQuery: item.title,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={{ paddingHorizontal: horizontalPadding }}>
        <GlobalHeader />

        {/* Seletor Duplo no Topo: Filmes à esquerda e Séries à direita (height: 72px, borderRadius: 16) */}
        <View style={styles.dualSelectorRow}>
          <View style={styles.tabFlex}>
            <AnimatedPressable
              scaleTo={0.95}
              onPress={() => handleSelectTab('movies')}
              style={[
                styles.selectorTab,
                activeTab === 'movies' && styles.selectorTabActive,
              ]}
            >
              <Text
                style={[
                  styles.selectorTabText,
                  activeTab === 'movies' && styles.selectorTabTextActive,
                ]}
              >
                Filmes
              </Text>
            </AnimatedPressable>
          </View>

          <View style={styles.tabFlex}>
            <AnimatedPressable
              scaleTo={0.95}
              onPress={() => handleSelectTab('series')}
              style={[
                styles.selectorTab,
                activeTab === 'series' && styles.selectorTabActive,
              ]}
            >
              <Text
                style={[
                  styles.selectorTabText,
                  activeTab === 'series' && styles.selectorTabTextActive,
                ]}
              >
                Séries
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      </View>

      {/* Pager Horizontal permitindo arrastar para o lado entre "Filmes" e "Séries" além do clique */}
      <ScrollView
        ref={pagerRef}
        horizontal={true}
        pagingEnabled={true}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleHorizontalMomentumEnd}
        scrollEventThrottle={16}
        nestedScrollEnabled={true}
      >
        {/* Página 1: Filmes */}
        <View style={{ width: screenWidth }}>
          <FlatList
            data={moviesList}
            keyExtractor={(item) => `edit-movie-${item.id}`}
            numColumns={3}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={[
              styles.listContent,
              { paddingHorizontal: horizontalPadding },
            ]}
            columnWrapperStyle={{ gap: cardGap, marginBottom: 14 }}
            renderItem={({ item, index }) => (
              <MediaCard
                item={{
                  ...item,
                  isNew: index === 0 ? true : false,
                }}
                width={cardWidth}
                showTypePrefix={false}
                showDelete={true}
                onPress={handleOpenDetails}
                onDelete={handleDelete}
              />
            )}
          />
        </View>

        {/* Página 2: Séries */}
        <View style={{ width: screenWidth }}>
          <FlatList
            data={seriesList}
            keyExtractor={(item) => `edit-tv-${item.id}`}
            numColumns={3}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={[
              styles.listContent,
              { paddingHorizontal: horizontalPadding },
            ]}
            columnWrapperStyle={{ gap: cardGap, marginBottom: 14 }}
            renderItem={({ item }) => (
              <MediaCard
                item={{
                  ...item,
                  isNew: false,
                }}
                width={cardWidth}
                showTypePrefix={false}
                showDelete={true}
                onPress={handleOpenDetails}
                onDelete={handleDelete}
              />
            )}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: SPACING.bottomTabPadding,
  },
  dualSelectorRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  tabFlex: {
    flex: 1,
  },
  selectorTab: {
    width: '100%',
    height: 72,
    borderRadius: RADIUS.banner,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  selectorTabText: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  selectorTabTextActive: {
    color: COLORS.white,
  },
});
