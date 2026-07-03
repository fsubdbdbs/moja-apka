/**
 * Module 18 — Soundscapes & Breathwork. A bottom sheet that loops ambient audio
 * (expo-audio) while the timer runs. Ships streaming demo tracks; swap the URIs
 * for bundled local files (require('../../assets/audio/ocean.mp3')) for full
 * offline playback.
 */
import { useAudioPlayer } from 'expo-audio';
import { forwardRef, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';

import { Icon, Sheet, Text, type IconName } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import { useTranslation } from 'react-i18next';

interface Track {
  id: string;
  labelKey: string;
  icon: IconName;
  uri: string;
}

// Stable, public demo streams. Replace with local ocean/lo-fi loops for offline.
const TRACKS: Track[] = [
  {
    id: 'ocean',
    labelKey: 'soundscapes.ocean',
    icon: 'water',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'lofi',
    labelKey: 'soundscapes.lofi',
    icon: 'musical-notes',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  },
  {
    id: 'forest',
    labelKey: 'soundscapes.forest',
    icon: 'leaf',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export const SoundscapeSheet = forwardRef<BottomSheetModal>((_props, ref) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [selected, setSelected] = useState<string | null>(null);

  const track = TRACKS.find((x) => x.id === selected) ?? null;
  const player = useAudioPlayer(track ? { uri: track.uri } : null);

  useEffect(() => {
    if (!track) {
      player.pause();
      return;
    }
    player.loop = true;
    player.volume = 0.85;
    player.play();
  }, [selected, track, player]);

  const choose = (id: string) => {
    haptics.selection();
    setSelected((prev) => (prev === id ? null : id));
  };

  return (
    <Sheet ref={ref} title={t('soundscapes.title')}>
      <Text variant="body" color="secondary" style={{ marginBottom: spacing.md }}>
        {t('soundscapes.subtitle')}
      </Text>

      <View style={{ gap: spacing.md }}>
        <Row
          active={selected === null}
          icon="volume-mute"
          label={t('soundscapes.off')}
          onPress={() => {
            haptics.selection();
            setSelected(null);
          }}
        />
        {TRACKS.map((tr) => (
          <Row
            key={tr.id}
            active={selected === tr.id}
            icon={tr.icon}
            label={t(tr.labelKey)}
            onPress={() => choose(tr.id)}
          />
        ))}
      </View>

      <Text
        variant="caption"
        color="secondary"
        style={{ marginTop: spacing.lg, textAlign: 'center' }}
      >
        {t('soundscapes.note')}
      </Text>
    </Sheet>
  );

  function Row({
    active,
    icon,
    label,
    onPress,
  }: {
    active: boolean;
    icon: IconName;
    label: string;
    onPress: () => void;
  }) {
    return (
      <Pressable onPress={onPress}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            padding: spacing.lg,
            borderRadius: radii.md,
            backgroundColor: active ? theme.colors.primary + '22' : theme.glass.fill,
            borderWidth: active ? 1.5 : 1,
            borderColor: active ? theme.colors.primary : theme.glass.border,
          }}
        >
          <Icon name={icon} color={active ? theme.colors.primary : theme.colors.textSecondary} />
          <Text variant="subtitle" style={{ flex: 1 }}>
            {label}
          </Text>
          {active ? <Icon name="pause-circle" color={theme.colors.primary} /> : (
            <Icon name="play-circle" tone="secondary" />
          )}
        </View>
      </Pressable>
    );
  }
});

SoundscapeSheet.displayName = 'SoundscapeSheet';
