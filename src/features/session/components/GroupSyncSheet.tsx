/**
 * Module 17 — Group Tanning Party Sync. The host shows a QR encoding the
 * session's ABSOLUTE start time + flip schedule; friends scan it and start a
 * local session aligned to the same wall clock, so every phone flips at the same
 * instant (no relative drift).
 */
import { useBottomSheetModal } from '@gorhom/bottom-sheet';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { forwardRef, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { PillButton, Sheet, Text } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { radius as radii, spacing, useTheme } from '@/theme';
import type { SyncPayload } from '@/features/session/activeSession.store';

type Mode = 'menu' | 'show' | 'scan';

function parsePayload(raw: string): SyncPayload | null {
  try {
    const obj = JSON.parse(raw);
    if (
      typeof obj.startedAt === 'number' &&
      typeof obj.plannedMin === 'number' &&
      typeof obj.segments === 'number'
    ) {
      return obj as SyncPayload;
    }
  } catch {
    // not our payload
  }
  return null;
}

interface GroupSyncSheetProps {
  payload: SyncPayload | null;
  onJoin: (payload: SyncPayload) => void;
}

export const GroupSyncSheet = forwardRef<BottomSheetModal, GroupSyncSheetProps>(
  ({ payload, onJoin }, ref) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const { dismiss } = useBottomSheetModal();
    const [mode, setMode] = useState<Mode>('menu');
    const [permission, requestPermission] = useCameraPermissions();
    const handled = useRef(false);

    const handleScan = (data: string) => {
      if (handled.current) return;
      const parsed = parsePayload(data);
      if (!parsed) return;
      handled.current = true;
      haptics.success();
      onJoin(parsed);
      setMode('menu');
      dismiss();
    };

    return (
      <Sheet ref={ref} title={t('groupSync.title')} snapPoints={['70%']}>
        <Text variant="body" color="secondary" style={{ marginBottom: spacing.lg }}>
          {t('groupSync.subtitle')}
        </Text>

        {mode === 'menu' ? (
          <View style={{ gap: spacing.md }}>
            {payload ? (
              <PillButton
                label={t('groupSync.showQR')}
                onPress={() => setMode('show')}
              />
            ) : null}
            <PillButton
              label={t('groupSync.scan')}
              variant="secondary"
              onPress={() => {
                handled.current = false;
                setMode('scan');
              }}
            />
          </View>
        ) : null}

        {mode === 'show' && payload ? (
          <View style={{ alignItems: 'center', gap: spacing.lg }}>
            <View
              style={{
                padding: spacing.lg,
                borderRadius: radii.lg,
                backgroundColor: '#FFFFFF',
              }}
            >
              <QRCode value={JSON.stringify(payload)} size={220} />
            </View>
            <PillButton
              label={t('common.back')}
              variant="ghost"
              onPress={() => setMode('menu')}
            />
          </View>
        ) : null}

        {mode === 'scan' ? (
          <View style={{ gap: spacing.lg }}>
            {permission?.granted ? (
              <View
                style={{
                  height: 300,
                  borderRadius: radii.lg,
                  overflow: 'hidden',
                }}
              >
                <CameraView
                  style={{ flex: 1 }}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={({ data }) => handleScan(data)}
                />
              </View>
            ) : (
              <View style={{ gap: spacing.md, alignItems: 'center' }}>
                <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
                  {t('groupSync.permission')}
                </Text>
                <PillButton
                  label={t('groupSync.grant')}
                  onPress={() => void requestPermission()}
                />
              </View>
            )}
            <Text variant="caption" color="secondary" style={{ textAlign: 'center' }}>
              {t('groupSync.scanning')}
            </Text>
            <PillButton
              label={t('common.back')}
              variant="ghost"
              onPress={() => setMode('menu')}
            />
          </View>
        ) : null}
      </Sheet>
    );
  }
);

GroupSyncSheet.displayName = 'GroupSyncSheet';
