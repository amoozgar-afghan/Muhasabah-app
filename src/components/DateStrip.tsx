import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { calDayNumber, calFormatShort, type CalOpts } from '@/domain/calendar';
import { fromKey } from '@/domain/dates';
import { canAddEarlierDay, canRemoveEarliestDay, visibleDays } from '@/domain/journey';
import type { DateKey } from '@/domain/types';
import { confirmAction } from '@/platform/confirm';
import { t } from '@/i18n/t';
import { useCalOpts, useStreak, useToday } from '@/store/selectors';
import { useSelectedDay } from '@/store/selectedDay';
import { useAppStore } from '@/store/useAppStore';
import { useTheme } from '@/theme/ThemeProvider';
import { Plus, X } from './icons';
import { Star } from './Star';
import { BodyStrong, Meta } from './Text';

const CELL_MAX = 64;

function cellShape(pressed: boolean) {
  return {
    flex: 1,
    minWidth: 0,
    maxWidth: CELL_MAX,
    height: 74,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    opacity: pressed ? 0.7 : 1,
  };
}

/** Presentational strip: optional "All" cell, optional "+ Earlier" cell, then the days (today last). */
export function DateStrip({
  days,
  selected,
  onSelect,
  reviewed,
  onAddEarlier,
  all,
  cal,
  onRemove,
}: {
  days: DateKey[];
  /** Selected day; ignored while `all.selected`. */
  selected: DateKey;
  onSelect(k: DateKey): void;
  reviewed: Record<DateKey, boolean>;
  /** Shown as a "+ Earlier" chip at the start of the strip while an earlier day can be added. */
  onAddEarlier?: () => void;
  /** My List: an "All" cell that picks every shown day. */
  all?: { selected: boolean; onSelect(): void };
  cal: CalOpts;
  /** A small × on the top corner of this day (an added earlier day) that takes it off again. */
  onRemove?: { day: DateKey; label: string; onPress(): void };
}) {
  const { colors, fonts } = useTheme();
  return (
    <View accessibilityLabel={t('muhasabah.dayStrip')} style={{ flexDirection: 'row', gap: 6 }}>
      {all ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: all.selected }}
          accessibilityLabel={t('muhasabah.allDaysAria', { n: days.length })}
          onPress={all.onSelect}
          style={({ pressed }) => ({
            ...cellShape(pressed),
            borderColor: all.selected ? colors.brass : colors.line,
            backgroundColor: all.selected ? colors.brass : colors.card,
            gap: 3,
          })}
        >
          <BodyStrong color={all.selected ? 'onBrass' : 'text'} style={{ fontSize: 14, fontFamily: fonts.extrabold }}>
            {t('muhasabah.allDays')}
          </BodyStrong>
          <Meta color={all.selected ? 'onBrass' : 'muted'} style={{ fontSize: 10, fontFamily: fonts.bold }}>
            {days.length === 1 ? t('muhasabah.allDaysCountOne') : t('muhasabah.allDaysCount', { n: days.length })}
          </Meta>
        </Pressable>
      ) : null}
      {onAddEarlier ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('muhasabah.earlierDayAria')}
          onPress={onAddEarlier}
          style={({ pressed }) => ({
            ...cellShape(pressed),
            borderStyle: 'dashed',
            borderColor: colors.brass,
            gap: 4,
          })}
        >
          <Plus size={16} color={colors.brass} />
          <Meta color="brass" style={{ fontSize: 9.5, fontFamily: fonts.bold }} numberOfLines={1}>
            {t('muhasabah.earlierDay')}
          </Meta>
        </Pressable>
      ) : null}
      {days.map((d) => {
        const isSel = !all?.selected && d === selected;
        const done = !!reviewed[d];
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityState={{ selected: isSel }}
            accessibilityLabel={`${calFormatShort(d, cal)}, ${done ? t('muhasabah.dayReviewed') : t('muhasabah.dayNotReviewed')}`}
            onPress={() => onSelect(d)}
            style={({ pressed }) => ({
              ...cellShape(pressed),
              borderColor: isSel ? colors.brass : colors.line,
              backgroundColor: isSel ? colors.brass : colors.card,
              gap: 3,
            })}
          >
            <Meta color={isSel ? 'onBrass' : 'text'} style={{ fontSize: 10.5, fontFamily: fonts.bold, opacity: 0.85 }}>
              {format(fromKey(d), 'EEE')}
            </Meta>
            <BodyStrong color={isSel ? 'onBrass' : 'text'} style={{ fontSize: 18, fontFamily: fonts.extrabold }}>
              {calDayNumber(d, cal)}
            </BodyStrong>
            <Star size={9} fill={done ? colors.masjid : 'none'} stroke={done ? undefined : colors.uncheck} strokeWidth={1.4} />
            {onRemove?.day === d ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={onRemove.label}
                onPress={onRemove.onPress}
                hitSlop={{ top: 8, bottom: 14, left: 14, right: 8 }}
                style={({ pressed }) => ({
                  position: 'absolute',
                  top: 3,
                  end: 3,
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: colors.missed,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <X size={10} color={colors.bg} />
              </Pressable>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * The one date section shared by Muhasabah and My List: same days, same selection, same
 * "+ Earlier" (adds a day on both pages) and the same "Remove" for an added day.
 * `withAll` adds My List's "All" cell.
 */
export function DaySelector({ withAll = false }: { withAll?: boolean }) {
  const today = useToday();
  const cal = useCalOpts();
  const startDate = useAppStore((s) => s.startDate);
  const days = useMemo(() => visibleDays({ startDate }, today), [startDate, today]);
  const canAdd = canAddEarlierDay({ startDate }, today);
  const canRemove = canRemoveEarliestDay({ startDate }, today) && days[0] === startDate;
  const { date, all, select, selectAll } = useSelectedDay();
  const selected = days.includes(date) ? date : today;

  const { nights } = useStreak();
  const reviewed = useMemo(
    () => Object.fromEntries(nights.map((n) => [n.date, n.reviewed])) as Record<DateKey, boolean>,
    [nights],
  );

  const addEarlier = useCallback(() => {
    const k = useAppStore.getState().addEarlierDay();
    if (k) {
      Haptics.selectionAsync();
      select(k);
    }
  }, [select]);

  const removeFirst = () => {
    const first = days[0];
    confirmAction({
      title: t('muhasabah.removeDayTitle', { day: calFormatShort(first, cal) }),
      body: t('muhasabah.removeDayBody'),
      confirmText: t('muhasabah.removeDay'),
      onConfirm: () => {
        const k = useAppStore.getState().removeEarliestDay();
        if (k && useSelectedDay.getState().date < k) select(k);
      },
    });
  };

  return (
    <View style={{ gap: 4 }}>
      <DateStrip
        days={days}
        selected={selected}
        onSelect={select}
        reviewed={reviewed}
        onAddEarlier={canAdd ? addEarlier : undefined}
        all={withAll ? { selected: all, onSelect: selectAll } : undefined}
        cal={cal}
        onRemove={
          canRemove
            ? { day: days[0], label: t('muhasabah.removeDayAria', { day: calFormatShort(days[0], cal) }), onPress: removeFirst }
            : undefined
        }
      />
    </View>
  );
}

/** The day the shared strip has selected (falls back to today when the pick is no longer shown). */
export function useStripDay(): { date: DateKey; all: boolean; days: DateKey[] } {
  const today = useToday();
  const startDate = useAppStore((s) => s.startDate);
  const days = useMemo(() => visibleDays({ startDate }, today), [startDate, today]);
  const { date, all } = useSelectedDay();
  return { date: days.includes(date) ? date : today, all, days };
}
