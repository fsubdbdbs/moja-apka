/**
 * Module 41 v2 — AI Ingredient Scanner (OCR). The user photographs the INCI
 * ingredients list on the back of a sunscreen bottle; ML Kit extracts the text
 * on-device and a local engine flags harmful chemical filters vs safe mineral
 * ones. No database, no network — works with any local/Polish product.
 */
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import {
  BouncyPressable,
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
  type IconName,
} from '@/components/ui';
import {
  analyzeInci,
  buildSummary,
  isReadable,
  scoreBand,
  shouldBuy,
  type InciAnalysis,
  type InciVerdict,
  type IngredientFinding,
  type Severity,
} from '@/features/inci/analyze';
import { TimerRing } from '@/features/session/components/TimerRing';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme, type AppTheme } from '@/theme';

type Phase = 'camera' | 'analyzing' | 'result' | 'error';

/** Keep the scan effect visible even when OCR finishes instantly. */
const MIN_SCAN_MS = 1400;

const VERDICT_META: Record<InciVerdict, { icon: IconName; labelKey: string; descKey: string }> = {
  mineral: { icon: 'shield-checkmark', labelKey: 'inci.verdict_mineral', descKey: 'inci.desc_mineral' },
  chemical: { icon: 'flask', labelKey: 'inci.verdict_chemical', descKey: 'inci.desc_chemical' },
  toxic: { icon: 'warning', labelKey: 'inci.verdict_toxic', descKey: 'inci.desc_toxic' },
};

