import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { nativeService } from '../services/nativeService';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  initTheme: () => void;
}

const getSystemDarkPreference = () => {
  return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const applyDarkClass = (dark: boolean) => {
  if (typeof document !== 'undefined') {
    if (dark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      isDark: true,

      setTheme: (theme) => {
        const dark = theme === 'system' ? getSystemDarkPreference() : theme === 'dark';
        applyDarkClass(dark);
        set({ theme, isDark: dark });
        nativeService.hapticImpact('light');
      },

      toggleTheme: () => {
        const current = get().theme;
        const nextTheme: ThemeMode = current === 'dark' ? 'light' : 'dark';
        get().setTheme(nextTheme);
      },

      initTheme: () => {
        const current = get().theme;
        const dark = current === 'system' ? getSystemDarkPreference() : current === 'dark';
        applyDarkClass(dark);
        set({ isDark: dark });
      },
    }),
    {
      name: 'homage-theme-storage',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const dark = state.theme === 'system' ? getSystemDarkPreference() : state.theme === 'dark';
          applyDarkClass(dark);
          state.isDark = dark;
        }
      },
    }
  )
);
