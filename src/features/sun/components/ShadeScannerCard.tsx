/**
 * Module 23 — Shade Comparison Tool. Points the camera at an umbrella/canopy,
 * runs a 3s scanning animation, then returns a (mock) shade-density % and a
 * verdict — proving cheap umbrellas leak UV.
 */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { GlassCard, Icon, PillButton, Sheet, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';

type Phase = 'idle' | 'scanning' | 'result';

export function ShadeScannerCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const sheet = useRef<BottomSheetModal>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<Phase>('idle');
  const [density, setDensity] = useState(0);
  const scanY = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Run the scan-line loop only while actually scanning (battery-friendly).
  useEffect(() => {
    if (phase === 'scanning') {
      scanY.value = withRepeat(withTiming(1, { duration: 1400 }), -1, true);
    } else {
      cancelAnimation(scanY);
      scanY.value = 0;
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [phase, scanY]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value * 240 }],
  }));

  const startScan = () => {
    haptics.medium();
    setPhase('scanning');
    timer.current = setTimeout(() => {
      const result = Math.round(45 + Math.random() * 50); // 45–95%
      setDensity(result);
      setPhase('result');
      haptics.success();
    }, 3000);
  };

  const safe = density >= 85;

  return (
    <>
      <GlassCard onPress={() => sheet.current?.present()} style={{ flex: 1 }}>
        <Icon name="scan" size={26} color={theme.colors.primary} />
        <Text variant="subtitle" style={{ marginTop: spacing.sm }}>
          {t('sun.shadeTitle')}
        </Text>
        <Text variant="caption" color="secondary">
          {t('sun.shadeSub')}
        </Text>
      </GlassCard>

      <Sheet ref={sheet} title={t('sun.shadeTitle')} snapPoints={['75%']}>
        {!permission?.granted ? (
          <View style={{ gap: spacing.md, alignItems: 'center' }}>
            <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
              {t('groupSync.permission')}
            </Text>
            <PillButton label={t('groupSync.grant')} onPress={() => void requestPermission()} />
          </View>
        ) : (
          <View style={{ gap: spacing.lg }}>
            <View style={{ height: 260, borderRadius: radii.lg, overflow: 'hidden' }}>
              <CameraView style={{ flex: 1 }} facing="back" />
              {/* scanning overlay */}
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                <View
                  style={{
                    width: 200,
                    height: 200,
                    borderRadius: radii.md,
                    borderWidth: 2,
                    borderColor: '#FFFFFFAA',
                    overflow: 'hidden',
                  }}
                >
                  {phase === 'scanning' ? (
                    <Animated.View
                      style={[
                        { height: 3, backgroundColor: theme.colors.sun, shadowColor: theme.colors.sun, shadowRadius: 8, shadowOpacity: 1 },
                        scanLineStyle,
                      ]}
                    />
                  ) : null}
                </View>
              </View>
            </View>

            {phase === 'result' ? (
              <View
                style={{
                  padding: spacing.lg,
                  borderRadius: radii.lg,
                  gap: 6,
                  backgroundColor: (safe ? theme.colors.success : theme.colors.danger) + '18',
                }}
              >
                <Text variant="label" color="secondary">
                  {t('sun.shadeDensity')}
                </Text>
                <Text variant="display" style={{ color: safe ? theme.colors.success : theme.colors.danger }}>
                  {density}%
                </Text>
                <Text variant="body" color={safe ? 'primary' : 'danger'}>
                  {safe ? t('sun.shadeSafe') : t('sun.shadeUnsafe')}
                </Text>
              </View>
            ) : (
              <Text variant="caption" color="secondary" style={{ textAlign: 'center' }}>
                {phase === 'scanning' ? t('sun.scanning') : t('sun.shadeSub')}
              </Text>
            )}

            <PillButton
              label={phase === 'result' ? t('sun.rescan') : t('sun.scan')}
              loading={phase === 'scanning'}
              onPress={startScan}
            />
          </View>
        )}
      </Sheet>
    </>
  );
}
