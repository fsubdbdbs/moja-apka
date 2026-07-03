/** Email sign-in (Module 1). */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { Icon, PillButton, Screen, Text, TextField } from '@/components/ui';
import { useAuthActions } from '@/features/auth/useAuthActions';
import { spacing } from '@/theme';

export default function SignIn() {
  const { t } = useTranslation();
  const router = useRouter();
  const { loading, signIn } = useAuthActions();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Screen scroll>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ marginBottom: spacing.lg }}>
        <Icon name="chevron-back" size={26} />
      </Pressable>

      <Text variant="title" style={{ marginBottom: spacing.xl }}>
        {t('auth.signIn')}
      </Text>

      <View style={{ gap: spacing.lg }}>
        <TextField
          label={t('auth.email')}
          icon="mail-outline"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />
        <TextField
          label={t('auth.password')}
          icon="lock-closed-outline"
          secureTextEntry
          autoComplete="password"
          value={password}
          onChangeText={setPassword}
        />
        <PillButton
          label={t('auth.signIn')}
          loading={loading}
          onPress={() => void signIn(email.trim(), password)}
        />
        <Pressable style={{ alignItems: 'center' }}>
          <Text variant="label" color="secondary">
            {t('auth.forgotPassword')}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}
