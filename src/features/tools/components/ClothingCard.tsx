/** Module 38 — AI Clothing Recommendations widget. */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { GlassView, Icon, Text } from '@/components/ui';
import { useSun } from '@/features/sun/sun.store';
import { recommendClothing } from '@/features/tools/clothing';
import { radius as radii, spacing, useTheme } from '@/theme';

export function ClothingCard() {
  const { t } = useTranslation();
  const theme = useTheme();
  const conditions = useSun((s) => s.conditions);
  const items = recommendClothing(conditions);

  return (
    <GlassView rounded="lg" floating style={{ padding: spacing.lg, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon name="shirt" size={20} color={theme.colors.accent} />
        <Text variant="subtitle" numberOfLines={1}>
          {t('clothing.title')}
        </Text>
        <Text
          variant="caption"
          color="secondary"
          numberOfLines={1}
          style={{ flex: 1, textAlign: 'right' }}
        >
          {t('clothing.sub')}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {items.map((item) => (
          <View
            key={item.labelKey}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderRadius: radii.pill,
              backgroundColor: theme.glass.fill,
              borderWidth: 1,
              borderColor: theme.glass.border,
            }}
          >
            <Icon name={item.icon} size={16} color={theme.colors.primary} />
            <Text variant="caption">{t(item.labelKey)}</Text>
          </View>
        ))}
      </View>
    </GlassView>
  );
}
