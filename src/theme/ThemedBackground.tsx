/**
 * The app's living background. Two pastel/OLED gradients are stacked and
 * crossfaded via the theme `progress` shared value, so switching Light ↔ Dark
 * fluidly dissolves the whole world rather than hard-cutting.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { useThemeContext } from './ThemeProvider';
import { darkTheme, lightTheme } from './themes';

export function ThemedBackground() {
  const { progress } = useThemeContext();

  const darkStyle = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={lightTheme.colors.backgroundGradient}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[StyleSheet.absoluteFill, darkStyle]}>
        <LinearGradient
          colors={darkTheme.colors.backgroundGradient}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}
