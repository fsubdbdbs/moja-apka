/** Modules 39, 40, 43 — external integrations (mock toggles). */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { ListRow, Screen, ScreenHeader, Switch, Text } from '@/components/ui';
import { useConnections } from '@/features/integrations/connections.store';
import { spacing, useTheme } from '@/theme';

export default function Connections() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { watchConnected, liveActivities, healthSync, set } = useConnections();

  return (
    <Screen scroll>
      <ScreenHeader title={t('connections.title')} />

      <View style={{ gap: spacing.md }}>
        <ListRow
          icon="watch"
          title={t('connections.watch')}
          subtitle={watchConnected ? t('connections.connected') : t('connections.watchSub')}
          showChevron={false}
          iconColor={watchConnected ? theme.colors.success : theme.colors.primary}
          right={<Switch value={watchConnected} onValueChange={(v) => set({ watchConnected: v })} />}
        />
        <ListRow
          icon="tv"
          title={t('connections.live')}
          subtitle={t('connections.liveSub')}
          showChevron={false}
          iconColor={theme.colors.accent}
          right={<Switch value={liveActivities} onValueChange={(v) => set({ liveActivities: v })} />}
        />
        <ListRow
          icon="fitness"
          title={t('connections.health')}
          subtitle={t('connections.healthSub')}
          showChevron={false}
          iconColor={theme.colors.danger}
          right={<Switch value={healthSync} onValueChange={(v) => set({ healthSync: v })} />}
        />
      </View>
    </Screen>
  );
}
