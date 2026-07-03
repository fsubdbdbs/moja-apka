/** Convenience hooks over the theme context. */
import { useThemeContext } from './ThemeProvider';
import type { AppTheme } from './themes';

/** The resolved theme object (colors, glass, gradients…). */
export function useTheme(): AppTheme {
  return useThemeContext().theme;
}

/** Theme controls for the switcher UI (Module 9). */
export function useThemeControls() {
  const { mode, scheme, setMode, toggle } = useThemeContext();
  return { mode, scheme, setMode, toggle };
}
