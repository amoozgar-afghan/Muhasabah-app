import { router, useLocalSearchParams } from 'expo-router';
import { GuideTarget } from '@/features/guide/GuideTarget';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Card } from '@/components/Card';
import { Plus } from '@/components/icons';
import { ManageItemRow } from '@/components/manage/ManageItemRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Segmented } from '@/components/Segmented';
import { StarWatermark } from '@/components/StarWatermark';
import { BodyStrong, Meta } from '@/components/Text';
import { formatDay, formatRange, formatShort } from '@/domain/dates';
import { editableWeekDays, hasOverrides, myListDays, onDaysState } from '@/domain/day-items';
import type { DateKey, ItemKind } from '@/domain/types';
import { t } from '@/i18n/t';
import { useItems, useSettings, useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

/** 'every' = the every-day list; 'week' = all days of this week; otherwise one day. */
type DayChoice = 'every' | 'week' | DateKey;

export default function MyListScreen() {
  const { colors } = useTheme();
  const today = useToday();
  const { weekStartsOn } = useSettings();
  const params = useLocalSearchParams<{ date?: string; at?: string }>();
  const [kind, setKind] = useState<ItemKind>('zikr');
  const [choice, setChoice] = useState<DayChoice>('every');
  const zikrs = useItems('zikr');
  const deeds = useItems('deed');
  const items = kind === 'zikr' ? zikrs : deeds;

  const days = useMemo(() => myListDays(today, weekStartsOn), [today, weekStartsOn]);
  const week = useMemo(() => editableWeekDays(today, weekStartsOn), [today, weekStartsOn]);

  // Opened from Muhasabah for a day: select that day once per visit (`at` changes on every visit).
  const [seenAt, setSeenAt] = useState(params.at);
  const [first, setFirst] = useState(true);
  if (first || params.at !== seenAt) {
    setFirst(false);
    setSeenAt(params.at);
    if (params.date && days.includes(params.date)) setChoice(params.date);
  }

  const dayOverrides = useAppStore((s) => s.dayOverrides);
  // Re-rendered by the subscriptions above (items, settings, dayOverrides); read the rest as a snapshot.
  const state = useAppStore.getState();
  const setItemOnDays = useAppStore((s) => s.setItemOnDays);
  const resetDays = useAppStore((s) => s.resetDays);
  const chosenDays = choice === 'every' ? [] : choice === 'week' ? week : [choice];
  const customised = chosenDays.length > 0 && hasOverrides(dayOverrides, chosenDays);

  const hint =
    choice === 'every'
      ? t('myList.everyDayHint')
      : choice === 'week'
        ? t('myList.weekHint', { range: formatRange(week[0], week[week.length - 1]) })
        : t('myList.dayHint', { date: formatDay(choice) });

  const chips: { key: DayChoice; label: string }[] = [
    { key: 'every', label: t('myList.everyDay') },
    { key: 'week', label: t('myList.thisWeek') },
    ...days.map((d) => ({ key: d, label: d === today ? t('myList.today') : formatShort(d) })),
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScreenHeader title={t('tabs.myList')} />
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 140, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <Segmented
          variant="underline"
          value={kind}
          onChange={(k) => setKind(k as ItemKind)}
          options={[
            { key: 'zikr', label: t('myList.azkar', { n: zikrs.length }) },
            { key: 'deed', label: t('myList.deeds', { n: deeds.length }) },
          ]}
        />

        <View style={{ gap: 8 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            accessibilityLabel={t('myList.days')}
            style={{ marginHorizontal: -20 }}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
          >
            {chips.map((c) => {
              const on = c.key === choice;
              return (
                <Pressable
                  key={c.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => setChoice(c.key)}
                  style={{
                    minHeight: 44,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: on ? colors.brass : colors.border,
                    backgroundColor: on ? colors.brass : 'transparent',
                  }}
                >
                  <BodyStrong color={on ? 'onBrass' : 'text'} style={{ fontSize: 12.5 }}>
                    {c.label}
                  </BodyStrong>
                </Pressable>
              );
            })}
          </ScrollView>
          <Meta>{hint}</Meta>
          {customised ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => resetDays(chosenDays)}
              style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}
            >
              <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('myList.resetDays')}</BodyStrong>
            </Pressable>
          ) : null}
        </View>

        <GuideTarget id="myList.add">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(kind === 'zikr' ? '/add/zikr' : '/add/deed')}
          style={{
            minHeight: 56,
            borderRadius: 18,
            backgroundColor: colors.brass,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <Plus size={18} color={colors.onBrass} />
          <BodyStrong color="onBrass" style={{ fontSize: 15 }}>
            {t(kind === 'zikr' ? 'myList.addZikr' : 'myList.addDeed')}
          </BodyStrong>
        </Pressable>
        </GuideTarget>

        {items.length === 0 ? (
          <Meta style={{ textAlign: 'center', paddingVertical: 12 }}>
            {t(kind === 'zikr' ? 'myList.emptyZikr' : 'myList.emptyDeed')}
          </Meta>
        ) : (
          <Card style={{ paddingVertical: 4 }}>
            {items.map((item, i) => (
              <ManageItemRow
                key={item.id}
                item={item}
                first={i === 0}
                day={
                  chosenDays.length
                    ? {
                        state: onDaysState(state, item, chosenDays, today),
                        week: choice === 'week',
                        onChange: (v) => setItemOnDays(item.id, chosenDays, v),
                      }
                    : undefined
                }
              />
            ))}
          </Card>
        )}
        <Meta style={{ textAlign: 'center' }}>{t('myList.footer')}</Meta>
      </ScrollView>
    </View>
  );
}
