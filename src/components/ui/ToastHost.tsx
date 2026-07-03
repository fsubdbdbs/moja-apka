/** Renders the global toast as a glass banner sliding from the top. */
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToast } from '@/lib/toast';
import { spacing, useTheme } from '@/theme';
import { GlassView } from './GlassView';
import { Icon } from './Icon';
import { Text } from './Text';

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { id, message, icon, hide } = useToast();
  const y = useSharedValue(-120);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!message) return;
    y.value = withTiming(0, { duration: 320 });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      y.value = withTiming(-120, { duration: 260 });
      setTimeout(hide, 260);
    }, 2600);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [id, message, y, hide]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  if (!message) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: insets.top + spacing.sm,
          left: spacing.lg,
          right: spacing.lg,
          zIndex: 1000,
        },
        style,
      ]}
    >
      <GlassView rounded="pill" elevated floating>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
          }}
        >
          <Icon name={icon} color={theme.colors.success} />
          <Text variant="label" style={{ flex: 1 }}>
            {message}
          </Text>
        </View>
      </GlassView>
    </Animated.View>
  );
}
