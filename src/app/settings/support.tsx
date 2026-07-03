/**
 * Module 10 — Support & Feedback. Sends feedback to Supabase when configured,
 * otherwise falls back to an email compose intent.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, View } from 'react-native';

import {
  GlassView,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
  TextField,
} from '@/components/ui';
import { env } from '@/lib/env';
import { haptics } from '@/lib/haptics';
import { supabase } from '@/lib/supabase';
import { spacing } from '@/theme';
import { useAuth } from '@/store/auth.store';

const FAQ = [
  { q: 'How does Helios calculate safe sun time?', a: 'From your Fitzpatrick skin type and the live UV index — the full engine lands soon.' },
  { q: 'Does it work offline?', a: 'Yes. Forecasts cache in the morning and timers run locally.' },
  { q: 'Is my data private?', a: 'Stored locally and in your private account. Export or delete anytime.' },
];

export default function Support() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!message.trim()) return;
    setSending(true);
    haptics.medium();
    try {
      if (supabase) {
        const { error } = await supabase.from('feedback').insert({
          user_id: user?.id ?? null,
          category: 'general',
          message: message.trim(),
        });
        if (error) throw error;
      } else {
        await Linking.openURL(
          `mailto:${env.supportEmail}?subject=Helios%20feedback&body=${encodeURIComponent(message)}`
        );
      }
      haptics.success();
      setMessage('');
      Alert.alert(t('support.sent'));
    } catch (err) {
      haptics.error();
      Alert.alert(
        'Could not send',
        err instanceof Error ? err.message : 'Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen scroll>
      <ScreenHeader title={t('support.title')} />

      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        {t('support.faq')}
      </Text>
      <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
        {FAQ.map((item) => (
          <GlassView key={item.q} rounded="md" style={{ padding: spacing.lg, gap: 4 }}>
            <Text variant="subtitle">{item.q}</Text>
            <Text variant="body" color="secondary">
              {item.a}
            </Text>
          </GlassView>
        ))}
      </View>

      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        {t('support.message')}
      </Text>
      <TextField
        placeholder="…"
        multiline
        numberOfLines={4}
        value={message}
        onChangeText={setMessage}
        style={{ minHeight: 96, textAlignVertical: 'top' }}
        containerStyle={{ marginBottom: spacing.lg }}
      />
      <PillButton
        label={t('support.send')}
        loading={sending}
        disabled={!message.trim()}
        onPress={() => void send()}
      />
    </Screen>
  );
}
