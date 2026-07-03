/**
 * Active Session screen — the heart of Group 2. Opens from the central FAB.
 * Setup → running, with the giant pause/resume (13), flip rotator (14), SPF
 * wash-off (16), voice (15) + haptics, beach mode (12), soundscapes (18) and
 * group sync (17). 100% offline (11).
 *
 * Performance: the engine ticks every second, so the screen is split into small
 * memoized blocks with narrow Zustand selectors — only the timer/health strips
 * re-render per tick, never the whole screen. All helper components live at
 * module level (inline definitions would remount their subtree every render).
 */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { memo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, View } from 'react-native';

import {
  BouncyPressable,
  GlassView,
  Icon,
  PillButton,
  Screen,
  Text,
  TextField,
  type IconName,
} from '@/components/ui';
import { CoTrackSheet } from '@/features/family/components/CoTrackSheet';
import { useFamily } from '@/features/family/family.store';
import { safeExposureMinutes } from '@/features/health/safeExposure';
import { useSun } from '@/features/sun/sun.store';
import { BeachModeView } from '@/features/session/components/BeachModeView';
import { FlipRotator } from '@/features/session/components/FlipRotator';
import { GroupSyncSheet } from '@/features/session/components/GroupSyncSheet';
import { SoundscapeSheet } from '@/features/session/components/SoundscapeSheet';
import { TimerRing } from '@/features/session/components/TimerRing';
import {
  formatClock,
  useActiveSession,
  type SyncPayload,
} from '@/features/session/activeSession.store';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme, type AppTheme } from '@/theme';
import { useSettings } from '@/store/settings.store';
import { useProfile } from '@/store/profile.store';

const DURATIONS = [15, 30, 45, 60, 90];
const SPFS = [0, 15, 30, 50];

function useLabels(segments: number): string[] {
  const { t } = useTranslation();
  if (segments === 1) return [t('session.wholeBody')];
  if (segments === 2) return [t('session.front'), t('session.back')];
  return Array.from({ length: segments }, (_, i) => t('session.side', { n: i + 1 }));
}

const clampPct = (n: number) => Math.max(0, Math.min(100, n));
const gradeColor = (theme: AppTheme, pct: number) =>
  pct > 50 ? theme.colors.success : pct > 20 ? theme.colors.accent : theme.colors.danger;

/* ══ Per-second blocks (memoized, narrow subscriptions) ══════════════════ */

/** Ring + big clock. Subscribes to the per-second fields only. */
const TimerBlock = memo(function TimerBlock({ labels }: { labels: string[] }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const elapsedSec = useActiveSession((x) => x.elapsedSec);
  const plannedMin = useActiveSession((x) => x.plannedMin);
  const currentSide = useActiveSession((x) => x.currentSide);
  const paused = useActiveSession((x) => x.status === 'paused');

  const plannedSec = plannedMin * 60;
  const remaining = Math.max(0, plannedSec - elapsedSec);
  const progress = plannedSec > 0 ? elapsedSec / plannedSec : 0;

  return (
    <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
      <TimerRing progress={progress} color={theme.colors.accent} trackColor={theme.glass.fill}>
        <Text variant="label" color="secondary">
          {labels[currentSide]}
        </Text>
        <Text
          style={{
            fontSize: 56,
            lineHeight: 66,
            fontWeight: '900',
            color: theme.colors.text,
            textAlign: 'center',
            includeFontPadding: false,
          }}
        >
          {formatClock(remaining)}
        </Text>
        <Text variant="caption" color="secondary">
          {paused ? t('session.paused') : t('session.remaining')}
        </Text>
      </TimerRing>
    </View>
  );
});

