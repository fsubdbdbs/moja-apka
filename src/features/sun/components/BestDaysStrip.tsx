/**
 * Module 25 — "Best Days" Prediction. Horizontally scrolling 7-day widget;
 * optimal beach days glow with the signature gradient + a star. Tapping a day
 * opens its detail sheet (no static widgets).
 */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { BouncyPressable, GlassView, Icon, Sheet, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import { isOptimalDay } from '../api';
import type { ForecastDay } from '../types';
import { useSun } from '../sun.store';
import { uvCategory } from '../uv';

export function BestDaysStrip() {
  const { t } = useTranslation();
  const theme = useTheme();
  const forecast = useSun((s) => s.forecast);
  const sheet = useRef<BottomSheetModal>(null);
  const [selected, setSelected] = useState<ForecastDay | null>(null);

  const open = (day: ForecastDay) => {
    haptics.light();
    setSelected(day);
    sheet.current?.present();
  };

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.md, paddingVertical: 4 }}
      >
        {forecast.map((day, i) => {
          const optimal = isOptimalDay(day);
          const cat = uvCategory(day.maxUV);
          const date = new Date(day.date);

          const content = (
            <View style={{ alignItems: 'center', gap: 6, width: 78, paddingVertical: spacing.md }}>
              <Text variant="caption" color={optimal ? 'inverse' : 'secondary'}>
                {i === 0 ? t('sun.now') : format(date, 'EEE')}
              </Text>
              <Text variant="heading" color={optimal ? 'inverse' : 'primary'}>
                {format(date, 'd')}
              </Text>
              <View
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: radii.pill,
                  backgroundColor: optimal ? '#FFFFFF33' : cat.color + '22',
                }}
              >
                <Text variant="caption" style={{ color: optimal ? '#FFFFFF' : cat.color, fontWeight: '700' }}>
                  UV {day.maxUV}
                </Text>
              </View>
              <Text variant="caption" color={optimal ? 'inverse' : 'secondary'}>
                {day.tempC}°
              </Text>
              {optimal ? <Icon name="star" size={14} color="#FFFFFF" /> : (
                <Icon
                  name={day.clouds > 60 ? 'cloud' : day.clouds > 25 ? 'partly-sunny' : 'sunny'}
                  size={14}
                  tone="secondary"
                />
              )}
            </View>
          );

          return (
            <BouncyPressable key={day.date} haptic="none" pressedScale={0.94} onPress={() => open(day)}>
              {optimal ? (
                <LinearGradient
                  colors={theme.gradients.sunset}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ borderRadius: radii.lg }}
                >
                  {content}
                </LinearGradient>
              ) : (
                <GlassView rounded="lg">{content}</GlassView>
              )}
            </BouncyPressable>
          );
        })}
      </ScrollView>

      <Sheet ref={sheet} title={selected ? format(new Date(selected.date), 'EEEE, d LLLL') : ''}>
        {selected ? (
          <View style={{ gap: spacing.md }}>
            {isOptimalDay(selected) ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <Icon name="star" color={theme.colors.sun} />
                <Text variant="subtitle" color="accent">
                  {t('sun.optimal')}
                </Text>
              </View>
            ) : null}
            <Detail label={t('sun.uvIndex')} value={`${selected.maxUV}`} />
            <Detail label={t('sun.temp')} value={`${selected.tempC}°C`} />
            <Detail label={t('sun.clouds')} value={`${selected.clouds}%`} />
            <Detail label={t('sun.wind')} value={`${selected.windKmh} km/h`} />
          </View>
        ) : null}
      </Sheet>
    </>
  );

  function Detail({ label, value }: { label: string; value: string }) {
    return (
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="body" color="secondary">
          {label}
        </Text>
        <Text variant="subtitle">{value}</Text>
      </View>
    );
  }
}
