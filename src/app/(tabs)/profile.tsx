/**
 * Profile & Settings hub — routes into the Group 1 settings modules:
 * Appearance (9), Units & Localization (6), Helios Plus (7), Privacy & Data (8),
 * Support & Feedback (10), About. Plus sign-out (1).
 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassView, Icon, ListRow, PillButton, Screen, Text } from '@/components/ui';
import { radius as radii, spacing, useTheme } from '@/theme';
import { useAuth } from '@/store/auth.store';
import { useProfile } from '@/store/profile.store';

export default function Profile() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { displayName, skinType } = useProfile();
  const { user, signOut } = useAuth();

  return (
    <Screen scroll tabBarInset>
      <Text variant="title" style={{ marginBottom: spacing.lg }}>
        {t('settings.title')}
      </Text>

      {/* Identity card */}
      <GlassView
        rounded="lg"
        floating
        style={{
          padding: spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          marginBottom: spacing.xl,
        }}
      >
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: radii.pill,
            backgroundColor: theme.colors.primary + '22',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="person" size={26} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="subtitle">{displayName ?? 'Helios user'}</Text>
          <Text variant="caption" color="secondary">
            {user?.email ?? (skinType ? `Skin type ${skinType}` : 'Guest')}
          </Text>
        </View>
      </GlassView>

      <View style={{ gap: spacing.md }}>
        <ListRow
          icon="color-palette"
          title={t('settings.appearance')}
          subtitle={t('settings.theme')}
          onPress={() => router.push('/settings/appearance')}
        />
        <ListRow
          icon="globe"
          iconColor={theme.colors.accent}
          title={t('settings.units')}
          onPress={() => router.push('/settings/units')}
        />
        <ListRow
          icon="sparkles"
          iconColor={theme.colors.sun}
          title={t('settings.subscription')}
          onPress={() => router.push('/paywall')}
        />
        <ListRow
          icon="shield-checkmark"
          iconColor={theme.colors.success}
          title={t('settings.privacy')}
          onPress={() => router.push('/settings/privacy')}
        />
        <ListRow
          icon="help-buoy"
          title={t('settings.support')}
          onPress={() => router.push('/settings/support')}
        />
        <ListRow
          icon="information-circle"
          iconColor={theme.colors.textSecondary}
          title={t('settings.about')}
          onPress={() => router.push('/settings/about')}
        />
      </View>

      {/* Health & Skin (Group 4) */}
      <Text variant="heading" style={{ marginTop: spacing.xl, marginBottom: spacing.md }}>
        {t('health.section')}
      </Text>
      <View style={{ gap: spacing.md }}>
        <ListRow
          icon="scan"
          title={t('health.skinScan')}
          subtitle={t('health.skinScanSub')}
          onPress={() => router.push('/health/skin-scan')}
        />
        <ListRow
          icon="medkit"
          iconColor={theme.colors.danger}
          title={t('health.meds')}
          subtitle={t('health.medsSub')}
          onPress={() => router.push('/health/medications')}
        />
        <ListRow
          icon="body"
          iconColor={theme.colors.accent}
          title={t('health.bodyMap')}
          subtitle={t('health.bodyMapSub')}
          onPress={() => router.push('/health/body-map')}
        />
        <ListRow
          icon="scan-circle"
          iconColor={theme.colors.success}
          title={t('health.moles')}
          subtitle={t('health.molesSub')}
          onPress={() => router.push('/health/moles')}
        />
        <ListRow
          icon="people"
          iconColor={theme.colors.primary}
          title={t('family.title')}
          subtitle={t('family.sub')}
          onPress={() => router.push('/family')}
        />
        <ListRow
          icon="watch"
          iconColor={theme.colors.accent}
          title={t('connections.title')}
          subtitle={t('connections.liveSub')}
          onPress={() => router.push('/settings/connections')}
        />
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <PillButton
          label={t('auth.signOut')}
          variant="secondary"
          onPress={() => void signOut()}
        />
      </View>
    </Screen>
  );
}
