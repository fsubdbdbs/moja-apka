/** Module 42 — Paw Safety Estimator card + detail sheet. */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, Icon, Sheet, Text } from '@/components/ui';
import { useSun } from '@/features/sun/sun.store';
import { estimatePawSafety } from '@/features/tools/pawSafety';
import { spacing, useTheme } from '@/theme';

export function PawSafetyCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const conditions = useSun((s) => s.conditions);
  const sheet = useRef<BottomSheetModal>(null);

  const paw = estimatePawSafety(conditions.tempC, conditions.uv, conditions.clouds);
  const color =
    paw.level === 'danger'
      ? theme.colors.danger
      : paw.level === 'caution'
        ? theme.colors.accent
        : theme.colors.success;
  const labelKey = paw.level === 'danger' ? 'pawSafety.danger' : paw.level === 'caution' ? 'pawSafety.caution' : 'pawSafety.safe';
  const msgKey = paw.level === 'danger' ? 'pawSafety.dangerMsg' : paw.level === 'caution' ? 'pawSafety.cautionMsg' : 'pawSafety.safeMsg';

  return (
    <>
      <GlassCard style={{ flex: 1 }} onPress={() => sheet.current?.present()}>
        <View style={{ gap: 4 }}>
          <Icon name="paw" size={20} color={color} />
          <Text variant="subtitle">{t('pawSafety.title')}</Text>
          <Text variant="caption" style={{ color }}>
            {t(labelKey)} · {paw.asphaltC}°C
          </Text>
        </View>
      </GlassCard>

      <Sheet ref={sheet} title={t('pawSafety.title')}>
        <View style={{ gap: spacing.md, alignItems: 'center' }}>
          <Icon name="paw" size={48} color={color} />
          <Text variant="display" style={{ color }}>
            {paw.asphaltC}°C
          </Text>
          <Text variant="label" color="secondary">
            {t('pawSafety.asphalt')}
          </Text>
          <Text variant="subtitle" style={{ color }}>
            {t(labelKey)}
          </Text>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t(msgKey)}
          </Text>
        </View>
      </Sheet>
    </>
  );
}