/** Rotator + "next flip in…" countdown. */
const FlipSection = memo(function FlipSection({ labels }: { labels: string[] }) {
  const { t } = useTranslation();
  const elapsedSec = useActiveSession((x) => x.elapsedSec);
  const plannedMin = useActiveSession((x) => x.plannedMin);
  const segments = useActiveSession((x) => x.segments);
  const currentSide = useActiveSession((x) => x.currentSide);

  const segLen = (plannedMin * 60) / segments;
  const nextFlipSec = currentSide < segments - 1 ? segLen - (elapsedSec % segLen) : 0;

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <FlipRotator labels={labels} current={currentSide} />
      {nextFlipSec > 0 ? (
        <Text variant="caption" color="secondary" style={{ textAlign: 'center', marginTop: spacing.sm }}>
          {t('session.nextFlip', { time: formatClock(nextFlipSec) })}
        </Text>
      ) : null}
    </View>
  );
});

function ProgressBar({ pct, color, track, height = 8 }: { pct: number; color: string; track: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color }} />
    </View>
  );
}

/** Health bars: safe exposure (27), SPF (29), fresh skin (32), child (37). */
const HealthStrip = memo(function HealthStrip() {
  const { t } = useTranslation();
  const theme = useTheme();
  const sed = useActiveSession((x) => x.sed);
  const sedLimit = useActiveSession((x) => x.sedLimit);
  const burnAlarmed = useActiveSession((x) => x.burnAlarmed);
  const safeSecondsRemaining = useActiveSession((x) => x.safeSecondsRemaining);
  const spf = useActiveSession((x) => x.spf);
  const initialSpf = useActiveSession((x) => x.initialSpf);
  const freshSkin = useActiveSession((x) => x.freshSkin);
  const child = useActiveSession((x) => x.child);

  const safePct = clampPct(100 - (sed / sedLimit) * 100);
  const safeColor = burnAlarmed ? theme.colors.danger : gradeColor(theme, safePct);
  const spfPct = initialSpf > 0 ? clampPct((spf / initialSpf) * 100) : 0;
  const spfColor = gradeColor(theme, spfPct);
  const freshPct = freshSkin ? clampPct((freshSkin.sed / freshSkin.sedLimit) * 100) : 0;
  const childPct = child ? clampPct(100 - (sed / child.sedLimit) * 100) : 0;
  const parentRemainingDose = sedLimit - sed;
  const childSafeSeconds =
    child && parentRemainingDose > 0
      ? safeSecondsRemaining * ((child.sedLimit - sed) / parentRemainingDose)
      : 0;
  const childColor = child?.alarmed ? theme.colors.danger : gradeColor(theme, childPct);

  return (
    <View style={{ gap: spacing.md, marginBottom: spacing.lg }}>
      <GlassView rounded="md" style={{ padding: spacing.lg, gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="label" color="secondary">
            {t('health.safeTime')}
          </Text>
          <Text variant="subtitle" style={{ color: safeColor }}>
            {burnAlarmed || safeSecondsRemaining <= 0
              ? t('health.burnRisk')
              : formatClock(safeSecondsRemaining)}
          </Text>
        </View>
        <ProgressBar pct={safePct} color={safeColor} track={theme.glass.border} />
      </GlassView>

      {initialSpf > 0 ? (
        <GlassView rounded="md" style={{ padding: spacing.lg, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text variant="label" color="secondary">
              {t('health.spfLayer')} · SPF {spf}
            </Text>
            <Text variant="label" style={{ color: spfColor }}>
              {spfPct}%
            </Text>
          </View>
          <ProgressBar pct={spfPct} color={spfColor} track={theme.glass.border} />
        </GlassView>
      ) : null}

      {freshSkin ? (
        <GlassView rounded="md" style={{ padding: spacing.lg, gap: 8, backgroundColor: theme.colors.danger + '18' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Icon name="alert-circle" size={18} color={theme.colors.danger} />
            <Text variant="label" color="danger" style={{ flex: 1 }}>
              {t('health.freshSkin')}
            </Text>
          </View>
          <Text variant="caption" color="secondary">
            {t('health.freshSkinWarn')}
          </Text>
          <ProgressBar pct={freshPct} color={theme.colors.danger} track={theme.glass.border} height={6} />
        </GlassView>
      ) : null}

      {child ? (
        <GlassView rounded="md" style={{ padding: spacing.lg, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="people" size={16} color={childColor} />
              <Text variant="label" style={{ color: childColor }}>
                {child.name}
              </Text>
            </View>
            <Text variant="label" style={{ color: childColor }}>
              {child.alarmed ? t('health.burnRisk') : formatClock(childSafeSeconds)}
            </Text>
          </View>
          <ProgressBar pct={childPct} color={childColor} track={theme.glass.border} />
        </GlassView>
      ) : null}
    </View>
  );
});

/** UV / SED / protection chips. */
const StatChips = memo(function StatChips() {
  const { t } = useTranslation();
  const uvIndex = useActiveSession((x) => x.uvIndex);
  const sed = useActiveSession((x) => x.sed);
  const spf = useActiveSession((x) => x.spf);
  const spfActive = useActiveSession((x) => x.spfActive);

  return (
    <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg }}>
      <StatChip label="UV" value={`${uvIndex}`} icon="sunny" />
      <StatChip label="SED" value={`${sed}`} icon="pulse" />
      <StatChip
        label={t('session.protection')}
        value={spfActive ? `SPF ${spf}` : t('session.unprotected')}
        icon={spfActive ? 'shield-checkmark' : 'shield-half'}
        warn={!spfActive}
      />
    </View>
  );
});

/* ══ Small stateless helpers (module level — stable identity) ═══════════ */

function StatChip({ label, value, icon, warn }: { label: string; value: string; icon: IconName; warn?: boolean }) {
  const theme = useTheme();
  return (
    <GlassView rounded="md" style={{ flex: 1, padding: spacing.md, gap: 4, alignItems: 'center' }}>
      <Icon name={icon} size={18} color={warn ? theme.colors.danger : theme.colors.accent} />
      <Text variant="subtitle" color={warn ? 'danger' : 'primary'}>
        {value}
      </Text>
      <Text variant="caption" color="secondary">
        {label}
      </Text>
    </GlassView>
  );
}

function IconToggle({ icon, active, onPress }: { icon: IconName; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <BouncyPressable
      pressedScale={0.9}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        borderRadius: radii.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: active ? theme.colors.primary + '22' : theme.glass.fill,
        borderWidth: 1,
        borderColor: theme.glass.border,
      }}
    >
      <Icon name={icon} size={20} color={active ? theme.colors.primary : theme.colors.textSecondary} />
    </BouncyPressable>
  );
}

function Action({ icon, label, onPress, highlight }: { icon: IconName; label: string; onPress: () => void; highlight?: boolean }) {
  const theme = useTheme();
  return (
    <BouncyPressable pressedScale={0.92} haptic="light" onPress={onPress} style={{ alignItems: 'center', gap: 6, width: '22%' }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: radii.lg,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: highlight ? theme.colors.danger + '22' : theme.glass.fill,
          borderWidth: 1,
          borderColor: highlight ? theme.colors.danger : theme.glass.border,
        }}
      >
        <Icon name={icon} size={22} color={highlight ? theme.colors.danger : theme.colors.text} />
      </View>
      <Text variant="caption" color="secondary" numberOfLines={1} style={{ textAlign: 'center' }}>
        {label}
      </Text>
    </BouncyPressable>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
      <Text variant="label" color="secondary">
        {label}
      </Text>
      {children}
    </View>
  );
}

function Chips<T extends number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <BouncyPressable
            key={o.value}
            pressedScale={0.92}
            onPress={() => onChange(o.value)}
            style={{
              paddingHorizontal: spacing.lg,
              paddingVertical: spacing.sm,
              borderRadius: radii.pill,
              backgroundColor: active ? theme.colors.primary : theme.glass.fill,
              borderWidth: 1,
              borderColor: active ? theme.colors.primary : theme.glass.border,
            }}
          >
            <Text variant="label" color={active ? 'inverse' : 'primary'}>
              {o.label}
            </Text>
          </BouncyPressable>
        );
      })}
    </View>
  );
}

