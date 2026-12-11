import prayersEn from '../i18n/en/prayers';
import { addDays, rangeKeys } from './dates';
import { journeyStart } from './journey';
import { isReviewed } from './progress';
import { countOn, dayOverrideOf, isFlexible, isFixedDue, periodOf } from './schedule';
import { PRAYERS } from './types';
import type { DateKey, ItemId, PersistedState, PrayerName, QadaTarget } from './types';

export function missedPrayerCount(state: PersistedState, p: PrayerName): number {
  return missedPrayerDates(state, p).length;
}

/** First day whose misses count: the journey start, or the last "Reset Qada" day if later. */
export function qadaCountFrom(state: Pick<PersistedState, 'startDate' | 'qada'>): DateKey {
  const js = journeyStart(state);
  const cf = state.qada.countFrom;
  return cf && cf > js ? cf : js;
}

/** Missed prayers count from the journey start (or the last Qada reset) only. */
function missedPrayerDates(state: PersistedState, p: PrayerName): DateKey[] {
  const start = qadaCountFrom(state);
  return Object.keys(state.prayers)
    .filter((k) => k >= start && state.prayers[k]?.[p] === 'missed')
    .sort();
}

/** Dates (units are counted separately) on which the item was missed. Flexible: the end of the missed period. */
function missedItemEntries(
  state: PersistedState,
  id: ItemId,
  today: DateKey,
): { date: DateKey; units: number }[] {
  const item = state.items[id];
  if (!item || item.deletedAt || !item.allowQada) return [];
  let since = item.qadaSince && item.qadaSince > item.startDate ? item.qadaSince : item.startDate;
  const js = qadaCountFrom(state);
  if (js > since) since = js;
  const last = item.endDate && item.endDate < addDays(today, -1) ? item.endDate : addDays(today, -1);
  if (since > last) return [];
  const out: { date: DateKey; units: number }[] = [];
  const { hijriOffset, weekStartsOn } = state.settings;

  if (isFlexible(item.schedule)) {
    let p = periodOf(item, since, weekStartsOn);
    while (p && p.to < today) {
      const days = rangeKeys(p.from, p.to);
      const completed = days.some((d) => countOn(state, id, d) >= 1);
      const reviewedInWindow = days.some((d) => d >= since && d <= last && isReviewed(state, d));
      if (!completed && reviewedInWindow && p.to >= since) out.push({ date: p.to, units: 1 });
      p = periodOf(item, addDays(p.to, 1), weekStartsOn);
    }
    return out;
  }

  for (const d of rangeKeys(since, last)) {
    if (!isReviewed(state, d)) continue;
    if (!isFixedDue(item, d, hijriOffset)) continue;
    if (dayOverrideOf(state, id, d) === 'remove') continue;
    const missing = item.timesPerDay - countOn(state, id, d);
    if (missing > 0) out.push({ date: d, units: missing });
  }
  return out;
}

export function missedItemUnits(state: PersistedState, id: ItemId, today: DateKey): number {
  return missedItemEntries(state, id, today).reduce((n, e) => n + e.units, 0);
}

export function prayerOwed(state: PersistedState, p: PrayerName): number {
  return Math.max(
    0,
    (state.qada.prayerBase[p] ?? 0) + missedPrayerCount(state, p) - (state.qada.prayerMadeUp[p] ?? 0),
  );
}

export function itemOwed(state: PersistedState, id: ItemId, today: DateKey): number {
  return Math.max(
    0,
    (state.qada.itemBase[id] ?? 0) + missedItemUnits(state, id, today) - (state.qada.itemMadeUp[id] ?? 0),
  );
}

export interface QadaRow {
  target: QadaTarget;
  title: string;
  arabic?: string;
  owed: number;
  madeUp: number;
  base: number;
  missed: number;
  missedDates: DateKey[];
}

export function qadaSummary(
  state: PersistedState,
  today: DateKey,
): {
  prayers: { totalOwed: number; totalEver: number; madeUp: number; rows: QadaRow[] };
  items: QadaRow[];
} {
  const prayerRows: QadaRow[] = PRAYERS.map((p) => {
    const dates = missedPrayerDates(state, p);
    const base = state.qada.prayerBase[p] ?? 0;
    const madeUp = state.qada.prayerMadeUp[p] ?? 0;
    return {
      target: p,
      title: prayersEn[p],
      arabic: prayersEn.arabic[p],
      owed: Math.max(0, base + dates.length - madeUp),
      madeUp,
      base,
      missed: dates.length,
      missedDates: dates,
    };
  });

  const itemRows: QadaRow[] = [];
  const items = Object.values(state.items)
    .filter((i) => !i.deletedAt)
    .sort((a, b) => a.order - b.order);
  for (const item of items) {
    const entries = missedItemEntries(state, item.id, today);
    const missed = entries.reduce((n, e) => n + e.units, 0);
    const base = state.qada.itemBase[item.id] ?? 0;
    const madeUp = state.qada.itemMadeUp[item.id] ?? 0;
    const owed = Math.max(0, base + missed - madeUp);
    if (!item.allowQada && base === 0 && owed === 0) continue;
    itemRows.push({
      target: item.id,
      title: item.title,
      arabic: item.arabic,
      owed,
      madeUp,
      base,
      missed,
      missedDates: entries.map((e) => e.date),
    });
  }

  return {
    prayers: {
      totalOwed: prayerRows.reduce((n, r) => n + r.owed, 0),
      totalEver: prayerRows.reduce((n, r) => n + r.base + r.missed, 0),
      madeUp: prayerRows.reduce((n, r) => n + r.madeUp, 0),
      rows: prayerRows,
    },
    items: itemRows,
  };
}
