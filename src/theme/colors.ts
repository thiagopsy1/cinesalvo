export const COLORS = {
  // Fundo Principal das Telas (Azul noturno profundo alinhado ao Fundo.png)
  background: '#070918',

  // Superfícies escuras translúcidas (Cards de categoria, containers, modais)
  surface: '#121528',
  surfaceBorder: '#232742',

  // Superfície secundária
  surfaceSecondary: '#1B1E32',

  // Campos das telas de Auth (Login, Cadastro, Senha, Username): fundo #161616 a 50% e texto #B2B2B2
  inputLight: 'rgba(22, 22, 22, 0.5)',
  inputLightBorder: 'rgba(255, 255, 255, 0.06)',
  inputLightText: '#B2B2B2',
  inputLightIcon: '#B2B2B2',
  inputLightPlaceholder: '#B2B2B2',

  // Bottom Tab Bar & Topo Vermelho
  tabBarBackground: '#F52E3D',
  tabBarBorder: 'transparent',
  tabBarActive: '#F52E3D',
  tabBarInactive: '#FFFFFF',

  // Cor Primária / Destaque (Vermelho CineSalvo)
  primary: '#F52E3D',
  primaryDark: '#D41E2C',
  primaryMuted: 'rgba(245, 46, 61, 0.16)',

  // Verde de Sucesso e Tag "Novo" no Catálogo
  success: '#34A853',
  badgeNewGreen: '#2EAD4B',

  // Tipografia
  textPrimary: '#FFFFFF',
  textSecondary: '#9CA3AF',
  placeholder: '#6B7280',

  // Utilitários
  black: '#000000',
  white: '#FFFFFF',
  danger: '#F52E3D',
  overlay: 'rgba(7, 9, 24, 0.85)',
  scrollbar: '#232742',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  bottomTabPadding: 100,
} as const;

export const RADIUS = {
  sm: 8,
  card: 12,
  posterLarge: 14,
  category: 14,
  input: 14,
  search: 16,
  banner: 16,
  trailer: 16,
  profileCard: 20,
  pill: 28,
  full: 9999,
} as const;

