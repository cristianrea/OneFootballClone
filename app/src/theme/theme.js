// 🎨 Sistema de diseño SofaScore/365Scores para la app
export const COLORS = {
  // Primary palette - Sports Navy & Live Green
  primary: '#00D68F', // Verde SofaScore
  primaryDark: '#00B377',
  primaryLight: '#6ECB63',
  primaryGlow: 'rgba(0, 214, 143, 0.3)',

  // Accent - Sports Orange (for highlights)
  accent: '#FFB800', 
  accentDark: '#E5A600',
  accentLight: '#FFD93D',

  // Success / Warning / Error
  success: '#00D68F',
  warning: '#FFB800',
  error: '#FF3D71',

  // Backgrounds - Deep dark mode (SofaScore style)
  background: '#0E0D0D', // Fondo casi negro
  backgroundSecondary: '#1A1A1A', // Tarjetas
  backgroundTertiary: '#242424',
  card: '#1A1A1A',
  cardHover: '#242424',

  // Text
  text: '#FFFFFF',
  textSecondary: '#9E9E9E',
  textMuted: '#616161',
  textInverse: '#0E0D0D',

  // Borders
  border: 'rgba(255, 255, 255, 0.08)',
  borderLight: 'rgba(255, 255, 255, 0.04)',

  // Gradients
  gradientPrimary: ['#00D68F', '#00B377'],
  gradientAccent: ['#FFB800', '#FF8A00'],
  gradientDark: ['#0E0D0D', '#1A1A1A'],
  gradientMatch: ['rgba(0, 214, 143, 0.15)', 'transparent'],

  // Match Status
  live: '#00D68F',
  finished: '#9E9E9E',
  upcoming: '#FFB800',
};

export const FONTS = {
  thin: { fontWeight: '200' },
  light: { fontWeight: '300' },
  regular: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  semiBold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
  extraBold: { fontWeight: '800' },
};

export const SIZES = {
  // Font sizes
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,

  // Spacing
  spacing2: 2,
  spacing4: 4,
  spacing8: 8,
  spacing12: 12,
  spacing16: 16,
  spacing20: 20,
  spacing24: 24,
  spacing32: 32,
  spacing48: 48,

  // Border radius
  radiusSm: 4,
  radiusMd: 8,
  radiusLg: 12,
  radiusXl: 20,
  radiusFull: 999,

  // Shadows
  shadowSm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  shadowMd: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
};
