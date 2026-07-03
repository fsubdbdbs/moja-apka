/** Themed icon wrapper over Ionicons (cross-platform). */
import { Ionicons } from '@expo/vector-icons';
import { type ComponentProps } from 'react';

import { useTheme } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  tone?: 'primary' | 'secondary' | 'accent' | 'inverse' | 'danger';
}

export function Icon({ name, size = 22, color, tone = 'primary' }: IconProps) {
  const theme = useTheme();
  const resolved =
    color ??
    (tone === 'secondary'
      ? theme.colors.textSecondary
      : tone === 'accent'
        ? theme.colors.accent
        : tone === 'inverse'
          ? theme.colors.textInverse
          : tone === 'danger'
            ? theme.colors.danger
            : theme.colors.text);

  return <Ionicons name={name} size={size} color={resolved} />;
}
