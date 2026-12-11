import { useRouter, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GuideTarget } from '@/features/guide/GuideTarget';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Card } from '@/components/Card';
import { DateStrip } from '@/components/DateStrip';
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
import { addDays, formatDay } from '@/domain/dates';
import { canAddEarlierDay, isFirstReview, visibleDays } from '@/domain/journey';
import { groupExtras } from '@/domain/daily-extra';
import { isReviewed } from '@/domain/progress';
import { itemsDueTomorrowForPlan, scheduleSummary } from '@/domain/schedule';
import { PRAYERS, type DateKey, type DueEntry, type PrayerName, type PrayerStatus } from '@/domain/types';
import { t } from '@/i18n/t';
import { useDueItems, useStreak, useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

type View_ = 'obligatory' | 'extra';

export default function MuhasabahScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const today = useToday();
  const startDate = useAppStore((s) => s.startDate);
  const days = useMemo(() => visibleDays({ startDate }, today), [startDate, today]);
  const canAddEarlier = canAddEarlierDay({ startDate }, today);
  const [picked, setSelected] = useState<DateKey>(today);
  // A reset (or a new day) can leave the pick outside the shown days: fall back to today.
  const selected = days.includes(picked) ? picked : today;

  const addEarlier = useCallback(() => {
    const k = useAppStore.getState().addEarlierDay();
    if (k) {
      Haptics.selectionAsync();
      setSelected(k);
    }
  }, []);
  const [view, setView] = useState<View_>('obligatory');
  const lastToday = useRef(today);

  // Reset to today when the screen is focused on a new day.
  useFocusEffect(
    useCallback(() => {
      if (lastToday.current !== today) {
        lastToday.current = today;
        setSelected(today);
      }
    }, [today]),
  );

  const openList = useCallback(
    () => router.navigate({ pathname: '/(tabs)/my-list', params: { date: selected, at: String(Date.now()) } }),
    [router, selected],
  );

  const { nights } = useStreak();
  const reviewed = useMemo(
    () => Object.fromEntries(nights.map((n) => [n.date, n.reviewed])) as Record<DateKey, boolean>,
    [nights],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 130, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={t('muhasabah.title')} overline={formatDay(selected)} right={<SavedPill />} />
        <View style={{ paddingHorizontal: 20, gap: 16 }}>
          <GuideTarget id="muhasabah.dates">
            <DateStrip
              days={days}
              selected={selected}
              onSelect={setSelected}
              reviewed={reviewed}
              onAddEarlier={canAddEarlier ? addEarlier : undefined}
            />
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
  const prayers = useAppStore((s) => s.prayers[date]);
  const setPrayer = useAppStore((s) => s.setPrayer);
  const tapItem = useAppStore((s) => s.tapItem);
  const addPreset = useAppStore((s) => s.addPreset);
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
        {__DEV__ && azkar.length === 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              addPreset('morning-azkar');
              addPreset('ayat-kursi-salah');
            }}
            style={{ minHeight: 44, justifyContent: 'center', marginTop: 8 }}
          >
            <BodyStrong color="brass">{t('muhasabah.addSampleAzkar')}</BodyStrong>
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

      <Meta style={{ textAlign: 'center', lineHeight: 18 }}>{t('muhasabah.footer')}</Meta>
    </View>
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
