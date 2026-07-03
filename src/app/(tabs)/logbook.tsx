/** Module 3 — Logbook & History. List of past sessions, each opens detail. */
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, GlassView, Icon, Screen, Text, type IconName } from '@/components/ui';
import { useSessionStore } from '@/features/sessions/store';
import type { SessionMode } from '@/features/sessions/types';
import { spacing, useTheme } from '@/theme';
import { useFormatters } from '@/store/useFormatters';

const MODE_ICON: Record<SessionMode, IconName> = {
  normal: 'sunny-outline',
  beach: 'umbrella-outline',
  base_tan: 'timer-outline',
};

export default function Logbook() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const fmt = useFormatters();
  const sessions = useSessionStore((s) => s.sessions);

  return (
    <Screen scroll tabBarInset>
      <Text variant="title" style={{ marginBottom: spacing.lg }}>
        {t('logbook.title')}
      </Text>

      {sessions.length === 0 ? (
        <GlassView rounded="lg" style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.md }}>
          <Icon name="book-outline" size={40} tone="secondary" />
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('logbook.empty')}
          </Text>
        </GlassView>
      ) : (
        <View style={{ gap: spacing.md }}>
          {sessions.map((s) => (
            <GlassCard key={s.id} onPress={() => router.push(`/session/${s.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.colors.sun + '2A',
                  }}
                >
                  <Icon name={MODE_ICON[s.mode]} color={theme.colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="subtitle">
                    {format(new Date(s.startedAt), 'EEE, d LLL')}
                  </Text>
                  <Text variant="caption" color="secondary">
                    {fmt.time(new Date(s.startedAt))} ·{' '}
                    {t('logbook.minutes', { count: s.durationMin })} · SPF {s.spf}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text variant="subtitle" color="accent">
                    UV {s.uvIndexAvg}
                  </Text>
                  <Text variant="caption" color="secondary">
                    {t('logbook.sed', { value: s.sed })}
                  </Text>
                </View>
              </View>
            </GlassCard>
          ))}
        </View>
      )}
    </Screen>
  );
}
