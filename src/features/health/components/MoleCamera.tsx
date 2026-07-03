/** Reusable capture step for the Mole Tracker (Module 33). */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { PillButton, Screen, ScreenHeader, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';

interface MoleCameraProps {
  title: string;
  onCapture: (uri: string) => void;
}

export function MoleCamera({ title, onCapture }: MoleCameraProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const camRef = useRef<React.ComponentRef<typeof CameraView>>(null);

  const capture = async () => {
    haptics.medium();
    const photo = await camRef.current?.takePictureAsync({ quality: 0.6 });
    if (photo?.uri) onCapture(photo.uri);
  };

  return (
    <Screen scroll>
      <ScreenHeader title={title} />
      {!permission?.granted ? (
        <View style={{ gap: spacing.md, alignItems: 'center', marginTop: spacing.xl }}>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('groupSync.permission')}
          </Text>
          <PillButton label={t('health.grantCamera')} onPress={() => void requestPermission()} />
        </View>
      ) : (
        <View style={{ gap: spacing.lg }}>
          <View style={{ height: 340, borderRadius: radii.xl, overflow: 'hidden' }}>
            <CameraView ref={camRef} style={{ flex: 1 }} facing="back" />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: radii.xl, borderWidth: 2, borderColor: '#FFFFFF55' }} />
          </View>
          <Pressable onPress={capture} style={{ alignSelf: 'center' }}>
            <View
              style={{
                width: 74,
                height: 74,
                borderRadius: 37,
                borderWidth: 5,
                borderColor: theme.colors.primary,
                backgroundColor: theme.glass.fillStrong,
              }}
            />
          </Pressable>
        </View>
      )}
    </Screen>
  );
}
