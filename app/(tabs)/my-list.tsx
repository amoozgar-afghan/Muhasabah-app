import { router } from 'expo-router';
import { GuideTarget } from '@/features/guide/GuideTarget';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Card } from '@/components/Card';
import { Plus } from '@/components/icons';
import { ManageItemRow } from '@/components/manage/ManageItemRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Segmented } from '@/components/Segmented';
import { StarWatermark } from '@/components/StarWatermark';
import { BodyStrong, Meta } from '@/components/Text';
import { DaySelector, useStripDay } from '@/components/DateStrip';
import { calFormatDay, calFormatRange } from '@/domain/calendar';
import { hasOverrides, onDaysState } from '@/domain/day-items';
import type { ItemKind } from '@/domain/types';
import { t } from '@/i18n/t';
import { useCalOpts, useItems, useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

export default function MyListScreen() {
  const { colors } = useTheme();
  const today = useToday();
  const cal = useCalOpts();
  const [kind, setKind] = useState<ItemKind>('zikr');
  const zikrs = useItems('zikr');
  const deeds = useItems('deed');
  const items = kind === 'zikr' ? zikrs : deeds;

  // Same selection as Muhasabah: one day, or "All" shown days.
  const { date, all, days } = useStripDay();

  const dayOverrides = useAppStore((s) => s.dayOverrides);
  // Re-rendered by the subscriptions above (items, settings, dayOverrides); read the rest as a snapshot.
  const state = useAppStore.getState();
  const setItemOnDays = useAppStore((s) => s.setItemOnDays);
  const resetDays = useAppStore((s) => s.resetDays);
  const chosenDays = all ? days : [date];
  const customised = hasOverrides(dayOverrides, chosenDays);

  const hint = all && days.length === 1
    ? t('myList.allHintOne')
    : all
    ? t('myList.allHint', { n: days.length, range: calFormatRange(days[0], days[days.length - 1], cal) })
    : t('myList.dayHint', { date: calFormatDay(date, cal) });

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
          <DaySelector withAll />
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
                day={{
                  state: onDaysState(state, item, chosenDays, today),
                  week: all,
                  onChange: (v) => setItemOnDays(item.id, chosenDays, v),
                }}
              />
            ))}
          </Card>
        )}
        <Meta style={{ textAlign: 'center' }}>{t('myList.footer')}</Meta>
      </ScrollView>
    </View>
  );
}
