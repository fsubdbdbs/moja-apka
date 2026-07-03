/** Module 4 — Tanning Calendar screen. */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassView, Screen, Text } from '@/components/ui';
import { MonthCalendar } from '@/features/calendar/MonthCalendar';
import { useExposureDays } from '@/features/sessions/store';
import { spacing, useTheme } from '@/theme';

export default function CalendarScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const exposureDays = useExposureDays();

  return (
    <Screen scroll tabBarInset>
      <Text variant="title" style={{ marginBottom: spacing.lg }}>
        {t('calendar.title')}
      </Text>

      <MonthCalendar exposureDays={exposureDays} />

      <GlassView
        rounded="md"
        style={{
          marginTop: spacing.lg,
          padding: spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
        }}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: theme.colors.accent,
          }}
        />
        <Text variant="body" style={{ flex: 1 }}>
          {t('calendar.exposureDays')}
        </Text>
        <Text variant="heading" color="accent">
          {exposureDays.size}
        </Text>
      </GlassView>
    </Screen>
  );
}
