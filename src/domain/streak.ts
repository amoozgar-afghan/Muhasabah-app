import { addDays, last7 } from './dates';
import { isReviewed } from './progress';
import type { DateKey, PersistedState } from './types';

export function currentStreak(state: PersistedState, today: DateKey): number {
  let k = isReviewed(state, today) ? today : addDays(today, -1);
  let n = 0;
  while (isReviewed(state, k)) {
    n++;
    k = addDays(k, -1);
  }
  return n;
}

export function last7Nights(
  state: PersistedState,
  today: DateKey,
): { date: DateKey; reviewed: boolean }[] {
  return last7(today).map((date) => ({ date, reviewed: isReviewed(state, date) }));
}
