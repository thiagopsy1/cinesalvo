import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { TmdbLogo } from './TmdbLogo';
import { COLORS } from '../theme/colors';

/** Créditos exigidos pelos termos de uso da API do TMDB. */
export const TmdbCredit: React.FC = () => {
  return (
    <TouchableOpacity
      style={styles.tmdbCredit}
      activeOpacity={0.75}
      onPress={() => Linking.openURL('https://www.themoviedb.org').catch(() => {})}
    >
      <TmdbLogo width={96} style={styles.tmdbCreditLogo} />
      <Text style={styles.tmdbCreditTitle}>Dados de filmes e séries: TMDB</Text>
      <Text style={styles.tmdbCreditText}>
        Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tmdbCredit: {
    marginTop: 28,
    alignItems: 'center',
    gap: 4,
  },
  tmdbCreditLogo: {
    marginBottom: 6,
  },
  tmdbCreditTitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  tmdbCreditText: {
    color: COLORS.placeholder,
    fontSize: 11,
    lineHeight: 15,
    textAlign: 'center',
  },
});
