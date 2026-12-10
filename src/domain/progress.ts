import { historyItemsOn } from './schedule';
import { PRAYERS } from './types';
import type { DateKey, DayProgress, PersistedState } from './types';

export function dayProgress(state: PersistedState, k: DateKey): DayProgress {
  const day = state.prayers[k] ?? {};
  const prayersDone = PRAYERS.filter((p) => day[p] === 'masjid' || day[p] === 'alone').length;
  const azkar = { done: 0, total: 0 };
  const deeds = { done: 0, total: 0 };
  for (const { item, status } of historyItemsOn(state, k)) {
    if (status.kind === 'flexible' && status.doneElsewhere) continue;
    const bucket = item.kind === 'zikr' ? azkar : deeds;
    bucket.total += status.target;
    bucket.done += Math.min(status.done, status.target);
  }
  const done = prayersDone + azkar.done + deeds.done;
  const total = 5 + azkar.total + deeds.total;
  return {
    prayers: { done: prayersDone, total: 5 },
    azkar,
    deeds,
    pct: total === 0 ? 0 : Math.round((100 * done) / total),
  };
}

export function isReviewed(state: PersistedState, k: DateKey): boolean {
  const day = state.prayers[k];
  return !!day && PRAYERS.every((p) => !!day[p]);
}
