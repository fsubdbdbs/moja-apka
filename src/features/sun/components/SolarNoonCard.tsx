/** Module 22 — Solar Noon. Exact peak-UV time + live countdown. */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, Icon, Sheet, Text, type IconName } from '@/components/ui';
import { spacing, useTheme } from '@/theme';
import { useFormatters } from '@/store/useFormatters';
import { getSunTimes } from '../solar';
import { useSun } from '../sun.store';

export function SolarNoonCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const fmt = useFormatters();
  const sheet = useRef<BottomSheetModal>(null);
  const [now, setNow] = useState(Date.now());
  const coords = useSun((s) => s.coords);
  const hourly = useSun((s) => s.hourly);

  // Minute-precision countdown → a 30s refresh is plenty and saves battery
  // (this card is permanently mounted on the dashboard).
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const times = getSunTimes(new Date(), coords);
  const untilSec = Math.floor((times.solarNoon.getTime() - now) / 1000);
  const passed = untilSec <= 0;
  const untilH = Math.floor(untilSec / 3600);
  const untilM = Math.max(1, Math.round((untilSec % 3600) / 60));
  const untilText = untilH > 0 ? `${untilH} h ${untilM} min` : `${untilM} min`;
  const peakUV = hourly.length ? Math.round(Math.max(...hourly.map((h) => h.uv)) * 10) / 10 : 0;

  return (
    <>
      <GlassCard onPress={() => sheet.current?.present()} style={{ flex: 1 }}>
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="sunny" size={16} color={theme.colors.sun} />
            <Text
              variant="label"
              color="secondary"
              style={{ flex: 1 }}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {t('sun.solarNoon')}
            </Text>
          </View>
          <Text variant="title">{fmt.time(times.solarNoon)}</Text>
          <Text variant="caption" color="accent">
            {t('sun.peakInfo', { uv: peakUV })}
          </Text>
          <Text variant="caption" color="secondary">
            {passed ? t('sun.noonPassed') : t('sun.untilNoon', { time: untilText })}
          </Text>
        </View>
      </GlassCard>

      <Sheet ref={sheet} title={t('sun.solarNoon')}>
        <View style={{ gap: spacing.md }}>
          <Row icon="flame" label={t('sun.peakUvRow')} value={`${peakUV}`} />
          <Row icon="partly-sunny" label={t('sun.sunrise')} value={times.sunrise ? fmt.time(times.sunrise) : '—'} />
          <Row icon="sunny" label={t('sun.solarNoon')} value={fmt.time(times.solarNoon)} />
          <Row icon="moon" label={t('sun.sunset')} value={times.sunset ? fmt.time(times.sunset) : '—'} />
          <Text variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
            {t('sun.peakExplain')}
          </Text>
        </View>
      </Sheet>
    </>
  );

  function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Icon name={icon} color={theme.colors.primary} />
        <Text variant="subtitle" style={{ flex: 1 }}>
          {label}
        </Text>
        <Text variant="subtitle" color="secondary">
          {value}
        </Text>
      </View>
    );
  }
}
