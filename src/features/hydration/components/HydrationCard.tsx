/** Module 36 — Dynamic Hydration Tracker card. */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassView, Icon, PillButton, Text } from '@/components/ui';
import { useSun } from '@/features/sun/sun.store';
import { recommendedMl, useHydration } from '@/features/hydration/hydration.store';
import { spacing, useTheme } from '@/theme';

export function HydrationCard({ durationMin = 45 }: { durationMin?: number }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const conditions = useSun((s) => s.conditions);
  const { ml, drinkGlass } = useHydration();

  const target = recommendedMl(durationMin, conditions.uv, conditions.tempC);
  const pct = Math.min(100, Math.round((ml / target) * 100));

  return (
    <GlassView rounded="lg" floating style={{ padding: spacing.lg, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="water" size={20} color={theme.colors.primary} />
        <Text variant="subtitle" style={{ flex: 1 }} numberOfLines={1}>
          {t('hydration.title')}
        </Text>
        <Text variant="label" color="secondary" numberOfLines={1}>
          {t('hydration.ofTarget', { ml, target })}
        </Text>
      </View>

      <View style={{ height: 10, borderRadius: 5, backgroundColor: theme.glass.border, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: theme.colors.primary }} />
      </View>

      <PillButton
        label={t('hydration.drank')}
        size="sm"
        variant="secondary"
        icon={<Icon name="add" size={16} />}
        onPress={drinkGlass}
      />
    </GlassView>
  );
}
