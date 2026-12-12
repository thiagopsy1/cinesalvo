import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ClapperStarsIcon,
  FilmStripIcon,
  GridFourIcon,
  ListBulletIcon,
} from './CustomIcons';
import { COLORS } from '../theme/colors';
import { MediaItem } from '../types';

export type CatalogViewMode = 'grid' | 'list';

interface CatalogHeaderBarProps {
  prefixText: string;
  titleText: string;
  leftIcon?: React.ReactNode;
  viewMode: CatalogViewMode;
  onChangeViewMode: (mode: CatalogViewMode) => void;
}

export const CatalogHeaderBar: React.FC<CatalogHeaderBarProps> = ({
  prefixText,
  titleText,
  leftIcon,
  viewMode,
  onChangeViewMode,
}) => {
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.headerTitleRow}>
        <View style={styles.titleLeftGroup}>
          {leftIcon && <View style={styles.sectionIconBox}>{leftIcon}</View>}
          <Text style={styles.headerTitleText}>
            <Text style={styles.headerTitleItalic}>{prefixText}</Text>
            {titleText}
          </Text>
        </View>

        {/* Troca direta da visualização: Miniaturas | Lista */}
        <View style={styles.viewModeGroup}>
          <TouchableOpacity
            style={styles.viewModeButton}
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Ver em miniaturas"
            accessibilityState={{ selected: viewMode === 'grid' }}
            onPress={() => onChangeViewMode('grid')}
          >
            <GridFourIcon size={20} color={viewMode === 'grid' ? COLORS.primary : COLORS.white} />
          </TouchableOpacity>
          <View style={styles.viewModeSeparator} />
          <TouchableOpacity
            style={styles.viewModeButton}
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Ver em lista"
            accessibilityState={{ selected: viewMode === 'list' }}
            onPress={() => onChangeViewMode('list')}
          >
            <ListBulletIcon size={20} color={viewMode === 'list' ? COLORS.primary : COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

interface CatalogListViewProps {
  items: MediaItem[];
  onPressItem: (item: MediaItem) => void;
  onDeleteItem: (item: MediaItem) => void;
}

export const CatalogListView: React.FC<CatalogListViewProps> = ({
  items,
  onPressItem,
  onDeleteItem,
}) => {
  return (
    <View style={styles.listCardContainer}>
      {items.map((item, idx) => {
        const typeLabel = item.mediaType === 'tv' ? 'Série' : 'Filme';
        const isLast = idx === items.length - 1;

        return (
          <View key={item.id}>
            <View style={styles.listRow}>
              <TouchableOpacity
                style={styles.listMainClick}
                activeOpacity={0.75}
                onPress={() => onPressItem(item)}
              >
                <View style={styles.listLeftIcon}>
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

                <View style={styles.listTextColumn}>
                  <Text style={styles.listTitleText} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.listMetaText} numberOfLines={1}>
                    {typeLabel} • {item.category} • {item.year}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.listTrashButton}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                onPress={() => onDeleteItem(item)}
              >
                <Ionicons name="trash" size={22} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {!isLast && <View style={styles.listDivider} />}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    position: 'relative',
    zIndex: 30,
    marginBottom: 14,
  },
  headerTitleRow: {
    height: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 36,
  },
  titleLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIconBox: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleText: {
    color: COLORS.textPrimary,
    fontSize: 18.5,
    fontWeight: '700',
    lineHeight: 23,
  },
  headerTitleItalic: {
    fontStyle: 'italic',
    fontWeight: '700',
  },
  viewModeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -10,
  },
  viewModeButton: {
    width: 40,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewModeSeparator: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  listCardContainer: {
    width: '100%',
    backgroundColor: '#26262B',
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  listMainClick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  listLeftIcon: {
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listTextColumn: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },
  listTitleText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    fontStyle: 'italic',
    marginBottom: 3,
  },
  listMetaText: {
    color: '#D1D5DB',
    fontSize: 12,
    fontStyle: 'italic',
  },
  listTrashButton: {
    paddingLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listDivider: {
    height: 1,
    marginLeft: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
});

