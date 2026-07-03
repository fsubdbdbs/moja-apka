/**
 * Dashboard (Home) — Sun Science & Environment hub (Group 3). Every tile is a
 * glass card that opens a deep-dive sheet (no static widgets). Mock data powers
 * everything so it's fully interactive in guest mode.
 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, Icon, Screen, Text, ThemeToggle, type IconName } from '@/components/ui';
import { BestDaysStrip } from '@/features/sun/components/BestDaysStrip';
import { EnvironmentCard } from '@/features/sun/components/EnvironmentCard';
import { ShadeScannerCard } from '@/features/sun/components/ShadeScannerCard';
import { SolarNoonCard } from '@/features/sun/components/SolarNoonCard';
import { SunAlignmentCard } from '@/features/sun/components/SunAlignmentCard';
import { UVIndexCard } from '@/features/sun/components/UVIndexCard';
import { WindMaskingCard } from '@/features/sun/components/WindMaskingCard';
import { SafeTimeCard } from '@/features/health/components/SafeTimeCard';
import { HydrationCard } from '@/features/hydration/components/HydrationCard';
import { ClothingCard } from '@/features/tools/components/ClothingCard';
import { PawSafetyCard } from '@/features/tools/components/PawSafetyCard';
import { spacing, useTheme } from '@/theme';
import { useProfile } from '@/store/profile.store';

function greetingKey(): 'greetingMorning' | 'greetingAfternoon' | 'greetingEvening' {
  const h = new Date().getHours();
  if (h < 12) return 'greetingMorning';
  if (h < 18) return 'greetingAfternoon';
  return 'greetingEvening';
}

export default function Dashboard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { displayName } = useProfile();

  return (
    <Screen scroll tabBarInset>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: spacing.lg,
        }}
      >
        <View>
          <Text variant="label" color="secondary">
            {t(`dashboard.${greetingKey()}`)}
          </Text>
          <Text variant="title">{displayName ?? 'Helios'}</Text>
        </View>
        <ThemeToggle />
      </View>

      <View style={{ gap: spacing.lg }}>
        {/* Module 19 — UV hero */}
        <UVIndexCard />

        {/* Suggested safe sun time (UV × skin type) */}
        <SafeTimeCard />

        {/* Module 21 — deceptive-burn warning (only when at risk) */}
        <WindMaskingCard />

        {/* Module 20 — environment compensation */}
        <EnvironmentCard />

        {/* Module 22 solar noon + quick start */}
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <SolarNoonCard />
          <GlassCard style={{ flex: 1 }} onPress={() => router.push('/session/active')}>
            <View style={{ gap: 4 }}>
              <Icon name="sunny" size={16} color={theme.colors.accent} />
              <Text variant="subtitle">{t('dashboard.startSession')}</Text>
              <Text variant="caption" color="secondary">
                {t('session.offlineReady')}
              </Text>
            </View>
          </GlassCard>
        </View>

        {/* Module 25 — best days */}
        <View>
          <Text variant="heading">{t('sun.bestDays')}</Text>
          <Text variant="caption" color="secondary" style={{ marginBottom: spacing.md }}>
            {t('sun.bestDaysSub')}
          </Text>
          <BestDaysStrip />
        </View>

        {/* Module 36 — hydration */}
        <HydrationCard />

        {/* Module 38 — clothing checklist */}
        <ClothingCard />

        {/* Tools & extras (23, 24, 42, 35, 41, 44) */}
        <View>
          <Text variant="heading" style={{ marginBottom: spacing.md }}>
            {t('tools.section')}
          </Text>
          <View style={{ gap: spacing.md }}>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <ShadeScannerCard />
              <SunAlignmentCard />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <PawSafetyCard />
              <ToolLink icon="airplane" label={t('baseTan.title')} onPress={() => router.push('/tools/base-tan')} />
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <ToolLink icon="flask" label={t('inci.title')} onPress={() => router.push('/tools/inci-scanner')} />
              <ToolLink icon="sparkles" label={t('tanFilter.title')} onPress={() => router.push('/tools/tan-filter')} />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );

  function ToolLink({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
    return (
      <GlassCard style={{ flex: 1 }} onPress={onPress}>
        <View style={{ gap: 6 }}>
          <Icon name={icon} size={22} color={theme.colors.primary} />
          <Text variant="subtitle">{label}</Text>
        </View>
      </GlassCard>
    );
  }
}
