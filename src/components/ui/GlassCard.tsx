/**
 * Clickable glass card — the backbone of the "no static widgets" philosophy.
 * Every dashboard tile is a GlassCard that bounces on press and (typically)
 * opens a deep-dive bottom sheet. When `onPress` is omitted it renders as a
 * plain static surface.
 */
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/components/motion/usePressScale';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing } from '@/theme';
import { GlassView, type GlassViewProps } from './GlassView';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface GlassCardProps extends Omit<GlassViewProps, 'children'> {
  onPress?: () => void;
  disabled?: boolean;
  padded?: boolean;
  contentStyle?: ViewStyle;
  children?: React.ReactNode;
}

export function GlassCard({
  onPress,
  disabled,
  padded = true,
  rounded = 'lg',
  floating = true,
  contentStyle,
  style,
  children,
  ...rest
}: GlassCardProps) {
  const { onPressIn, onPressOut, animatedStyle } = usePressScale();

  // Layout style (flex, width, margins) must live on the OUTER wrapper so cards
  // in a row split evenly and stretch to equal heights; the GlassView fills it.
  const inner = (
    <GlassView rounded={rounded} floating={floating} style={{ flex: 1 }} {...rest}>
      <View
        style={[padded && { padding: spacing.lg }, contentStyle]}
        pointerEvents={onPress ? 'box-none' : 'auto'}
      >
        {children}
      </View>
    </GlassView>
  );

  if (!onPress) {
    return <View style={[{ borderRadius: radii[rounded] }, style]}>{inner}</View>;
  }

  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={() => {
        haptics.light();
        onPress();
      }}
      style={[animatedStyle, { borderRadius: radii[rounded] }, style, disabled && styles.disabled]}
    >
      {inner}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
});
