/** Module 44 — AI Tan Filter. A warm golden AR overlay on the selfie camera. */
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, PillButton, Screen, ScreenHeader, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { toast } from '@/lib/toast';
import { radius as radii, spacing, useTheme } from '@/theme';

const LEVELS = [
  { opacity: 0.22, label: '1' },
  { opacity: 0.38, label: '2' },
  { opacity: 0.54, label: '3' },
];

export default function TanFilter() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('front');
  const [level, setLevel] = useState(1);

  return (
    <Screen scroll>
      <ScreenHeader title={t('tanFilter.title')} />
      <Text variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
        {t('tanFilter.sub')}
      </Text>

      {!permission?.granted ? (
        <View style={{ gap: spacing.md, alignItems: 'center', marginTop: spacing.xl }}>
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {t('groupSync.permission')}
          </Text>
          <PillButton label={t('health.grantCamera')} onPress={() => void requestPermission()} />
        </View>
      ) : (
        <View style={{ gap: spacing.lg }}>
          <View style={{ height: 380, borderRadius: radii.xl, overflow: 'hidden' }}>
            <CameraView style={{ flex: 1 }} facing={facing} />
            {/* golden tan overlay */}
            <LinearGradient
              colors={['#FFB35C', '#E8873A', '#C2622B']}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={[StyleSheet.absoluteFill, { opacity: LEVELS[level].opacity }]}
              pointerEvents="none"
            />
            <Pressable
              onPress={() => {
                haptics.selection();
                setFacing((f) => (f === 'front' ? 'back' : 'front'));
              }}
              style={{ position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#00000055' }}
            >
              <Icon name="camera-reverse" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          <Text variant="label" color="secondary">
            {t('tanFilter.intensity')}
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {LEVELS.map((lv, i) => {
              const active = level === i;
              return (
                <Pressable
                  key={i}
                  onPress={() => {
                    haptics.selection();
                    setLevel(i);
                  }}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    paddingVertical: spacing.md,
                    borderRadius: radii.md,
                    backgroundColor: active ? theme.colors.accent : theme.glass.fill,
                    borderWidth: 1,
                    borderColor: active ? theme.colors.accent : theme.glass.border,
                  }}
                >
                  <Text variant="subtitle" color={active ? 'inverse' : 'primary'}>
                    {lv.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <PillButton
            label={t('tanFilter.share')}
            icon={<Icon name="share-social" size={18} color={theme.colors.textInverse} />}
            onPress={() => {
              haptics.success();
              toast(t('summary.shared'), 'share-social');
            }}
          />
        </View>
      )}
    </Screen>
  );
}
