import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS } from '../theme/colors';

interface ThreeDotsLoaderProps {
  size?: number;
  color?: string;
}

/**
 * Animação de loading com 3 pontos em formato triangular (∴)
 * que giram continuamente enquanto contraem e expandem em direção ao centro
 * (conforme referência dos Anexos 2 e 3 - loading.mp4).
 */
export const ThreeDotsLoader: React.FC<ThreeDotsLoaderProps> = ({
  size = 44,
  color = COLORS.white,
}) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rotationLoop = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1150,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 575,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 575,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    rotationLoop.start();
    pulseLoop.start();

    return () => {
      rotationLoop.stop();
      pulseLoop.stop();
    };
  }, [rotateAnim, pulseAnim]);

  const dotSize = Math.max(6, Math.round(size * 0.24));
  const maxOrbitRadius = (size - dotSize) / 2;
  const minOrbitRadius = maxOrbitRadius * 0.28;

  // Ângulos do triângulo equilátero: Topo (-90°), Base Direita (30°), Base Esquerda (150°)
  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const dotScale = pulseAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.86, 0.72],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          transform: [{ rotate: spin }],
        },
      ]}
    >
      {angles.map((angle, index) => {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const translateX = pulseAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [cos * maxOrbitRadius, cos * minOrbitRadius],
        });

        const translateY = pulseAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [sin * maxOrbitRadius, sin * minOrbitRadius],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotSize,
                height: dotSize,
                borderRadius: dotSize / 2,
                backgroundColor: color,
                transform: [
                  { translateX },
                  { translateY },
                  { scale: dotScale },
                ],
              },
            ]}
          />
        );
      })}
    </Animated.View>
  );
};

interface LoadingOverlayModalProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlayModal: React.FC<LoadingOverlayModalProps> = ({
  visible,
  message,
}) => {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
    >
      <View style={styles.overlayBackdrop}>
        <View style={styles.loaderBox}>
          <ThreeDotsLoader size={48} color={COLORS.primary} />
          {message ? <Text style={styles.loaderText}>{message}</Text> : null}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dot: {
    position: 'absolute',
  },
  overlayBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 12, 22, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderBox: {
    minWidth: 110,
    minHeight: 110,
    paddingHorizontal: 24,
    paddingVertical: 22,
    borderRadius: 26,
    backgroundColor: '#262626',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  loaderText: {
    color: COLORS.textPrimary,
    fontSize: 13.5,
    fontWeight: '500',
    textAlign: 'center',
  },
});

