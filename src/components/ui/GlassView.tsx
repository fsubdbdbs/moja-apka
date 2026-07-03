/**
 * Frosted-glass surface — the signature Helios material.
 *
 * iOS: a real BlurView + translucent fill. Android: the fill is near-opaque
 * (BlurView there is unreliable), so we skip the BlurView entirely — it was
 * invisible behind the fill and only burned GPU/battery.
 *
 * The fill + border colors are driven by the theme `progress` shared value
 * (0 = light, 1 = dark), so every glass surface crossfades smoothly during the
 * Light/Dark transition instead of snapping.
 */
import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle } from 'react-native-reanimated';

import { darkTheme, lightTheme, radius as radii, useThemeContext } from '@/theme';

export interface GlassViewProps extends ViewProps {
  /** Corner radius token. */
  rounded?: keyof typeof radii;
  /** Stronger fill for elevated surfaces (FAB, sheets, modals). */
  elevated?: boolean;
  /** Add the soft colored drop shadow. */
  floating?: boolean;
  intensity?: number;
}

const IS_ANDROID = Platform.OS === 'android';

function fillFor(theme: typeof lightTheme, elevated: boolean): string {
  if (IS_ANDROID) return theme.glass.androidFill;
  return elevated ? theme.glass.fillStrong : theme.glass.fill;
}

export function GlassView({
  rounded = 'lg',
  elevated = false,
  floating = false,
  intensity,
  style,
  children,
  ...rest
}: GlassViewProps) {
  const { theme, progress } = useThemeContext();
  const borderRadius = radii[rounded];

  const shadowStyle: ViewStyle = floating
    ? {
        shadowColor: theme.shadow.color,
        shadowOpacity: theme.shadow.opacity,
        shadowRadius: theme.shadow.radius,
        shadowOffset: { width: 0, height: theme.shadow.offsetY },
        elevation: 12,
      }
    : {};

  // Split the caller's style: LAYOUT props (flex/size/margins) belong on the
  // outer shadow view so cards size correctly in a row; everything else (padding,
  // gap, background) belongs INSIDE the clip so it pads the content within the
  // glass instead of shrinking the glass away from the card edges.
  const flat = StyleSheet.flatten(style) ?? {};
  const {
    flex,
    flexGrow,
    flexShrink,
    flexBasis,
    alignSelf,
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginHorizontal,
    marginVertical,
    ...inner
  } = flat as ViewStyle;
  const outerLayout: ViewStyle = {
    flex,
    flexGrow,
    flexShrink,
    flexBasis,
    alignSelf,
    width,
    height,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginHorizontal,
    marginVertical,
  };

  const lightFill = fillFor(lightTheme, elevated);
  const darkFill = fillFor(darkTheme, elevated);

  const surfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [lightFill, darkFill]),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [lightTheme.glass.border, darkTheme.glass.border]
    ),
  }), [lightFill, darkFill]);

  return (
    <View style={[{ borderRadius }, shadowStyle, outerLayout]} {...rest}>
      <View style={[styles.clip, { borderRadius, flex: 1 }]}>
        {!IS_ANDROID ? (
          <BlurView
            tint={theme.glass.blurTint}
            intensity={intensity ?? theme.glass.intensity}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderWidth: StyleSheet.hairlineWidth * 2, borderRadius },
            surfaceStyle,
          ]}
        />
        {/* Content wrapper carries padding/gap/flex-direction so the glass fills
            the whole card while the content stays properly inset. */}
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
});
