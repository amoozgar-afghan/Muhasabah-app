import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bar } from '@/components/Bar';
import { ChevronLeft } from '@/components/icons';
import { Star } from '@/components/Star';
import { StarWatermark } from '@/components/StarWatermark';
import { Arabic, Body, BodyStrong, CardTitle, Meta, Title } from '@/components/Text';
import { calFormatShort } from '@/domain/calendar';
import { dayOfWeek } from '@/domain/dates';
import type { HistoryCell } from '@/domain/item-history';
import { scheduleSummary } from '@/domain/schedule';
import { t } from '@/i18n/t';
import { useCalOpts, useItemHistory, useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';

/** One zikr or good deed over time: last 30 days, since the start, and a 6-week star grid. */
export default function ItemHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const cal = useCalOpts();
  const today = useToday();
  const item = useAppStore((s) => s.items[id]);
  const h = useItemHistory(id);

  const fill = (c: HistoryCell) =>
    c === 'done' ? colors.brass : c === 'partial' ? colors.brass + '66' : c === 'none' ? colors.empty : 'none';
  const stroke = (c: HistoryCell) => (c === 'notDue' || c === 'future' ? colors.emptyCell : undefined);
  const stateLabel = (c: HistoryCell) =>
    c === 'done'
      ? t('history.legendDone')
      : c === 'partial'
        ? t('history.legendPartial')
        : c === 'none'
          ? t('history.legendMissed')
          : t('history.legendNotDue');
  const ratioText = (r: { done: number; due: number }) => {
    if (!h) return '';
    const key = !h.flexible ? 'daysOf' : item?.schedule.type === 'monthlyAny' ? 'monthsOf' : 'weeksOf';
    return t(`history.${key}`, { done: r.done, due: r.due });
  };

  const card = { backgroundColor: colors.card, borderRadius: 24, padding: 18, gap: 14 } as const;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: insets.bottom + 40, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('settings.back')}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/my-list'))}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginStart: -10 }}
          >
            <ChevronLeft size={22} color={colors.text} />
          </Pressable>
          <Title accessibilityRole="header" style={{ fontSize: 24, flex: 1 }} numberOfLines={1}>
            {item && !item.deletedAt ? item.title : t('history.title')}
          </Title>
          {item && !item.deletedAt ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
              hitSlop={8}
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}
            >
              <BodyStrong color="brass">{t('history.edit')}</BodyStrong>
            </Pressable>
          ) : null}
        </View>

        {!item || item.deletedAt || !h ? (
          <Body color="muted">{t('history.notFound')}</Body>
        ) : (
          <>
            <View style={{ gap: 4 }}>
              {item.arabic ? (
                <Arabic accessibilityLanguage="ar" style={{ fontSize: 22, lineHeight: 38, writingDirection: 'rtl', textAlign: 'left' }}>
                  {item.arabic}
                </Arabic>
              ) : null}
              <Meta>{[scheduleSummary(item), item.note].filter(Boolean).join(' · ')}</Meta>
            </View>

            <View style={card}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <CardTitle>{t('history.last30')}</CardTitle>
                <BodyStrong>{ratioText(h.last30)}</BodyStrong>
              </View>
              <Bar value={h.last30.done} max={Math.max(1, h.last30.due)} height={8} trackColor="cardInner" />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <Meta>{t('history.allTime')}</Meta>
                <Meta>{ratioText(h.allTime)}</Meta>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Tile label={t('history.daysMarked')} value={String(h.daysMarked)} />
              </View>
              <View style={{ flex: 1 }}>
                <Tile
                  label={t('history.lastDone')}
                  value={h.lastDone ? (h.lastDone === today ? t('home.today') : calFormatShort(h.lastDone, cal)) : t('history.never')}
                />
              </View>
            </View>

            <View style={card}>
              <CardTitle>{t('history.grid')}</CardTitle>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                {h.weeks[0].map((c) => (
                  <View key={c.date} style={{ width: 34, alignItems: 'center' }}>
                    <Meta style={{ fontSize: 11 }}>{t(`schedule.weekday.${dayOfWeek(c.date)}`)}</Meta>
                  </View>
                ))}
              </View>
              {h.weeks.map((w) => (
                <View key={w[0].date} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  {w.map((c) => (
                    <View
                      key={c.date}
                      accessible
                      accessibilityLabel={t('history.cellAria', { date: calFormatShort(c.date, cal), state: stateLabel(c.cell) })}
                      style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', opacity: c.cell === 'preStart' || c.cell === 'future' ? 0.35 : 1 }}
                    >
                      <Star size={24} fill={fill(c.cell)} stroke={stroke(c.cell)} strokeWidth={1} dashed={c.cell === 'future'} />
                      {c.date === today ? (
                        <View style={{ position: 'absolute', bottom: 0, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.text }} />
                      ) : null}
                    </View>
                  ))}
                </View>
              ))}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 4 }}>
                {(['done', 'partial', 'none', 'notDue'] as const)
                  .filter((c) => !h.flexible || c === 'done' || c === 'notDue')
                  .map((c) => (
                    <View key={c} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Star size={12} fill={fill(c)} stroke={stroke(c)} strokeWidth={1} />
                      <Meta style={{ fontSize: 11 }}>{stateLabel(c)}</Meta>
                    </View>
                  ))}
              </View>
              {h.flexible ? (
                <Meta style={{ lineHeight: 17 }}>
                  {t('history.flexibleNote', {
                    period: item.schedule.type === 'monthlyAny' ? t('history.month') : t('history.week'),
                  })}
                </Meta>
              ) : null}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}`}
      style={{ backgroundColor: colors.card, borderRadius: 18, padding: 14, gap: 4 }}
    >
      <Meta>{label}</Meta>
      <BodyStrong style={{ fontSize: 18 }} numberOfLines={1}>{value}</BodyStrong>
    </View>
  );
}
