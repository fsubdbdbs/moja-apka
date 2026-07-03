/** Module 37 — Multi-Profile Family Protection management. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import {
  GlassCard,
  GlassView,
  Icon,
  PillButton,
  Screen,
  ScreenHeader,
  Text,
  TextField,
} from '@/components/ui';
import { useFamily } from '@/features/family/family.store';
import { SKIN_TYPES } from '@/features/onboarding/skinTypes';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme, type SkinTone } from '@/theme';

export default function Family() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { members, addMember, removeMember } = useFamily();
  const [name, setName] = useState('');
  const [skin, setSkin] = useState<SkinTone>('type2');

  const add = () => {
    if (!name.trim()) return;
    addMember(name.trim(), skin);
    setName('');
    setSkin('type2');
  };

  return (
    <Screen scroll>
      <ScreenHeader title={t('family.title')} />
      <Text variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
        {t('family.sub')}
      </Text>

      {/* Members */}
      {members.length === 0 ? (
        <GlassView rounded="lg" style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl }}>
          <Icon name="people" size={36} tone="secondary" />
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('family.empty')}
          </Text>
        </GlassView>
      ) : (
        <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
          {members.map((m) => {
            const info = SKIN_TYPES.find((s) => s.id === m.skinType);
            return (
              <GlassCard key={m.id}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: info?.swatch, alignItems: 'center', justifyContent: 'center' }}>
                    <Text variant="label" style={{ color: '#00000088' }}>
                      {info?.roman}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="subtitle">{m.name}</Text>
                    <Text variant="caption" color="secondary">
                      {info?.label}
                    </Text>
                  </View>
                  <Pressable onPress={() => { haptics.warning(); removeMember(m.id); }} hitSlop={10}>
                    <Icon name="trash-outline" tone="danger" />
                  </Pressable>
                </View>
              </GlassCard>
            );
          })}
        </View>
      )}

      {/* Add member */}
      <Text variant="heading" style={{ marginBottom: spacing.md }}>
        {t('family.add')}
      </Text>
      <View style={{ gap: spacing.md }}>
        <TextField
          label={t('family.name')}
          icon="person-outline"
          placeholder={t('family.namePlaceholder')}
          value={name}
          onChangeText={setName}
        />
        <Text variant="label" color="secondary">
          {t('family.skinType')}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {SKIN_TYPES.map((s) => {
            const active = skin === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => { haptics.selection(); setSkin(s.id); }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radii.pill,
                  backgroundColor: s.swatch,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: active ? 3 : 0,
                  borderColor: theme.colors.primary,
                }}
              >
                <Text variant="label" style={{ color: '#00000088' }}>
                  {s.roman}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <PillButton label={t('family.add')} disabled={!name.trim()} onPress={add} />
      </View>
    </Screen>
  );
}
