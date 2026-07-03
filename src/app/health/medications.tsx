/** Module 30 — Med/Cosmetic Interaction Analyzer. */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { GlassView, Icon, ListRow, Screen, ScreenHeader, Switch, Text } from '@/components/ui';
import { PHOTOSENSITIZERS, useMedications } from '@/features/health/medications.store';
import { spacing, useTheme } from '@/theme';

export default function Medications() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { active, toggle, anyActive } = useMedications();

  return (
    <Screen scroll>
      <ScreenHeader title={t('health.medsTitle')} />

      {anyActive() ? (
        <Animated.View entering={FadeIn}>
          <GlassView
            rounded="lg"
            style={{
              padding: spacing.lg,
              flexDirection: 'row',
              gap: spacing.md,
              alignItems: 'center',
              marginBottom: spacing.lg,
              backgroundColor: theme.colors.danger + '18',
            }}
          >
            <Icon name="warning" color={theme.colors.danger} />
            <Text variant="subtitle" color="danger" style={{ flex: 1 }}>
              {t('health.medsWarn')}
            </Text>
          </GlassView>
        </Animated.View>
      ) : null}

      <View style={{ gap: spacing.md }}>
        {PHOTOSENSITIZERS.map((p) => (
          <ListRow
            key={p.id}
            icon={p.icon}
            iconColor={active[p.id] ? theme.colors.danger : theme.colors.primary}
            title={t(p.labelKey)}
            showChevron={false}
            right={<Switch value={!!active[p.id]} onValueChange={() => toggle(p.id)} />}
          />
        ))}
      </View>

      <Text variant="caption" color="secondary" style={{ marginTop: spacing.xl }}>
        {t('health.medsNote')}
      </Text>
    </Screen>
  );
}
