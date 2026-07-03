/**
 * Dashboard card — suggested safe sun time from the live UV + the user's skin
 * type, so they know how long to tan without burning.
 */
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassCard, Icon, Text } from '@/components/ui';
import { SKIN_TYPES } from '@/features/onboarding/skinTypes';
import { safeExposureMinutes } from '@/features/health/safeExposure';
import { useSun } from '@/features/sun/sun.store';
import { spacing, useTheme } from '@/theme';
import { useProfile } from '@/store/profile.store';

export function SafeTimeCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const skinType = useProfile((s) => s.skinType);
  const uv = useSun((s) => s.effectiveUV());

  const minutes = safeExposureMinutes(uv, skinType);
  const skin = SKIN_TYPES.find((s) => s.id === skinType);
  const noRisk = !Number.isFinite(minutes) || uv <= 0;

  return (
    <GlassCard onPress={() => router.push('/session/active')} floating>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.success + '22',
          }}
        >
          <Icon name="timer" size={26} color={theme.colors.success} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="label" color="secondary">
            {t('safeTime.title')}
          </Text>
          {noRisk ? (
            <Text variant="heading" color="secondary">
              {t('safeTime.noSun')}
            </Text>
          ) : (
            <Text variant="heading">{t('safeTime.min', { min: minutes })}</Text>
          )}
          <Text variant="caption" color="secondary">
            {skin
              ? t('safeTime.forSkin', { type: skin.roman, uv })
              : t('safeTime.noSkin')}
          </Text>
        </View>
        <Icon name="chevron-forward" tone="secondary" />
      </View>
    </GlassCard>
  );
}
