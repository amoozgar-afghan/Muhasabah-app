import { useRouter, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GuideTarget } from '@/features/guide/GuideTarget';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { Card } from '@/components/Card';
import { DaySelector, useStripDay } from '@/components/DateStrip';
import { ItemRow } from '@/components/ItemRow';
import { PrayerStar } from '@/components/PrayerStar';
import { SavedPill } from '@/components/SavedPill';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Segmented } from '@/components/Segmented';
import { Star } from '@/components/Star';
import { StarWatermark } from '@/components/StarWatermark';
import { StatusPopover } from '@/components/StatusPopover';
import { PlanCard } from '@/components/PlanCard';
import { Body, BodyStrong, CardTitle, Meta } from '@/components/Text';
import { Check } from '@/components/icons';
import { showToast } from '@/components/Toast';
import { calFormatDay } from '@/domain/calendar';
import { addDays } from '@/domain/dates';
import { isFirstReview } from '@/domain/journey';
import { groupExtras } from '@/domain/daily-extra';
import { isReviewed } from '@/domain/progress';
import { itemsDueTomorrowForPlan, scheduleSummary } from '@/domain/schedule';
import { PRAYERS, type DateKey, type DueEntry, type PrayerName, type PrayerStatus } from '@/domain/types';
import { t } from '@/i18n/t';
import { useCalOpts, useDueItems, useToday } from '@/store/selectors';
import { useSelectedDay } from '@/store/selectedDay';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { useKeyboardScroll } from '@/components/useKeyboardScroll';

type View_ = 'obligatory' | 'extra';

