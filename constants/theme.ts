import { Platform, ViewStyle } from 'react-native';

export const Palette = {
  // Primary Deep Forest Green Palette
  forest: '#134632',
  forestDark: '#0C3122',
  forestLight: '#1E6146',
  forestTint: '#EAF3EE',
  forestMuted: '#C5DDD0',
  emerald: '#1B7A53',

  // Apple-inspired Neutral Surfaces
  white: '#FFFFFF',
  background: '#F6F8F7',
  surfaceSecondary: '#EFF3F1',
  border: '#E2E8E5',
  borderStrong: '#CCD6D0',

  // Text Hierarchy
  textPrimary: '#0F1B15',
  textSecondary: '#47574F',
  textMuted: '#788880',
  textInverse: '#FFFFFF',

  // Semantic Accents
  gold: '#B87D14',
  goldTint: '#FDF6E7',
  danger: '#C53030',
  dangerTint: '#FDECEC',
  info: '#1D6FA5',
  infoTint: '#EAF4FB',
  success: '#1B7A53',
  successTint: '#E7F6EF',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const Radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const Typography = {
  display: {
    fontSize: 30,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
    lineHeight: 36,
    color: Palette.textPrimary,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
    lineHeight: 30,
    color: Palette.textPrimary,
  },
  h2: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
    lineHeight: 26,
    color: Palette.textPrimary,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: '500' as const,
    lineHeight: 22,
    color: Palette.textPrimary,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
    color: Palette.textSecondary,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.3,
    lineHeight: 14,
    color: Palette.textMuted,
  },
};

export const Shadows: Record<'card' | 'elevated' | 'subtle', ViewStyle> = {
  subtle: Platform.select({
    ios: {
      shadowColor: '#0A2218',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: {
      elevation: 1.5,
    },
    default: {
      shadowColor: '#0A2218',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: '#0A2218',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#0A2218',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
  }) as ViewStyle,
  elevated: Platform.select({
    ios: {
      shadowColor: '#0A2218',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
    android: {
      elevation: 6,
    },
    default: {
      shadowColor: '#0A2218',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.14,
      shadowRadius: 24,
    },
  }) as ViewStyle,
};
