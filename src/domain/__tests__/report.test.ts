import { buildReport, planVsDone, presetRange } from '../report';
import { makeItem, makeState, markAll } from '../testUtils';

const today = '2026-12-10';

describe('report', () => {
  it('prayer totals for a 7-day fixture', () => {
    const s = makeState();
    markAll(s, '2026-12-04', 'masjid');
    markAll(s, '2026-12-05', 'alone');
    markAll(s, '2026-12-06', 'masjid', { fajr: 'missed' });
    s.prayers['2026-12-07'] = { fajr: 'masjid', dhuhr: 'alone' };
    const r = buildReport(s, '2026-12-04', today, today, 6);
    expect(r.days).toHaveLength(7);
    expect(r.prayers.possible).toBe(35);
    expect(r.prayers.masjid).toBe(5 + 4 + 1);
    expect(r.prayers.alone).toBe(5 + 1);
    expect(r.prayers.missed).toBe(1);
    expect(r.prayers.prayed).toBe(16);
    expect(r.prayers.unmarked).toBe(35 - 17);
    expect(r.prayers.pct).toEqual({ masjid: 59, alone: 35, missed: 6 });
    expect(r.prayers.missedBy.fajr).toBe(1);
    expect(r.prayers.grid.fajr[2]).toBe('missed');
    expect(r.prayers.grid.isha[6]).toBeNull();
  });
  it('clamps to today, handles month boundary and max 366 days', () => {
    const s = makeState();
    const r = buildReport(s, '2026-12-08', '2026-12-20', today, 6);
    expect(r.to).toBe(today);
    expect(r.days).toHaveLength(3);
    const m = buildReport(s, '2026-11-28', '2026-12-02', today, 6);
    expect(m.days).toEqual(['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02']);
    expect(buildReport(s, '2020-01-01', today, today, 6).days).toHaveLength(366);
    expect(buildReport(s, today, '2026-12-01', today, 6).days).toEqual([]);
  });
  it('azkar strip and deeds rows, only items due at least once', () => {
    const s = makeState([
      makeItem({ id: 'z', timesPerDay: 2 }),
      makeItem({ id: 'fri', schedule: { type: 'weekdays', days: [5] }, order: 1 }),
      makeItem({ id: 'never', schedule: { type: 'weekdays', days: [2] }, order: 2, startDate: '2026-12-09' }),
      makeItem({ id: 'd', kind: 'deed', order: 3, schedule: { type: 'weekdays', days: [1, 4] } }),
      makeItem({ id: 'wk', kind: 'deed', order: 4, schedule: { type: 'weeklyAny' } }),
      makeItem({ id: 'gone', deletedAt: 1, order: 5 }),
    ]);
    s.itemLogs['2026-12-08'] = { z: 2 };
    s.itemLogs['2026-12-09'] = { z: 1 };
    s.itemLogs['2026-12-07'] = { d: 1 };
    s.itemLogs['2026-12-08'] = { z: 2, wk: 1 };
    const r = buildReport(s, '2026-12-04', today, today, 6);
    expect(r.azkar.map((a) => a.item.id)).toEqual(['z', 'fri']);
    expect(r.azkar[0].strip).toEqual(['none', 'none', 'none', 'none', 'done', 'partial', 'none']);
    expect(r.azkar[0].daysDone).toBe(1);
    expect(r.azkar[0].daysDue).toBe(7);
    expect(r.azkar[1].strip[0]).toBe('none'); // Fri 12-04
    expect(r.azkar[1].daysDue).toBe(1);
    const d = r.deeds.find((x) => x.item.id === 'd')!;
    expect(d.target).toBe(2); // Mon 12-07, Thu 12-10
    expect(d.done).toBe(1);
    expect(d.pct).toBe(50);
    const wk = r.deeds.find((x) => x.item.id === 'wk')!;
    expect(wk).toMatchObject({ target: 2, done: 1, pct: 50 }); // periods 11-28..12-04 and 12-05..12-11
  });
  it('planVsDone and presetRange', () => {
    const s = makeState([makeItem({ id: 'a' }), makeItem({ id: 'b' })]);
    s.plans['2026-12-10'] = ['a', 'b', 'missing'];
    s.itemLogs['2026-12-10'] = { a: 1 };
    expect(planVsDone(s, '2026-12-10').map((x) => [x.item.id, x.done])).toEqual([['a', true], ['b', false]]);
    expect(presetRange('thisWeek', today, 6)).toEqual({ from: '2026-12-05', to: '2026-12-10' });
    expect(presetRange('lastWeek', today, 6)).toEqual({ from: '2026-11-28', to: '2026-12-04' });
    expect(presetRange('last30', today, 6)).toEqual({ from: '2026-11-11', to: today });
    expect(presetRange('thisMonth', today, 6)).toEqual({ from: '2026-12-01', to: today });
  });
});
