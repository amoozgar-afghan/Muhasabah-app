import { View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StarWatermark } from '@/components/StarWatermark';
import { Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';

// Placeholder (T04); replaced by its screen task.
export default function MuhasabahScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingBottom: 120 }}>
      <StarWatermark />
      <ScreenHeader title={t('tabs.muhasabah')} />
      <Meta style={{ paddingHorizontal: 20, paddingTop: 16 }}>{t('common.comingSoon')}</Meta>
    </View>
  );
}
