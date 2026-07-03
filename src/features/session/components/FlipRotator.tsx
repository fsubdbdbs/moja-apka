/**
 * Module 14 visual — shows which side to expose right now. The active segment
 * fills with the signature gradient and gently pulses. The heavy flip haptic is
 * fired by the session engine; this is the at-a-glance indicator.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components/ui';
import { radius as radii, spacing, useTheme } from '@/theme';

interface FlipRotatorProps {
  labels: string[];
  current: number;
  /** Big/bright variant for beach mode. */
  beach?: boolean;
}

export function FlipRotator({ labels, current, beach = false }: FlipRotatorProps) {
  const theme = useTheme();
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.06, { duration: 900 }), -1, true);
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' }}>
      {labels.map((label, i) => {
        const active = i === current;
        if (active) {
          return (
            <Animated.View key={i} style={pulseStyle}>
              <LinearGradient
                colors={theme.gradients.sunset}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  paddingHorizontal: beach ? spacing.xl : spacing.lg,
                  paddingVertical: beach ? spacing.md : spacing.sm,
                  borderRadius: radii.pill,
                }}
              >
                <Text
                  variant={beach ? 'heading' : 'subtitle'}
                  color="inverse"
                  style={beach ? { fontWeight: '900' } : undefined}
                >
                  {label}
                </Text>
              </LinearGradient>
            </Animated.View>
          );
        }
        return (
          <View
            key={i}
            style={{
              paddingHorizontal: beach ? spacing.xl : spacing.lg,
              paddingVertical: beach ? spacing.md : spacing.sm,
              borderRadius: radii.pill,
              borderWidth: 1,
              borderColor: beach ? '#FFFFFF44' : theme.glass.border,
            }}
          >
            <Text
              variant={beach ? 'heading' : 'subtitle'}
              color={beach ? 'inverse' : 'secondary'}
              style={beach ? { color: '#FFFFFF66' } : undefined}
            >
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
