/** Hero UV card (Module 19). Big live UV → taps open the detail sheet. */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, Icon, Text, type IconName } from '@/components/ui';
import { spacing, useTheme } from '@/theme';
import { useSun } from '../sun.store';
import { uvCategory } from '../uv';
import { UVDetailSheet } from './UVDetailSheet';

export function UVIndexCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const sheet = useRef<BottomSheetModal>(null);
  const conditions = useSun((s) => s.conditions);
  const environment = useSun((s) => s.environment);
  const uv = useSun((s) => s.effectiveUV());
  const cat = uvCategory(uv);

  return (
    <>
      <GlassCard onPress={() => sheet.current?.present()} floating>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 42,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: cat.color + '22',
              borderWidth: 3,
              borderColor: cat.color,
            }}
          >
            <Text style={{ fontSize: 34, fontWeight: '900', color: cat.color }}>{uv}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="label" color="secondary">
              {t('sun.uvIndex')} · {t('sun.now')}
            </Text>
            <Text variant="heading" style={{ color: cat.color }}>
              {t(cat.labelKey)}
            </Text>
            <Text variant="caption" color="secondary">
              {t('sun.tapForecast')}
            </Text>
          </View>
          <Icon name="chevron-forward" tone="secondary" />
        </View>

        <View
          style={{
            flexDirection: 'row',
            gap: spacing.lg,
            marginTop: spacing.md,
            paddingTop: spacing.md,
            borderTopWidth: 1,
            borderTopColor: theme.glass.border,
          }}
        >
          <Meta icon="thermometer" value={`${conditions.tempC}°`} />
          <Meta icon="cloud" value={`${conditions.clouds}%`} />
          <Meta icon="navigate" value={`${conditions.windKmh} km/h`} />
          {environment !== 'direct' ? (
            <Meta icon="funnel" value={t('sun.effectiveUV')} />
          ) : null}
        </View>
      </GlassCard>

      <UVDetailSheet ref={sheet} />
    </>
  );

  function Meta({ icon, value }: { icon: IconName; value: string }) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Icon name={icon} size={14} tone="secondary" />
        <Text variant="caption" color="secondary">
          {value}
        </Text>
      </View>
    );
  }
}
