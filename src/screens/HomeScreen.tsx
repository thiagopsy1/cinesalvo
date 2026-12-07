import React, { useEffect, useMemo, useRef } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppBackground } from '../components/AppBackground';
import { GlobalHeader } from '../components/GlobalHeader';
import { EmptyVisitorSlotCard, MediaCard } from '../components/MediaCard';
import { AnimatedPressable } from '../components/AnimatedPressable';
import {
  ClapperStarsIcon,
  FilmStripIcon,
  ShapesCategoryIcon,
} from '../components/CustomIcons';
import { CATEGORIES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';
import { CategoryItem, MediaItem, RootStackParamList } from '../types';

type CarouselSlot =
  | { type: 'filled'; item: MediaItem }
  | { type: 'empty'; id: string };

export const HomeContent: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width: screenWidth } = useWindowDimensions();
  const {
    watchlist,
    lastAddedId,
    clearLastAddedId,
    removeFromWatchlist,
    toggleWatchedMedia,
    showPopup,
  } = useApp();

  const moviesListRef = useRef<FlatList<CarouselSlot>>(null);
  const seriesListRef = useRef<FlatList<CarouselSlot>>(null);

  // Espaçamento lateral de 20px e topo de 35px abaixo do GlobalHeader
  const horizontalPadding = 20;
  const cardGap = 10;
  const availableWidth = screenWidth - horizontalPadding * 2;
  const cardWidth = Math.floor((availableWidth - cardGap * 2) / 3);
  const snapInterval = cardWidth + cardGap;

  // Blocos de categorias: linha única com rolagem horizontal. Mantém o tamanho de
  // 4 por tela, e o 5º aparece cortado na borda para indicar que dá para deslizar.
  const categoryGap = 8;
  const categoryCardWidth = Math.floor((availableWidth - categoryGap * 3) / 4);
  const categoryCardHeight = Math.round(categoryCardWidth * 1.04);

  const moviesSlots = useMemo((): CarouselSlot[] => {
    const movies = watchlist.filter((item) => item.mediaType === 'movie');
    const filled: CarouselSlot[] = movies.map((item) => ({
      type: 'filled',
      item,
    }));

    const emptyNeeded = Math.max(0, 3 - filled.length);
    const empties: CarouselSlot[] = Array.from({ length: emptyNeeded }).map((_, i) => ({
      type: 'empty',
      id: `empty-movie-slot-${i}`,
    }));

    return [...filled, ...empties];
  }, [watchlist]);

  const seriesSlots = useMemo((): CarouselSlot[] => {
    const series = watchlist.filter((item) => item.mediaType === 'tv');
    const filled: CarouselSlot[] = series.map((item) => ({
      type: 'filled',
      item,
    }));

    const emptyNeeded = Math.max(0, 3 - filled.length);
    const empties: CarouselSlot[] = Array.from({ length: emptyNeeded }).map((_, i) => ({
      type: 'empty',
      id: `empty-tv-slot-${i}`,
    }));

    return [...filled, ...empties];
  }, [watchlist]);

  useEffect(() => {
    if (!lastAddedId) return;
    const addedItem = watchlist.find((w) => w.id === lastAddedId);
    if (addedItem) {
      if (addedItem.mediaType === 'movie') {
        moviesListRef.current?.scrollToOffset({ offset: 0, animated: true });
      } else {
        seriesListRef.current?.scrollToOffset({ offset: 0, animated: true });
      }
    }
    const timer = setTimeout(() => {
      clearLastAddedId();
    }, 2200);
    return () => clearTimeout(timer);
  }, [lastAddedId, watchlist, clearLastAddedId]);

  const getCategoryCount = (catName: string) => {
    const normalized = catName.toLowerCase();
    return watchlist.filter((item) => {
      const itemCat = item.category.toLowerCase();
      if (normalized === 'doc' || normalized === 'documentário') {
        return itemCat === 'doc' || itemCat === 'documentário';
      }
      return itemCat === normalized;
    }).length;
  };

  const handleOpenMedia = (item: MediaItem) => {
    navigation.navigate('Detalhes', {
      item,
      initialQuery: item.title,
    });
  };

  const handleLongPressMedia = (item: MediaItem) => {
    showPopup({
      title: item.title,
      message: item.watched
        ? 'Este título já está marcado como assistido. O que deseja fazer?'
        : 'Escolha uma opção para este título:',
      icon: item.mediaType === 'tv' ? 'tv-outline' : 'film-outline',
      buttons: [
        {
          text: item.watched ? 'Não assistido' : 'Assistido',
          variant: 'primary',
          onPress: () => toggleWatchedMedia(item.id),
        },
        {
          text: 'Remover',
          variant: 'danger',
          onPress: () => removeFromWatchlist(item.id),
        },
      ],
    });
  };

  const handleOpenCategory = (categoryName: string) => {
    navigation.navigate('Categoria', { category: categoryName });
  };

  const renderCategoryBox = (cat: CategoryItem) => {
    const displayLabel = cat.name === 'Documentário' ? 'Doc' : cat.name;
    const count = getCategoryCount(cat.name);

    return (
      <AnimatedPressable
        key={cat.id}
        scaleTo={0.93}
        onPress={() => handleOpenCategory(cat.name)}
        style={[
          styles.categoryCard,
          { width: categoryCardWidth, height: categoryCardHeight },
        ]}
      >
        <Text style={styles.categoryCardText} numberOfLines={1}>
          {displayLabel}
        </Text>
        <View style={styles.categoryCountPill}>
          <Text style={styles.categoryCountText}>{count}</Text>
        </View>
      </AnimatedPressable>
    );
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.paddedContent}>
        {/* Seção 1: Últimos filmes adicionados */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionIconBox}>
            <FilmStripIcon size={25} color={COLORS.primary} />
          </View>
          <Text style={styles.sectionTitle}>Últimos filmes adicionados</Text>
        </View>
      </View>

      <FlatList
        ref={moviesListRef}
        data={moviesSlots}
        keyExtractor={(slot) => (slot.type === 'filled' ? slot.item.id : slot.id)}
        horizontal={true}
        nestedScrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={snapInterval}
        contentContainerStyle={[
          styles.horizontalListContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        ItemSeparatorComponent={() => <View style={{ width: cardGap }} />}
        renderItem={({ item: slot }) =>
          slot.type === 'filled' ? (
            <MediaCard
              item={slot.item}
              width={cardWidth}
              showTypePrefix={true}
              highlightEntrance={slot.item.id === lastAddedId}
              onPress={handleOpenMedia}
              onLongPress={handleLongPressMedia}
            />
          ) : (
            <EmptyVisitorSlotCard
              width={cardWidth}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Busca' })}
            />
          )
        }
      />

      {/* Seção 2: Últimas séries adicionadas */}
      <View style={[styles.paddedContent, styles.sectionSpacing]}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionIconBox}>
            <ClapperStarsIcon size={25} color={COLORS.primary} />
          </View>
          <Text style={styles.sectionTitle}>Últimas séries adicionadas</Text>
        </View>
      </View>

      <FlatList
        ref={seriesListRef}
        data={seriesSlots}
        keyExtractor={(slot) => (slot.type === 'filled' ? slot.item.id : slot.id)}
        horizontal={true}
        nestedScrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={snapInterval}
        contentContainerStyle={[
          styles.horizontalListContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        ItemSeparatorComponent={() => <View style={{ width: cardGap }} />}
        renderItem={({ item: slot }) =>
          slot.type === 'filled' ? (
            <MediaCard
              item={slot.item}
              width={cardWidth}
              showTypePrefix={true}
              highlightEntrance={slot.item.id === lastAddedId}
              onPress={handleOpenMedia}
              onLongPress={handleLongPressMedia}
            />
          ) : (
            <EmptyVisitorSlotCard
              width={cardWidth}
              onPress={() => navigation.navigate('MainTabs', { screen: 'Busca' })}
            />
          )
        }
      />

      {/* Seção 3: Veja suas categorias */}
      <View style={[styles.paddedContent, styles.sectionSpacing]}>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionIconBox}>
            <ShapesCategoryIcon size={25} color={COLORS.primary} />
          </View>
          <Text style={styles.sectionTitle}>Veja suas categorias</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={categoryCardWidth + categoryGap}
        snapToAlignment="start"
        contentContainerStyle={[
          styles.categoriesRow,
          { gap: categoryGap, paddingHorizontal: horizontalPadding },
        ]}
      >
        {CATEGORIES.map(renderCategoryBox)}
      </ScrollView>
    </ScrollView>
  );
};

export const HomeScreen: React.FC = () => {
  return (
    <AppBackground>
      <View style={styles.safeArea}>
        {/* Topo Vermelho Expansível */}
        <GlobalHeader isHomeScreen={true} />

        {/* Conteúdo da Página Inicial (35px abaixo do topo) */}
        <HomeContent />
      </View>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 35,
    paddingBottom: SPACING.bottomTabPadding + 10,
  },
  paddedContent: {
    paddingHorizontal: 20,
    zIndex: 20,
  },
  sectionSpacing: {
    marginTop: 20,
  },
  sectionHeaderRow: {
    height: 26,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionIconBox: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 18.5,
    fontWeight: '700',
    lineHeight: 23,
  },
  horizontalListContent: {
    paddingBottom: 4,
  },
  categoriesRow: {
    alignItems: 'center',
    marginTop: 2,
  },
  categoryCard: {
    backgroundColor: 'rgba(11, 14, 30, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(38, 44, 77, 0.85)',
    borderRadius: RADIUS.category,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    gap: 8,
  },
  categoryCardText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  categoryCountPill: {
    minWidth: 34,
    height: 17,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(48, 55, 92, 0.9)',
    backgroundColor: 'rgba(6, 8, 22, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  categoryCountText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '600',
  },
});