export default function MuhasabahScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const today = useToday();
  const cal = useCalOpts();
  const { date: selected } = useStripDay();
  const [view, setView] = useState<View_>('obligatory');
  const lastToday = useRef(today);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const { keyboardHeight, onScroll } = useKeyboardScroll(scrollRef);

  // Reset to today when the screen is focused on a new day.
  useFocusEffect(
    useCallback(() => {
      if (lastToday.current !== today) {
        lastToday.current = today;
        useSelectedDay.getState().select(today);
      }
    }, [today]),
  );

  const openList = useCallback(
    () => {
      useSelectedDay.getState().select(selected);
      router.navigate('/(tabs)/my-list');
    },
    [router, selected],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={32}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 130 + keyboardHeight, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={t('muhasabah.title')} overline={calFormatDay(selected, cal)} right={<SavedPill />} />
        <View style={{ paddingHorizontal: 20, gap: 16 }}>
          <GuideTarget id="muhasabah.dates">
            <DaySelector />
          </GuideTarget>
          <Segmented
            variant="underline"
            value={view}
            onChange={(k) => setView(k as View_)}
            options={[
              { key: 'obligatory', label: t('muhasabah.obligatory') },
              { key: 'extra', label: t('muhasabah.extra') },
            ]}
          />
          {view === 'obligatory' ? (
            <ObligatoryView date={selected} onEditList={openList} />
          ) : (
            <ExtraView date={selected} onOpenList={openList} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function ObligatoryView({ date, onEditList }: { date: DateKey; onEditList(): void }) {
  const { colors } = useTheme();
  const prayers = useAppStore((s) => s.prayers[date]);
  const setPrayer = useAppStore((s) => s.setPrayer);
  const tapItem = useAppStore((s) => s.tapItem);
  const [open, setOpen] = useState<number | null>(null);

  const azkar = useDueItems(date, { kind: 'zikr', category: 'obligatory' });
  const deeds = useDueItems(date, { kind: 'deed', category: 'obligatory' });
  const marked = PRAYERS.filter((p) => prayers?.[p]).length;

  const pick = (prayer: PrayerName, status: PrayerStatus | null) => {
    const before = isReviewed(useAppStore.getState(), date);
    setPrayer(date, prayer, status);
    setOpen(null);
    Haptics.selectionAsync();
    const st = useAppStore.getState();
    const after = isReviewed(st, date);
    if (!before && after) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(isFirstReview(st, date) ? t('toast.firstDay') : t('toast.dayDone'));
    }
  };

  const tap = (e: DueEntry) => {
    Haptics.selectionAsync();
    tapItem(date, e.item.id);
  };

  const firstDone = useAppStore((s) => isReviewed(s, date) && isFirstReview(s, date));

  return (
    <View style={{ gap: 16 }}>
      {firstDone ? <FirstDayCard /> : null}
      <GuideTarget id="muhasabah.prayers">
      <Card style={{ padding: 18 }}>
        {open !== null ? (
          <Pressable
            accessibilityLabel={t('common.close')}
            onPress={() => setOpen(null)}
            style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 }}
          />
        ) : null}
        <View
          pointerEvents="none"
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}
        >
          <CardTitle>{t('muhasabah.fivePrayers')}</CardTitle>
          <Meta>{t('muhasabah.markedOf', { n: marked })}</Meta>
        </View>
        <View pointerEvents="box-none" style={{ flexDirection: 'row' }}>
          {PRAYERS.map((p, i) => (
            <View key={p} style={{ flex: 1 }}>
              <PrayerStar
                prayer={p}
                date={date}
                status={prayers?.[p] ?? null}
                selected={open === i}
                onPress={() => {
                  Haptics.selectionAsync();
                  setOpen(open === i ? null : i);
                }}
              />
            </View>
          ))}
        </View>
        <StatusPopover
          visible={open !== null}
          anchorIndex={(open ?? 0) as 0 | 1 | 2 | 3 | 4}
          current={open !== null ? (prayers?.[PRAYERS[open]] ?? null) : null}
          onPick={(s) => open !== null && pick(PRAYERS[open], s)}
          onClose={() => setOpen(null)}
        />
      </Card>
      </GuideTarget>

      <Card style={{ padding: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
          <CardTitle>{t('muhasabah.dailyAzkar')}</CardTitle>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={t('muhasabah.editAria')}
            onPress={onEditList}
            hitSlop={12}
            style={{ minHeight: 44, justifyContent: 'center' }}
          >
            <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('muhasabah.edit')}</BodyStrong>
          </Pressable>
        </View>
        {azkar.length === 0 ? (
          <Body color="muted" style={{ paddingVertical: 8 }}>{t('muhasabah.noAzkar')}</Body>
        ) : (
          azkar.map((e) => <ItemRow key={e.item.id} item={e.item} status={e.status} onPress={() => tap(e)} />)
        )}
        {azkar.length === 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={onEditList}
            style={({ pressed }) => ({
              minHeight: 44,
              alignSelf: 'flex-start',
              paddingHorizontal: 18,
              marginTop: 6,
              borderRadius: 999,
              backgroundColor: colors.brass,
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <BodyStrong color="onBrass">{t('muhasabah.openMyList')}</BodyStrong>
          </Pressable>
        ) : null}
      </Card>

      {deeds.length > 0 ? (
        <Card style={{ padding: 18 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <CardTitle>{t('muhasabah.obligatoryDeeds')}</CardTitle>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={t('muhasabah.editAria')}
              onPress={onEditList}
              hitSlop={12}
              style={{ minHeight: 44, justifyContent: 'center' }}
            >
              <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('muhasabah.edit')}</BodyStrong>
            </Pressable>
          </View>
          {deeds.map((e) => (
            <ItemRow key={e.item.id} item={e.item} status={e.status} onPress={() => tap(e)} />
          ))}
        </Card>
      ) : null}

      <ReflectionCard date={date} />

      <Meta style={{ textAlign: 'center', lineHeight: 18 }}>{t('muhasabah.footer')}</Meta>
    </View>
  );
}

/** Free-text nightly reflection for the day. Autosaves while typing (no Save button). */
function ReflectionCard({ date }: { date: DateKey }) {
  const { colors, fonts } = useTheme();
  const cal = useCalOpts();
  const saved = useAppStore((s) => s.reflections[date] ?? '');
  const [text, setText] = useState(saved);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shownFor = useRef(date);

  // Another day picked (or data replaced): show that day's text.
  useEffect(() => {
    if (shownFor.current !== date || timer.current === null) {
      shownFor.current = date;
      setText(saved);
    }
  }, [date, saved]);

  const flush = useCallback((value: string, day: DateKey) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    useAppStore.getState().setReflection(day, value);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const onChange = (v: string) => {
    setText(v);
    if (timer.current) clearTimeout(timer.current);
    const day = date;
    timer.current = setTimeout(() => flush(v, day), 500);
  };

  return (
    <Card style={{ padding: 18, gap: 10 }}>
      <View style={{ gap: 2 }}>
        <CardTitle>{t('muhasabah.reflectionTitle')}</CardTitle>
        <Meta style={{ lineHeight: 18 }}>{t('muhasabah.reflectionSub')}</Meta>
      </View>
      <TextInput
        value={text}
        onChangeText={onChange}
        onBlur={() => timer.current && flush(text, date)}
        multiline
        maxLength={2000}
        placeholder={t('muhasabah.reflectionPlaceholder')}
        placeholderTextColor={colors.muted}
        accessibilityLabel={t('muhasabah.reflectionAria', { day: calFormatDay(date, cal) })}
        textAlignVertical="top"
        style={{
          minHeight: 96,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.bg,
          color: colors.text,
          padding: 12,
          fontFamily: fonts.body,
          fontSize: 14.5,
          lineHeight: 21,
        }}
      />
      <Meta style={{ fontSize: 11 }}>{t('muhasabah.reflectionPrivate')}</Meta>
    </Card>
  );
}

function FirstDayCard() {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${t('muhasabah.firstDayTitle')}. ${t('muhasabah.firstDayBody')}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: colors.brass,
        backgroundColor: colors.card,
      }}
    >
      <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ position: 'absolute' }}>
          <Star size={44} fill={colors.brass} />
        </View>
        <Check size={18} color={colors.onBrass} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <BodyStrong style={{ fontSize: 16 }}>{t('muhasabah.firstDayTitle')}</BodyStrong>
        <Meta style={{ lineHeight: 18 }}>{t('muhasabah.firstDayBody')}</Meta>
      </View>
    </View>
  );
}

