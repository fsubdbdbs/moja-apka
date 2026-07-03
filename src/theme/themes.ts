/**
 * Semantic themes — map raw tokens to roles the UI consumes. Two themes:
 * `light` (frosted pastel) and `dark` (OLED midnight). Every color the app
 * renders comes from here so the Light/Dark switch (Module 9) is total.
 */
import { gradients, palette, type GradientStops } from './tokens';

export type ColorSchemeName = 'light' | 'dark';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppTheme {
  scheme: ColorSchemeName;
  colors: {
    /** Base gradient painted behind everything. */
    backgroundGradient: GradientStops;
    /** Flat fallback background (status bar, edges). */
    background: string;
    text: string;
    textSecondary: string;
    textInverse: string;
    primary: string;
    accent: string;
    sun: string;
    danger: string;
    success: string;
  };
  /** Glassmorphism recipe for BlurView-backed surfaces. */
  glass: {
    /** expo-blur tint. */
    blurTint: 'light' | 'dark' | 'default';
    /** Blur intensity 0..100. */
    intensity: number;
    /** Overlay fill on top of the blur. */
    fill: string;
    /** Hairline border for the frosted edge. */
    border: string;
    /** Elevated variant (FAB, sheets). */
    fillStrong: string;
    /** Near-opaque fallback fill for Android, where BlurView can be transparent. */
    androidFill: string;
    /** Solid background for bottom sheets (legible over any content). */
    sheet: string;
  };
  /** Soft, colorful drop shadow (iOS) — muted in dark mode. */
  shadow: {
    color: string;
    opacity: number;
    radius: number;
    offsetY: number;
  };
  gradients: typeof gradients;
}

export const lightTheme: AppTheme = {
  scheme: 'light',
  colors: {
    backgroundGradient: ['#FDF2FF', '#EAF2FF', '#FFF1E6'],
    background: '#F8F6FF',
    text: '#1A1524',
    textSecondary: '#5B5670',
    textInverse: '#FFFFFF',
    primary: palette.violet,
    accent: palette.warmOrange,
    sun: palette.sun,
    danger: palette.danger,
    success: palette.success,
  },
  glass: {
    blurTint: 'light',
    intensity: 45,
    fill: 'rgba(255,255,255,0.55)',
    fillStrong: 'rgba(255,255,255,0.78)',
    border: 'rgba(255,255,255,0.65)',
    androidFill: 'rgba(255,255,255,0.9)',
    sheet: 'rgba(250,249,255,0.98)',
  },
  shadow: {
    color: palette.violet,
    opacity: 0.16,
    radius: 24,
    offsetY: 12,
  },
  gradients,
};

export const darkTheme: AppTheme = {
  scheme: 'dark',
  colors: {
    backgroundGradient: ['#05060A', '#0A1020', '#0B0714'],
    background: '#05060A',
    text: '#F5F3FF',
    textSecondary: '#A7A2B8',
    textInverse: '#0B0714',
    primary: palette.violetSoft,
    accent: palette.peach,
    sun: '#FFD36B',
    danger: '#F87171',
    success: '#4ADE80',
  },
  glass: {
    blurTint: 'dark',
    intensity: 55,
    fill: 'rgba(255,255,255,0.06)',
    fillStrong: 'rgba(255,255,255,0.12)',
    border: 'rgba(255,255,255,0.14)',
    androidFill: 'rgba(26,24,34,0.92)',
    sheet: 'rgba(16,16,20,0.98)',
  },
  shadow: {
    color: '#000000',
    opacity: 0.55,
    radius: 28,
    offsetY: 14,
  },
  gradients,
};

export const themes: Record<ColorSchemeName, AppTheme> = {
  light: lightTheme,
  dark: darkTheme,
};
