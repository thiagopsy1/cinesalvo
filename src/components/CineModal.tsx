import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './AnimatedPressable';
import { SuccessSparklesIllustration } from './CustomIcons';
import { COLORS, RADIUS } from '../theme/colors';

export interface PopupButtonOption {
  text: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  onPress?: () => void;
}

export interface PopupConfig {
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'default' | 'success';
  buttons?: PopupButtonOption[];
}

interface CineModalProps {
  visible: boolean;
  config: PopupConfig | null;
  onClose: () => void;
}

export const CineModal: React.FC<CineModalProps> = ({
  visible,
  config,
  onClose,
}) => {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && config) {
      scaleAnim.setValue(0.85);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          speed: 22,
          bounciness: 10,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, config, scaleAnim, opacityAnim]);

  if (!config) return null;

  const isSuccess = config.variant === 'success';
  const buttons: PopupButtonOption[] =
    config.buttons && config.buttons.length > 0
      ? config.buttons
      : [{ text: isSuccess ? 'Pronto' : 'Entendi', variant: 'primary' }];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Pressable
            style={[styles.card, isSuccess && styles.cardSuccess]}
            onPress={(e) => e.stopPropagation()}
          >
            {isSuccess ? (
              <View style={styles.successIllustrationWrapper}>
                <SuccessSparklesIllustration size={145} />
              </View>
            ) : (
              <>
                <View style={styles.topAccentBar} />
                <View style={styles.iconCircle}>
                  <Ionicons
                    name={(config.icon || 'information-circle-outline') as any}
                    size={26}
                    color={COLORS.primary}
                  />
                </View>
              </>
            )}

            <Text style={[styles.title, isSuccess && styles.titleSuccess]}>
              {config.title}
            </Text>
            <Text style={[styles.message, isSuccess && styles.messageSuccess]}>
              {config.message}
            </Text>

            <View
              style={[
                styles.buttonsContainer,
                buttons.length === 2 && styles.buttonsRow,
              ]}
            >
              {buttons.map((btn, idx) => {
                const isPrimary =
                  btn.variant === 'primary' ||
                  btn.variant === 'danger' ||
                  (!btn.variant && idx === buttons.length - 1);
                const isOutline = btn.variant === 'outline';

                return (
                  <View
                    key={`${btn.text}-${idx}`}
                    style={buttons.length === 2 ? styles.halfBtn : styles.fullBtn}
                  >
                    <AnimatedPressable
                      scaleTo={0.95}
                      onPress={() => {
                        onClose();
                        if (btn.onPress) {
                          setTimeout(() => btn.onPress!(), 80);
                        }
                      }}
                      style={[
                        styles.button,
                        isSuccess && styles.buttonSuccessHeight,
                        isPrimary && styles.buttonPrimary,
                        isOutline && styles.buttonOutline,
                        !isPrimary && !isOutline && styles.buttonSecondary,
                      ]}
                    >
                      <Text
                        style={[
                          styles.buttonText,
                          isPrimary && styles.buttonTextPrimary,
                          isOutline && styles.buttonTextOutline,
                        ]}
                      >
                        {btn.text}
                      </Text>
                    </AnimatedPressable>
                  </View>
                );
              })}
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(13, 14, 18, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 350,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 22,
    alignItems: 'center',
    overflow: 'hidden',
  },
  cardSuccess: {
    backgroundColor: '#2B2B2E',
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 32,
    paddingTop: 34,
    paddingBottom: 28,
    paddingHorizontal: 26,
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: COLORS.primary,
  },
  successIllustrationWrapper: {
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primaryMuted,
    borderWidth: 1,
    borderColor: 'rgba(245, 46, 61, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  titleSuccess: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 10,
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: 13.5,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 22,
  },
  messageSuccess: {
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 38,
    paddingHorizontal: 12,
  },
  buttonsContainer: {
    width: '100%',
    gap: 10,
  },
  buttonsRow: {
    flexDirection: 'row',
  },
  halfBtn: {
    flex: 1,
  },
  fullBtn: {
    width: '100%',
  },
  button: {
    width: '100%',
    height: 48,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  buttonSuccessHeight: {
    height: 54,
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
  },
  buttonSecondary: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorder,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLORS.textPrimary,
  },
  buttonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  buttonTextPrimary: {
    color: COLORS.white,
    fontWeight: '600',
  },
  buttonTextOutline: {
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
});
