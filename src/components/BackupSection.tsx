import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './AnimatedPressable';
import { useApp } from '../context/AppContext';
import { BackupData, BackupError, exportBackupFile, pickBackupFile } from '../services/backup';
import { COLORS, RADIUS } from '../theme/colors';

/** A lista fica só no aparelho, então dá para salvar e restaurar em um arquivo. */
export const BackupSection: React.FC = () => {
  const { showPopup, watchlist, buildBackup, restoreBackup } = useApp();

  const showBackupError = (title: string, error: unknown) => {
    showPopup({
      title,
      message:
        error instanceof BackupError ? error.message : 'Algo deu errado. Tente novamente.',
      icon: 'alert-circle-outline',
    });
  };

  const handleExportBackup = async () => {
    if (watchlist.length === 0) {
      showPopup({
        title: 'Lista vazia',
        message: 'Adicione filmes ou séries à sua lista antes de fazer um backup.',
        icon: 'albums-outline',
      });
      return;
    }
    try {
      await exportBackupFile(buildBackup());
      if (Platform.OS === 'web') {
        showPopup({
          variant: 'success',
          title: 'Backup salvo',
          message: 'O arquivo do backup foi baixado. Guarde-o para restaurar sua lista depois.',
          icon: 'checkmark-circle-outline',
          buttons: [{ text: 'Pronto', variant: 'primary' }],
        });
      }
    } catch (error) {
      showBackupError('Erro ao exportar', error);
    }
  };

  const applyBackup = async (data: BackupData, mode: 'merge' | 'replace') => {
    try {
      const added = await restoreBackup(data, mode);
      const message =
        mode === 'replace'
          ? `Sua lista foi substituída pelo backup (${added} ${added === 1 ? 'título' : 'títulos'}).`
          : added === 0
            ? 'Todos os títulos do backup já estavam na sua lista.'
            : `${added} ${added === 1 ? 'título foi adicionado' : 'títulos foram adicionados'} à sua lista.`;
      showPopup({
        variant: 'success',
        title: 'Backup importado',
        message,
        icon: 'checkmark-circle-outline',
        buttons: [{ text: 'Pronto', variant: 'primary' }],
      });
    } catch (error) {
      showBackupError('Erro ao importar', error);
    }
  };

  const handleImportBackup = async () => {
    let data: BackupData | null;
    try {
      data = await pickBackupFile();
    } catch (error) {
      showBackupError('Erro ao importar', error);
      return;
    }
    if (!data) return;

    const total = data.watchlist.length;
    if (total === 0) {
      showPopup({
        title: 'Backup vazio',
        message: 'Este backup não tem nenhum filme ou série.',
        icon: 'albums-outline',
      });
      return;
    }

    const backup = data;
    showPopup({
      title: 'Importar backup',
      message: `O backup tem ${total} ${total === 1 ? 'título' : 'títulos'}. Juntar com a sua lista atual ou substituir tudo pelo backup?`,
      icon: 'cloud-download-outline',
      buttons: [
        { text: 'Juntar com a minha lista', variant: 'primary', onPress: () => applyBackup(backup, 'merge') },
        { text: 'Substituir tudo', variant: 'danger', onPress: () => applyBackup(backup, 'replace') },
        { text: 'Cancelar', variant: 'outline' },
      ],
    });
  };

  return (
    <View style={styles.backupSection}>
      <Text style={styles.backupTitle}>Backup da lista</Text>
      <View style={styles.backupButtons}>
        <AnimatedPressable
          style={styles.backupButton}
          containerStyle={styles.backupButtonContainer}
          scaleTo={0.96}
          onPress={handleExportBackup}
        >
          <Ionicons name="cloud-upload-outline" size={18} color={COLORS.white} />
          <Text style={styles.backupButtonText}>Exportar</Text>
        </AnimatedPressable>
        <AnimatedPressable
          style={styles.backupButton}
          containerStyle={styles.backupButtonContainer}
          scaleTo={0.96}
          onPress={handleImportBackup}
        >
          <Ionicons name="cloud-download-outline" size={18} color={COLORS.white} />
          <Text style={styles.backupButtonText}>Importar</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  backupSection: {
    width: '100%',
    marginTop: 28,
    gap: 10,
  },
  backupTitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  backupButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  backupButtonContainer: {
    flex: 1,
  },
  backupButton: {
    width: '100%',
    height: 46,
    backgroundColor: '#333333',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: '#4A4A4A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backupButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
});
