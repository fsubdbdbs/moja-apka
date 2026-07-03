/**
 * Session detail (Module 3). Opened from the Logbook. The `new` id is the FAB
 * target — the live session engine (timers, flip, pause) is built in Group 2, so
 * for now it shows a friendly placeholder instead of a dead end.
 */
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import {
  GlassCard,
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Sheet,
  Text,
} from '@/components/ui';
import { estimateVitaminD } from '@/features/health/vitaminD';
import { useSessionStore } from '@/features/sessions/store';
import { toast } from '@/lib/toast';
import { radius as radii, spacing, useTheme } from '@/theme';
import { useFormatters } from '@/store/useFormatters';
import { useProfile } from '@/store/profile.store';

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <GlassView rounded="md" style={{ flex: 1, padding: spacing.lg, gap: 4 }}>
      <Text variant="caption" color="secondary">
        {label}
      </Text>
      <Text variant="heading">{value}</Text>
    </GlassView>
  );
}

export default function SessionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const fmt = useFormatters();
  const session = useSessionStore((s) => s.getById(id));
  const remove = useSessionStore((s) => s.remove);
  const weightKg = useProfile((s) => s.weightKg);
  const vitDSheet = useRef<BottomSheetModal>(null);
  const summaryRef = useRef<View>(null);

  const shareSummary = async () => {
    try {
      const uri = await captureRef(summaryRef, { format: 'png', quality: 1 });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
      else toast(t('summary.shared'), 'share-social');
    } catch {
      // capture/share unavailable — no-op
    }
  };

  if (!session) {
    return (
      <Screen>
        <ScreenHeader title={t('logbook.title')} closeIcon />
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}
        >
          <Icon name="timer-outline" size={64} color={theme.colors.accent} />
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('logbook.empty')}
          </Text>
        </View>
      </Screen>
    );
  }

  const started = new Date(session.startedAt);
  const vitD = estimateVitaminD(session, weightKg);

  return (
    <Screen scroll>
      <ScreenHeader title={format(started, 'EEEE, d LLLL')} closeIcon />

      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Stat label="Started" value={fmt.time(started)} />
          <Stat label="Duration" value={`${session.durationMin} min`} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Stat label="Avg UV" value={`${session.uvIndexAvg}`} />
          <Stat label="SED" value={`${session.sed}`} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Stat label="SPF" value={session.spf ? `${session.spf}` : 'None'} />
          <Stat label="Mode" value={session.mode.replace('_', ' ')} />
        </View>
      </View>

      {/* Module 28 — Vitamin D estimate */}
      <GlassCard style={{ marginTop: spacing.md }} onPress={() => vitDSheet.current?.present()}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.sun + '22',
            }}
          >
            <Icon name="nutrition" color={theme.colors.sun} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="label" color="secondary">
              {t('health.vitaminD')}
            </Text>
            <Text variant="heading" style={{ color: theme.colors.sun }}>
              {vitD.iu.toLocaleString()} {t('health.iu')}
            </Text>
          </View>
          <Icon name="chevron-forward" tone="secondary" />
        </View>
      </GlassCard>

      <Sheet ref={vitDSheet} title={t('health.vitaminD')}>
        <View style={{ gap: spacing.md }}>
          <Text variant="display" style={{ color: theme.colors.sun }}>
            {vitD.iu.toLocaleString()} {t('health.iu')}
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="body" color="secondary">
              {t('health.exposed')}
            </Text>
            <Text variant="subtitle">{vitD.exposedPct}%</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="body" color="secondary">
              {t('sun.uvIndex')}
            </Text>
            <Text variant="subtitle">{session.uvIndexAvg}</Text>
          </View>
          <Text variant="caption" color="secondary" style={{ marginTop: spacing.sm }}>
            {t('health.vitaminDNote')}
          </Text>
        </View>
      </Sheet>

      {/* Module 44 — shareable session summary graphic */}
      <View
        ref={summaryRef}
        collapsable={false}
        style={{ marginTop: spacing.lg, borderRadius: radii.xl, overflow: 'hidden' }}
      >
        <LinearGradient
          colors={theme.gradients.sunset}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: spacing.xl, gap: spacing.md }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Icon name="sunny" size={22} color="#FFFFFF" />
            <Text variant="subtitle" style={{ color: '#FFFFFF' }}>
              Helios
            </Text>
          </View>
          <Text variant="title" style={{ color: '#FFFFFF' }}>
            {format(started, 'd LLL yyyy')}
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing['2xl'] }}>
            <View>
              <Text variant="display" style={{ color: '#FFFFFF' }}>
                {session.durationMin}
              </Text>
              <Text variant="caption" style={{ color: '#FFFFFFCC' }}>
                {t('summary.minutes')}
              </Text>
            </View>
            <View>
              <Text variant="display" style={{ color: '#FFFFFF' }}>
                {session.sed}
              </Text>
              <Text variant="caption" style={{ color: '#FFFFFFCC' }}>
                {t('summary.sed')}
              </Text>
            </View>
            <View>
              <Text variant="display" style={{ color: '#FFFFFF' }}>
                {vitD.iu >= 1000 ? `${Math.round(vitD.iu / 100) / 10}k` : vitD.iu}
              </Text>
              <Text variant="caption" style={{ color: '#FFFFFFCC' }}>
                {t('health.iu')}
              </Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      <View style={{ marginTop: spacing.md }}>
        <PillButton
          label={t('summary.share')}
          variant="secondary"
          icon={<Icon name="share-social" size={18} />}
          onPress={() => void shareSummary()}
        />
      </View>

      <View style={{ marginTop: spacing.lg }}>
        <PillButton
          label={t('common.delete')}
          variant="danger"
          onPress={() => {
            remove(session.id);
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}
