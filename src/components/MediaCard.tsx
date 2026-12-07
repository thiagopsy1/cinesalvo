import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './AnimatedPressable';
import { COLORS, RADIUS } from '../theme/colors';
import { MediaItem } from '../types';

interface MediaCardProps {
  item: MediaItem;
  width: number;
  showTypePrefix?: boolean;
  showDelete?: boolean;
  highlightEntrance?: boolean;
  onPress: (item: MediaItem) => void;
  onLongPress?: (item: MediaItem) => void;
  onDelete?: (item: MediaItem) => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  width,
  showTypePrefix = false,
  showDelete = false,
  highlightEntrance = false,
  onPress,
  onLongPress,
  onDelete,
}) => {
  const [imageError, setImageError] = useState(false);
  const height = Math.round(width * 1.5); // Proporção exata 2:3
  const entranceScale = useRef(new Animated.Value(highlightEntrance ? 0.65 : 1)).current;
  const entranceBorder = useRef(new Animated.Value(highlightEntrance ? 1 : 0)).current;

  useEffect(() => {
    if (highlightEntrance) {
      entranceScale.setValue(0.65);
      entranceBorder.setValue(1);

      Animated.sequence([
        Animated.spring(entranceScale, {
          toValue: 1.07,
          useNativeDriver: true,
          speed: 14,
          bounciness: 14,
        }),
        Animated.spring(entranceScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 18,
          bounciness: 8,
        }),
      ]).start();

      setTimeout(() => {
        Animated.timing(entranceBorder, {
          toValue: 0,
          duration: 600,
          useNativeDriver: false,
        }).start();
      }, 1500);
    }
  }, [highlightEntrance, entranceScale, entranceBorder]);

  const typeLabel = item.mediaType === 'tv' ? 'Série' : 'Filme';
  const metadataText = showTypePrefix
    ? `${typeLabel} • ${item.category} • ${item.year}`
    : `${item.category} • ${item.year}`;

  return (
    <AnimatedPressable
      scaleTo={0.94}
      onPress={() => onPress(item)}
      onLongPress={onLongPress ? () => onLongPress(item) : undefined}
      style={[styles.wrapper, { width }]}
    >
      <Animated.View style={{ transform: [{ scale: entranceScale }] }}>
        <View
          style={[
            styles.posterContainer,
            { width, height },
            highlightEntrance && styles.posterHighlighted,
          ]}
        >
          {!imageError && item.posterUrl ? (
            <Image
              source={{ uri: item.posterUrl }}
              style={styles.posterImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.fallbackPoster}>
              <Ionicons name="film-outline" size={28} color={COLORS.placeholder} />
            </View>
          )}

          {/* Badge "Assistido" quando marcado pelo usuário */}
          {item.watched && (
            <View style={styles.watchedBadge}>
              <Ionicons name="checkmark-circle" size={11} color={COLORS.white} />
              <Text style={styles.watchedBadgeText}>Assistido</Text>
            </View>
          )}

          {/* Aba vermelha de lixeira no canto superior direito sem brecha na borda arredondada */}
          {showDelete && (
            <TouchableOpacity
              style={styles.deleteCornerButton}
              activeOpacity={0.8}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              onPress={() => onDelete && onDelete(item)}
            >
              <Ionicons name="trash" size={15} color={COLORS.white} />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.metadata} numberOfLines={1}>
          {metadataText}
        </Text>
      </Animated.View>
    </AnimatedPressable>
  );
};

interface BackSlotCardProps {
  width: number;
  onPress: () => void;
}

// Botão "Voltar" grande no formato de card 2:3 conforme Anexo 1
export const BackSlotCard: React.FC<BackSlotCardProps> = ({ width, onPress }) => {
  const height = Math.round(width * 1.5); // Mesma proporção 2:3 dos cards ao lado

  return (
    <AnimatedPressable
      scaleTo={0.94}
      onPress={onPress}
      style={[styles.wrapper, { width }]}
    >
      <View style={[styles.backPosterContainer, { width, height }]}>
        <View style={styles.backCircle}>
          <Ionicons name="arrow-back" size={22} color={COLORS.white} />
        </View>
        <Text style={styles.backCardLabel}>Voltar</Text>
      </View>
    </AnimatedPressable>
  );
};

interface EmptyVisitorSlotCardProps {
  width: number;
  onPress?: () => void;
}

// Card vazio da Conta de Visitante ("Sem título adicionado") conforme Wireframe enviado
export const EmptyVisitorSlotCard: React.FC<EmptyVisitorSlotCardProps> = ({
  width,
  onPress,
}) => {
  const height = Math.round(width * 1.5); // Proporção exata 2:3

  return (
    <AnimatedPressable
      scaleTo={0.95}
      onPress={onPress}
      style={[styles.wrapper, { width }]}
    >
      <View style={[styles.emptyVisitorBox, { width, height }]} />
      <Text style={styles.emptyVisitorText} numberOfLines={1}>
        Sem título adicionado
      </Text>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 4,
  },
  posterContainer: {
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 7,
  },
  posterHighlighted: {
    borderColor: COLORS.primary,
    borderWidth: 2,
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  fallbackPoster: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  watchedBadge: {
    position: 'absolute',
    top: 7,
    left: 7,
    backgroundColor: COLORS.badgeNewGreen,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  watchedBadgeText: {
    color: COLORS.white,
    fontSize: 9.5,
    fontWeight: '700',
  },
  deleteCornerButton: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 33,
    height: 33,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 15,
  },
  metadata: {
    color: COLORS.textSecondary,
    fontSize: 10.5,
    fontWeight: '500',
    lineHeight: 14,
    marginTop: 1,
  },
  backPosterContainer: {
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
    gap: 10,
  },
  backCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.black,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backCardLabel: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyVisitorBox: {
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    marginBottom: 7,
  },
  emptyVisitorText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 15,
  },
});
