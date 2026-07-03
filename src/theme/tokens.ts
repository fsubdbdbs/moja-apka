/**
 * Helios design tokens — the single source of truth for the visual language.
 *
 * Aesthetic: premium e-wallet. Light = frosted-white glassmorphism over soft
 * pastel gradients (violet / peach / soft-blue / warm-orange). Dark = OLED black
 * & midnight blue with dark translucent glass and glowing neon-pastel accents.
 *
 * These values are mirrored as CSS variables in src/global.css so NativeWind
 * `dark:` utilities and the imperative theme (animations, gradients, glass) agree.
 */

export const radius = {
  xs: 10,
  sm: 14,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999,
} as const;

export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
  '3xl': 34,
  '4xl': 44,
  '5xl': 56,
} as const;

/** Motion tokens — everything in Helios animates on these curves. */
export const motion = {
  duration: {
    instant: 120,
    fast: 200,
    base: 320,
    slow: 480,
    theme: 520, // light/dark crossfade
  },
  /** Reanimated spring presets. */
  spring: {
    press: { damping: 15, stiffness: 320, mass: 0.6 },
    bouncy: { damping: 12, stiffness: 180, mass: 0.9 },
    gentle: { damping: 20, stiffness: 140, mass: 1 },
  },
} as const;

/** Raw brand palette (theme-independent). */
export const palette = {
  violet: '#7C3AED',
  violetSoft: '#A78BFA',
  peach: '#FF9E7D',
  softBlue: '#6EC1FF',
  warmOrange: '#FF8A3D',
  sun: '#FFC24B',
  sunDeep: '#FF7A45',
  neon: '#7CF5FF',
  pink: '#FF5F9E',
  danger: '#EF4444',
  success: '#22C55E',
  white: '#FFFFFF',
  black: '#05060A',
} as const;

export type GradientStops = readonly [string, string, ...string[]];

/** Semantic signature gradients used across buttons, the FAB and hero cards. */
export const gradients = {
  sunset: ['#FFC24B', '#FF7A45', '#FF5F9E'] as GradientStops, // primary / sun / tanning
  aurora: ['#7C3AED', '#6EC1FF'] as GradientStops, // brand
  peachy: ['#FF9E7D', '#FFC24B'] as GradientStops,
  ocean: ['#6EC1FF', '#7C3AED'] as GradientStops,
} as const;

export type SkinTone =
  | 'type1'
  | 'type2'
  | 'type3'
  | 'type4'
  | 'type5'
  | 'type6';
