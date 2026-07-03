/** Module 31 — Progressive Body Mapping screen. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassView, PillButton, Screen, ScreenHeader, Text } from '@/components/ui';
import { BodyDiagram } from '@/features/health/components/BodyDiagram';
import { loadColor, useBodyMap, type BodyPart } from '@/features/health/bodyMap.store';
import { haptics } from '@/lib/haptics';
import { spacing, useTheme } from '@/theme';

export default function BodyMap() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { load, applyExposure } = useBodyMap();
  const [selected, setSelected] = useState<Set<BodyPart>>(new Set());

  const toggle = (part: BodyPart) => {
    haptics.selection();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(part)) next.delete(part);
      else next.add(part);
      return next;
    });
  };

  const apply = () => {
    if (selected.size === 0) return;
    applyExposure([...selected], 0.15);
    setSelected(new Set());
  };

  return (
    <Screen scroll>
      <ScreenHeader title={t('health.bodyMapTitle')} />

      <Text variant="body" color="secondary" style={{ textAlign: 'center', marginBottom: spacing.lg }}>
        {t('health.tapExpose')}
      </Text>

      <View style={{ alignItems: 'center', marginBottom: spacing.lg }}>
        <BodyDiagram load={load} selected={selected} onToggle={toggle} />
      </View>

      {/* legend */}
      <GlassView rounded="md" style={{ padding: spacing.lg, marginBottom: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: loadColor(0.1) }} />
          <View style={{ flex: 1, height: 10, backgroundColor: loadColor(0.5) }} />
          <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: loadColor(0.9) }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text variant="caption" color="secondary">
            {t('health.legendLow')}
          </Text>
          <Text variant="caption" color="secondary">
            {t('health.legendHigh')}
          </Text>
        </View>
      </GlassView>

      <PillButton
        label={t('health.applySun')}
        disabled={selected.size === 0}
        onPress={apply}
      />
    </Screen>
  );
}
