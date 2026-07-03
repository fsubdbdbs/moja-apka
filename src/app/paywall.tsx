/**
 * Module 7 — Paywall. Renders offerings from the purchases service (mock until
 * RevenueCat keys are added) and drives the subscribe/restore flow.
 */
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import {
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
} from '@/components/ui';
import { haptics } from '@/lib/haptics';
import {
  purchases,
  purchasesReady,
  type SubscriptionPackage,
} from '@/lib/purchases';
import { radius as radii, spacing, useTheme } from '@/theme';

const PERKS = [
  'Full 7-day UV forecast & history',
  'Personalised safe-exposure timers',
  'Body-mapping & tan-line tracking',
  'AI skin & mole insights',
];

export default function Paywall() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const [offerings, setOfferings] = useState<SubscriptionPackage[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void purchases.getOfferings().then((o) => {
      setOfferings(o);
      setSelected(o.find((p) => p.period === 'yearly')?.id ?? o[0]?.id ?? null);
    });
  }, []);

  const subscribe = async () => {
    if (!selected) return;
    setBusy(true);
    haptics.medium();
    try {
      const ent = await purchases.purchase(selected);
      if (ent.isPlus) {
        haptics.success();
        router.back();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title={t('paywall.title')} closeIcon />

      <View style={{ alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xl }}>
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: radii.xl,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.sun + '33',
          }}
        >
          <Icon name="sparkles" size={38} color={theme.colors.sun} />
        </View>
        <Text variant="title">{t('paywall.title')}</Text>
        <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
          {t('paywall.subtitle')}
        </Text>
      </View>

      <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
        {PERKS.map((perk) => (
          <View key={perk} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <Icon name="checkmark-circle" color={theme.colors.success} />
            <Text variant="body" style={{ flex: 1 }}>
              {perk}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
        {offerings.map((pkg) => {
          const active = selected === pkg.id;
          return (
            <Pressable
              key={pkg.id}
              onPress={() => {
                haptics.selection();
                setSelected(pkg.id);
              }}
            >
              <GlassView
                rounded="lg"
                style={{
                  padding: spacing.lg,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.md,
                  borderWidth: active ? 2 : 0,
                  borderColor: theme.colors.primary,
                }}
              >
                <Icon
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  color={active ? theme.colors.primary : theme.colors.textSecondary}
                />
                <View style={{ flex: 1 }}>
                  <Text variant="subtitle">
                    {pkg.period === 'yearly' ? t('paywall.yearly') : t('paywall.monthly')}
                  </Text>
                  {pkg.badge ? (
                    <Text variant="caption" color="accent">
                      {pkg.badge}
                    </Text>
                  ) : null}
                </View>
                <Text variant="heading">{pkg.priceString}</Text>
              </GlassView>
            </Pressable>
          );
        })}
      </View>

      <PillButton
        label={t('paywall.subscribe')}
        loading={busy}
        disabled={!selected}
        onPress={() => void subscribe()}
      />
      <Pressable
        onPress={() => void purchases.restore()}
        style={{ alignItems: 'center', paddingVertical: spacing.md }}
      >
        <Text variant="label" color="secondary">
          {t('paywall.restore')}
        </Text>
      </Pressable>

      {!purchasesReady ? (
        <Text variant="caption" color="secondary" style={{ textAlign: 'center' }}>
          Preview mode — add RevenueCat keys to enable real billing.
        </Text>
      ) : null}
    </Screen>
  );
}