/* ══ Screen ══════════════════════════════════════════════════════════════ */

export default function ActiveSession() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { voice, update } = useSettings();

  // Slow-changing fields only — the per-second fields live in the memo blocks.
  const status = useActiveSession((x) => x.status);
  const segments = useActiveSession((x) => x.segments);
  const plannedMin = useActiveSession((x) => x.plannedMin);
  const initialSpf = useActiveSession((x) => x.initialSpf);
  const spfActive = useActiveSession((x) => x.spfActive);
  const hasFreshSkin = useActiveSession((x) => x.freshSkin !== null);
  const hasChild = useActiveSession((x) => x.child !== null);
  const beachMode = useActiveSession((x) => x.beachMode);
  // Actions (stable references — never cause re-renders).
  const start = useActiveSession((x) => x.start);
  const stop = useActiveSession((x) => x.stop);
  const pause = useActiveSession((x) => x.pause);
  const resume = useActiveSession((x) => x.resume);
  const flipNow = useActiveSession((x) => x.flipNow);
  const washOff = useActiveSession((x) => x.washOff);
  const reapplySpf = useActiveSession((x) => x.reapplySpf);
  const exposeFreshSkin = useActiveSession((x) => x.exposeFreshSkin);
  const toggleBeachMode = useActiveSession((x) => x.toggleBeachMode);
  const setPlannedMin = useActiveSession((x) => x.setPlannedMin);
  const setSpf = useActiveSession((x) => x.setSpf);
  const setSegments = useActiveSession((x) => x.setSegments);
  const getSyncPayload = useActiveSession((x) => x.getSyncPayload);

  const soundRef = useRef<BottomSheetModal>(null);
  const syncRef = useRef<BottomSheetModal>(null);
  const familyRef = useRef<BottomSheetModal>(null);
  const familyCount = useFamily((f) => f.members.length);
  const [customMin, setCustomMin] = useState('');
  const skinType = useProfile((p) => p.skinType);
  const currentUV = useSun((su) => su.currentUV());
  const suggestedMin = safeExposureMinutes(currentUV, skinType);

  const labels = useLabels(segments);
  const join = (payload: SyncPayload) => start({ ...payload, startedAt: payload.startedAt });

  const endSession = () => {
    haptics.warning();
    Alert.alert(t('session.end'), t('session.endConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('session.end'),
        style: 'destructive',
        onPress: () => {
          stop(true);
          router.back();
        },
      },
    ]);
  };

  /* ── Setup ─────────────────────────────────────────────────────────── */
  if (status === 'setup') {
    return (
      <Screen scroll>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: spacing.lg,
          }}
        >
          <Text variant="title">{t('session.setupTitle')}</Text>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Icon name="close" size={26} />
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: spacing.xl }}>
          <Icon name="cloud-offline" size={16} tone="secondary" />
          <Text variant="caption" color="secondary">
            {t('session.offlineReady')}
          </Text>
        </View>

        <Field label={t('session.duration')}>
          <Chips
            options={DURATIONS.map((d) => ({ value: d, label: `${d}m` }))}
            value={plannedMin}
            onChange={(v) => {
              setCustomMin('');
              setPlannedMin(v);
            }}
          />
          <TextField
            keyboardType="number-pad"
            placeholder={t('session.customMin')}
            icon="create-outline"
            value={customMin}
            onChangeText={(v) => {
              const digits = v.replace(/[^0-9]/g, '').slice(0, 3);
              setCustomMin(digits);
              const n = parseInt(digits, 10);
              if (n > 0) setPlannedMin(n);
            }}
            containerStyle={{ marginTop: spacing.sm }}
          />
          {Number.isFinite(suggestedMin) ? (
            <BouncyPressable
              onPress={() => {
                setCustomMin('');
                setPlannedMin(suggestedMin);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm }}
            >
              <Icon name="bulb" size={16} color={theme.colors.accent} />
              <Text variant="label" color="accent">
                {t('session.suggested', { min: suggestedMin })}
              </Text>
            </BouncyPressable>
          ) : null}
        </Field>

        <Field label={t('session.spf')}>
          <Chips
            options={SPFS.map((v) => ({
              value: v,
              label: v === 0 ? t('session.spfNone') : `SPF ${v}`,
            }))}
            value={initialSpf}
            onChange={setSpf}
          />
        </Field>

        <Field label={t('session.flips')}>
          <Chips
            options={[
              { value: 1, label: t('session.noFlips') },
              { value: 2, label: t('session.sides2') },
              { value: 4, label: t('session.sides4') },
            ]}
            value={segments}
            onChange={setSegments}
          />
        </Field>

        <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
          <PillButton
            label={t('session.start')}
            icon={<Icon name="sunny" size={20} color={theme.colors.textInverse} />}
            onPress={() => start()}
          />
          <PillButton
            label={t('session.join')}
            variant="secondary"
            icon={<Icon name="qr-code" size={18} />}
            onPress={() => syncRef.current?.present()}
          />
        </View>

        <GroupSyncSheet ref={syncRef} payload={null} onJoin={join} />
      </Screen>
    );
  }

  /* ── Running / paused ──────────────────────────────────────────────── */
  const paused = status === 'paused';

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: spacing.lg,
          }}
        >
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Icon name="chevron-down" size={28} />
          </Pressable>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <IconToggle
              icon={voice ? 'volume-high' : 'volume-mute'}
              active={voice}
              onPress={() => update({ voice: !voice })}
            />
            <IconToggle icon="sunny" active={false} onPress={toggleBeachMode} />
          </View>
        </View>

        <TimerBlock labels={labels} />
        <FlipSection labels={labels} />
        <HealthStrip />
        <StatChips />

        {/* Giant pause/resume (Module 13) */}
        <BouncyPressable
          pressedScale={0.97}
          haptic="medium"
          onPress={() => (paused ? resume() : pause())}
          style={{ marginBottom: spacing.lg }}
        >
          <LinearGradient
            colors={paused ? theme.gradients.aurora : theme.gradients.sunset}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 84,
              borderRadius: radii.xl,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing.md,
            }}
          >
            <Icon name={paused ? 'play' : 'pause'} size={30} color={theme.colors.textInverse} />
            <Text variant="heading" color="inverse">
              {paused ? t('session.resume') : t('session.pause')}
            </Text>
          </LinearGradient>
        </BouncyPressable>

        {/* Actions */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' }}>
          <Action icon="sync" label={t('session.flipNow')} onPress={flipNow} />
          {spfActive ? (
            <Action icon="rainy" label={t('session.washOff')} onPress={washOff} />
          ) : (
            <Action icon="shield" label={t('session.reapply')} onPress={reapplySpf} highlight />
          )}
          <Action icon="musical-notes" label={t('session.sounds')} onPress={() => soundRef.current?.present()} />
          <Action icon="qr-code" label={t('session.share')} onPress={() => syncRef.current?.present()} />
        </View>

        {!hasFreshSkin ? (
          <View style={{ marginTop: spacing.lg }}>
            <PillButton
              label={t('health.freshSkinBtn')}
              variant="secondary"
              icon={<Icon name="shirt" size={18} />}
              onPress={exposeFreshSkin}
            />
          </View>
        ) : null}

        {familyCount > 0 && !hasChild ? (
          <View style={{ marginTop: spacing.md }}>
            <PillButton
              label={t('family.coTrack')}
              variant="secondary"
              icon={<Icon name="people" size={18} />}
              onPress={() => familyRef.current?.present()}
            />
          </View>
        ) : null}

        <View style={{ marginTop: spacing.lg }}>
          <PillButton label={t('session.end')} variant="danger" onPress={endSession} />
        </View>
      </Screen>

      {beachMode ? <BeachModeView labels={labels} /> : null}

      <SoundscapeSheet ref={soundRef} />
      <GroupSyncSheet ref={syncRef} payload={getSyncPayload()} onJoin={join} />
      <CoTrackSheet ref={familyRef} />
    </View>
  );
}
