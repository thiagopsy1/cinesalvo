import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppBackground } from '../components/AppBackground';
import { GlobalHeader } from '../components/GlobalHeader';
import {
  CatalogHeaderBar,
  CatalogListView,
} from '../components/CatalogViewComponents';
import { EmptyVisitorSlotCard, MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { SPACING } from '../theme/colors';
import { MediaItem, RootStackParamList } from '../types';

export const SeriesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width: screenWidth } = useWindowDimensions();
  const {
    watchlist,
    removeFromWatchlist,
    catalogViewMode,
    setCatalogViewMode,
  } = useApp();

  const horizontalPadding = 20;
  const cardGap = 10;
  const cardWidth = Math.floor((screenWidth - horizontalPadding * 2 - cardGap * 2) / 3);

  const seriesList = useMemo(() => {
    return watchlist
      .filter((item) => item.mediaType === 'tv')
      .map((item, idx) => ({
        ...item,
        isNew: idx === 0 ? true : item.isNew,
      }));
  }, [watchlist]);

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
            prefixText="Catálogo: "
            titleText="Séries"
            viewMode={catalogViewMode}
            onChangeViewMode={setCatalogViewMode}
          />

          {/* Exibição em modo Miniaturas (grid) ou modo Lista */}
          {seriesList.length > 0 ? (
            catalogViewMode === 'list' ? (
              <CatalogListView
                items={seriesList}
                onPressItem={handleOpenMedia}
                onDeleteItem={(target) => removeFromWatchlist(target.id)}
              />
            ) : (
              <View style={[styles.gridContainer, { gap: cardGap }]}>
                {seriesList.map((serie) => (
                  <View key={serie.id} style={styles.gridItem}>
                    <MediaCard
                      item={serie}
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
              {[0, 1, 2].map((slot) => (
                <View key={`empty-tv-${slot}`} style={styles.gridItem}>
                  <EmptyVisitorSlotCard
                    width={cardWidth}
                    onPress={() => navigation.navigate('MainTabs', { screen: 'Busca' })}
                  />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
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
