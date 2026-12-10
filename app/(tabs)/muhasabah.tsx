import { useRouter, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Card } from '@/components/Card';
import { DateStrip } from '@/components/DateStrip';
import { ItemRow } from '@/components/ItemRow';
import { PrayerStar } from '@/components/PrayerStar';
import { SavedPill } from '@/components/SavedPill';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Segmented } from '@/components/Segmented';
import { StarWatermark } from '@/components/StarWatermark';
import { StatusPopover } from '@/components/StatusPopover';
import { Body, BodyStrong, CardTitle, Meta } from '@/components/Text';
import { showToast } from '@/components/Toast';
import { formatDay, last7 } from '@/domain/dates';
import { isReviewed } from '@/domain/progress';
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
  const days = useMemo(() => last7(today), [today]);
  const [selected, setSelected] = useState<DateKey>(today);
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
          <DateStrip days={days} selected={selected} onSelect={setSelected} reviewed={reviewed} />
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
            <ObligatoryView date={selected} onEditList={() => router.push('/(tabs)/my-list')} />
          ) : (
            <Meta>{t('common.comingSoon')}</Meta>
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
    const after = isReviewed(useAppStore.getState(), date);
    if (!before && after) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast(t('toast.dayDone'));
    }
  };

  const tap = (e: DueEntry) => {
    Haptics.selectionAsync();
    tapItem(date, e.item.id);
  };

  return (
    <View style={{ gap: 16 }}>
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
          <CardTitle style={{ marginBottom: 6 }}>{t('muhasabah.obligatoryDeeds')}</CardTitle>
          {deeds.map((e) => (
            <ItemRow key={e.item.id} item={e.item} status={e.status} onPress={() => tap(e)} />
          ))}
        </Card>
      ) : null}

      <Meta style={{ textAlign: 'center', lineHeight: 18 }}>{t('muhasabah.footer')}</Meta>
    </View>
  );
}
