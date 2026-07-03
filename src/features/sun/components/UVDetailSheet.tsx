/** Module 19 deep-dive: full-day UV curve (Skia) + 7-day forecast. */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { format } from 'date-fns';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { GlassView, Sheet, Text } from '@/components/ui';
import { spacing, useTheme } from '@/theme';
import { useSun } from '../sun.store';
import { uvCategory } from '../uv';
import { UVChart } from './UVChart';

const AXIS_HOURS = [6, 9, 12, 15, 18, 21];

export const UVDetailSheet = forwardRef<BottomSheetModal>((_props, ref) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const hourly = useSun((s) => s.hourly);
  const forecast = useSun((s) => s.forecast);
  const uv = useSun((s) => s.effectiveUV());
  const cat = uvCategory(uv);
  const chartWidth = width - spacing.lg * 2;
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  return (
    <Sheet ref={ref} title={t('sun.uvIndex')} snapPoints={['82%']}>
      {/* Current */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md }}>
        <Text
          style={{
            fontSize: 56,
            lineHeight: 66,
            fontWeight: '900',
            color: cat.color,
            includeFontPadding: false,
          }}
        >
          {uv}
        </Text>
        <View style={{ paddingBottom: 4 }}>
          <Text variant="subtitle" style={{ color: cat.color }}>
            {t(cat.labelKey)}
          </Text>
          <Text variant="caption" color="secondary">
            {t('sun.now')}
          </Text>
        </View>
      </View>

      {/* Chart */}
      <Text variant="label" color="secondary" style={{ marginBottom: spacing.sm }}>
        {t('sun.today')}
      </Text>
      <UVChart
        data={hourly}
        width={chartWidth}
        height={170}
        color={cat.color}
        gridColor={theme.glass.border}
        currentHour={currentHour}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        {AXIS_HOURS.map((h) => (
          <Text key={h} variant="caption" color="secondary">
            {h}:00
          </Text>
        ))}
      </View>

      {/* 7-day */}
      <Text variant="label" color="secondary" style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
        {t('sun.forecast7')}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
        {forecast.map((d) => {
          const c = uvCategory(d.maxUV);
          return (
            <GlassView key={d.date} rounded="md" style={{ padding: spacing.md, alignItems: 'center', gap: 6, width: 76 }}>
              <Text variant="caption" color="secondary">
                {format(new Date(d.date), 'EEE')}
              </Text>
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: c.color + '22',
                }}
              >
                <Text variant="subtitle" style={{ color: c.color }}>
                  {d.maxUV}
                </Text>
              </View>
              <Text variant="caption" color="secondary">
                {d.tempC}°
              </Text>
            </GlassView>
          );
        })}
      </ScrollView>
    </Sheet>
  );
});

UVDetailSheet.displayName = 'UVDetailSheet';
