/** Screen scaffold: living themed background + safe area + optional scroll. */
import { StatusBar } from 'expo-status-bar';
import {
  ScrollView,
  View,
  type ScrollViewProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, ThemedBackground, useThemeContext } from '@/theme';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  /** Extra bottom padding so content clears the floating tab bar. */
  tabBarInset?: boolean;
  contentContainerStyle?: ViewStyle;
  scrollProps?: ScrollViewProps;
}

export function Screen({
  children,
  scroll = false,
  padded = true,
  tabBarInset = false,
  contentContainerStyle,
  scrollProps,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const { scheme } = useThemeContext();

  const padding: ViewStyle = {
    paddingTop: insets.top + spacing.sm,
    paddingBottom: (tabBarInset ? 140 : insets.bottom) + spacing.lg,
    paddingHorizontal: padded ? spacing.lg : 0,
  };

  return (
    <View style={{ flex: 1 }}>
      <ThemedBackground />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} animated />
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[padding, contentContainerStyle]}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padding, contentContainerStyle]}>
          {children}
        </View>
      )}
    </View>
  );
}
