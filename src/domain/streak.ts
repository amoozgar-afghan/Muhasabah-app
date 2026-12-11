import { addDays, last7 } from './dates';
import { journeyStart } from './journey';
import { isReviewed } from './progress';
import type { DateKey, PersistedState } from './types';

export function currentStreak(state: PersistedState, today: DateKey): number {
  let k = isReviewed(state, today) ? today : addDays(today, -1);
  let n = 0;
  const start = journeyStart(state);
  while (k >= start && isReviewed(state, k)) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

export function last7Nights(
  state: PersistedState,
  today: DateKey,
): { date: DateKey; reviewed: boolean; notStarted: boolean }[] {
  const start = journeyStart(state);
  return last7(today).map((date) => ({
    date,
    reviewed: date >= start && isReviewed(state, date),
    notStarted: date < start,
  }));
}
