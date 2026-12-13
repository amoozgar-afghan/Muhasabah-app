import { addDays, dayOfWeek, fromKey, rangeKeys, weekRange } from '../domain/dates';
import { presetById, presetToItem } from '../domain/presets';
import { isFlexible, periodOf, statusOn } from '../domain/schedule';
import { PRAYERS } from '../domain/types';
import type { DateKey, Item, PersistedState, PrayerName, PrayerStatus } from '../domain/types';
import { initialPersisted } from './defaults';

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRESET_ORDER = [
  'morning-azkar',
  'evening-azkar',
  'ayat-kursi-salah',
  'before-sleep',
  'istighfar',
  'tahajjud',
  'fasting',
  'quran',
  'kahf',
  'charity',
  'salat-tasbih',
];

// [missed, alone] probabilities; the rest is masjid
const PRAYER_ODDS: Record<PrayerName, [number, number]> = {
  fajr: [0.25, 0.3],
  dhuhr: [0.05, 0.45],
  asr: [0.08, 0.4],
  maghrib: [0.05, 0.15],
  isha: [0.05, 0.25],
};

/**
 * Deterministic demo data (seed 1447): 28 days `today-27 … today`.
 * Streak is 12 (today-12 … today-1 fully marked, today-13 has Asr unmarked);
 * today has Fajr…Maghrib marked and Isha open.
 */
export function buildDemoState(today: DateKey): PersistedState {
  const rand = mulberry32(1447);
  const chance = (p: number) => rand() < p;
  const state = initialPersisted();
  const start = addDays(today, -27);
  const days = rangeKeys(start, today);
  state.onboarded = true;
  state.startDate = start;
  state.profile = { name: 'Elias' };

  // items
  const idOf = (pid: string) => `demo-${pid}`;
  PRESET_ORDER.forEach((pid, order) => {
    const p = presetById(pid);
    if (!p) return;
    const item = presetToItem(p, start, order, idOf(pid), fromKey(start).getTime());
    if (pid === 'tahajjud') item.schedule = { type: 'weekdays', days: [0, 2, 4] };
    state.items[item.id] = item;
  });
  const item = (pid: string): Item => state.items[idOf(pid)];

  // prayers
  for (const d of days) {
    const back = days.indexOf(today) - days.indexOf(d); // 0 = today
    const day: Partial<Record<PrayerName, PrayerStatus>> = {};
    for (const p of PRAYERS) {
      const [missed, alone] = PRAYER_ODDS[p];
      const r = rand();
      let status: PrayerStatus = r < missed ? 'missed' : r < missed + alone ? 'alone' : 'masjid';
      if (back === 0 && status === 'missed') status = 'alone'; // today: 4 prayed
      const unmarked = back >= 14 && rand() < 0.04;
      if (back === 0 && p === 'isha') continue;
      if (back === 13 && p === 'asr') continue;
      if (unmarked) continue;
      day[p] = status;
    }
    state.prayers[d] = day;
  }

  // the Thursday fast that was missed: latest Thursday before today within 14 days
  let missedFast: DateKey | null = null;
  for (let i = 1; i <= 14 && !missedFast; i++) {
    const d = addDays(today, -i);
    if (dayOfWeek(d) === 4) missedFast = d;
  }

  // item logs (fixed items)
  const log = (d: DateKey, pid: string, n: number) => {
    if (n <= 0) return;
    (state.itemLogs[d] ??= {})[idOf(pid)] = n;
  };
  for (const d of days) {
    const isToday = d === today;
    for (const pid of PRESET_ORDER) {
      const it = item(pid);
      if (isFlexible(it.schedule) || !statusOn(state, it, d)) continue;
      const x = it.timesPerDay;
      switch (pid) {
        case 'morning-azkar':
          log(d, pid, isToday || chance(0.88) ? x : 0);
          break;
        case 'evening-azkar':
          log(d, pid, isToday ? 0 : chance(0.88) ? x : 0);
          break;
        case 'ayat-kursi-salah': {
          const r = rand();
          log(d, pid, isToday ? 4 : r < 0.8 ? 5 : r < 0.92 ? 3 + Math.floor(rand() * 2) : 0);
          break;
        }
        case 'before-sleep':
          log(d, pid, isToday ? 0 : chance(0.85) ? x : 0);
          break;
        case 'istighfar': {
          const r = rand();
          log(d, pid, isToday ? 2 : r < 0.5 ? 3 : r < 0.75 ? 1 + Math.floor(rand() * 2) : 0);
          break;
        }
        case 'tahajjud':
          log(d, pid, isToday ? 0 : chance(0.8) ? 1 : 0);
          break;
        case 'fasting':
          log(d, pid, d === missedFast ? 0 : 1);
          break;
        case 'quran':
          log(d, pid, isToday || chance(0.92) ? 1 : 0);
          break;
        case 'kahf':
          log(d, pid, !isToday && chance(0.9) ? 1 : 0);
          break;
      }
    }
  }

  // flexible items: charity every week (including this one); salat al-tasbih in ~75% of past weeks, not this week
  const currentPeriod = weekRange(today, state.settings.weekStartsOn);
  for (const pid of ['charity', 'salat-tasbih']) {
    const it = item(pid);
    let p = periodOf(it, start, state.settings.weekStartsOn);
    let first = true;
    while (p && p.from <= today) {
      const isCurrent = p.from === currentPeriod.from;
      const lo = p.from < start ? start : p.from;
      const hi = p.to > today ? today : p.to;
      const doIt =
        pid === 'charity' ? true : !isCurrent && !first && chance(0.75);
      if (doIt) {
        const span = Math.max(0, rangeKeys(lo, hi).length - 1);
        const d = addDays(lo, Math.min(span, 1 + Math.floor(rand() * 4)));
        log(d, pid, 1);
      }
      first = false;
      p = periodOf(it, addDays(p.to, 1), state.settings.weekStartsOn);
    }
  }

  // plans: for most nights, what I intended to do on day D (extras due that day)
  for (const d of days) {
    if (!chance(0.85)) continue;
    const ids = PRESET_ORDER.map(item)
      .filter((it) => it.category === 'extra' && !isFlexible(it.schedule) && statusOn(state, it, d))
      .filter(() => chance(0.85))
      .map((it) => it.id);
    if (ids.length) state.plans[d] = ids;
  }

  // qada
  state.qada.prayerBase.fajr = 30;
  state.qada.itemBase[idOf('fasting')] = 6;

  // a few nightly reflections (added last so the random sequence above stays the same)
  const notes: [number, string][] = [
    [1, 'Prayed Fajr at the masjid after a week of praying it late. Sleeping earlier helped. Keep the phone out of the bedroom.'],
    [2, 'Was short with my brother at dinner. Apologise tomorrow and visit our parents together on Friday.'],
    [4, 'Missed Tahajjud. Plan: wudu before bed and set the alarm 30 minutes before Fajr.'],
    [6, 'Good day: read Al-Kahf and gave charity on the way to work. Alhamdulillah.'],
  ];
  for (const [back, text] of notes) state.reflections[addDays(today, -back)] = text;

  return state;
}
