import { addDays, diffDays, rangeKeys, weekRange } from './dates';
import { journeyStart } from './journey';
import { buildReport } from './report';
import { countOn, isFlexible, statusOn } from './schedule';
import type { DateKey, Item, PersistedState } from './types';

export type HistoryCell = 'done' | 'partial' | 'none' | 'notDue' | 'future' | 'preStart';

export interface ItemHistory {
  /** Whole weeks (starting on `weekStartsOn`), oldest first; the last week holds today. Weeks before the start are left out. */
  weeks: { date: DateKey; cell: HistoryCell }[][];
  /** Done / due in the last 30 days (days for fixed items, weeks or months for flexible ones). */
  last30: { done: number; due: number };
  /** Done / due since the item and the journey both started. */
  allTime: { done: number; due: number };
  /** Days with at least one mark, ever. */
  daysMarked: number;
  lastDone: DateKey | null;
  /** The ratio counts weeks or months instead of days. */
  flexible: boolean;
}

function ratio(state: PersistedState, item: Item, from: DateKey, today: DateKey, wso: 0 | 1 | 6) {
  if (from > today) return { done: 0, due: 0 };
  const r = buildReport(state, from, today, today, wso);
  const z = r.azkar.find((x) => x.item.id === item.id);
  if (z) return { done: z.daysDone, due: z.daysDue };
  const d = r.deeds.find((x) => x.item.id === item.id);
  if (d) return { done: d.done, due: d.target };
  return { done: 0, due: 0 };
}

export function buildItemHistory(
  state: PersistedState,
  item: Item,
  today: DateKey,
  weekStartsOn: 0 | 1 | 6,
  weeks = 6,
): ItemHistory {
  const js = journeyStart(state);
  const flexible = isFlexible(item.schedule);
  const first = weekRange(addDays(today, -7 * (weeks - 1)), weekStartsOn).from;
  const last = weekRange(today, weekStartsOn).to;
  const days = rangeKeys(first, last);
  const cellOf = (d: DateKey): HistoryCell => {
    if (d > today) return 'future';
    if (d < js) return 'preStart';
    const n = countOn(state, item.id, d);
    if (flexible) return n >= 1 ? 'done' : 'notDue';
    const st = statusOn(state, item, d, true);
    if (!st) return n >= 1 ? 'done' : 'notDue';
    if (st.done >= st.target) return 'done';
    return st.done > 0 ? 'partial' : 'none';
  };
  const grid: ItemHistory['weeks'] = [];
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7).map((date) => ({ date, cell: cellOf(date) }));
    // weeks wholly before the journey start are left out (the current week always stays)
    if (grid.length === 0 && i + 7 < days.length && week.every((c) => c.cell === 'preStart')) continue;
    grid.push(week);
  }

  let daysMarked = 0;
  let lastDone: DateKey | null = null;
  for (const [d, logs] of Object.entries(state.itemLogs)) {
    if ((logs[item.id] ?? 0) < 1 || d > today) continue;
    daysMarked++;
    if (!lastDone || d > lastDone) lastDone = d;
  }

  const since = item.startDate > js ? item.startDate : js;
  const start30 = addDays(today, -29);
  // all-time: buildReport looks at most a year back
  const allFrom = diffDays(today, since) > 365 ? addDays(today, -365) : since;
  return {
    weeks: grid,
    last30: ratio(state, item, start30 < since ? since : start30, today, weekStartsOn),
    allTime: ratio(state, item, allFrom, today, weekStartsOn),
    daysMarked,
    lastDone,
    flexible,
  };
}
