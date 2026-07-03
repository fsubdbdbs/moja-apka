/** Boot splash. The route guard in _layout redirects once auth state resolves. */
import { ActivityIndicator, View } from 'react-native';

import { Text } from '@/components/ui';
import { ThemedBackground, useTheme } from '@/theme';

export default function Index() {
  const theme = useTheme();
  return (
    <View
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}
    >
      <ThemedBackground />
      <Text variant="display" style={{ letterSpacing: 1 }}>
        Helios
      </Text>
      <ActivityIndicator color={theme.colors.primary} />
    </View>
  );
}
