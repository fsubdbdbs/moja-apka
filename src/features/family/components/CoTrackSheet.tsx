/**
 * Module 37 — pick a family member to co-track in the active session. Their
 * (stricter) skin type drives a second protection bar with earlier alarms.
 */
import { useBottomSheetModal } from '@gorhom/bottom-sheet';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { GlassView, Icon, PillButton, Sheet, Text } from '@/components/ui';
import { memberSedLimit, useFamily } from '@/features/family/family.store';
import { useActiveSession } from '@/features/session/activeSession.store';
import { SKIN_TYPES } from '@/features/onboarding/skinTypes';
import { radius as radii, spacing, useTheme } from '@/theme';

export const CoTrackSheet = forwardRef<BottomSheetModal>((_props, ref) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { dismiss } = useBottomSheetModal();
  const members = useFamily((s) => s.members);
  const child = useActiveSession((s) => s.child);
  const attachChild = useActiveSession((s) => s.attachChild);
  const detachChild = useActiveSession((s) => s.detachChild);

  return (
    <Sheet ref={ref} title={t('family.coTrack')}>
      {members.length === 0 ? (
        <Text variant="body" color="secondary">
          {t('family.empty')}
        </Text>
      ) : (
        <View style={{ gap: spacing.md }}>
          {members.map((m) => {
            const info = SKIN_TYPES.find((s) => s.id === m.skinType);
            const active = child?.name === m.name;
            return (
              <Pressable
                key={m.id}
                onPress={() => {
                  attachChild(m.name, memberSedLimit(m));
                  dismiss();
                }}
              >
                <GlassView
                  rounded="md"
                  style={{
                    padding: spacing.md,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                    borderWidth: active ? 2 : 0,
                    borderColor: theme.colors.primary,
                  }}
                >
                  <View style={{ width: 40, height: 40, borderRadius: radii.pill, backgroundColor: info?.swatch, alignItems: 'center', justifyContent: 'center' }}>
                    <Text variant="label" style={{ color: '#00000088' }}>
                      {info?.roman}
                    </Text>
                  </View>
                  <Text variant="subtitle" style={{ flex: 1 }}>
                    {m.name}
                  </Text>
                  {active ? <Icon name="checkmark-circle" color={theme.colors.primary} /> : null}
                </GlassView>
              </Pressable>
            );
          })}
          {child ? (
            <PillButton
              label={t('family.remove')}
              variant="secondary"
              onPress={() => {
                detachChild();
                dismiss();
              }}
            />
          ) : null}
        </View>
      )}
    </Sheet>
  );
});

CoTrackSheet.displayName = 'CoTrackSheet';
