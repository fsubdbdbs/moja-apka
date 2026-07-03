/** Reusable bouncy press-scale for pressables (Reanimated spring). */
import { useCallback } from 'react';
import {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { motion } from '@/theme';

export function usePressScale(pressedScale = 0.96) {
  const scale = useSharedValue(1);

  const onPressIn = useCallback(() => {
    scale.value = withSpring(pressedScale, motion.spring.press);
  }, [scale, pressedScale]);

  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, motion.spring.bouncy);
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { onPressIn, onPressOut, animatedStyle };
}
