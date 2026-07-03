/** Themed switch with haptic feedback. */
import { Switch as RNSwitch } from 'react-native';

import { haptics } from '@/lib/haptics';
import { useTheme } from '@/theme';

interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

export function Switch({ value, onValueChange, disabled }: SwitchProps) {
  const theme = useTheme();
  return (
    <RNSwitch
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        haptics.selection();
        onValueChange(next);
      }}
      trackColor={{
        false: theme.glass.border,
        true: theme.colors.primary,
      }}
      thumbColor={theme.colors.textInverse}
      ios_backgroundColor={theme.glass.border}
    />
  );
}
