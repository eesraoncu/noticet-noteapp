// Multi-Theme System for Noticet
import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

export type ThemeType = 'default' | 'dark' | 'vintage' | 'neon';

export interface AppTheme {
  id: ThemeType;
  name: string;
  description: string;
  gradient: readonly [string, string];
  colors: typeof MD3LightTheme.colors;
  illustration: {
    emoji: string;
    pattern: string;
    imageUrl?: string; // Optional: for custom images
  };
}

// Default Theme (Pink-Purple)
export const defaultTheme: AppTheme = {
  id: 'default',
  name: 'Default',
  description: 'Modern pink-purple gradient',
  gradient: ['#8B5CF6', '#EC4899'] as const,
  illustration: {
    emoji: '✨',
    pattern: 'sparkles',
    imageUrl: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=800&q=80', // Abstract gradient
  },
  colors: {
    ...MD3LightTheme.colors,
    primary: '#8B5CF6',
    primaryContainer: '#F3E8FF',
    secondary: '#EC4899',
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceVariant: '#F5F5F5',
    error: '#EF4444',
    onPrimary: '#FFFFFF',
    onBackground: '#171717',
    onSurface: '#171717',
    outline: '#E5E5E7',
  } as any,
};

// Dark Theme
export const darkTheme: AppTheme = {
  id: 'dark',
  name: 'Dark',
  description: 'Sleek dark mode',
  gradient: ['#1F2937', '#111827'] as const,
  illustration: {
    emoji: '🌙',
    pattern: 'night',
    imageUrl: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800&q=80', // Night sky
  },
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#A78BFA',
    primaryContainer: '#5B21B6',
    secondary: '#F472B6',
    background: '#0A0A0A',
    surface: '#171717',
    surfaceVariant: '#262626',
    error: '#F87171',
    onPrimary: '#1F2937',
    onBackground: '#FAFAFA',
    onSurface: '#FAFAFA',
    outline: '#404040',
  } as any,
};

// Vintage Theme
export const vintageTheme: AppTheme = {
  id: 'vintage',
  name: 'Vintage',
  description: 'Warm sepia tones',
  gradient: ['#92400E', '#78350F'] as const,
  illustration: {
    emoji: '📜',
    pattern: 'vintage',
    imageUrl: 'https://images.unsplash.com/photo-1495364141860-b0d03eccd065?w=800&q=80', // Vintage paper
  },
  colors: {
    ...MD3LightTheme.colors,
    primary: '#92400E',
    primaryContainer: '#FEF3C7',
    secondary: '#B45309',
    background: '#FFF7ED',
    surface: '#FFFBEB',
    surfaceVariant: '#FEF3C7',
    error: '#DC2626',
    onPrimary: '#FFFFFF',
    onBackground: '#451A03',
    onSurface: '#451A03',
    outline: '#D97706',
  } as any,
};

// Neon Theme
export const neonTheme: AppTheme = {
  id: 'neon',
  name: 'Neon',
  description: 'Vibrant neon accents',
  gradient: ['#0EA5E9', '#8B5CF6'] as const,
  illustration: {
    emoji: '⚡',
    pattern: 'electric',
    imageUrl: 'https://images.unsplash.com/photo-1614854262340-ab1ca7d079c7?w=800&q=80', // Neon lights
  },
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#0EA5E9',
    primaryContainer: '#0C4A6E',
    secondary: '#A855F7',
    background: '#0F172A',
    surface: '#1E293B',
    surfaceVariant: '#334155',
    error: '#F43F5E',
    onPrimary: '#FFFFFF',
    onBackground: '#F1F5F9',
    onSurface: '#F1F5F9',
    outline: '#64748B',
  } as any,
};

export const themes: Record<ThemeType, AppTheme> = {
  default: defaultTheme,
  dark: darkTheme,
  vintage: vintageTheme,
  neon: neonTheme,
};

export const themeList: AppTheme[] = [
  defaultTheme,
  darkTheme,
  vintageTheme,
  neonTheme,
];
