/**
 * Deep-dive bottom sheet — the primitive behind the "every widget is clickable"
 * rule. Wraps @gorhom/bottom-sheet with a glass background + dimmed backdrop.
 *
 * Usage:
 *   const ref = useRef<BottomSheetModal>(null);
 *   <Sheet ref={ref} title="UV Index"> ...content... </Sheet>
 *   ref.current?.present();
 */
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { forwardRef, useCallback } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius as radii, spacing, useTheme } from '@/theme';
import { Text } from './Text';

interface SheetProps {
  title?: string;
  snapPoints?: (string | number)[];
  /** Fires with the sheet's snap index; -1 means closed. */
  onChange?: (index: number) => void;
  children: React.ReactNode;
}

export const Sheet = forwardRef<BottomSheetModal, SheetProps>(
  ({ title, snapPoints, onChange, children }, ref) => {
    const theme = useTheme();
    const insets = useSafeAreaInsets();

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.4}
        />
      ),
      []
    );

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        enableDynamicSizing={!snapPoints}
        onChange={onChange}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={{ backgroundColor: theme.colors.textSecondary }}
        backgroundStyle={{
          backgroundColor: theme.glass.sheet,
          borderTopLeftRadius: radii.xl,
          borderTopRightRadius: radii.xl,
        }}
      >
        <BottomSheetView
          style={{
            paddingHorizontal: spacing.lg,
            paddingBottom: insets.bottom + spacing.xl,
            gap: spacing.lg,
          }}
        >
          {title ? (
            <Text variant="heading" style={{ marginTop: spacing.sm }}>
              {title}
            </Text>
          ) : null}
          <View>{children}</View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

Sheet.displayName = 'Sheet';
