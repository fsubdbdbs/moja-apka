/** Module 9 — Appearance. Theme mode selector + haptics/notification toggles. */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  GlassView,
  Icon,
  ListRow,
  Screen,
  ScreenHeader,
  Switch,
  Text,
  ThemeModeSelector,
} from '@/components/ui';
import { spacing, useTheme } from '@/theme';
import { useSettings } from '@/store/settings.store';

export default function Appearance() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { haptics, notifications, voice, update } = useSettings();

  return (
    <Screen scroll>
      <ScreenHeader title={t('settings.appearance')} />

      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        {t('settings.theme')}
      </Text>
      <ThemeModeSelector />

      {/* Live glass preview */}
      <GlassView
        rounded="lg"
        floating
        style={{
          marginTop: spacing.lg,
          padding: spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
        }}
      >
        <Icon name="color-palette" size={26} color={theme.colors.primary} />
        <View style={{ flex: 1 }}>
          <Text variant="subtitle">Glassmorphism</Text>
          <Text variant="caption" color="secondary">
            Frosted surfaces adapt live to your theme.
          </Text>
        </View>
      </GlassView>

      <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
        <ListRow
          icon="phone-portrait"
          title={t('settings.haptics')}
          showChevron={false}
          right={
            <Switch value={haptics} onValueChange={(v) => update({ haptics: v })} />
          }
        />
        <ListRow
          icon="notifications"
          iconColor={theme.colors.accent}
          title={t('settings.notifications')}
          showChevron={false}
          right={
            <Switch
              value={notifications}
              onValueChange={(v) => update({ notifications: v })}
            />
          }
        />
        <ListRow
          icon="volume-high"
          iconColor={theme.colors.sun}
          title={t('settings.voice')}
          showChevron={false}
          right={
            <Switch value={voice} onValueChange={(v) => update({ voice: v })} />
          }
        />
      </View>
    </Screen>
  );
}
