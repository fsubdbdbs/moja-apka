/**
 * Floating glass tab bar with a prominent elevated central FAB (the main timer
 * launcher). Four routes flank the FAB: Home · Logbook — [FAB] — Calendar ·
 * Profile. Active icons lift + tint; the FAB carries the signature gradient.
 */
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassView, Icon, type IconName } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { motion, radius as radii, spacing, useTheme } from '@/theme';

const ICONS: Record<string, { active: IconName; inactive: IconName }> = {
  index: { active: 'home', inactive: 'home-outline' },
  logbook: { active: 'book', inactive: 'book-outline' },
  calendar: { active: 'calendar', inactive: 'calendar-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
};

function TabButton({
  routeName,
  focused,
  onPress,
}: {
  routeName: string;
  focused: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const lift = useSharedValue(focused ? 1 : 0);
  lift.value = withSpring(focused ? 1 : 0, motion.spring.gentle);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -6 * lift.value }],
  }));

  const icon = ICONS[routeName] ?? ICONS.index;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={style}>
        <Icon
          name={focused ? icon.active : icon.inactive}
          size={24}
          color={focused ? theme.colors.primary : theme.colors.textSecondary}
        />
      </Animated.View>
    </Pressable>
  );
}

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const routes = state.routes;
  const mid = Math.ceil(routes.length / 2);
  const left = routes.slice(0, mid);
  const right = routes.slice(mid);

  const renderTab = (route: (typeof routes)[number], index: number) => {
    const focused = state.index === index;
    return (
      <TabButton
        key={route.key}
        routeName={route.name}
        focused={focused}
        onPress={() => {
          haptics.selection();
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
      />
    );
  };

  return (
    <View
      style={{
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        bottom: insets.bottom + spacing.sm,
        alignItems: 'center',
      }}
      pointerEvents="box-none"
    >
      <GlassView
        rounded="pill"
        elevated
        floating
        style={{ width: '100%', height: 66 }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: spacing.md,
          }}
        >
          {left.map((route) => renderTab(route, routes.indexOf(route)))}
          <View style={{ width: 74 }} />
          {right.map((route) => renderTab(route, routes.indexOf(route)))}
        </View>
      </GlassView>

      {/* Elevated central FAB → main timer (session engine lands in Group 2). */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Start tanning session"
        onPress={() => {
          haptics.heavy();
          router.push('/session/active');
        }}
        style={{
          position: 'absolute',
          top: -18,
          width: 66,
          height: 66,
          borderRadius: radii.pill,
          shadowColor: theme.colors.accent,
          shadowOpacity: 0.5,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 14,
        }}
      >
        <LinearGradient
          colors={theme.gradients.sunset}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flex: 1,
            borderRadius: radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="sunny" size={30} color={theme.colors.textInverse} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}
