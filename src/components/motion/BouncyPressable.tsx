/**
 * The app-wide touch physics: every tappable surface presses in with the same
 * satisfying spring and gives a light haptic tick. Wraps Pressable so rows,
 * chips, tiles and toggles all share one feel (GlassCard/PillButton have their
 * own variants of the same spring).
 */
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import { usePressScale } from './usePressScale';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Haptic = 'selection' | 'light' | 'medium' | 'none';

export interface BouncyPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Pressed-in scale (default 0.97 — subtle for rows/chips). */
  pressedScale?: number;
  haptic?: Haptic;
}

export function BouncyPressable({
  style,
  pressedScale = 0.97,
  haptic = 'selection',
  onPress,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: BouncyPressableProps) {
  const scale = usePressScale(pressedScale);

  return (
    <AnimatedPressable
      onPressIn={(e) => {
        scale.onPressIn();
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.onPressOut();
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic !== 'none') haptics[haptic]();
        onPress?.(e);
      }}
      style={[scale.animatedStyle, style]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}
