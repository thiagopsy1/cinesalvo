import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ClapperStarsIcon, FilmStripIcon } from './CustomIcons';
import { COLORS } from '../theme/colors';
import { RootStackParamList, RootTabParamList } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Espaçamento lateral proporcional ao Figma (garante ombros retos nos cantos Início e Perfil)
const SIDE_PADDING = Math.round(SCREEN_WIDTH * 0.085);
const TAB_COUNT = 5;
const TAB_WIDTH = (SCREEN_WIDTH - SIDE_PADDING * 2) / TAB_COUNT;

const WAVE_WIDTH = 94;
const CIRCLE_SIZE = 52;
const BAR_HEIGHT = 58;

// Coordenadas verticais exatas:
// Topo do círculo = -13 (top do wrapper) + 7 (marginTop) = -6px
// Centro vertical do círculo = -6 + 52/2 = +20px
// Centro vertical da barra = 58/2 = +29px
// Deslocamento exato para centralizar o ícone ativo no círculo = 20 - 29 = -9px
const ACTIVE_TRANSLATE_Y = -9;
const ACTIVE_SCALE = 1.32;

export type MainTabKey = 'Inicio' | 'Filmes' | 'Busca' | 'Series' | 'Perfil';

const TAB_ORDER: MainTabKey[] = ['Inicio', 'Filmes', 'Busca', 'Series', 'Perfil'];

const getTabCenterX = (index: number) => {
  return SIDE_PADDING + index * TAB_WIDTH + TAB_WIDTH / 2;
};

const renderTabIcon = (tabName: MainTabKey, isActive: boolean) => {
  const iconColor = isActive ? COLORS.primary : COLORS.white;
  const cutoutColor = isActive ? COLORS.white : COLORS.primary;
  // Tamanho base reduzido (19px inativo -> ~25px ativo dentro do círculo de 52px)
  const size = 19;

  switch (tabName) {
    case 'Inicio':
      return <Ionicons name="home" size={size} color={iconColor} />;
    case 'Filmes':
      return (
        <FilmStripIcon
          size={size}
          color={iconColor}
          cutoutColor={cutoutColor}
        />
      );
    case 'Busca':
      return <Ionicons name="search" size={size + 1} color={iconColor} />;
    case 'Series':
      return (
        <ClapperStarsIcon
          size={size}
          color={iconColor}
          cutoutColor={cutoutColor}
        />
      );
    case 'Perfil':
      return <Ionicons name="person" size={size} color={iconColor} />;
    default:
      return <Ionicons name="home" size={size} color={iconColor} />;
  }
};

interface WaveBarCoreProps {
  activeIndex: number;
  onSelectTab: (tabName: MainTabKey, index: number) => void;
}

