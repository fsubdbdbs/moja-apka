/**
 * Text driven by a Reanimated derived string — updates on the UI thread with
 * zero React re-renders (used for scrub labels, live counters, charts).
 *
 * Implementation is the community-standard TextInput trick: `text` is set as a
 * native prop. That prop isn't in TextInput's TS types, so the one required
 * cast lives here — and nowhere else in the codebase.
 */
import { TextInput, type StyleProp, type TextInputProps, type TextStyle } from 'react-native';
import Animated, { useAnimatedProps, type DerivedValue } from 'react-native-reanimated';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export interface ReTextProps {
  text: DerivedValue<string>;
  style?: StyleProp<TextStyle>;
}

export function ReText({ text, style }: ReTextProps) {
  const animatedProps = useAnimatedProps(
    () => ({ text: text.value }) as unknown as TextInputProps
  );

  return (
    <AnimatedTextInput
      editable={false}
      underlineColorAndroid="transparent"
      animatedProps={animatedProps}
      style={[{ padding: 0 }, style]}
    />
  );
}
