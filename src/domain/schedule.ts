import { format } from 'date-fns';
import { t } from '@/i18n/t';
import { addDays, dayOfWeek, fromKey, monthRange, rangeKeys, weekRange } from './dates';
import { toHijri } from './hijri';
import type {
  Category,
  DateKey,
  DueEntry,
  DueStatus,
  Item,
  ItemKind,
  PersistedState,
  Schedule,
  Weekday,
} from './types';

export function isActiveOn(item: Item, k: DateKey): boolean {
  return item.active && !item.deletedAt && k >= item.startDate && (!item.endDate || k <= item.endDate);
}

export function isFlexible(s: Schedule): boolean {
  return s.type === 'weeklyAny' || s.type === 'monthlyAny';
}

export function isFixedDue(item: Item, k: DateKey, hijriOffset: number): boolean {
  if (!isActiveOn(item, k)) return false;
  const s = item.schedule;
  switch (s.type) {
    case 'daily':
      return true;
    case 'weekdays':
      return s.days.includes(dayOfWeek(k));
    case 'hijriDays':
      return s.days.includes(toHijri(k, hijriOffset).day);
    case 'once':
      return s.date === k;
    default:
      return false;
  }
}

export function periodOf(
  item: Item,
  k: DateKey,
  weekStartsOn: 0 | 1 | 6,
): { from: DateKey; to: DateKey } | null {
  if (item.schedule.type === 'weeklyAny') return weekRange(k, weekStartsOn);
  if (item.schedule.type === 'monthlyAny') return monthRange(k);
  return null;
}

/** Count of an item on a day. */
export function countOn(state: PersistedState, id: string, k: DateKey): number {
  return state.itemLogs[k]?.[id] ?? 0;
}

function doneInPeriodOtherThan(
  state: PersistedState,
  id: string,
  period: { from: DateKey; to: DateKey },
  k: DateKey,
): boolean {
  for (const d of rangeKeys(period.from, period.to)) {
    if (d !== k && countOn(state, id, d) >= 1) return true;
  }
  return false;
}

/** The per-day override for an item on a day (My List day selection), or null. */
export function dayOverrideOf(
  state: PersistedState,
  id: string,
  k: DateKey,
): 'add' | 'remove' | null {
  const o = state.dayOverrides?.[k];
  if (!o) return null;
  if (o.remove?.includes(id)) return 'remove';
  if (o.add?.includes(id)) return 'add';
  return null;
}

/** Whether the item's own schedule (not its dates) lands on this day. Flexible items land on every day. */
function scheduleLandsOn(item: Item, k: DateKey, hijriOffset: number): boolean {
  const s = item.schedule;
  switch (s.type) {
    case 'daily':
    case 'weeklyAny':
    case 'monthlyAny':
      return true;
    case 'weekdays':
      return s.days.includes(dayOfWeek(k));
    case 'hijriDays':
      return s.days.includes(toHijri(k, hijriOffset).day);
    case 'once':
      return s.date === k;
  }
}

/** The status of an item on a day, assuming it is due then. */
function statusFor(state: PersistedState, item: Item, k: DateKey): DueStatus | null {
  const done = countOn(state, item.id, k);
  if (!isFlexible(item.schedule)) return { kind: 'fixed', done, target: item.timesPerDay };
  const period = periodOf(item, k, state.settings.weekStartsOn);
  if (!period) return null;
  return {
    kind: 'flexible',
    done,
    target: 1,
    doneElsewhere: doneInPeriodOtherThan(state, item.id, period, k),
    period,
  };
}

/**
 * Due by the item's schedule and dates, ignoring per-day overrides.
 * With `today`, a day before the item's start date still counts when the item has already started
 * (a past day shows the current list); a future start date is always respected.
 */
export function scheduledOn(
  state: PersistedState,
  item: Item,
  k: DateKey,
  today?: DateKey,
): boolean {
  if (!item.active || item.deletedAt) return false;
  if (item.endDate && k > item.endDate) return false;
  if (k < item.startDate) {
    const relaxed = today !== undefined && item.startDate <= today;
    if (!relaxed) return false;
  }
  return scheduleLandsOn(item, k, state.settings.hijriOffset);
}

