// State Store (Zustand) - for theme preference
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeStore {
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    loadTheme: () => Promise<void>;
}

const THEME_KEY = 'theme_mode';

export const useThemeStore = create<ThemeStore>((set) => ({
    themeMode: 'system',

    setThemeMode: async (mode: ThemeMode) => {
        set({ themeMode: mode });
        await AsyncStorage.setItem(THEME_KEY, mode);
    },

    loadTheme: async () => {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (saved) {
            set({ themeMode: saved as ThemeMode });
        }
    },
}));

// Hook to get actual theme based on mode and system preference
export const useActualTheme = () => {
    const { themeMode } = useThemeStore();
    const systemColorScheme = useColorScheme();

    if (themeMode === 'system') {
        return systemColorScheme === 'dark' ? 'dark' : 'light';
    }
    return themeMode;
};
