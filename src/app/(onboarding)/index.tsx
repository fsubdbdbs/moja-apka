/**
 * Module 5 — Progressive Onboarding. Collects Fitzpatrick skin type + weight in
 * a short, animated multi-step flow, then writes to the profile store and marks
 * onboarding complete (the route guard then reveals the app).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import {
  GlassCard,
  Icon,
  PillButton,
  Screen,
  Text,
  TextField,
} from '@/components/ui';
import { SKIN_TYPES } from '@/features/onboarding/skinTypes';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme, type SkinTone } from '@/theme';
import { useProfile } from '@/store/profile.store';
import { useSettings } from '@/store/settings.store';

type Step = 'skin' | 'weight' | 'ready';

function ProgressDots({ index }: { index: number }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            width: i === index ? 24 : 8,
            height: 8,
            borderRadius: 4,
            backgroundColor:
              i <= index ? theme.colors.primary : theme.glass.border,
          }}
        />
      ))}
    </View>
  );
}

export default function Onboarding() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { lengthUnit } = useSettings();
  const { update, completeOnboarding } = useProfile();

  const [step, setStep] = useState<Step>('skin');
  const [skin, setSkin] = useState<SkinTone | null>(null);
  const [weight, setWeight] = useState('');

  const stepIndex = step === 'skin' ? 0 : step === 'weight' ? 1 : 2;

  const finish = () => {
    haptics.success();
    const kg =
      lengthUnit === 'in'
        ? Number(weight) * 0.453592 // lb → kg when imperial
        : Number(weight);
    update({
      skinType: skin,
      weightKg: Number.isFinite(kg) && kg > 0 ? Math.round(kg) : null,
    });
    completeOnboarding();
  };

  return (
    <Screen scroll contentContainerStyle={{ flexGrow: 1 }}>
      <View style={{ paddingVertical: spacing.lg }}>
        <ProgressDots index={stepIndex} />
      </View>

      {step === 'skin' ? (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={{ flex: 1, gap: spacing.lg }}>
          <View style={{ gap: spacing.sm }}>
            <Text variant="title">{t('onboarding.skinTitle')}</Text>
            <Text variant="body" color="secondary">
              {t('onboarding.skinSubtitle')}
            </Text>
          </View>
          <View style={{ gap: spacing.md }}>
            {SKIN_TYPES.map((type) => {
              const active = skin === type.id;
              return (
                <Pressable
                  key={type.id}
                  onPress={() => {
                    haptics.selection();
                    setSkin(type.id);
                  }}
                >
                  <GlassCard
                    padded
                    style={
                      active
                        ? { borderWidth: 2, borderColor: theme.colors.primary, borderRadius: radii.lg }
                        : undefined
                    }
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: radii.pill,
                          backgroundColor: type.swatch,
                        }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text variant="subtitle">
                          Type {type.roman} · {type.label}
                        </Text>
                        <Text variant="caption" color="secondary">
                          {type.description}
                        </Text>
                      </View>
                      {active ? (
                        <Icon name="checkmark-circle" color={theme.colors.primary} />
                      ) : null}
                    </View>
                  </GlassCard>
                </Pressable>
              );
            })}
          </View>
          <PillButton
            label={t('common.continue')}
            disabled={!skin}
            onPress={() => setStep('weight')}
          />
        </Animated.View>
      ) : null}

      {step === 'weight' ? (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={{ flex: 1, gap: spacing.lg }}>
          <View style={{ gap: spacing.sm }}>
            <Text variant="title">{t('onboarding.weightTitle')}</Text>
            <Text variant="body" color="secondary">
              {t('onboarding.weightSubtitle')}
            </Text>
          </View>
          <TextField
            icon="barbell-outline"
            keyboardType="numeric"
            placeholder={lengthUnit === 'in' ? 'lb' : 'kg'}
            value={weight}
            onChangeText={setWeight}
          />
          <View style={{ flex: 1 }} />
          <View style={{ gap: spacing.md }}>
            <PillButton
              label={t('common.continue')}
              disabled={!weight}
              onPress={() => setStep('ready')}
            />
            <Pressable onPress={() => setStep('ready')} style={{ alignItems: 'center' }}>
              <Text variant="label" color="secondary">
                {t('common.skip')}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      ) : null}

      {step === 'ready' ? (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}
        >
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.sun + '33',
            }}
          >
            <Icon name="sunny" size={54} color={theme.colors.sun} />
          </View>
          <Text variant="title" style={{ textAlign: 'center' }}>
            {t('onboarding.readyTitle')}
          </Text>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('onboarding.readySubtitle')}
          </Text>
          <View style={{ width: '100%', marginTop: spacing.lg }}>
            <PillButton label={t('common.done')} onPress={finish} />
          </View>
        </Animated.View>
      ) : null}
    </Screen>
  );
}