const GROUP_TITLE = {
  night: 'muhasabah.groupNight',
  quran: 'muhasabah.groupQuran',
  charity: 'muhasabah.groupCharity',
  azkar: 'muhasabah.groupAzkar',
} as const;

function ExtraView({ date, onOpenList }: { date: DateKey; onOpenList(): void }) {
  const { colors, radius } = useTheme();
  const tapItem = useAppStore((s) => s.tapItem);
  const togglePlan = useAppStore((s) => s.togglePlan);
  const items = useAppStore((s) => s.items);
  const itemLogs = useAppStore((s) => s.itemLogs);
  const settings = useAppStore((s) => s.settings);
  const plans = useAppStore((s) => s.plans);

  const entries = useDueItems(date, { category: 'extra' });
  const groups = useMemo(() => groupExtras(entries), [entries]);
  const next = addDays(date, 1);
  const planItems = useMemo(
    () => itemsDueTomorrowForPlan(useAppStore.getState(), date),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, itemLogs, settings, date],
  );
  const plannedToday = plans[date] ?? [];
  const plannedNext = plans[next] ?? [];

  return (
    <View style={{ gap: 16 }}>
      {groups.length === 0 ? (
        <Card style={{ padding: 18, gap: 12, alignItems: 'flex-start' }}>
          <Body color="muted">{t('muhasabah.noExtras')}</Body>
          <Pressable
            accessibilityRole="button"
            onPress={onOpenList}
            style={({ pressed }) => ({
              minHeight: 44,
              paddingHorizontal: 18,
              borderRadius: radius.pill,
              backgroundColor: colors.brass,
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <BodyStrong color="onBrass">{t('muhasabah.openMyList')}</BodyStrong>
          </Pressable>
        </Card>
      ) : (
        groups.map((g) => (
          <Card key={g.key} style={{ padding: 18 }}>
            <CardTitle style={{ marginBottom: 6 }}>{t(GROUP_TITLE[g.key])}</CardTitle>
            {g.entries.map((e) => {
              const sub = [scheduleSummary(e.item), e.item.note].filter(Boolean).join(' · ');
              return (
                <ItemRow
                  key={e.item.id}
                  item={e.item}
                  status={e.status}
                  subtitle={sub}
                  planned={plannedToday.includes(e.item.id)}
                  onPress={() => {
                    Haptics.selectionAsync();
                    tapItem(date, e.item.id);
                  }}
                />
              );
            })}
          </Card>
        ))
      )}
      {groups.length > 0 ? (
        <Pressable
          accessibilityRole="link"
          onPress={onOpenList}
          style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'center' }}
        >
          <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('muhasabah.editDay')}</BodyStrong>
        </Pressable>
      ) : null}
      <PlanCard
        date={next}
        items={planItems}
        planned={plannedNext}
        onToggle={(id) => togglePlan(next, id)}
      />
    </View>
  );
}
