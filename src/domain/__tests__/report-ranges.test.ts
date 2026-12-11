import { canGoNext, canGoPrev, rangeLabel, resolveRange, shiftAnchor } from '../daily-report';
import { rangeKeys } from '../dates';
import { buildReport, presetRange } from '../report';
import { makeItem, makeState, markAll } from '../testUtils';
import { PRAYERS } from '../types';

const today = '2026-12-10';
const G = { calendar: 'gregorian' as const, hijriOffset: 0 };

/** Two full months of data: masjid on even days, alone on odd days, Fajr missed every Friday. */
function seeded() {
  const s = makeState([
    makeItem({ id: 'z', kind: 'zikr', startDate: '2026-10-01' }),
    makeItem({ id: 'fast', kind: 'deed', schedule: { type: 'weekdays', days: [1, 4] }, startDate: '2026-10-01', order: 1 }),
    makeItem({ id: 'charity', kind: 'deed', schedule: { type: 'weeklyAny' }, startDate: '2026-10-01', order: 2 }),
  ]);
  s.startDate = '2026-10-01';
  for (const d of rangeKeys('2026-10-01', today)) {
    const day = Number(d.slice(8));
    const fri = new Date(d + 'T12:00:00').getDay() === 5;
    markAll(s, d, day % 2 === 0 ? 'masjid' : 'alone', fri ? { fajr: 'missed' } : {});
    if (day % 3 === 0) s.itemLogs[d] = { ...(s.itemLogs[d] ?? {}), z: 1 };
  }
  return s;
}

describe('report over weeks, months and custom ranges', () => {
  it('walks back month by month with correct lengths', () => {
    let range = resolveRange({ mode: 'month', anchor: today }, today, 6, G);
    expect(range).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(canGoNext(range, today)).toBe(false);
    range = resolveRange({ mode: 'month', anchor: shiftAnchor('month', range, -1) }, today, 6, G);
    expect(range).toEqual({ from: '2026-11-01', to: '2026-11-30' });
    expect(rangeLabel('month', range, G)).toBe('November 2026');
    expect(canGoNext(range, today)).toBe(true);
    // Feb in a non-leap year, Jan 31 -> Feb
    const jan = resolveRange({ mode: 'month', anchor: '2027-01-31' }, '2027-03-15', 6, G);
    const feb = resolveRange({ mode: 'month', anchor: shiftAnchor('month', jan, 1) }, '2027-03-15', 6, G);
    expect(feb).toEqual({ from: '2027-02-01', to: '2027-02-28' });
  });

  it('weeks cross month and year boundaries', () => {
    const w = resolveRange({ mode: 'week', anchor: '2027-01-01' }, '2027-02-01', 6, G);
    expect(w).toEqual({ from: '2026-12-26', to: '2027-01-01' });
    const next = resolveRange({ mode: 'week', anchor: shiftAnchor('week', w, 1) }, '2027-02-01', 6, G);
    expect(next).toEqual({ from: '2027-01-02', to: '2027-01-08' });
  });

  it('previous arrow goes one step before the start, then stops', () => {
    const start = '2026-12-08';
    expect(canGoPrev({ from: '2026-12-01', to: '2026-12-31' }, start)).toBe(true);
    expect(canGoPrev({ from: '2026-11-01', to: '2026-11-30' }, start)).toBe(false);
    expect(canGoPrev({ from: '2020-01-01', to: '2020-01-31' }, undefined)).toBe(true);
  });

  it('a full past month adds up', () => {
    const s = seeded();
    const r = buildReport(s, '2026-11-01', '2026-11-30', today, 6);
    expect(r.days).toHaveLength(30);
    expect(r.preStart).toEqual([]);
    expect(r.prayers.possible).toBe(150);
    // Nov 2026 Fridays: 6, 13, 20, 27
    expect(r.prayers.missed).toBe(4);
    expect(r.prayers.missedBy.fajr).toBe(4);
    expect(r.prayers.masjid + r.prayers.alone + r.prayers.missed).toBe(150);
    expect(r.prayers.unmarked).toBe(0);
    const even = 15; // even days of November
    const evenFri = 2; // 6, 20
    expect(r.prayers.masjid).toBe(even * 5 - evenFri);
    for (const p of PRAYERS) expect(r.prayers.grid[p]).toHaveLength(30);
    const z = r.azkar.find((a) => a.item.id === 'z')!;
    expect(z.daysDue).toBe(30);
    expect(z.daysDone).toBe(10); // 3, 6, ..., 30
    const fast = r.deeds.find((d) => d.item.id === 'fast')!;
    expect(fast.target).toBe(9); // 5 Mondays + 4 Thursdays in Nov 2026
    expect(fast.done).toBe(0);
    const charity = r.deeds.find((d) => d.item.id === 'charity')!;
    // Weeks (Sat start) touching Nov: Oct 31, Nov 7, 14, 21, 28
    expect(charity.target).toBe(5);
  });

  it('a custom range of ~10 weeks clamps to today and counts only tracked days', () => {
    const s = seeded();
    const r = buildReport(s, '2026-09-20', '2026-12-31', today, 6);
    expect(r.preStart).toEqual(rangeKeys('2026-09-20', '2026-09-30'));
    expect(r.days[0]).toBe('2026-10-01');
    expect(r.to).toBe(today);
    expect(r.days).toHaveLength(71);
    expect(r.prayers.possible).toBe(71 * 5);
    expect(r.prayers.unmarked).toBe(0);
  });

  it('a week report counts 35 prayers', () => {
    const s = seeded();
    const w = resolveRange({ mode: 'week', anchor: '2026-11-18' }, today, 6, G);
    const r = buildReport(s, w.from, w.to, today, 6);
    expect(r.days).toHaveLength(7);
    expect(r.prayers.possible).toBe(35);
    expect(r.prayers.missed).toBe(1);
  });

  it('quick picks: last month and this month', () => {
    expect(presetRange('lastMonth', today, 6, G)).toEqual({ from: '2026-11-01', to: '2026-11-30' });
    expect(presetRange('thisMonth', today, 6, G)).toEqual({ from: '2026-12-01', to: today });
    const h = presetRange('lastMonth', today, 6, { calendar: 'hijri', hijriOffset: 0 });
    expect(h.to < presetRange('thisMonth', today, 6, { calendar: 'hijri', hijriOffset: 0 }).from).toBe(true);
  });
});