export default function InciScanner() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const camRef = useRef<React.ComponentRef<typeof CameraView>>(null);
  const [phase, setPhase] = useState<Phase>('camera');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<InciAnalysis | null>(null);
  const scanY = useSharedValue(0);

  // Scan line runs only while analyzing (battery rule from the polish pass).
  useEffect(() => {
    if (phase === 'analyzing') {
      scanY.value = withRepeat(withTiming(1, { duration: 1200 }), -1, true);
    } else {
      cancelAnimation(scanY);
      scanY.value = 0;
    }
  }, [phase, scanY]);

  const scanLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value * 300 }],
    opacity: 0.55 + scanY.value * 0.45,
  }));

  const capture = async () => {
    haptics.medium();
    try {
      const photo = await camRef.current?.takePictureAsync({ quality: 0.7 });
      if (!photo?.uri) return;
      setPhotoUri(photo.uri);
      setPhase('analyzing');

      const started = Date.now();
      // Downscale before OCR: ML Kit decodes the FULL bitmap and a 12MP camera
      // photo can OOM-crash the app natively. 1400px keeps INCI text sharp.
      const small = await manipulateAsync(photo.uri, [{ resize: { width: 1400 } }], {
        compress: 0.8,
        format: SaveFormat.JPEG,
      });
      const result = await TextRecognition.recognize(small.uri);
      const wait = Math.max(0, MIN_SCAN_MS - (Date.now() - started));
      await new Promise((r) => setTimeout(r, wait));

      if (!result?.text || !isReadable(result.text)) {
        haptics.warning();
        setPhase('error');
        return;
      }
      const verdictResult = analyzeInci(result.text);
      setAnalysis(verdictResult);
      setPhase('result');
      verdictResult.verdict === 'toxic' ? haptics.warning() : haptics.success();
    } catch {
      haptics.error();
      setPhase('error');
    }
  };

  const reset = () => {
    setPhotoUri(null);
    setAnalysis(null);
    setPhase('camera');
  };

  /* ── Permission gate ────────────────────────────────────── */
  if (!permission?.granted) {
    return (
      <Screen>
        <ScreenHeader title={t('inci.title')} />
        <View style={{ gap: spacing.md, alignItems: 'center', marginTop: spacing.xl }}>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('groupSync.permission')}
          </Text>
          <PillButton label={t('health.grantCamera')} onPress={() => void requestPermission()} />
        </View>
      </Screen>
    );
  }

  /* ── Camera ─────────────────────────────────────────────── */
  if (phase === 'camera') {
    return (
      <Screen>
        <ScreenHeader title={t('inci.title')} />
        <GlassView
          rounded="md"
          style={{
            padding: spacing.lg,
            flexDirection: 'row',
            gap: spacing.md,
            alignItems: 'center',
            marginBottom: spacing.lg,
          }}
        >
          <Icon name="document-text" size={24} color={theme.colors.primary} />
          <Text variant="body" style={{ flex: 1 }}>
            {t('inci.instruction')}
          </Text>
        </GlassView>

        <View style={{ flex: 1, borderRadius: radii.xl, overflow: 'hidden' }}>
          <CameraView ref={camRef} style={{ flex: 1 }} facing="back" />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: radii.xl,
              borderWidth: 2,
              borderColor: '#FFFFFF55',
            }}
          />
        </View>

        <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
          <BouncyPressable
            pressedScale={0.88}
            haptic="none"
            onPress={() => void capture()}
            accessibilityLabel={t('inci.shoot')}
            style={{
              width: 74,
              height: 74,
              borderRadius: 37,
              borderWidth: 5,
              borderColor: theme.colors.primary,
              backgroundColor: theme.glass.fillStrong,
            }}
          />
        </View>
      </Screen>
    );
  }

  /* ── Analyzing ──────────────────────────────────────────── */
  if (phase === 'analyzing') {
    return (
      <Screen>
        <ScreenHeader title={t('inci.title')} />
        <View style={{ height: 340, borderRadius: radii.xl, overflow: 'hidden' }}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={{ flex: 1 }} contentFit="cover" />
          ) : null}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#00000044' }}>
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
        </View>
        <Text variant="subtitle" color="secondary" style={{ textAlign: 'center', marginTop: spacing.xl }}>
          {t('inci.analyzing')}
        </Text>
      </Screen>
    );
  }

  /* ── Error / unreadable ─────────────────────────────────── */
  if (phase === 'error') {
    return (
      <Screen>
        <ScreenHeader title={t('inci.title')} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
          <Icon name="eye-off-outline" size={64} tone="secondary" />
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('inci.readFail')}
          </Text>
          <View style={{ width: '100%' }}>
            <PillButton label={t('inci.retry')} onPress={reset} />
          </View>
        </View>
      </Screen>
    );
  }

  /* ── Verdict ────────────────────────────────────────────── */
  const result: InciAnalysis = analysis ?? { score: 50, verdict: 'chemical', findings: [] };
  const summary = analysis
    ? buildSummary(analysis, (k, p) => String(t(k, p as never)))
    : null;
  const meta = VERDICT_META[result.verdict];
  const band = scoreBand(result.score);
  const scoreColor =
    band === 'green'
      ? theme.colors.success
      : band === 'orange'
        ? theme.colors.accent
        : theme.colors.danger;

  const buy = shouldBuy(result);
  const buyColor = buy ? theme.colors.success : theme.colors.danger;

  return (
    <Screen scroll>
      <ScreenHeader title={t('inci.title')} />

      {/* Buy / don't buy — the one-glance answer */}
      <GlassView
        rounded="lg"
        floating
        style={{
          paddingVertical: spacing.lg,
          paddingHorizontal: spacing.xl,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
          marginBottom: spacing.xl,
          backgroundColor: buyColor + '1C',
        }}
      >
        <Icon name={buy ? 'checkmark-circle' : 'close-circle'} size={28} color={buyColor} />
        <Text variant="title" style={{ color: buyColor }}>
          {t(buy ? 'inci.buy' : 'inci.dontBuy')}
        </Text>
      </GlassView>

      {/* 1–100 score gauge */}
      <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
        <TimerRing
          progress={result.score / 100}
          size={210}
          strokeWidth={16}
          color={scoreColor}
          trackColor={theme.glass.border}
        >
          <Text
            style={{
              fontSize: 52,
              lineHeight: 60,
              fontWeight: '900',
              color: scoreColor,
              includeFontPadding: false,
            }}
          >
            {result.score}
          </Text>
          <Text variant="caption" color="secondary">
            /100 · {t('inci.score')}
          </Text>
        </TimerRing>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg }}>
          <Icon name={meta.icon} size={20} color={scoreColor} />
          <Text variant="heading" style={{ color: scoreColor }}>
            {t(meta.labelKey)}
          </Text>
        </View>
        <Text variant="body" color="secondary" style={{ textAlign: 'center', marginTop: 4 }}>
          {t(meta.descKey)}
        </Text>
      </View>

      {/* Verbal summary of the whole ingredient list */}
      {summary ? (
        <GlassView
          rounded="lg"
          floating
          style={{
            padding: spacing.lg,
            flexDirection: 'row',
            gap: spacing.md,
            marginBottom: spacing.xl,
          }}
        >
          <Icon name="reader" size={20} color={theme.colors.primary} />
          <Text variant="body" style={{ flex: 1 }}>
            {summary}
          </Text>
        </GlassView>
      ) : null}

      {/* Detected ingredients — expandable deep-dive cards */}
      {result.findings.length > 0 ? (
        <>
          <Text variant="heading">{t('inci.detected')}</Text>
          <Text variant="caption" color="secondary" style={{ marginBottom: spacing.md }}>
            {t('inci.tapHint')}
          </Text>
          <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
            {result.findings.map((f) => (
              <FindingCard key={f.id} finding={f} />
            ))}
          </View>
        </>
      ) : null}

      <Text variant="caption" color="secondary" style={{ textAlign: 'center', marginBottom: spacing.lg }}>
        {t('inci.disclaimer')}
      </Text>

      <PillButton label={t('inci.scanAgain')} onPress={reset} />
    </Screen>
  );
}

