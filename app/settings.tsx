import { View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';

// Placeholder (T04); replaced by T16 (Settings).
export default function SettingsScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={t('a11y.settings')} />
      <Meta style={{ paddingHorizontal: 20, paddingTop: 16 }}>{t('common.comingSoon')}</Meta>
    </View>
  );
}
