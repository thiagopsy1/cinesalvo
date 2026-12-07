import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppBackground } from '../components/AppBackground';
import { GlobalHeader } from '../components/GlobalHeader';
import { StandaloneBottomTabBar } from '../components/AnimatedWaveTabBar';
import {
  CatalogHeaderBar,
  CatalogListView,
} from '../components/CatalogViewComponents';
import { EmptyVisitorSlotCard, MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { SPACING } from '../theme/colors';
import { MediaItem, RootStackParamList } from '../types';

export const CategoryScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Categoria'>>();
  const { width: screenWidth } = useWindowDimensions();
  const {
    watchlist,
    removeFromWatchlist,
    catalogViewMode,
    setCatalogViewMode,
  } = useApp();

  const categoryName = route.params?.category || 'Terror';

  const horizontalPadding = 20;
  const cardGap = 10;
  const cardWidth = Math.floor((screenWidth - horizontalPadding * 2 - cardGap * 2) / 3);

  const categoryItems = useMemo(() => {
    const normalized = categoryName.toLowerCase();
    return watchlist
      .filter((item) => {
        const itemCat = item.category.toLowerCase();
        if (normalized === 'doc' || normalized === 'documentário') {
          return itemCat === 'doc' || itemCat === 'documentário';
        }
        return itemCat === normalized;
      })
      .map((item, idx) => ({
        ...item,
        isNew: idx === 0 ? true : item.isNew,
      }));
  }, [watchlist, categoryName]);

  const handleOpenMedia = (item: MediaItem) => {
    navigation.navigate('Detalhes', {
      item,
      initialQuery: item.title,
    });
  };

  return (
    <AppBackground>
      <View style={styles.safeArea}>
        <GlobalHeader />

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Linha de Título com opção de visualização (3 pontinhos -> Miniaturas | Lista) */}
          <CatalogHeaderBar
            prefixText="Categoria: "
            titleText={categoryName}
            viewMode={catalogViewMode}
            onChangeViewMode={setCatalogViewMode}
          />

          {/* Exibição em modo Miniaturas (grid) ou modo Lista */}
          {categoryItems.length > 0 ? (
            catalogViewMode === 'list' ? (
              <CatalogListView
                items={categoryItems}
                onPressItem={handleOpenMedia}
                onDeleteItem={(target) => removeFromWatchlist(target.id)}
              />
            ) : (
              <View style={[styles.gridContainer, { gap: cardGap }]}>
                {categoryItems.map((media) => (
                  <View key={media.id} style={styles.gridItem}>
                    <MediaCard
                      item={media}
                      width={cardWidth}
                      showTypePrefix={true}
                      showDelete={true}
                      onPress={handleOpenMedia}
                      onDelete={(target) => removeFromWatchlist(target.id)}
                    />
                  </View>
                ))}
              </View>
            )
          ) : (
            <View style={[styles.gridContainer, { gap: cardGap }]}>
              <View style={styles.gridItem}>
                <EmptyVisitorSlotCard
                  width={cardWidth}
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Busca' })}
                />
              </View>
            </View>
          )}
        </ScrollView>

        <StandaloneBottomTabBar activeTab="Inicio" />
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
    paddingHorizontal: 20,
    paddingBottom: SPACING.bottomTabPadding + 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    marginBottom: 14,
  },
});
