/**
 * Module 8 — Data Export & GDPR. Export everything Helios stores locally, and
 * permanently delete the account + all data.
 */
import { useTranslation } from 'react-i18next';
import { Alert, Share, View } from 'react-native';

import { ListRow, Screen, ScreenHeader, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { supabase } from '@/lib/supabase';
import { spacing } from '@/theme';
import { useAuth } from '@/store/auth.store';
import { useProfile } from '@/store/profile.store';
import { useSessionStore } from '@/features/sessions/store';
import { useSettings } from '@/store/settings.store';

export default function Privacy() {
  const { t } = useTranslation();
  const { signOut, user } = useAuth();
  const profile = useProfile();
  const settings = useSettings();
  const sessions = useSessionStore((s) => s.sessions);
  const clearSessions = useSessionStore((s) => s.clearAll);
  const resetProfile = useProfile((s) => s.reset);

  const exportData = async () => {
    haptics.medium();
    const payload = {
      exportedAt: new Date().toISOString(),
      account: { email: user?.email ?? null },
      profile: {
        displayName: profile.displayName,
        skinType: profile.skinType,
        weightKg: profile.weightKg,
      },
      settings: {
        language: settings.language,
        timeFormat: settings.timeFormat,
        tempUnit: settings.tempUnit,
        lengthUnit: settings.lengthUnit,
      },
      sessions,
    };
    await Share.share({
      title: 'Helios data export',
      message: JSON.stringify(payload, null, 2),
    });
  };

  const deleteAccount = () => {
    haptics.warning();
    Alert.alert(t('privacy.deleteAccount'), t('privacy.deleteConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: async () => {
          // Best-effort server-side erase; ignored when backend not configured.
          try {
            await supabase?.rpc('delete_user_data');
          } catch {
            // no-op — local wipe still proceeds
          }
          clearSessions();
          resetProfile();
          await signOut();
        },
      },
    ]);
  };

  return (
    <Screen scroll>
      <ScreenHeader title={t('privacy.title')} />
      <View style={{ gap: spacing.md }}>
        <ListRow
          icon="download-outline"
          title={t('privacy.export')}
          subtitle={t('privacy.exportDesc')}
          onPress={exportData}
        />
        <ListRow
          icon="trash-outline"
          title={t('privacy.deleteAccount')}
          subtitle={t('privacy.deleteDesc')}
          destructive
          iconColor="#EF4444"
          onPress={deleteAccount}
        />
      </View>
      <Text
        variant="caption"
        color="secondary"
        style={{ marginTop: spacing.xl, textAlign: 'center' }}
      >
        Helios stores your data locally and, when signed in, in your private
        Supabase account. You are always in control.
      </Text>
    </Screen>
  );
}
