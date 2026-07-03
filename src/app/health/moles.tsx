/** Module 33 — Mole Tracker archive (list + add). */
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import {
  GlassCard,
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
  TextField,
} from '@/components/ui';
import { MoleCamera } from '@/features/health/components/MoleCamera';
import { useMoles } from '@/features/health/moles.store';
import { spacing, useTheme } from '@/theme';

type Phase = 'list' | 'camera' | 'label';

export default function Moles() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { moles, addMole } = useMoles();
  const [phase, setPhase] = useState<Phase>('list');
  const [photo, setPhoto] = useState<string | null>(null);
  const [label, setLabel] = useState('');

  if (phase === 'camera') {
    return (
      <MoleCamera
        title={t('health.addMole')}
        onCapture={(uri) => {
          setPhoto(uri);
          setPhase('label');
        }}
      />
    );
  }

  if (phase === 'label' && photo) {
    return (
      <Screen scroll>
        <ScreenHeader title={t('health.addMole')} />
        <View style={{ gap: spacing.lg }}>
          <Image source={{ uri: photo }} style={{ width: '100%', height: 280, borderRadius: 24 }} contentFit="cover" />
          <TextField
            label={t('health.moleLabel')}
            icon="body-outline"
            placeholder={t('health.moleLabelPlaceholder')}
            value={label}
            onChangeText={setLabel}
          />
          <PillButton
            label={t('health.save')}
            onPress={() => {
              addMole(label.trim() || t('health.moleLabelPlaceholder'), photo);
              setPhoto(null);
              setLabel('');
              setPhase('list');
            }}
          />
          <PillButton label={t('health.retake')} variant="secondary" onPress={() => setPhase('camera')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <ScreenHeader title={t('health.molesTitle')} />

      <GlassView
        rounded="md"
        style={{ padding: spacing.lg, flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginBottom: spacing.lg, backgroundColor: theme.colors.primary + '14' }}
      >
        <Icon name="shield-checkmark" color={theme.colors.primary} />
        <Text variant="caption" color="secondary" style={{ flex: 1 }}>
          {t('health.moleDisclaimer')}
        </Text>
      </GlassView>

      {moles.length === 0 ? (
        <GlassView rounded="lg" style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.md }}>
          <Icon name="scan-circle-outline" size={40} tone="secondary" />
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('health.noMoles')}
          </Text>
        </GlassView>
      ) : (
        <View style={{ gap: spacing.md }}>
          {moles.map((m) => (
            <GlassCard key={m.id} onPress={() => router.push(`/health/mole/${m.id}`)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <Image source={{ uri: m.photos[0]?.uri }} style={{ width: 56, height: 56, borderRadius: 14 }} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <Text variant="subtitle">{m.label}</Text>
                  <Text variant="caption" color="secondary">
                    {t('health.photos', { count: m.photos.length })}
                  </Text>
                </View>
                <Icon name="chevron-forward" tone="secondary" />
              </View>
            </GlassCard>
          ))}
        </View>
      )}

      <View style={{ marginTop: spacing.xl }}>
        <PillButton
          label={t('health.addMole')}
          icon={<Icon name="camera" size={18} color={theme.colors.textInverse} />}
          onPress={() => setPhase('camera')}
        />
      </View>
    </Screen>
  );
}
