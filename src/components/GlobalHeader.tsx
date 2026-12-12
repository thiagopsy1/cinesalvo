import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CineSalvoLogo } from './CineSalvoLogo';
import { AnimatedPressable } from './AnimatedPressable';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS } from '../theme/colors';
import { RootStackParamList } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CustomSettingsToggleProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
}

/**
 * Toggle customizado fiel ao Anexo 1:
 * - Quando ativo: trilha vermelha (#F52E3D) com círculo escuro (#1E1E1E) à direita.
 * - Quando inativo: trilha cinza-escuro (#282828) com borda discreta (#363636) e círculo escuro (#1B1B1B) à esquerda.
 */
const CustomSettingsToggle: React.FC<CustomSettingsToggleProps> = ({
  value,
  onValueChange,
}) => {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    anim.stopAnimation();
    Animated.timing(anim, {
      toValue: value ? 1 : 0,
      duration: 260,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [value, anim]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onValueChange(!value)}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={[
        styles.toggleTrack,
        value ? styles.toggleTrackActive : styles.toggleTrackInactive,
      ]}
    >
      <Animated.View
        style={[
          styles.toggleThumb,
          value ? styles.toggleThumbActive : styles.toggleThumbInactive,
          { transform: [{ translateX }] },
        ]}
      />
    </TouchableOpacity>
  );
};

interface GlobalHeaderProps {
  forceLoggedState?: boolean;
  isHomeScreen?: boolean;
  showBackButton?: boolean;
  onBackPress?: () => void;
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    showPopup,
    autoplayEnabled,
    setAutoplayEnabled,
  } = useApp();

  const [settingsVisible, setSettingsVisible] = useState(false);

  // Rascunho das configurações: só é persistido ao clicar em "Salvar alteração"
  const [draftAutoplay, setDraftAutoplay] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const settingsAnim = useRef(new Animated.Value(0)).current;

  const openSettings = () => {
    setDraftAutoplay(autoplayEnabled);
    settingsAnim.setValue(0);
    setSettingsVisible(true);
    Animated.timing(settingsAnim, {
      toValue: 1,
      duration: 280,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const closeSettingsModal = () => {
    settingsAnim.stopAnimation();
    Animated.timing(settingsAnim, {
      toValue: 0,
      duration: 240,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setSettingsVisible(false);
      }
    });
  };

  const settingsDirty = draftAutoplay !== autoplayEnabled;

  const handleSaveSettings = async () => {
    if (!settingsDirty) return;
    setSavingSettings(true);
    try {
      await setAutoplayEnabled(draftAutoplay);
      closeSettingsModal();
      showPopup({
        variant: 'success',
        title: 'Sucesso',
        message: 'Suas alterações foram salvas com sucesso!',
        icon: 'checkmark-circle-outline',
        buttons: [{ text: 'Pronto', variant: 'primary' }],
      });
    } catch {
      showPopup({
        title: 'Erro ao salvar',
        message: 'Não foi possível salvar suas alterações. Tente novamente.',
        icon: 'alert-circle-outline',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const modalOpacity = settingsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const modalScale = settingsAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });

  return (
    <View style={styles.outerContainer}>
      {/* Barra Principal do Topo (Cantos retos sem borderRadius conforme Anexo 4) */}
      <View
        style={[
          styles.headerWrapper,
          {
            paddingTop: insets.top + 18,
          },
        ]}
      >
        <View style={styles.topRow}>
          <AnimatedPressable
            scaleTo={0.95}
            onPress={() => navigation.navigate('MainTabs', { screen: 'Inicio' })}
          >
            <CineSalvoLogo width={170} />
          </AnimatedPressable>

          {/* Engrenagem: abre as Configurações */}
          <AnimatedPressable
            style={styles.iconButton}
            scaleTo={0.88}
            onPress={openSettings}
          >
            <Ionicons name="settings-sharp" size={24} color={COLORS.white} />
          </AnimatedPressable>
        </View>
      </View>

      {/* Modal de Configurações fiel ao Anexo 1 com Ease In-Out */}
      <Modal
        visible={settingsVisible}
        transparent={true}
        animationType="none"
        onRequestClose={closeSettingsModal}
      >
        <Animated.View style={[styles.modalBackdrop, { opacity: modalOpacity }]}>
          {/* Backdrop separado como irmão atrás do card: evita que toques nos toggles fechem o modal */}
          <Pressable style={StyleSheet.absoluteFill} onPress={closeSettingsModal} />

          <Animated.View
            style={[
              styles.settingsCard,
              {
                opacity: modalOpacity,
                transform: [{ scale: modalScale }],
              },
            ]}
          >
            {/* Ícone Superior: Círculo fino vermelho com squircle vermelho e engrenagem escura */}
            <View style={styles.settingsOuterRing}>
              <View style={styles.settingsInnerSquircle}>
                <Ionicons name="settings-outline" size={23} color="#1C1C1C" />
              </View>
            </View>

            <View style={styles.optionsList}>
              <View style={styles.optionRow}>
                <Text style={styles.optionLabel}>Autoplay</Text>
                <CustomSettingsToggle value={draftAutoplay} onValueChange={setDraftAutoplay} />
              </View>
            </View>

            <AnimatedPressable
              style={[styles.saveChangesButton, settingsDirty && styles.saveChangesButtonActive]}
              scaleTo={0.96}
              disabled={!settingsDirty || savingSettings}
              onPress={handleSaveSettings}
            >
              <Text
                style={[
                  styles.saveChangesButtonText,
                  settingsDirty && styles.saveChangesButtonTextActive,
                ]}
              >
                {savingSettings ? 'Salvando...' : 'Salvar alteração'}
              </Text>
            </AnimatedPressable>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    width: SCREEN_WIDTH,
    alignSelf: 'center',
    zIndex: 50,
    position: 'relative',
  },
  headerWrapper: {
    width: SCREEN_WIDTH,
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingHorizontal: 22,
    paddingBottom: 16,
    zIndex: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    padding: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 11, 16, 0.84)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  settingsCard: {
    width: '100%',
    maxWidth: 356,
    backgroundColor: '#262626',
    borderRadius: 34,
    paddingHorizontal: 26,
    paddingTop: 30,
    paddingBottom: 28,
    alignItems: 'center',
  },
  settingsOuterRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
  },
  settingsInnerSquircle: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderRadius: 22,
    marginBottom: 26,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    height: 54,
  },
  optionLabel: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '400',
  },
  toggleTrack: {
    width: 46,
    height: 25,
    borderRadius: 12.5,
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  toggleTrackActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleTrackInactive: {
    backgroundColor: '#262626',
    borderColor: '#353535',
  },
  toggleThumb: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
  },
  toggleThumbActive: {
    backgroundColor: '#1E1E1E',
  },
  toggleThumbInactive: {
    backgroundColor: '#1B1B1B',
    borderWidth: 1,
    borderColor: '#333333',
  },
  saveChangesButton: {
    width: '100%',
    height: 50,
    borderRadius: RADIUS.pill,
    backgroundColor: '#404040',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveChangesButtonActive: {
    backgroundColor: COLORS.primary,
  },
  saveChangesButtonText: {
    color: '#8E929F',
    fontSize: 14.5,
    fontWeight: '600',
  },
  saveChangesButtonTextActive: {
    color: COLORS.white,
  },
});
