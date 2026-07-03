/**
 * Themed typography primitive. Rounded, soft, e-wallet feel.
 *
 * Colors are driven by the theme `progress` shared value, so all text
 * crossfades smoothly during the Light/Dark transition. An explicit `color`
 * in `style` (e.g. UV category colors) opts out and always wins.
 */
import {
  StyleSheet,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { darkTheme, fontSize, lightTheme, useThemeContext, type AppTheme } from '@/theme';

type Variant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subtitle'
  | 'body'
  | 'label'
  | 'caption';

const VARIANTS: Record<
  Variant,
  { size: number; weight: TextStyle['fontWeight']; lineHeight: number }
> = {
  display: { size: fontSize['4xl'], weight: '800', lineHeight: fontSize['4xl'] * 1.1 },
  title: { size: fontSize['3xl'], weight: '800', lineHeight: fontSize['3xl'] * 1.15 },
  heading: { size: fontSize['xl'], weight: '700', lineHeight: fontSize['xl'] * 1.25 },
  subtitle: { size: fontSize.lg, weight: '600', lineHeight: fontSize.lg * 1.3 },
  body: { size: fontSize.base, weight: '500', lineHeight: fontSize.base * 1.45 },
  label: { size: fontSize.sm, weight: '600', lineHeight: fontSize.sm * 1.3 },
  caption: { size: fontSize.xs, weight: '500', lineHeight: fontSize.xs * 1.4 },
};

type Tone = 'primary' | 'secondary' | 'accent' | 'danger' | 'inverse';

export interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: Tone;
}

function toneColor(theme: AppTheme, tone: Tone): string {
  switch (tone) {
    case 'secondary':
      return theme.colors.textSecondary;
    case 'accent':
      return theme.colors.accent;
    case 'danger':
      return theme.colors.danger;
    case 'inverse':
      return theme.colors.textInverse;
    default:
      return theme.colors.text;
  }
}

export function Text({
  variant = 'body',
  color = 'primary',
  style,
  ...rest
}: TextProps) {
  const { progress } = useThemeContext();
  const v = VARIANTS[variant];

  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const hasCustomColor = flat?.color != null;
  const lightColor = toneColor(lightTheme, color);
  const darkColor = toneColor(darkTheme, color);

  const animatedColor = useAnimatedStyle(() => {
    if (hasCustomColor) return {};
    return {
      color: interpolateColor(progress.value, [0, 1], [lightColor, darkColor]),
    };
  }, [hasCustomColor, lightColor, darkColor]);

  return (
    <Animated.Text
      style={[
        {
          fontSize: v.size,
          fontWeight: v.weight,
          lineHeight: v.lineHeight,
        },
        animatedColor,
        style,
      ]}
      {...rest}
    />
  );
}
