/** @type {import('tailwindcss').Config} */
// NativeWind is used for layout/spacing/typography utilities. Colors are exposed
// as CSS variables (see src/global.css) so `dark:` variants + our TS theme tokens
// (src/theme/tokens.ts) stay in sync. darkMode: 'class' is driven imperatively by
// ThemeProvider via nativewind's `colorScheme.set()`.
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        text: 'rgb(var(--text) / <alpha-value>)',
        muted: 'rgb(var(--text-muted) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        sun: 'rgb(var(--sun) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        success: 'rgb(var(--success) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
      },
      borderRadius: {
        xs: '10px',
        sm: '14px',
        md: '18px',
        lg: '26px',
        xl: '34px',
        pill: '999px',
      },
      fontFamily: {
        rounded: 'var(--font-rounded)',
        sans: 'var(--font-display)',
      },
    },
  },
  plugins: [],
};
