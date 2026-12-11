import { calMonthRange, type CalOpts } from './calendar';
import { addDays, diffDays, rangeKeys, weekRange } from './dates';
import { journeyStart } from './journey';
import { countOn, isFlexible, periodOf, statusOn } from './schedule';
import { PRAYERS } from './types';
import type { DateKey, Item, PersistedState, PrayerName, PrayerStatus } from './types';

export type StripCell = 'done' | 'partial' | 'none' | 'notDue';
export interface Report {
  from: DateKey;
  to: DateKey;
  /** Tracked days only (from the journey start, through today). */
  days: DateKey[];
  /** Days of the asked range before the journey start: shown as "not started", never counted. */
  preStart: DateKey[];
  prayers: {
    possible: number;
    prayed: number;
    masjid: number;
    alone: number;
    missed: number;
    unmarked: number;
    pct: { masjid: number; alone: number; missed: number };
    grid: Record<PrayerName, (PrayerStatus | null)[]>;
    missedBy: Record<PrayerName, number>;
  };
  azkar: { item: Item; daysDone: number; daysDue: number; strip: StripCell[] }[];
  deeds: { item: Item; done: number; target: number; pct: number }[];
}

const MAX_DAYS = 366;

export function buildReport(
  state: PersistedState,
  from: DateKey,
  to: DateKey,
  today: DateKey,
  weekStartsOn: 0 | 1 | 6,
): Report {
  const end = to > today ? today : to;
  let start = from;
  if (start <= end && diffDays(end, start) + 1 > MAX_DAYS) start = addDays(end, -(MAX_DAYS - 1));
  const js = journeyStart(state);
  let preStart: DateKey[] = [];
  if (start < js) {
    const lastPre = addDays(js, -1);
    preStart = rangeKeys(start, lastPre < end ? lastPre : end);
    start = js;
  }
  const days = rangeKeys(start, end);

  const grid = {} as Record<PrayerName, (PrayerStatus | null)[]>;
  const missedBy = {} as Record<PrayerName, number>;
  let masjid = 0;
  let alone = 0;
  let missed = 0;
  for (const p of PRAYERS) {
    grid[p] = days.map((d) => state.prayers[d]?.[p] ?? null);
    missedBy[p] = grid[p].filter((s) => s === 'missed').length;
    for (const s of grid[p]) {
      if (s === 'masjid') masjid++;
      else if (s === 'alone') alone++;
      else if (s === 'missed') missed++;
    }
  }
  const possible = days.length * 5;
  const marked = masjid + alone + missed;
  const pct = (n: number) => (marked === 0 ? 0 : Math.round((100 * n) / marked));

  const sorted = Object.values(state.items)
    .filter((i) => !i.deletedAt)
    .sort((a, b) => a.order - b.order);

  const azkar: Report['azkar'] = [];
  const deeds: Report['deeds'] = [];

  for (const item of sorted) {
    if (item.kind === 'zikr') {
      const strip: StripCell[] = days.map((d) => {
        const st = statusOn(state, item, d, true);
        if (!st) return 'notDue';
        if (st.kind === 'flexible') {
          if (st.done >= 1) return 'done';
          return st.doneElsewhere ? 'notDue' : 'none';
        }
        if (st.done >= st.target) return 'done';
        return st.done > 0 ? 'partial' : 'none';
      });
      const daysDue = strip.filter((c) => c !== 'notDue').length;
      if (daysDue === 0) continue;
      azkar.push({ item, daysDone: strip.filter((c) => c === 'done').length, daysDue, strip });
    } else {
      let done = 0;
      let target = 0;
      if (isFlexible(item.schedule)) {
        const seen = new Set<string>();
        for (const d of days) {
          const p = periodOf(item, d, weekStartsOn);
          if (!p || seen.has(p.from)) continue;
          // the period counts if the item was active on some day of it inside the range
          const active = days.some((x) => x >= p.from && x <= p.to && statusOn(state, item, x, true));
          if (!active) continue;
          seen.add(p.from);
          target++;
          if (rangeKeys(p.from, p.to).some((x) => countOn(state, item.id, x) >= 1)) done++;
        }
      } else {
        for (const d of days) {
          const st = statusOn(state, item, d, true);
          if (!st) continue;
          target++;
          if (st.done >= st.target) done++;
        }
      }
      if (target === 0) continue;
      deeds.push({ item, done, target, pct: Math.round((100 * done) / target) });
    }
  }

  return {
    from: start,
    to: end,
    days,
    preStart,
    prayers: {
      possible,
      prayed: masjid + alone,
      masjid,
      alone,
      missed,
      unmarked: possible - marked,
      pct: { masjid: pct(masjid), alone: pct(alone), missed: pct(missed) },
      grid,
      missedBy,
    },
    azkar,
    deeds,
  };
}

export function planVsDone(state: PersistedState, k: DateKey): { item: Item; done: boolean }[] {
  const out: { item: Item; done: boolean }[] = [];
  for (const id of state.plans[k] ?? []) {
    const item = state.items[id];
    if (!item || item.deletedAt) continue;
    out.push({ item, done: countOn(state, id, k) >= item.timesPerDay });
  }
  return out;
}

export type RangePreset = 'thisWeek' | 'lastWeek' | 'last30' | 'thisMonth' | 'lastMonth';

/** Ranges are clamped to today so they can feed a custom range (to <= today). */
export function presetRange(
  p: RangePreset,
  today: DateKey,
  weekStartsOn: 0 | 1 | 6,
  cal: CalOpts = { calendar: 'gregorian', hijriOffset: 0 },
): { from: DateKey; to: DateKey } {
  const clamp = (r: { from: DateKey; to: DateKey }) => ({ from: r.from, to: r.to > today ? today : r.to });
  switch (p) {
    case 'thisWeek':
      return clamp(weekRange(today, weekStartsOn));
    case 'lastWeek':
      return weekRange(addDays(today, -7), weekStartsOn);
    case 'last30':
      return { from: addDays(today, -29), to: today };
    case 'thisMonth':
      return clamp(calMonthRange(today, cal));
    case 'lastMonth':
      return calMonthRange(addDays(calMonthRange(today, cal).from, -1), cal);
  }
}
