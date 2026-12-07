import React, { useEffect, useState } from 'react';
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { AppBackground } from '../components/AppBackground';
import { GlobalHeader } from '../components/GlobalHeader';
import { useApp } from '../context/AppContext';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

export const ProfileScreen: React.FC = () => {
  const { user, updateProfile, showPopup } = useApp();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [username, setUsername] = useState(user.username);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);

  useEffect(() => {
    setName(user.name);
    setPhone(user.phone);
    setEmail(user.email);
    setUsername(user.username);
    setAvatarUrl(user.avatarUrl);
  }, [user]);

  const handlePickAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        showPopup({
          title: 'Permissão Necessária',
          message: 'Permita o acesso à galeria do seu celular para atualizar sua foto de perfil.',
          icon: 'images-outline',
          buttons: [{ text: 'Entendi', variant: 'primary' }],
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const nextAvatar = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;
        setAvatarUrl(nextAvatar);
        await updateProfile({ avatarUrl: nextAvatar });
      }
    } catch {
      // Silencioso caso cancelado
    }
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    const formattedUsername = username.trim()
      ? username.trim().startsWith('@')
        ? username.trim()
        : `@${username.trim()}`
      : user.username;

    await updateProfile({
      name: name.trim() || user.name,
      phone: phone.trim(),
      email: email.trim() || user.email,
      username: formattedUsername,
      avatarUrl,
    });
    showPopup({
      title: 'Perfil Atualizado!',
      message: 'Suas alterações de perfil foram salvas com sucesso.',
      icon: 'checkmark-circle-outline',
      buttons: [{ text: 'Ótimo', variant: 'primary' }],
    });
  };

  return (
    <AppBackground>
      <View style={styles.safeArea}>
        {/* Topo Vermelho Expansível */}
        <GlobalHeader />

        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.contentContainer} onPress={Keyboard.dismiss}>
            {/* Título "Editar Perfil" centralizado 35px abaixo do topo (Anexo 1) */}
            <View style={styles.topHeader}>
              <Text style={styles.screenTitle}>Editar Perfil</Text>
            </View>

            {/* Avatar circular proporcional ao Figma (88x88) com badge de câmera */}
            <View style={styles.avatarSection}>
              <View style={styles.avatarContainer}>
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={[styles.visitorAvatarLarge, styles.emptyUserAvatarLarge]}>
                    <Ionicons name="person" size={40} color={COLORS.textSecondary} />
                  </View>
                )}
                <TouchableOpacity
                  style={styles.cameraBadgeButton}
                  activeOpacity={0.85}
                  onPress={handlePickAvatar}
                >
                  <Ionicons name="camera-outline" size={15} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Card Agrupado de Dados mais compacto para caber sem scroll (Anexo 1) */}
            <View style={styles.groupedCard}>
              {/* Linha 1: Nome */}
              <View style={styles.cardRow}>
                <Text style={styles.rowLabel}>Nome</Text>
                <TextInput
                  style={styles.rowInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="Seu nome (opcional)"
                  placeholderTextColor={COLORS.placeholder}
                  selectionColor={COLORS.primary}
                />
              </View>

              <View style={styles.divider} />

              {/* Linha 2: Telefone */}
              <View style={styles.cardRow}>
                <Text style={styles.rowLabel}>Telefone</Text>
                <TextInput
                  style={styles.rowInput}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="Opcional"
                  placeholderTextColor={COLORS.placeholder}
                  selectionColor={COLORS.primary}
                />
              </View>

              <View style={styles.divider} />

              {/* Linha 3: Email */}
              <View style={styles.cardRow}>
                <Text style={styles.rowLabel}>Email</Text>
                <TextInput
                  style={styles.rowInput}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Opcional"
                  placeholderTextColor={COLORS.placeholder}
                  selectionColor={COLORS.primary}
                />
              </View>

              <View style={styles.divider} />

              {/* Linha 4: Username */}
              <View style={styles.cardRow}>
                <Text style={styles.rowLabel}>Username</Text>
                <TextInput
                  style={styles.rowInput}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  placeholder="@seunome (opcional)"
                  placeholderTextColor={COLORS.placeholder}
                  selectionColor={COLORS.primary}
                />
              </View>
            </View>

            {/* Botão Principal: Salvar alteração */}
            <TouchableOpacity
              style={styles.saveButton}
              activeOpacity={0.85}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Salvar alteração</Text>
            </TouchableOpacity>
          </Pressable>
        </KeyboardAvoidingView>
      </View>
    </AppBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  flexOne: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 35,
    paddingBottom: SPACING.bottomTabPadding,
  },
  topHeader: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  screenTitle: {
    color: COLORS.textPrimary,
    fontSize: 15.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    width: 88,
    height: 88,
    position: 'relative',
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#26262B',
  },
  visitorAvatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#26262B',
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyUserAvatarLarge: {
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1.5,
  },
  cameraBadgeButton: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4,
  },
  groupedCard: {
    width: '100%',
    backgroundColor: 'rgba(38, 38, 43, 0.9)',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 18,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 46,
  },
  rowLabel: {
    color: COLORS.textPrimary,
    fontSize: 12.5,
    fontWeight: '400',
    marginRight: 16,
  },
  rowInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 12.5,
    fontWeight: '400',
    textAlign: 'right',
    paddingVertical: 0,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  saveButton: {
    width: '100%',
    height: 44,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
