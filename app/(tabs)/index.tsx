import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Gear } from '@/components/icons';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StarWatermark } from '@/components/StarWatermark';
import { Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';

// Placeholder (T04); replaced by T11 (Home).
export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingBottom: 120 }}>
      <StarWatermark />
      <ScreenHeader
        title={t('tabs.home')}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('a11y.settings')}
            onPress={() => router.push('/settings')}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <Gear size={22} color={colors.text} />
          </Pressable>
        }
      />
      <Meta style={{ paddingHorizontal: 20, paddingTop: 16 }}>{t('common.comingSoon')}</Meta>
    </View>
  );
}
