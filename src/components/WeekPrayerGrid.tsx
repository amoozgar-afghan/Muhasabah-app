import React from 'react';
import { Pressable, View } from 'react-native';
import type { HomeModel } from '@/domain/daily-home';
import { formatShort } from '@/domain/dates';
import { t } from '@/i18n/t';
import { useTheme } from '@/theme/ThemeProvider';
import { Star } from './Star';
import { Big, BodyStrong, CardTitle, Meta } from './Text';

export function WeekPrayerGrid({
  week,
  onReport,
  firstWeek = false,
}: {
  week: HomeModel['week'];
  onReport(): void;
  /** Title says "Your first week" until 7 days are tracked. */
  firstWeek?: boolean;
}) {
  const { colors } = useTheme();
  const total = week.masjid + week.alone + week.missed;
  return (
    <View style={{ backgroundColor: colors.card, borderRadius: 22, padding: 18, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Star size={12} fill={colors.brass} />
          <CardTitle>{firstWeek ? t('home.firstWeekTitle') : t('home.weekTitle')}</CardTitle>
        </View>
        <Pressable
          accessibilityRole="link"
          onPress={onReport}
          hitSlop={8}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <BodyStrong color="brass" style={{ fontSize: 13 }}>{t('home.report')}</BodyStrong>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
        <Big style={{ fontSize: 38, lineHeight: 42 }}>{week.prayed}</Big>
        <Meta style={{ fontSize: 15 }}>{t('home.prayedOf', { total: week.possible })}</Meta>
      </View>
      <View style={{ flexDirection: 'row', height: 10, borderRadius: 999, overflow: 'hidden', gap: 3, backgroundColor: colors.cardInner }}>
        {total > 0 ? (
          <>
            <View style={{ flex: week.masjid, backgroundColor: colors.masjid }} />
            <View style={{ flex: week.alone, backgroundColor: colors.alone }} />
            <View style={{ flex: week.missed, backgroundColor: colors.missed }} />
          </>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {week.days.map((d) => {
          const marked = d.dots.filter(Boolean).length;
          return (
            <View
              key={d.date}
              accessible
              accessibilityLabel={
                d.notStarted
                  ? t('home.dayNotStarted', { day: formatShort(d.date) })
                  : t('home.dayAria', { day: formatShort(d.date), marked })
              }
              style={{
                flex: 1,
                opacity: d.notStarted ? 0.45 : 1,
                alignItems: 'center',
                gap: 4,
                paddingVertical: 8,
                borderRadius: 12,
                backgroundColor: d.isToday ? colors.brass + '1F' : 'transparent',
              }}
            >
              {d.dots.map((s, i) => (
                <View
                  key={i}
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: s ? colors[s] : d.notStarted ? 'transparent' : colors.emptyCell,
                    borderWidth: d.notStarted ? 1 : 0,
                    borderStyle: 'dashed',
                    borderColor: colors.uncheck,
                  }}
                />
              ))}
              <Meta style={{ fontSize: 10, marginTop: 2 }}>{d.letter}</Meta>
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
        {(
          [
            ['masjid', t('home.masjid', { n: week.masjid })],
            ['alone', t('home.alone', { n: week.alone })],
            ['missed', t('home.missed', { n: week.missed })],
          ] as const
        ).map(([k, label]) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: colors[k] }} />
            <Meta color="text">{label}</Meta>
          </View>
        ))}
      </View>
    </View>
  );
}
