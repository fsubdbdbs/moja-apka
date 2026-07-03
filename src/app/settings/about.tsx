/** About screen — app identity, version, legal links. */
import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';
import { Linking, View } from 'react-native';

import { Icon, ListRow, Screen, ScreenHeader, Text } from '@/components/ui';
import { radius as radii, spacing, useTheme } from '@/theme';

export default function About() {
  const { t } = useTranslation();
  const theme = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen scroll>
      <ScreenHeader title={t('settings.about')} />

      <View style={{ alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl }}>
        <View
          style={{
            width: 84,
            height: 84,
            borderRadius: radii.xl,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.sun + '33',
          }}
        >
          <Icon name="sunny" size={44} color={theme.colors.sun} />
        </View>
        <Text variant="title">Helios</Text>
        <Text variant="caption" color="secondary">
          Version {version}
        </Text>
        <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
          Your personal sun scientist for safe, beautiful tanning.
        </Text>
      </View>

      <View style={{ gap: spacing.md }}>
        <ListRow
          icon="document-text-outline"
          title="Privacy Policy"
          onPress={() => void Linking.openURL('https://helios.app/privacy')}
        />
        <ListRow
          icon="reader-outline"
          title="Terms of Service"
          onPress={() => void Linking.openURL('https://helios.app/terms')}
        />
        <ListRow
          icon="star-outline"
          iconColor={theme.colors.sun}
          title="Rate Helios"
          onPress={() => void Linking.openURL('https://helios.app')}
        />
      </View>
    </Screen>
  );
}
