// The person's "journey": the day they started tracking (`state.startDate`).
// Days before it are not counted anywhere (report, streak, qada, reminders) and are shown as
// "not started", never as missed. A fresh start shows 5 of 5, not 5 of 35.
import { addDays, diffDays } from './dates';
import { isReviewed } from './progress';
import type { DateKey, PersistedState } from './types';

/** How many days before today the start can be moved back with "+ Earlier day". */
export const MAX_EARLIER_DAYS = 6;
/** The "first week" wording is used while this many days or fewer are tracked. */
export const FIRST_WEEK_DAYS = 7;

/** Lowest possible key; used when no start date is set (older data, tests): nothing is hidden. */
const NO_START: DateKey = '0000-01-01';

export function journeyStart(state: Pick<PersistedState, 'startDate'>): DateKey {
  return state.startDate ?? NO_START;
}

export function isBeforeStart(state: Pick<PersistedState, 'startDate'>, k: DateKey): boolean {
  return k < journeyStart(state);
}

/** Days tracked through today, counting the start day (day 1). 0 when the start is in the future. */
export function daysTracked(state: Pick<PersistedState, 'startDate'>, today: DateKey): number {
  if (!state.startDate) return Number.POSITIVE_INFINITY;
  return Math.max(0, diffDays(today, state.startDate) + 1);
}

export function isFirstWeek(state: Pick<PersistedState, 'startDate'>, today: DateKey): boolean {
  return daysTracked(state, today) <= FIRST_WEEK_DAYS;
}

/** The earliest the start can be moved to with "+ Earlier day". */
export function earliestStart(today: DateKey): DateKey {
  return addDays(today, -MAX_EARLIER_DAYS);
}

export function canAddEarlierDay(state: Pick<PersistedState, 'startDate'>, today: DateKey): boolean {
  return !!state.startDate && state.startDate > earliestStart(today);
}

/** The start moved back one day (never before today - 6, never after today). */
export function earlierStart(state: Pick<PersistedState, 'startDate'>, today: DateKey): DateKey {
  const cur = state.startDate && state.startDate <= today ? state.startDate : today;
  return cur > earliestStart(today) ? addDays(cur, -1) : cur;
}

/**
 * Whether the first shown day can be taken off the strip again (undo of "+ Earlier day").
 * Only a start that was moved back within the last 6 days, never today itself.
 */
export function canRemoveEarliestDay(state: Pick<PersistedState, 'startDate'>, today: DateKey): boolean {
  return !!state.startDate && state.startDate < today && state.startDate >= earliestStart(today);
}

/** The start moved forward one day (never after today). */
export function laterStart(state: Pick<PersistedState, 'startDate'>, today: DateKey): DateKey {
  const cur = state.startDate ?? today;
  return cur < today ? addDays(cur, 1) : today;
}

/** Days the Muhasabah date strip shows: the start (or 6 days ago, if later) through today. */
export function visibleDays(state: Pick<PersistedState, 'startDate'>, today: DateKey): DateKey[] {
  const min = earliestStart(today);
  const s = journeyStart(state);
  const from = s > min ? (s > today ? today : s) : min;
  const out: DateKey[] = [];
  for (let k = from; k <= today; k = addDays(k, 1)) out.push(k);
  return out;
}

/**
 * Start date for data saved before start dates existed: the earliest day with any record,
 * else today. Not counting `onboardedAt`, so an install with no records starts fresh.
 */
export function inferStartDate(
  state: Pick<PersistedState, 'prayers' | 'itemLogs'>,
  today: DateKey,
): DateKey {
  let min = today;
  for (const k of Object.keys(state.prayers ?? {})) if (k < min) min = k;
  for (const k of Object.keys(state.itemLogs ?? {})) if (k < min) min = k;
  return min;
}

/** True when `k` is the only reviewed day since the start: the person's first finished Muhasabah. */
export function isFirstReview(state: PersistedState, k: DateKey): boolean {
  const start = journeyStart(state);
  if (k < start) return false;
  for (const d of Object.keys(state.prayers)) {
    if (d !== k && d >= start && isReviewed(state, d)) return false;
  }
  return true;
}
