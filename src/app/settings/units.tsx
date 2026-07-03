/** Module 6 — Units & Localization. Language, time, temperature, length. */
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Screen, ScreenHeader, SegmentedControl, Text } from '@/components/ui';
import { spacing } from '@/theme';
import { useSettings } from '@/store/settings.store';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="label" color="secondary">
        {label}
      </Text>
      {children}
    </View>
  );
}

export default function Units() {
  const { t } = useTranslation();
  const { language, timeFormat, tempUnit, lengthUnit, update } = useSettings();

  return (
    <Screen scroll>
      <ScreenHeader title={t('settings.units')} />

      <View style={{ gap: spacing.xl }}>
        <Field label={t('settings.language')}>
          <SegmentedControl
            value={language}
            onChange={(v) => update({ language: v })}
            options={[
              { value: 'en', label: 'English' },
              { value: 'pl', label: 'Polski' },
            ]}
          />
        </Field>

        <Field label={t('settings.timeFormat')}>
          <SegmentedControl
            value={timeFormat}
            onChange={(v) => update({ timeFormat: v })}
            options={[
              { value: '24h', label: '24h' },
              { value: '12h', label: '12h' },
            ]}
          />
        </Field>

        <Field label={t('settings.temperature')}>
          <SegmentedControl
            value={tempUnit}
            onChange={(v) => update({ tempUnit: v })}
            options={[
              { value: 'C', label: '°C' },
              { value: 'F', label: '°F' },
            ]}
          />
        </Field>

        <Field label={t('settings.length')}>
          <SegmentedControl
            value={lengthUnit}
            onChange={(v) => update({ lengthUnit: v })}
            options={[
              { value: 'cm', label: 'cm' },
              { value: 'in', label: 'inches' },
            ]}
          />
        </Field>
      </View>
    </Screen>
  );
}
