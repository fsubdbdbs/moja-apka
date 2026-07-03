/**
 * Module 12 — High-Contrast Beach Mode. Drops all glassmorphism for pure OLED
 * black + giant bright type readable through sunglasses in blinding sun (and
 * easy on battery/heat). Giant pause/flip targets (Modules 13/14).
 */
import { useEffect } from 'react';
import { Pressable, Text as RNText, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptics } from '@/lib/haptics';
import { formatClock, useActiveSession } from '@/features/session/activeSession.store';

const YELLOW = '#FFE500';
const WHITE = '#FFFFFF';

function BigButton({
  label,
  onPress,
  filled,
}: {
  label: string;
  onPress: () => void;
  filled?: boolean;
}) {
  return (
    <Pressable
      onPress={() => {
        haptics.heavy();
        onPress();
      }}
      style={{
        flex: 1,
        height: 96,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: filled ? YELLOW : '#000000',
        borderWidth: filled ? 0 : 3,
        borderColor: YELLOW,
      }}
    >
      <RNText
        style={{
          color: filled ? '#000000' : YELLOW,
          fontSize: 28,
          fontWeight: '900',
          letterSpacing: 1,
        }}
      >
        {label}
      </RNText>
    </Pressable>
  );
}

export function BeachModeView({ labels }: { labels: string[] }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    status,
    elapsedSec,
    plannedMin,
    currentSide,
    spfActive,
    pause,
    resume,
    flipNow,
    reapplySpf,
    toggleBeachMode,
  } = useActiveSession();

  const remaining = Math.max(0, plannedMin * 60 - elapsedSec);
  const paused = status === 'paused';

  // Subtle breathing on the time so the screen never looks frozen.
  const breathe = useSharedValue(1);
  useEffect(() => {
    breathe.value = withRepeat(withTiming(1.02, { duration: 1400 }), -1, true);
  }, [breathe]);
  const breatheStyle = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value }] }));

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#000000',
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom + 16,
        paddingHorizontal: 20,
      }}
    >
      <Pressable
        onPress={() => {
          haptics.selection();
          toggleBeachMode();
        }}
        style={{ alignSelf: 'flex-end', padding: 10 }}
      >
        <RNText style={{ color: WHITE, fontSize: 16, fontWeight: '700' }}>
          {t('session.beachOff')} ✕
        </RNText>
      </Pressable>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <RNText style={{ color: WHITE, fontSize: 40, lineHeight: 48, fontWeight: '900', letterSpacing: 2, includeFontPadding: false }}>
          {labels[currentSide]?.toUpperCase()}
        </RNText>
        <Animated.Text
          style={[
            {
              color: YELLOW,
              fontSize: 104,
              lineHeight: 118,
              fontWeight: '900',
              letterSpacing: 2,
              textAlign: 'center',
              includeFontPadding: false,
            },
            breatheStyle,
          ]}
        >
          {formatClock(remaining)}
        </Animated.Text>
        <RNText style={{ color: paused ? YELLOW : '#FFFFFF99', fontSize: 22, fontWeight: '800' }}>
          {paused ? t('session.paused').toUpperCase() : t('session.remaining').toUpperCase()}
        </RNText>
        {!spfActive ? (
          <Pressable
            onPress={() => reapplySpf()}
            style={{
              marginTop: 12,
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 999,
              backgroundColor: YELLOW,
            }}
          >
            <RNText style={{ color: '#000', fontSize: 20, fontWeight: '900' }}>
              {t('session.reapply').toUpperCase()}
            </RNText>
          </Pressable>
        ) : null}
      </View>

      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <BigButton label={t('session.flipNow').toUpperCase()} onPress={flipNow} />
          <BigButton
            label={(paused ? t('session.resume') : t('session.pause')).toUpperCase()}
            filled
            onPress={() => (paused ? resume() : pause())}
          />
        </View>
      </View>
    </View>
  );
}
