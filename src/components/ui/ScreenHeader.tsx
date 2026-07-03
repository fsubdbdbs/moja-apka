/** Back button + title header for pushed/modal screens. */
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { spacing } from '@/theme';
import { Icon } from './Icon';
import { Text } from './Text';

export function ScreenHeader({ title, closeIcon }: { title: string; closeIcon?: boolean }) {
  const router = useRouter();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.lg,
      }}
    >
      <Pressable
        onPress={() => {
          haptics.light();
          router.back();
        }}
        hitSlop={12}
      >
        <Icon name={closeIcon ? 'close' : 'chevron-back'} size={26} />
      </Pressable>
      <Text variant="heading">{title}</Text>
    </View>
  );
}
