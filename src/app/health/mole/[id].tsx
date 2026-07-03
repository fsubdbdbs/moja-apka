/** Module 33 — Mole detail: photo timeline to compare changes over time. */
import { format } from 'date-fns';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import {
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
} from '@/components/ui';
import { MoleCamera } from '@/features/health/components/MoleCamera';
import { useMoles } from '@/features/health/moles.store';
import { spacing, useTheme } from '@/theme';
import { useFormatters } from '@/store/useFormatters';

export default function MoleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const fmt = useFormatters();
  const mole = useMoles((s) => s.getById(id));
  const addPhoto = useMoles((s) => s.addPhoto);
  const [camera, setCamera] = useState(false);

  if (!mole) {
    return (
      <Screen>
        <ScreenHeader title={t('health.molesTitle')} />
        <Text variant="body" color="secondary">
          {t('health.noMoles')}
        </Text>
      </Screen>
    );
  }

  if (camera) {
    return (
      <MoleCamera
        title={mole.label}
        onCapture={(uri) => {
          addPhoto(mole.id, uri);
          setCamera(false);
        }}
      />
    );
  }

  return (
    <Screen scroll>
      <ScreenHeader title={mole.label} />

      <GlassView
        rounded="md"
        style={{ padding: spacing.lg, flexDirection: 'row', gap: spacing.md, alignItems: 'center', marginBottom: spacing.lg, backgroundColor: theme.colors.danger + '14' }}
      >
        <Icon name="warning" color={theme.colors.danger} />
        <Text variant="caption" color="secondary" style={{ flex: 1 }}>
          {t('health.moleDisclaimer')}
        </Text>
      </GlassView>

      <Text variant="label" color="secondary" style={{ marginBottom: spacing.md }}>
        {t('health.timeline')}
      </Text>

      <View style={{ gap: spacing.lg }}>
        {mole.photos.map((p, i) => (
          <View key={p.takenAt + i} style={{ gap: spacing.sm }}>
            <Image source={{ uri: p.uri }} style={{ width: '100%', height: 300, borderRadius: 24 }} contentFit="cover" />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Icon name="calendar" size={14} tone="secondary" />
              <Text variant="caption" color="secondary">
                {format(new Date(p.takenAt), 'd LLL yyyy')} · {fmt.time(new Date(p.takenAt))}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <PillButton
          label={t('health.addPhoto')}
          icon={<Icon name="camera" size={18} color={theme.colors.textInverse} />}
          onPress={() => setCamera(true)}
        />
      </View>
    </Screen>
  );
}
