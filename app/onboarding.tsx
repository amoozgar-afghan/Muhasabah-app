import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BodyStrong, Meta } from '@/components/Text';
import { t } from '@/i18n/t';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

// Placeholder (T04); replaced by T10 (Onboarding).
export default function OnboardingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Muhasabah" />
      <Meta style={{ paddingHorizontal: 20, paddingTop: 16 }}>{t('common.comingSoon')}</Meta>
      <View style={{ padding: 20 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            completeOnboarding({ presetIds: [], reminderTime: { hour: 21, minute: 30 } });
            router.replace('/(tabs)');
          }}
          style={{ minHeight: 48, borderRadius: 14, backgroundColor: colors.brass, alignItems: 'center', justifyContent: 'center' }}
        >
          <BodyStrong color="onBrass">{t('common.continue')}</BodyStrong>
        </Pressable>
      </View>
    </View>
  );
}
