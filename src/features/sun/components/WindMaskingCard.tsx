/**
 * Module 21 — Wind-Masking Alert. A glowing red card shown only when strong UV
 * is being hidden by cool air / wind (the most deceptive sunburn).
 *
 * The glow loop lives in the inner component, so it only animates while the
 * warning is actually on screen (no idle UI-thread work when there's no risk).
 */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Icon, Sheet, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import { useSun } from '../sun.store';
import { windMaskingRisk } from '../uv';

function GlowCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const conditions = useSun((s) => s.conditions);
  const sheet = useRef<BottomSheetModal>(null);
  const glow = useSharedValue(0.4);

  useEffect(() => {
    glow.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true);
    return () => cancelAnimation(glow);
  }, [glow]);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value,
    borderColor: `rgba(239,68,68,${0.4 + glow.value * 0.5})`,
  }));

  return (
    <>
      <Pressable
        onPress={() => {
          haptics.warning();
          sheet.current?.present();
        }}
      >
        <Animated.View
          style={[
            {
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
              padding: spacing.lg,
              borderRadius: radii.lg,
              backgroundColor: theme.colors.danger + '1F',
              borderWidth: 1.5,
              shadowColor: '#EF4444',
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 0 },
            },
            glowStyle,
          ]}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.danger + '2A',
            }}
          >
            <Icon name="warning" color={theme.colors.danger} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="subtitle" color="danger">
              {t('sun.windTitle')}
            </Text>
            <Text variant="caption" color="secondary">
              {t('sun.windLearn')}
            </Text>
          </View>
          <Icon name="chevron-forward" tone="danger" />
        </Animated.View>
      </Pressable>

      <Sheet ref={sheet} title={t('sun.windTitle')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginBottom: spacing.md }}>
          <Icon name="thermometer" color={theme.colors.primary} />
          <Text variant="subtitle">{conditions.tempC}°C</Text>
          <Icon name="navigate" color={theme.colors.primary} />
          <Text variant="subtitle">{conditions.windKmh} km/h</Text>
        </View>
        <Text variant="body" color="secondary">
          {t('sun.windDesc', { uv: conditions.uv })}
        </Text>
      </Sheet>
    </>
  );
}

export function WindMaskingCard() {
  const atRisk = useSun((s) => windMaskingRisk(s.conditions));
  if (!atRisk) return null;
  return <GlowCard />;
}