const WaveBarCore: React.FC<WaveBarCoreProps> = ({ activeIndex, onSelectTab }) => {
  const insets = useSafeAreaInsets();
  const bottomPad = insets.bottom;

  const translateX = useRef(new Animated.Value(getTabCenterX(activeIndex))).current;
  const tabAnims = useRef(
    TAB_ORDER.map((_, idx) => new Animated.Value(idx === activeIndex ? 1 : 0))
  ).current;

  useEffect(() => {
    const targetX = getTabCenterX(activeIndex);
    const easeInOutBack = Easing.inOut(Easing.back(1.65));

    const iconAnimations = tabAnims.map((anim, idx) =>
      Animated.timing(anim, {
        toValue: idx === activeIndex ? 1 : 0,
        duration: 450,
        easing: easeInOutBack,
        useNativeDriver: true,
      })
    );

    Animated.parallel([
      Animated.timing(translateX, {
        toValue: targetX,
        duration: 450,
        easing: easeInOutBack,
        useNativeDriver: true,
      }),
      ...iconAnimations,
    ]).start();
  }, [activeIndex, translateX, tabAnims]);

  return (
    <View
      style={[
        styles.barContainer,
        {
          height: BAR_HEIGHT + bottomPad,
          paddingBottom: bottomPad,
        },
      ]}
    >
      {/* Extensão vermelha inferior para cobrir a área da barra de navegação do dispositivo */}
      <View style={styles.bottomDeviceFiller} pointerEvents="none" />

      {/* Onda Curva + Círculo Branco que deslizam juntos (Smart Animate: Ease In Out Back, 300ms) */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.animatedWaveWrapper,
          {
            transform: [
              {
                translateX: Animated.subtract(translateX, WAVE_WIDTH / 2),
              },
            ],
          },
        ]}
      >
        {/* Curva Bézier Suave do Topo da Onda */}
        <Svg
          width={WAVE_WIDTH}
          height={18}
          viewBox="0 0 94 18"
          style={styles.waveSvg}
        >
          <Path
            d="M 0 18 L 0 13 C 19 13, 27 0, 47 0 C 67 0, 75 13, 94 13 L 94 18 Z"
            fill={COLORS.primary}
          />
        </Svg>

        {/* Círculo Branco (52x52) posicionado sob o ícone ativo */}
        <View style={styles.activeWhiteCircle} />
      </Animated.View>

      {/* Linha dos 5 Ícones com Efeito de Escala Centralizado */}
      <View style={styles.tabsRow}>
        {TAB_ORDER.map((tabName, idx) => {
          const isFocused = idx === activeIndex;
          const anim = tabAnims[idx];

          const scale = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [1, ACTIVE_SCALE],
          });

          const translateY = anim.interpolate({
            inputRange: [0, 1],
            outputRange: [0, ACTIVE_TRANSLATE_Y],
          });

          return (
            <TouchableOpacity
              key={tabName}
              style={styles.tabButton}
              activeOpacity={1}
              onPress={() => onSelectTab(tabName, idx)}
            >
              <Animated.View
                style={[
                  styles.iconAnimatedBox,
                  {
                    transform: [{ translateY }, { scale }],
                  },
                ]}
              >
                {renderTabIcon(tabName, isFocused)}
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export const AnimatedWaveTabBar: React.FC<BottomTabBarProps> = ({
  state,
  navigation,
}) => {
  const currentRouteName = state.routes[state.index]?.name as MainTabKey;
  const activeIndex = Math.max(0, TAB_ORDER.indexOf(currentRouteName));

  const handleSelectTab = (tabName: MainTabKey) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: tabName,
      canPreventDefault: true,
    });

    if (!event.defaultPrevented) {
      navigation.navigate(tabName);
    }
  };

  return <WaveBarCore activeIndex={activeIndex} onSelectTab={handleSelectTab} />;
};

export const StandaloneBottomTabBar: React.FC<{ activeTab?: MainTabKey }> = ({
  activeTab = 'Inicio',
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const activeIndex = Math.max(0, TAB_ORDER.indexOf(activeTab));

  const handleSelectTab = (tabName: MainTabKey) => {
    navigation.navigate('MainTabs', {
      screen: tabName as keyof RootTabParamList,
    });
  };

  return <WaveBarCore activeIndex={activeIndex} onSelectTab={handleSelectTab} />;
};

const styles = StyleSheet.create({
  barContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    zIndex: 60,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  bottomDeviceFiller: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -120,
    height: 120,
    backgroundColor: COLORS.primary,
  },
  animatedWaveWrapper: {
    position: 'absolute',
    top: -13,
    left: 0,
    width: WAVE_WIDTH,
    alignItems: 'center',
    zIndex: 2,
  },
  waveSvg: {
    position: 'absolute',
    top: 0,
  },
  activeWhiteCircle: {
    marginTop: 7,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: COLORS.white,
  },
  tabsRow: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIDE_PADDING,
    zIndex: 3,
  },
  tabButton: {
    width: TAB_WIDTH,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconAnimatedBox: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
