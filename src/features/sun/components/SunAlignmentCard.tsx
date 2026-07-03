/**
 * Module 24 — Sun Alignment Tracker. A compass that compares the phone heading
 * (Magnetometer) with the sun's azimuth, guiding the user to rotate their towel
 * until it's aligned with the sun (zero body shadows). The magnetometer only
 * runs while the sheet is open.
 */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { Magnetometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, Icon, Sheet, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import { getSunAzimuthDeg } from '../solar';
import { useSun } from '../sun.store';

const DIAL = 240;
const ALIGN_TOLERANCE = 8;

function SunCompass() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [heading, setHeading] = useState(0);
  const coords = useSun((s) => s.coords);
  const wasAligned = useRef(false);

  useEffect(() => {
    Magnetometer.setUpdateInterval(100);
    const sub = Magnetometer.addListener(({ x, y }) => {
      const raw = (Math.atan2(y, x) * 180) / Math.PI;
      setHeading((raw + 360) % 360);
    });
    return () => sub.remove();
  }, []);

  const sunAzimuth = getSunAzimuthDeg(new Date(), coords);
  const relative = (sunAzimuth - heading + 360) % 360;
  const delta = Math.min(relative, 360 - relative);
  const aligned = delta <= ALIGN_TOLERANCE;

  useEffect(() => {
    if (aligned && !wasAligned.current) {
      wasAligned.current = true;
      haptics.success();
    } else if (!aligned) {
      wasAligned.current = false;
    }
  }, [aligned]);

  return (
    <View style={{ alignItems: 'center', gap: spacing.lg }}>
      {/* fixed target caret at top */}
      <View style={{ alignItems: 'center' }}>
        <Icon name="caret-down" color={aligned ? theme.colors.success : theme.colors.accent} />
        <View
          style={{
            width: DIAL,
            height: DIAL,
            borderRadius: DIAL / 2,
            borderWidth: 2,
            borderColor: aligned ? theme.colors.success : theme.glass.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* rotating sun marker at the relative bearing */}
          <View style={{ position: 'absolute', transform: [{ rotate: `${relative}deg` }] }}>
            <View style={{ marginTop: -DIAL / 2 + 22, alignItems: 'center' }}>
              <Icon name="sunny" size={34} color={theme.colors.sun} />
            </View>
          </View>
          <Text variant="label" color="secondary">
            {t('sun.sunBearing')}
          </Text>
          <Text variant="title">{Math.round(sunAzimuth)}°</Text>
        </View>
      </View>

      <Text
        variant="subtitle"
        color={aligned ? 'accent' : 'secondary'}
        style={{ textAlign: 'center' }}
      >
        {aligned ? t('sun.aligned') : t('sun.turnToSun')}
      </Text>
      <Text variant="caption" color="secondary" style={{ textAlign: 'center' }}>
        {t('sun.calibrate')}
      </Text>
    </View>
  );
}

export function SunAlignmentCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const sheet = useRef<BottomSheetModal>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <GlassCard onPress={() => sheet.current?.present()} style={{ flex: 1 }}>
        <Icon name="compass" size={26} color={theme.colors.accent} />
        <Text variant="subtitle" style={{ marginTop: spacing.sm }}>
          {t('sun.alignTitle')}
        </Text>
        <Text variant="caption" color="secondary">
          {t('sun.alignSub')}
        </Text>
      </GlassCard>

      <Sheet
        ref={sheet}
        title={t('sun.alignTitle')}
        snapPoints={['70%']}
        onChange={(i) => setOpen(i >= 0)}
      >
        <View style={{ paddingVertical: spacing.lg }}>
          {open ? <SunCompass /> : null}
        </View>
      </Sheet>
    </>
  );
}