/** The due status of an item on a day, or null when it is not due that day. */
export function statusOn(
  state: PersistedState,
  item: Item,
  k: DateKey,
  /** History mode (Report, day progress): paused, removed or not-yet-started items count only on days with a mark. */
  history = false,
  /** Muhasabah mode: pass today so past days show items added since (see `scheduledOn`). */
  today?: DateKey,
): DueStatus | null {
  if (item.deletedAt) return null;
  const ov = dayOverrideOf(state, item.id, k);
  if (history) {
    const markedOnly = () => {
      const st = statusFor(state, item, k);
      return st && st.done > 0 ? st : null;
    };
    if (ov === 'remove') return markedOnly();
    if (ov === 'add') return item.active ? statusFor(state, item, k) : markedOnly();
    if (!item.active) {
      return scheduledOn(state, { ...item, active: true }, k, item.startDate) ? markedOnly() : null;
    }
    if (k < item.startDate) return scheduledOn(state, item, k, item.startDate) ? markedOnly() : null;
    return scheduledOn(state, item, k) ? statusFor(state, item, k) : null;
  }
  if (!item.active || ov === 'remove') return null;
  if (ov === 'add') return statusFor(state, item, k);
  return scheduledOn(state, item, k, today) ? statusFor(state, item, k) : null;
}

export function dueItemsOn(
  state: PersistedState,
  k: DateKey,
  filter?: { kind?: ItemKind; category?: Category },
  today?: DateKey,
): DueEntry[] {
  const out: DueEntry[] = [];
  for (const item of Object.values(state.items)) {
    if (filter?.kind && item.kind !== filter.kind) continue;
    if (filter?.category && item.category !== filter.category) continue;
    const status = statusOn(state, item, k, false, today);
    if (status) out.push({ item, status });
  }
  return out.sort((a, b) => a.item.order - b.item.order);
}

/** Like dueItemsOn, but paused items appear only on days they were marked (for progress/report numbers). */
export function historyItemsOn(state: PersistedState, k: DateKey): DueEntry[] {
  const out: DueEntry[] = [];
  for (const item of Object.values(state.items)) {
    const status = statusOn(state, item, k, true);
    if (status) out.push({ item, status });
  }
  return out.sort((a, b) => a.item.order - b.item.order);
}

const dayName = (d: number) => t(`schedule.weekday.${d}`);

function weekdaysText(days: Weekday[]): string {
  const uniq = Array.from(new Set(days));
  if (uniq.length === 7) return t('schedule.everyDay');
  const sorted = [...uniq].sort((a, b) => a - b);
  const consecutive = sorted.length >= 3 && sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  if (consecutive) {
    return t('schedule.range', { a: dayName(sorted[0]), b: dayName(sorted[sorted.length - 1]) });
  }
  if (uniq.length === 2) return t('schedule.and', { a: dayName(uniq[0]), b: dayName(uniq[1]) });
  return uniq.map(dayName).join(', ');
}

function hijriDaysText(days: number[]): string {
  const sorted = Array.from(new Set(days)).sort((a, b) => a - b);
  const consecutive = sorted.length >= 3 && sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  const text = consecutive
    ? t('schedule.range', { a: sorted[0], b: sorted[sorted.length - 1] })
    : sorted.join(', ');
  return t('schedule.hijriDays', { days: text });
}

export function scheduleSummary(item: Item): string {
  const s = item.schedule;
  let base: string;
  switch (s.type) {
    case 'daily':
      base = t('schedule.everyDay');
      break;
    case 'weekdays':
      base = weekdaysText(s.days);
      break;
    case 'hijriDays':
      base = hijriDaysText(s.days);
      break;
    case 'weeklyAny':
      base = t('schedule.onceAWeek');
      break;
    case 'monthlyAny':
      base = t('schedule.onceAMonth');
      break;
    case 'once':
      base = t('schedule.onceOn', { date: format(fromKey(s.date), 'EEE d MMM') });
      break;
  }
  if (item.endDate) {
    base = t('schedule.until', { base, date: format(fromKey(item.endDate), 'd MMM') });
  }
  if (item.timesPerDay > 1) {
    const rest = /^(Every|Once)/.test(base) ? base.charAt(0).toLowerCase() + base.slice(1) : base;
    base = t('schedule.timesADay', { n: item.timesPerDay, rest });
  }
  if (item.reps && item.reps > 1) base = t('schedule.reps', { base, n: item.reps });
  return base;
}

const GROUP_RANK: Record<string, number> = { night: 0, quran: 1, charity: 2, other: 3 };

export function itemsDueTomorrowForPlan(state: PersistedState, today: DateKey): Item[] {
  const tomorrow = addDays(today, 1);
  const out: Item[] = [];
  for (const item of Object.values(state.items)) {
    if (item.category !== 'extra') continue;
    const status = statusOn(state, item, tomorrow);
    if (!status) continue;
    if (status.kind === 'flexible') {
      // not completed anywhere in the period containing tomorrow
      const any = rangeKeys(status.period.from, status.period.to).some(
        (d) => countOn(state, item.id, d) >= 1,
      );
      if (any) continue;
    }
    out.push(item);
  }
  const rank = (i: Item) => (i.kind === 'zikr' ? 10 : GROUP_RANK[i.group] ?? 3);
  return out.sort((a, b) => rank(a) - rank(b) || a.order - b.order);
}
