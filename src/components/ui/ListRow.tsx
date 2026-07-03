/** Settings/list row on a glass surface: icon · title/subtitle · right accessory. */
import { View } from 'react-native';

import { BouncyPressable } from '@/components/motion/BouncyPressable';
import { radius as radii, spacing, useTheme } from '@/theme';
import { GlassView } from './GlassView';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface ListRowProps {
  icon?: IconName;
  iconColor?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
  destructive?: boolean;
}

export function ListRow({
  icon,
  iconColor,
  title,
  subtitle,
  right,
  onPress,
  showChevron = true,
  destructive = false,
}: ListRowProps) {
  const theme = useTheme();

  const body = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: radii.sm,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: (iconColor ?? theme.colors.primary) + '22',
          }}
        >
          <Icon name={icon} size={20} color={iconColor ?? theme.colors.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="subtitle" color={destructive ? 'danger' : 'primary'}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="secondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {onPress && showChevron && !right ? (
        <Icon name="chevron-forward" size={18} tone="secondary" />
      ) : null}
    </View>
  );

  if (!onPress) {
    return <GlassView rounded="md">{body}</GlassView>;
  }

  return (
    <BouncyPressable haptic="light" onPress={onPress}>
      <GlassView rounded="md">{body}</GlassView>
    </BouncyPressable>
  );
}
