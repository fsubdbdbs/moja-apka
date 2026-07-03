/**
 * Module 26 — Guided AI Skin Type Analysis. Instruction → live camera → a
 * glowing Reanimated scan line for 3s → a (mock) Fitzpatrick type assignment the
 * user can save to their profile. An estimate, clearly not a medical assessment.
 */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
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

import {
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
} from '@/components/ui';
import { SKIN_TYPES, type SkinTypeInfo } from '@/features/onboarding/skinTypes';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import { useProfile } from '@/store/profile.store';

type Phase = 'intro' | 'camera' | 'scanning' | 'result';

export default function SkinScan() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const update = useProfile((s) => s.update);
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<Phase>('intro');
  const [result, setResult] = useState<SkinTypeInfo | null>(null);
  const scanY = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Animate the scan line only during the actual scan.
  useEffect(() => {
    if (phase === 'scanning') {
      scanY.value = withRepeat(withTiming(1, { duration: 1300 }), -1, true);
    } else {
      cancelAnimation(scanY);
      scanY.value = 0;
    }
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [phase, scanY]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value * 280 }],
    opacity: 0.5 + scanY.value * 0.5,
  }));

  const openCamera = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) return;
    }
    haptics.light();
    setPhase('camera');
  };

  const startScan = () => {
    haptics.medium();
    setPhase('scanning');
    timer.current = setTimeout(() => {
      const picked = SKIN_TYPES[Math.floor(Math.random() * SKIN_TYPES.length)];
      setResult(picked);
      setPhase('result');
      haptics.success();
    }, 3000);
  };

  const useResult = () => {
    if (!result) return;
    haptics.success();
    update({ skinType: result.id });
    router.back();
  };

  return (
    <Screen scroll>
      <ScreenHeader title={t('health.scanTitle')} />

      {phase === 'intro' ? (
        <View style={{ gap: spacing.lg }}>
          <GlassView rounded="lg" floating style={{ padding: spacing.lg, flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
            <Icon name="sunny" size={28} color={theme.colors.sun} />
            <Text variant="body" style={{ flex: 1 }}>
              {t('health.scanInstruction')}
            </Text>
          </GlassView>
          <PillButton label={t('health.scanStart')} icon={<Icon name="camera" size={18} color={theme.colors.textInverse} />} onPress={openCamera} />
          <Text variant="caption" color="secondary" style={{ textAlign: 'center' }}>
            {t('health.scanDisclaimer')}
          </Text>
        </View>
      ) : null}

      {phase === 'camera' || phase === 'scanning' ? (
        <View style={{ gap: spacing.lg }}>
          <View style={{ height: 300, borderRadius: radii.xl, overflow: 'hidden' }}>
            <CameraView style={{ flex: 1 }} facing="front" />
            {phase === 'scanning' ? (
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                <Animated.View
                  style={[
                    {
                      height: 4,
                      backgroundColor: theme.colors.sun,
                      shadowColor: theme.colors.sun,
                      shadowRadius: 12,
                      shadowOpacity: 1,
                    },
                    scanLineStyle,
                  ]}
                />
              </View>
            ) : null}
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radii.xl, borderWidth: 2, borderColor: '#FFFFFF55' }} />
          </View>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {phase === 'scanning' ? t('health.scanning') : t('health.scanInstruction')}
          </Text>
          <PillButton
            label={phase === 'scanning' ? t('health.scanning') : t('health.scanStart')}
            loading={phase === 'scanning'}
            onPress={startScan}
          />
        </View>
      ) : null}

      {phase === 'result' && result ? (
        <View style={{ gap: spacing.lg, alignItems: 'center' }}>
          <Text variant="label" color="secondary">
            {t('health.scanResult')}
          </Text>
          <View
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: result.swatch,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="display" style={{ color: '#00000088' }}>
              {result.roman}
            </Text>
          </View>
          <Text variant="title">
            Type {result.roman} · {result.label}
          </Text>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {result.description}
          </Text>
          <View style={{ width: '100%', gap: spacing.md, marginTop: spacing.md }}>
            <PillButton label={t('health.useResult')} onPress={useResult} />
            <PillButton label={t('health.scanAgain')} variant="secondary" onPress={() => setPhase('camera')} />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
