/** Glass text input used across auth, onboarding and feedback forms. */
import { useState } from 'react';
import {
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { radius as radii, spacing, useTheme } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface TextFieldProps extends TextInputProps {
  label?: string;
  icon?: IconName;
  error?: string;
  containerStyle?: ViewStyle;
}

export function TextField({
  label,
  icon,
  error,
  containerStyle,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[{ gap: spacing.xs }, containerStyle]}>
      {label ? (
        <Text variant="label" color="secondary">
          {label}
        </Text>
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          height: 54,
          paddingHorizontal: spacing.lg,
          borderRadius: radii.md,
          backgroundColor: theme.glass.fill,
          borderWidth: 1.5,
          borderColor: error
            ? theme.colors.danger
            : focused
              ? theme.colors.primary
              : theme.glass.border,
        }}
      >
        {icon ? <Icon name={icon} size={20} tone="secondary" /> : null}
        <TextInput
          placeholderTextColor={theme.colors.textSecondary}
          selectionColor={theme.colors.primary}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            {
              flex: 1,
              color: theme.colors.text,
              fontSize: 16,
              fontWeight: '500',
            },
            style,
          ]}
          {...rest}
        />
      </View>
      {error ? (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
