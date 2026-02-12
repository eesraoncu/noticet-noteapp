// Premium AI-First Theme System
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// AI-inspired gradient colors
export const gradients = {
  ai: {
    light: ['#8B5CF6', '#EC4899'], // Purple to Pink
    dark: ['#A78BFA', '#F472B6'],
  },
  success: {
    light: ['#10B981', '#3B82F6'], // Green to Blue
    dark: ['#34D399', '#60A5FA'],
  },
  neutral: {
    light: ['#6B7280', '#9CA3AF'],
    dark: ['#9CA3AF', '#D1D5DB'],
  },
};

// Premium shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#8B5CF6',
    primaryContainer: '#F3E8FF',
    secondary: '#EC4899',
    secondaryContainer: '#FCE7F3',
    tertiary: '#3B82F6',
    tertiaryContainer: '#DBEAFE',
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceVariant: '#F5F5F5',
    surfaceDisabled: '#E5E5E5',
    error: '#EF4444',
    errorContainer: '#FEE2E2',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#4C1D95',
    onSecondary: '#FFFFFF',
    onBackground: '#171717',
    onSurface: '#171717',
    onSurfaceVariant: '#525252',
    outline: '#E5E5E7',
    outlineVariant: '#F5F5F5',
    inverseSurface: '#262626',
    inverseOnSurface: '#FAFAFA',
    inversePrimary: '#A78BFA',
    // AI-specific colors
    aiAccent: '#8B5CF6',
    aiGlow: 'rgba(139, 92, 246, 0.15)',
    success: '#10B981',
    warning: '#F59E0B',
    info: '#3B82F6',
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#A78BFA',
    primaryContainer: '#5B21B6',
    secondary: '#F472B6',
    secondaryContainer: '#9D174D',
    tertiary: '#60A5FA',
    tertiaryContainer: '#1E40AF',
    background: '#0A0A0A',
    surface: '#171717',
    surfaceVariant: '#262626',
    surfaceDisabled: '#404040',
    error: '#F87171',
    errorContainer: '#7F1D1D',
    onPrimary: '#1F2937',
    onPrimaryContainer: '#E9D5FF',
    onSecondary: '#1F2937',
    onBackground: '#FAFAFA',
    onSurface: '#FAFAFA',
    onSurfaceVariant: '#A3A3A3',
    outline: '#404040',
    outlineVariant: '#262626',
    inverseSurface: '#E5E5E5',
    inverseOnSurface: '#171717',
    inversePrimary: '#7C3AED',
    // AI-specific colors
    aiAccent: '#A78BFA',
    aiGlow: 'rgba(167, 139, 250, 0.2)',
    success: '#34D399',
    warning: '#FBBF24',
    info: '#60A5FA',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  full: 9999,
};

export const typography = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Animation timings
export const animations = {
  fast: 200,
  normal: 300,
  slow: 500,
};

// Tag colors (for smart categorization)
export const tagColors = {
  purple: { bg: '#F3E8FF', text: '#7C3AED', border: '#C4B5FD' },
  pink: { bg: '#FCE7F3', text: '#DB2777', border: '#F9A8D4' },
  blue: { bg: '#DBEAFE', text: '#2563EB', border: '#93C5FD' },
  green: { bg: '#D1FAE5', text: '#059669', border: '#6EE7B7' },
  yellow: { bg: '#FEF3C7', text: '#D97706', border: '#FCD34D' },
  red: { bg: '#FEE2E2', text: '#DC2626', border: '#FCA5A5' },
  gray: { bg: '#F3F4F6', text: '#4B5563', border: '#D1D5DB' },
};

export const tagColorsDark = {
  purple: { bg: '#5B21B6', text: '#E9D5FF', border: '#7C3AED' },
  pink: { bg: '#9D174D', text: '#FBCFE8', border: '#DB2777' },
  blue: { bg: '#1E40AF', text: '#DBEAFE', border: '#3B82F6' },
  green: { bg: '#065F46', text: '#D1FAE5', border: '#10B981' },
  yellow: { bg: '#92400E', text: '#FEF3C7', border: '#F59E0B' },
  red: { bg: '#7F1D1D', text: '#FEE2E2', border: '#EF4444' },
  gray: { bg: '#374151', text: '#E5E7EB', border: '#6B7280' },
};

// Helper to get tag color by index
export const getTagColor = (index: number, isDark: boolean) => {
  const colors = isDark ? tagColorsDark : tagColors;
  const colorKeys = Object.keys(colors);
  const colorKey = colorKeys[index % colorKeys.length];
  return colors[colorKey as keyof typeof colors];
};
