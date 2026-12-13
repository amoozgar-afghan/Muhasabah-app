import { useRouter } from 'expo-router';
import { GuideTarget } from '@/features/guide/GuideTarget';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { HeaderActions } from '@/components/HeaderActions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AzkarStrip } from '@/components/AzkarStrip';
import { Bar } from '@/components/Bar';
import { Check, ChevronLeft, ChevronRight } from '@/components/icons';
import { PrayerGrid } from '@/components/PrayerGrid';
import { Segmented } from '@/components/Segmented';
import { Star } from '@/components/Star';
import { StarWatermark } from '@/components/StarWatermark';
import { StatTile } from '@/components/StatTile';
import { Big, Body, BodyStrong, CardTitle, Meta, Title } from '@/components/Text';
import { canGoNext, canGoPrev, rangeLabel, resolveRange, shiftAnchor } from '@/domain/daily-report';
import { calFormatDay } from '@/domain/calendar';
import { daysTracked, FIRST_WEEK_DAYS } from '@/domain/journey';
import { isReviewed } from '@/domain/progress';
import { PRAYERS } from '@/domain/types';
import { t } from '@/i18n/t';
import { useCalOpts, useReport, useToday } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { useReportRange } from '@/store/reportRange';
import { useTheme } from '@/theme/ThemeProvider';

