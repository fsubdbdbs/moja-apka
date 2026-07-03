/**
 * Module 9 UI — the theme switcher.
 *
 * <ThemeToggle/>        compact celestial quick-toggle (sun ↔ moon) for headers.
 *                       Sun and moon crossfade + rotate driven by the shared
 *                       `progress` value, so it animates in lockstep with the
 *                       whole app's Light/Dark dissolve.
 * <ThemeModeSelector/>  full Light / System / Dark segmented control with a
 *                       gliding gradient thumb — used in Settings › Appearance.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { haptics } from '@/lib/haptics';
import {
  motion,
  radius as radii,
  spacing,
  useThemeContext,
  type ThemeMode,
} from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/* ── Quick celestial toggle ─────────────────────────────────────────────── */

export function ThemeToggle({ size = 48 }: { size?: number }) {
  const { theme, progress, toggle } = useThemeContext();

  const sunStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [1, 0]),
    transform: [
      { rotate: `${interpolate(progress.value, [0, 1], [0, 90])}deg` },
      { scale: interpolate(progress.value, [0, 1], [1, 0.4]) },
    ],
  }));
  const moonStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
    transform: [
      { rotate: `${interpolate(progress.value, [0, 1], [-90, 0])}deg` },
      { scale: interpolate(progress.value, [0, 1], [0.4, 1]) },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Toggle light and dark theme"
      onPress={() => {
        haptics.medium();
        toggle();
      }}
      style={{
        width: size,
        height: size,
        borderRadius: radii.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.glass.fillStrong,
        borderWidth: 1,
        borderColor: theme.glass.border,
      }}
    >
      <Animated.View style={[{ position: 'absolute' }, sunStyle]}>
        <Icon name="sunny" size={size * 0.5} color={theme.colors.sun} />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute' }, moonStyle]}>
        <Icon name="moon" size={size * 0.44} color={theme.colors.primary} />
      </Animated.View>
    </Pressable>
  );
}

/* ── Full Light / System / Dark selector ────────────────────────────────── */

const MODES: { value: ThemeMode; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'sunny' },
  { value: 'system', label: 'System', icon: 'phone-portrait' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

export function ThemeModeSelector() {
  const { theme, mode, setMode } = useThemeContext();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, MODES.findIndex((m) => m.value === mode));
  const segW = width > 0 ? (width - 8) / MODES.length : 0;
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withSpring(index * segW, motion.spring.gentle);
  }, [index, segW, x]);

  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
    width: segW,
  }));

  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);

  return (
    <View
      onLayout={onLayout}
      style={{
        flexDirection: 'row',
        height: 56,
        padding: 4,
        borderRadius: radii.pill,
        backgroundColor: theme.glass.fill,
        borderWidth: 1,
        borderColor: theme.glass.border,
      }}
    >
      {segW > 0 ? (
        <Animated.View
          style={[
            { position: 'absolute', top: 4, left: 4, bottom: 4, borderRadius: radii.pill },
            thumb,
          ]}
        >
          <LinearGradient
            colors={theme.gradients.aurora}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ flex: 1, borderRadius: radii.pill }}
          />
        </Animated.View>
      ) : null}
      {MODES.map((m) => {
        const active = m.value === mode;
        return (
          <Pressable
            key={m.value}
            onPress={() => {
              haptics.selection();
              setMode(m.value);
            }}
            style={{
              flex: 1,
              flexDirection: 'row',
              gap: spacing.xs,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon
              name={m.icon}
              size={16}
              color={active ? theme.colors.textInverse : theme.colors.textSecondary}
            />
            <Text variant="label" color={active ? 'inverse' : 'secondary'}>
              {m.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
