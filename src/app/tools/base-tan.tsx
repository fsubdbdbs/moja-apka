/** Module 35 — Base Tan Pre-vacation Builder. */
import { format } from 'date-fns';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { GlassView, Icon, Screen, ScreenHeader, Text } from '@/components/ui';
import { generateBaseTanPlan } from '@/features/tools/baseTan';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import { useProfile } from '@/store/profile.store';

const OFFSETS = [7, 10, 14, 21];

export default function BaseTan() {
  const { t } = useTranslation();
  const theme = useTheme();
  const skinType = useProfile((s) => s.skinType);
  const [offset, setOffset] = useState<number | null>(null);

  const flight = offset ? new Date(Date.now() + offset * 86400000) : null;
  const plan = flight ? generateBaseTanPlan(flight, skinType) : [];

  return (
    <Screen scroll>
      <ScreenHeader title={t('baseTan.title')} />
      <Text variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
        {t('baseTan.sub')}
      </Text>

      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        {t('baseTan.pickDate')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl }}>
        {OFFSETS.map((o) => {
          const active = offset === o;
          return (
            <Pressable
              key={o}
              onPress={() => {
                haptics.selection();
                setOffset(o);
              }}
              style={{
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.sm,
                borderRadius: radii.pill,
                backgroundColor: active ? theme.colors.primary : theme.glass.fill,
                borderWidth: 1,
                borderColor: active ? theme.colors.primary : theme.glass.border,
              }}
            >
              <Text variant="label" color={active ? 'inverse' : 'primary'}>
                +{o}d
              </Text>
            </Pressable>
          );
        })}
      </View>

      {plan.length === 0 ? (
        <GlassView rounded="lg" style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.md }}>
          <Icon name="airplane" size={36} tone="secondary" />
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('baseTan.noPlan')}
          </Text>
        </GlassView>
      ) : (
        <>
          <Text variant="heading" style={{ marginBottom: spacing.md }}>
            {t('baseTan.plan')}
          </Text>
          <View style={{ gap: spacing.sm }}>
            {plan.map((d) => (
              <GlassView
                key={d.date}
                rounded="md"
                style={{ padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: radii.sm,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.colors.sun + '22',
                  }}
                >
                  <Text variant="label" style={{ color: theme.colors.accent }}>
                    {d.dayIndex + 1}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="subtitle">
                    {d.dayIndex === 0 ? t('baseTan.today') : format(new Date(d.date), 'EEE, d LLL')}
                  </Text>
                </View>
                <Text variant="subtitle" color="accent">
                  {t('baseTan.min', { count: d.minutes })}
                </Text>
              </GlassView>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