export default function ReportScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const today = useToday();
  const weekStartsOn = useAppStore((s) => s.settings.weekStartsOn);
  const { mode, anchor, from, to, set } = useReportRange();
  const cal = useCalOpts();
  const range = resolveRange({ mode, anchor, from, to }, today, weekStartsOn, cal);
  const report = useReport(range.from, range.to);
  const { prayers } = report;
  const arrows = mode !== 'custom';
  const next = canGoNext(range, today);
  const startDate = useAppStore((s) => s.startDate);
  const todayDone = useAppStore((s) => isReviewed(s, today));
  const prev = canGoPrev(range, startDate);
  const dayN = daysTracked({ startDate }, today);
  const showJourney = dayN <= FIRST_WEEK_DAYS && range.from <= today && range.to >= today;
  const beforeStart = report.days.length === 0 && !!startDate;

  const card = { backgroundColor: colors.card, borderRadius: 24, padding: 18, gap: 14 } as const;
  const heading = (label: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Star size={12} fill={colors.brass} />
      <CardTitle>{label}</CardTitle>
    </View>
  );
  const arrowStyle = (enabled: boolean) => ({
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    opacity: enabled ? 1 : 0.4,
  });
  const when = mode === 'week' ? t('report.whenWeek') : mode === 'month' ? t('report.whenMonth') : t('report.whenRange');
  const missedBy = PRAYERS.filter((p) => prayers.missedBy[p] > 0)
    .map((p) => `${t(`prayers.${p}`)} ${prayers.missedBy[p]}`)
    .join(' · ');
  const total = prayers.masjid + prayers.alone + prayers.missed;
  const reflections = useAppStore((s) => s.reflections);
  const notes = useMemo(
    () =>
      Object.entries(reflections)
        .filter(([d]) => d >= report.from && d <= report.to)
        .sort(([a], [b]) => (a < b ? 1 : -1)),
    [reflections, report.from, report.to],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StarWatermark />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 130, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Title accessibilityRole="header" style={{ flex: 1 }} numberOfLines={1}>{t('tabs.report')}</Title>
          <HeaderActions />
        </View>
        <GuideTarget id="report.range" style={{ gap: 16 }}>
        <Segmented
          variant="pill"
          value={mode}
          onChange={(k) => {
            if (k === 'custom') router.push('/report-range');
            else set({ mode: k as 'week' | 'month', anchor: mode === 'custom' ? range.to : anchor });
          }}
          options={[
            { key: 'week', label: t('report.week') },
            { key: 'month', label: t('report.month') },
            { key: 'custom', label: t('report.custom') },
          ]}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {arrows ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mode === 'week' ? t('report.prevWeek') : t('report.prevMonth')}
              accessibilityState={{ disabled: !prev }}
              disabled={!prev}
              onPress={() => set({ anchor: shiftAnchor(mode as 'week' | 'month', range, -1) })}
              style={({ pressed }) => [arrowStyle(prev), pressed && { opacity: 0.7 }]}
            >
              <ChevronLeft size={18} color={colors.text} />
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('report.chooseRange')}
            onPress={() => router.push('/report-range')}
            style={({ pressed }) => ({
              flex: 1,
              height: 44,
              borderRadius: 14,
              backgroundColor: colors.card,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <BodyStrong>{rangeLabel(mode, range, cal)}</BodyStrong>
          </Pressable>
          {arrows ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={mode === 'week' ? t('report.nextWeek') : t('report.nextMonth')}
              accessibilityState={{ disabled: !next }}
              disabled={!next}
              onPress={() => set({ anchor: shiftAnchor(mode as 'week' | 'month', range, 1) })}
              style={({ pressed }) => [arrowStyle(next), pressed && { opacity: 0.7 }]}
            >
              <ChevronRight size={18} color={colors.text} />
            </Pressable>
          ) : null}
        </View>
        </GuideTarget>

        {showJourney ? (
          <View
            accessible
            accessibilityLabel={t(todayDone ? 'report.journeyDayDone' : 'report.journeyDay', { n: dayN })}
            style={{
              alignSelf: 'center',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 16,
              minHeight: 36,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: colors.brass,
            }}
          >
            <Star size={12} fill={colors.brass} />
            <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('report.journeyDay', { n: dayN })}</BodyStrong>
            {todayDone ? <Check size={14} color={colors.brass} /> : null}
          </View>
        ) : null}

        {beforeStart ? (
          <View style={[card, { alignItems: 'flex-start' }]}>
            <Body color="muted">{t('report.beforeStart', { date: calFormatDay(startDate, cal) })}</Body>
            <Pressable
              accessibilityRole="button"
              onPress={() => set({ mode: 'week', anchor: startDate })}
              style={({ pressed }) => ({
                minHeight: 44,
                paddingHorizontal: 18,
                borderRadius: 999,
                backgroundColor: colors.brass,
                justifyContent: 'center',
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <BodyStrong color="onBrass">{t('report.goToStart')}</BodyStrong>
            </Pressable>
          </View>
        ) : null}

        {beforeStart ? null : (
        <>
        <View style={card}>
          <GuideTarget id="report.bar" style={{ gap: 14 }}>
          {heading(t('report.prayers'))}
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Big style={{ fontSize: 50, lineHeight: 54 }}>{prayers.prayed}</Big>
            <Meta style={{ fontSize: 16 }}>{t('report.prayedOf', { total: prayers.possible })}</Meta>
          </View>
          <View style={{ flexDirection: 'row', height: 12, borderRadius: 999, overflow: 'hidden', gap: 3, backgroundColor: colors.cardInner }}>
            {total > 0 ? (
              <>
                <View style={{ flex: prayers.masjid, backgroundColor: colors.masjid }} />
                <View style={{ flex: prayers.alone, backgroundColor: colors.alone }} />
                <View style={{ flex: prayers.missed, backgroundColor: colors.missed }} />
              </>
            ) : null}
          </View>
          </GuideTarget>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <StatTile status="masjid" count={prayers.masjid} pct={prayers.pct.masjid} />
            <StatTile status="alone" count={prayers.alone} pct={prayers.pct.alone} />
            <StatTile status="missed" count={prayers.missed} pct={prayers.pct.missed} />
          </View>
          <PrayerGrid report={report} />
        </View>

        {prayers.missed > 0 ? (
          <View style={{ backgroundColor: colors.missed, borderRadius: 24, padding: 18, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Big color="bg" style={{ fontSize: 56, lineHeight: 60 }}>{prayers.missed}</Big>
              <View style={{ flex: 1 }}>
                <BodyStrong color="bg" style={{ fontSize: 17 }}>
                  {t(prayers.missed === 1 ? 'report.missedOne' : 'report.missedCount', { n: prayers.missed, when })}
                </BodyStrong>
                <Body color="bg" style={{ fontSize: 13 }}>{missedBy}</Body>
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate('/(tabs)/qada')}
              style={({ pressed }) => ({
                minHeight: 46,
                borderRadius: 14,
                backgroundColor: colors.bg,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <BodyStrong>{t('report.makeUp')}</BodyStrong>
            </Pressable>
          </View>
        ) : null}

        <View style={card}>
          {heading(t('report.azkar'))}
          {report.azkar.length === 0 ? (
            <Meta>{t('report.noAzkar')}</Meta>
          ) : (
            report.azkar.map((row) => (
              <Pressable
                key={row.item.id}
                accessibilityRole="link"
                accessibilityHint={t('history.open')}
                onPress={() => router.push({ pathname: '/history/[id]', params: { id: row.item.id } })}
                style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
              >
                <AzkarStrip row={row} />
              </Pressable>
            ))
          )}
        </View>

        <View style={card}>
          {heading(t('report.deeds'))}
          {report.deeds.length === 0 ? (
            <Meta>{t('report.noDeeds')}</Meta>
          ) : (
            report.deeds.map((d) => (
              <Pressable
                key={d.item.id}
                accessibilityRole="link"
                accessibilityLabel={t('report.deedAria', { title: d.item.title, done: d.done, target: d.target })}
                accessibilityHint={t('history.open')}
                onPress={() => router.push({ pathname: '/history/[id]', params: { id: d.item.id } })}
                style={({ pressed }) => ({ gap: 6, opacity: pressed ? 0.6 : 1 })}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <Body style={{ flex: 1 }} numberOfLines={1}>{d.item.title}</Body>
                  <BodyStrong>{`${d.done} / ${d.target}`}</BodyStrong>
                </View>
                <Bar value={d.done} max={d.target} height={7} trackColor="cardInner" />
              </Pressable>
            ))
          )}
        </View>

        {notes.length > 0 ? (
          <View style={card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {heading(t('report.reflections'))}
              <Meta>{notes.length === 1 ? t('report.reflectionsOne') : t('report.reflectionsCount', { n: notes.length })}</Meta>
            </View>
            {notes.map(([d, text]) => (
              <View key={d} style={{ gap: 4, borderStartWidth: 2, borderStartColor: colors.brass + '80', paddingStart: 12 }}>
                <Meta>{calFormatDay(d, cal)}</Meta>
                <Body style={{ lineHeight: 21 }}>{text}</Body>
              </View>
            ))}
          </View>
        ) : null}
        </>
        )}
      </ScrollView>
    </View>
  );
}