/* ── Expandable finding card (module level — stable identity) ──────────── */

function severityColor(theme: AppTheme, s: Severity): string {
  switch (s) {
    case 'red':
      return theme.colors.danger;
    case 'orange':
      return theme.colors.accent;
    case 'green':
      return theme.colors.success;
    default:
      return theme.colors.primary;
  }
}

function FindingCard({ finding }: { finding: IngredientFinding }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const color = severityColor(theme, finding.severity);

  return (
    <BouncyPressable haptic="light" pressedScale={0.98} onPress={() => setOpen((o) => !o)}>
      <GlassView rounded="md" style={{ padding: spacing.lg, gap: spacing.sm }}>
        {/* Header row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
          <View style={{ flex: 1 }}>
            <Text variant="subtitle">{t(`inci.ing.${finding.id}.name`)}</Text>
            <Text variant="caption" color="secondary" style={{ textTransform: 'capitalize' }} numberOfLines={1}>
              {finding.matched}
              {finding.position != null ? `  ·  #${finding.position}` : ''}
            </Text>
          </View>
          {finding.delta !== 0 ? (
            <Text variant="label" style={{ color }}>
              {finding.delta > 0 ? `+${finding.delta}` : `${finding.delta}`}
            </Text>
          ) : null}
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} tone="secondary" />
        </View>

        {/* Expanded: impact + tip */}
        {open ? (
          <Animated.View entering={FadeIn.duration(180)} style={{ gap: spacing.sm, marginTop: spacing.xs }}>
            {finding.highConcentration ? (
              <View
                style={{
                  flexDirection: 'row',
                  gap: spacing.sm,
                  padding: spacing.md,
                  borderRadius: radii.sm,
                  backgroundColor: theme.colors.danger + '16',
                }}
              >
                <Icon name="trending-up" size={16} color={theme.colors.danger} />
                <Text variant="caption" color="danger" style={{ flex: 1 }}>
                  {t('inci.highConc')}
                </Text>
              </View>
            ) : null}
            <Text variant="label" color="secondary">
              {t('inci.impactLabel')}
            </Text>
            <Text variant="body">{t(`inci.ing.${finding.id}.impact`)}</Text>
            <Text variant="label" color="secondary">
              {t('inci.tipLabel')}
            </Text>
            <Text variant="body" color="accent">
              {t(`inci.ing.${finding.id}.tip`)}
            </Text>
          </Animated.View>
        ) : null}
      </GlassView>
    </BouncyPressable>
  );
}
