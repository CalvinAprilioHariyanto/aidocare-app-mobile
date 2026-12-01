/**
 * Aido Care design tokens. Mirrors the web app (aido-care/src/styles/index.css):
 * one teal accent, slate neutrals, Plus Jakarta Sans, hairline borders and no drop shadows.
 */
export const colors = {
  primary: '#0f766e',
  primary50: '#f0fdfa',
  primary100: '#ccfbf1',
  primary200: '#99f6e4',
  primary300: '#5eead4',
  primary500: '#14b8a6',
  primary700: '#0f766e',
  primary800: '#115e59',
  primary900: '#134e4a',

  background: '#f8fafc',
  surface: '#ffffff',
  surfaceMuted: '#f1f5f9',
  surfaceMint: '#f0fdfa',

  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#64748b',
  textPlaceholder: '#94a3b8',
  textInverse: '#ffffff',

  border: '#e2e8f0',
  borderStrong: '#cbd5e1',

  red50: '#fef2f2',
  red200: '#fecaca',
  red600: '#dc2626',
  red700: '#b91c1c',
  red800: '#991b1b',
  amber50: '#fffbeb',
  amber500: '#f59e0b',
  amber700: '#b45309',
  slate100: '#f1f5f9',
  slate400: '#94a3b8',
  slate600: '#475569',
  slate900: '#0f172a',
  blue50: '#eff6ff',
  blue500: '#3b82f6',
  blue700: '#1d4ed8',
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;
