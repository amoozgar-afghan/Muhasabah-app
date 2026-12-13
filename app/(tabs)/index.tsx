import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { HeaderActions } from '@/components/HeaderActions';
import { GuideOffer } from '@/features/guide/GuideOffer';
import { PlanVsDoneCard } from '@/components/PlanVsDoneCard';
import { StarWatermark } from '@/components/StarWatermark';
import { StreakCard } from '@/components/StreakCard';
import { Body, BodyStrong, Meta, Title } from '@/components/Text';
import { X } from '@/components/icons';
import { useSampleData } from '@/features/sample/useSampleData';
import { ANDROID_APP_URL } from '@/platform/links';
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
  const webNoticeDismissed = useAppStore((s) => !!s.webNoticeDismissed);
  const sample = useSampleData();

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
          <View style={{ flex: 1 }}>
            <Meta>{dateLine}</Meta>
            <Title accessibilityRole="header" style={{ fontSize: 27, lineHeight: 31, marginTop: 6 }}>
              {name ? `${t('home.greeting')}\n${name}` : t('home.greetingNoName')}
            </Title>
          </View>
          <HeaderActions />
        </View>
        {sample.active ? <SampleBanner onRemove={sample.remove} /> : null}
        {Platform.OS === 'web' && !webNoticeDismissed ? <WebNotice /> : null}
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

function SampleBanner({ onRemove }: { onRemove(): void }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 6,
        paddingStart: 16,
        paddingEnd: 6,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.brass + '80',
        backgroundColor: colors.card,
      }}
    >
      <Body style={{ flex: 1, fontSize: 13 }}>{t('home.sampleBanner')}</Body>
      <Pressable
        accessibilityRole="button"
        onPress={onRemove}
        style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, opacity: pressed ? 0.6 : 1 })}
      >
        <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('home.sampleRemove')}</BodyStrong>
      </Pressable>
    </View>
  );
}

function WebNotice() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: 16, paddingEnd: 8, borderRadius: 20, backgroundColor: colors.card, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <BodyStrong>{t('home.webTitle')}</BodyStrong>
          <Meta style={{ lineHeight: 18 }}>{t('home.webBody')}</Meta>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.webClose')}
          onPress={() => useAppStore.getState().dismissWebNotice()}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginTop: -10 }}
        >
          <X size={18} color={colors.muted} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(ANDROID_APP_URL)}
        style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
      >
        <BodyStrong color="brass">{t('home.webGetApp')} ›</BodyStrong>
      </Pressable>
    </View>
  );
}
