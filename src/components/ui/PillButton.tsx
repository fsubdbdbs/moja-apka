/** Pill-shaped, bouncy, haptic button. Primary = signature gradient. */
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { usePressScale } from '@/components/motion/usePressScale';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme, type GradientStops } from '@/theme';
import { Text } from './Text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export interface PillButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  gradient?: GradientStops;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

const HEIGHTS: Record<Size, number> = { sm: 40, md: 52, lg: 60 };

export function PillButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  gradient,
  loading = false,
  disabled = false,
  fullWidth = true,
  icon,
  style,
}: PillButtonProps) {
  const theme = useTheme();
  const { onPressIn, onPressOut, animatedStyle } = usePressScale(0.95);
  const height = HEIGHTS[size];
  const isDisabled = disabled || loading;

  const base: ViewStyle = {
    height,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    width: fullWidth ? '100%' : undefined,
  };

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? 'inverse'
      : variant === 'ghost'
        ? 'secondary'
        : 'primary';

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={theme.colors.textInverse} />
      ) : (
        <>
          {icon}
          <Text variant="subtitle" color={textColor}>
            {label}
          </Text>
        </>
      )}
    </>
  );

  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={isDisabled}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={() => {
        haptics.medium();
        onPress?.();
      }}
      style={[animatedStyle, isDisabled && styles.disabled, style]}
    >
      {variant === 'primary' || variant === 'danger' ? (
        <LinearGradient
          colors={
            variant === 'danger'
              ? ([theme.colors.danger, '#B91C1C'] as GradientStops)
              : (gradient ?? theme.gradients.sunset)
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={base}
        >
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            base,
            {
              backgroundColor:
                variant === 'ghost' ? 'transparent' : theme.glass.fillStrong,
              borderWidth: variant === 'secondary' ? StyleSheet.hairlineWidth * 2 : 0,
              borderColor: theme.glass.border,
            },
          ]}
        >
          {content}
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.45 },
});
