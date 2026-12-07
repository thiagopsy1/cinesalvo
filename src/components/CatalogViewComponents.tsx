import React, { useState } from 'react';
import {
  Dimensions,
  Pressable,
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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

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
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelectMode = (mode: CatalogViewMode) => {
    onChangeViewMode(mode);
    setMenuOpen(false);
  };

  return (
    <View style={styles.headerWrapper}>
      {/* Backdrop transparente para fechar o menu de visualização ao tocar fora */}
      {menuOpen && (
        <Pressable
          style={styles.outsideBackdrop}
          onPress={() => setMenuOpen(false)}
        />
      )}

      <View style={styles.headerTitleRow}>
        <View style={styles.titleLeftGroup}>
          {leftIcon && <View style={styles.sectionIconBox}>{leftIcon}</View>}
          <Text style={styles.headerTitleText}>
            <Text style={styles.headerTitleItalic}>{prefixText}</Text>
            {titleText}
          </Text>
        </View>

        {/* Botão 3 pontinhos verticais (Anexo 2) */}
        <TouchableOpacity
          style={styles.moreDotsButton}
          activeOpacity={0.75}
          hitSlop={{ top: 10, bottom: 10, left: 12, right: 12 }}
          onPress={() => setMenuOpen((prev) => !prev)}
        >
          <Ionicons name="ellipsis-vertical" size={21} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Menu Flutuante: Miniaturas | Lista (Anexo 3) */}
      {menuOpen && (
        <View style={styles.dropdownMenuCard}>
          {/* Opção 1: Miniaturas */}
          <TouchableOpacity
            style={styles.dropdownOptionRow}
            activeOpacity={0.8}
            onPress={() => handleSelectMode('grid')}
          >
            <View style={styles.dropdownOptionLeft}>
              <GridFourIcon
                size={18}
                color={viewMode === 'grid' ? COLORS.primary : COLORS.white}
              />
              <Text
                style={[
                  styles.dropdownOptionText,
                  viewMode === 'grid' && styles.dropdownOptionTextActive,
                ]}
              >
                Miniaturas
              </Text>
            </View>
            {viewMode === 'grid' && (
              <Ionicons name="checkmark" size={20} color={COLORS.primary} />
            )}
          </TouchableOpacity>

          {/* Opção 2: Lista */}
          <TouchableOpacity
            style={styles.dropdownOptionRow}
            activeOpacity={0.8}
            onPress={() => handleSelectMode('list')}
          >
            <View style={styles.dropdownOptionLeft}>
              <ListBulletIcon
                size={18}
                color={viewMode === 'list' ? COLORS.primary : COLORS.white}
              />
              <Text
                style={[
                  styles.dropdownOptionText,
                  viewMode === 'list' && styles.dropdownOptionTextActive,
                ]}
              >
                Lista
              </Text>
            </View>
            {viewMode === 'list' && (
              <Ionicons name="checkmark" size={20} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        </View>
      )}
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
  outsideBackdrop: {
    position: 'absolute',
    top: -150,
    left: -40,
    width: SCREEN_WIDTH + 80,
    height: SCREEN_HEIGHT,
    backgroundColor: 'transparent',
    zIndex: 35,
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
  moreDotsButton: {
    width: 32,
    height: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  dropdownMenuCard: {
    position: 'absolute',
    top: -10,
    right: 0,
    width: 196,
    backgroundColor: '#26262B',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    zIndex: 40,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
  },
  dropdownOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  dropdownOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dropdownOptionText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: '400',
  },
  dropdownOptionTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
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

