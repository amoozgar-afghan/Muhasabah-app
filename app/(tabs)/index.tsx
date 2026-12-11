import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { HeaderActions } from '@/components/HeaderActions';
import { GuideOffer } from '@/features/guide/GuideOffer';
import { PlanVsDoneCard } from '@/components/PlanVsDoneCard';
import { StarWatermark } from '@/components/StarWatermark';
import { StreakCard } from '@/components/StreakCard';
import { Meta, Title } from '@/components/Text';
import { TodayCard } from '@/components/TodayCard';
import { WeekPrayerGrid } from '@/components/WeekPrayerGrid';
import { calFormatFull, calFormatShort } from '@/domain/calendar';
import { buildHomeModel } from '@/domain/daily-home';
import { t } from '@/i18n/t';
import { useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const today = useToday();
  const name = useAppStore((s) => s.profile.name);
  const settings = useAppStore((s) => s.settings);
  const items = useAppStore((s) => s.items);
  const prayers = useAppStore((s) => s.prayers);
  const itemLogs = useAppStore((s) => s.itemLogs);
  const plans = useAppStore((s) => s.plans);

  const model = useMemo(
    () => buildHomeModel(useAppStore.getState(), today),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [today, settings, items, prayers, itemLogs, plans],
  );
  // Chosen calendar first; the second date is Hijri (or Gregorian when Hijri is the main one).
  const main = settings.calendar ?? 'gregorian';
  const second = main === 'hijri' ? 'gregorian' : 'hijri';
  const dateLine = t('home.dateLine', {
    date: calFormatShort(today, { calendar: main, hijriOffset: settings.hijriOffset }),
    hijri: calFormatFull(today, { calendar: second, hijriOffset: settings.hijriOffset }),
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 130, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <Pressable
            style={{ flex: 1 }}
            onLongPress={__DEV__ ? () => useAppStore.getState().loadDemoData() : undefined}
          >
            <Meta>{dateLine}</Meta>
            <Title accessibilityRole="header" style={{ fontSize: 27, lineHeight: 31, marginTop: 6 }}>
              {name ? `${t('home.greeting')}\n${name}` : t('home.greetingNoName')}
            </Title>
          </Pressable>
          <HeaderActions />
        </View>
        <StreakCard
          count={model.streak}
          nights={model.nights}
          cta={model.cta}
          onCta={() => router.navigate('/(tabs)/muhasabah')}
        />
        <TodayCard progress={model.progress} doneTotal={model.doneTotal} />
        <WeekPrayerGrid week={model.week} firstWeek={model.firstWeek} onReport={() => router.navigate('/(tabs)/report')} />
        <PlanVsDoneCard plan={model.plan} />
      </ScrollView>
      <GuideOffer />
    </View>
  );
}
