/**
 * Module 20 — Environment & Cloud Compensation. Interactive selector that scales
 * the UV multiplier and teaches the user (e.g. glass blocks UVB, not UVA).
 */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { GlassView, Icon, SegmentedControl, Text } from '@/components/ui';
import { spacing, useTheme } from '@/theme';
import { useSun } from '../sun.store';
import { ENVIRONMENTS, type EnvironmentId } from '../uv';

export function EnvironmentCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const environment = useSun((s) => s.environment);
  const setEnvironment = useSun((s) => s.setEnvironment);
  const effectiveUV = useSun((s) => s.effectiveUV());

  const info = ENVIRONMENTS.find((e) => e.id === environment)!;
  const isGlass = environment === 'glass';

  return (
    <GlassView rounded="lg" floating style={{ padding: spacing.lg, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="leaf" size={18} color={theme.colors.success} />
        <Text variant="subtitle" style={{ flex: 1 }} numberOfLines={1}>
          {t('sun.environment')}
        </Text>
        <Text variant="label" color="accent" numberOfLines={1}>
          {t('sun.uvLabel')} {effectiveUV}
        </Text>
      </View>

      <SegmentedControl<EnvironmentId>
        value={environment}
        onChange={setEnvironment}
        options={ENVIRONMENTS.map((e) => ({ value: e.id, label: t(e.shortKey) }))}
      />

      <Animated.View
        key={environment}
        entering={FadeIn.duration(250)}
        style={{
          flexDirection: 'row',
          gap: spacing.sm,
          padding: spacing.md,
          borderRadius: 14,
          backgroundColor: isGlass ? theme.colors.danger + '18' : theme.glass.fill,
        }}
      >
        <Icon
          name={isGlass ? 'warning' : 'information-circle'}
          size={18}
          color={isGlass ? theme.colors.danger : theme.colors.primary}
        />
        <Text variant="caption" color={isGlass ? 'danger' : 'secondary'} style={{ flex: 1 }}>
          {t(info.noteKey)}
        </Text>
      </Animated.View>
    </GlassView>
  );
}
