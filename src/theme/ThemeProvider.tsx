/**
 * Module 9 — Dynamic Theme Switcher (foundation).
 *
 * Holds the theme mode ('light' | 'dark' | 'system'), resolves it against the
 * device scheme, persists the choice, keeps NativeWind in sync, and exposes a
 * Reanimated `progress` shared value (0 = light, 1 = dark) that every animated
 * surface uses to crossfade smoothly when the theme changes.
 */
import { colorScheme as nativewindColorScheme } from 'nativewind';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Appearance } from 'react-native';
import {
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { kv, StorageKeys } from '@/lib/storage/kv';
import { motion } from './tokens';
import {
  themes,
  type AppTheme,
  type ColorSchemeName,
  type ThemeMode,
} from './themes';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  scheme: ColorSchemeName;
  /** 0 = light, 1 = dark. Animated on theme change. */
  progress: SharedValue<number>;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveScheme(mode: ThemeMode): ColorSchemeName {
  if (mode === 'system') {
    return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  }
  return mode;
}

function readInitialMode(): ThemeMode {
  const stored = kv.getString(StorageKeys.themeMode);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readInitialMode);
  const [systemScheme, setSystemScheme] = useState<ColorSchemeName>(
    Appearance.getColorScheme() === 'dark' ? 'dark' : 'light'
  );

  const scheme = mode === 'system' ? systemScheme : mode;
  const progress = useSharedValue(scheme === 'dark' ? 1 : 0);

  // Keep NativeWind's `dark:` variant + the animation driver aligned.
  useEffect(() => {
    nativewindColorScheme.set(mode);
    progress.value = withTiming(scheme === 'dark' ? 1 : 0, {
      duration: motion.duration.theme,
    });
  }, [mode, scheme, progress]);

  // React to OS light/dark changes while in 'system' mode.
  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme === 'dark' ? 'dark' : 'light');
    });
    return () => sub.remove();
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    kv.set(StorageKeys.themeMode, next);
    setModeState(next);
  }, []);

  const toggle = useCallback(() => {
    setModeState((prev) => {
      const nextScheme = resolveScheme(prev) === 'dark' ? 'light' : 'dark';
      kv.set(StorageKeys.themeMode, nextScheme);
      return nextScheme;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: themes[scheme], mode, scheme, progress, setMode, toggle }),
    [scheme, mode, progress, setMode, toggle]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeContext must be used within <ThemeProvider>');
  }
  return ctx;
}
