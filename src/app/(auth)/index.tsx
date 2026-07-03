/** Welcome screen (Module 1). Social + email entry, or guest during dev. */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View } from 'react-native';

import { Icon, PillButton, Screen, Text } from '@/components/ui';
import { isAppleAuthAvailable } from '@/features/auth/api';
import { useAuthActions } from '@/features/auth/useAuthActions';
import { isSupabaseConfigured } from '@/lib/env';
import { spacing, useTheme } from '@/theme';

export default function Welcome() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { loading, signInApple, signInGoogle, continueAsGuest } =
    useAuthActions();

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'flex-end', gap: spacing.xl }}>
        <View style={{ gap: spacing.md }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.sun + '33',
            }}
          >
            <Icon name="sunny" size={34} color={theme.colors.sun} />
          </View>
          <Text variant="display">{t('auth.welcomeTitle')}</Text>
          <Text variant="body" color="secondary">
            {t('auth.welcomeSubtitle')}
          </Text>
        </View>

        <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
          {isSupabaseConfigured ? (
            <>
              {isAppleAuthAvailable() && Platform.OS === 'ios' ? (
                <PillButton
                  label={t('auth.continueWithApple')}
                  variant="secondary"
                  loading={loading}
                  icon={<Icon name="logo-apple" size={20} />}
                  onPress={() => void signInApple()}
                />
              ) : null}
              <PillButton
                label={t('auth.continueWithGoogle')}
                variant="secondary"
                loading={loading}
                icon={<Icon name="logo-google" size={20} />}
                onPress={() => void signInGoogle()}
              />
              <PillButton
                label={t('auth.getStarted')}
                onPress={() => router.push('/(auth)/sign-up')}
              />
              <Pressable
                onPress={() => router.push('/(auth)/sign-in')}
                style={{ alignItems: 'center', paddingVertical: spacing.sm }}
              >
                <Text variant="label" color="secondary">
                  {t('auth.haveAccount')}{' '}
                  <Text variant="label" color="accent">
                    {t('auth.signIn')}
                  </Text>
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <PillButton
                label={t('auth.getStarted')}
                loading={loading}
                onPress={() => continueAsGuest()}
              />
              <Text
                variant="caption"
                color="secondary"
                style={{ textAlign: 'center' }}
              >
                {t('common.notConfigured')} — exploring in local mode.
              </Text>
            </>
          )}
        </View>
      </View>
    </Screen>
  );
}
