import { dayProgress, isReviewed } from '../progress';
import { buildReport } from '../report';
import { dueItemsOn } from '../schedule';
import { currentStreak, last7Nights } from '../streak';
import { makeItem, makeState, markAll } from '../testUtils';

describe('progress', () => {
  it('counts prayers, fixed x5 zikr and flexible deeds', () => {
    const s = makeState([
      makeItem({ id: 'ak', timesPerDay: 5, category: 'obligatory' }),
      makeItem({ id: 'fl', kind: 'deed', schedule: { type: 'weeklyAny' } }),
    ]);
    s.prayers['2026-12-10'] = { fajr: 'masjid', dhuhr: 'alone', asr: 'missed' };
    s.itemLogs['2026-12-10'] = { ak: 3 };
    const p = dayProgress(s, '2026-12-10');
    expect(p.prayers).toEqual({ done: 2, total: 5 });
    expect(p.azkar).toEqual({ done: 3, total: 5 });
    expect(p.deeds).toEqual({ done: 0, total: 1 });
    expect(p.pct).toBe(Math.round((100 * 5) / 11));
  });
  it('flexible done elsewhere is excluded from totals', () => {
    const s = makeState([makeItem({ id: 'fl', kind: 'deed', schedule: { type: 'weeklyAny' } })]);
    s.itemLogs['2026-12-08'] = { fl: 1 };
    expect(dayProgress(s, '2026-12-10').deeds).toEqual({ done: 0, total: 0 });
    expect(dayProgress(s, '2026-12-08').deeds).toEqual({ done: 1, total: 1 });
  });
  it('pct is 0 with nothing and counts over capped counts', () => {
    const s = makeState();
    expect(dayProgress(s, '2026-12-10').pct).toBe(0);
    markAll(s, '2026-12-10', 'masjid');
    expect(dayProgress(s, '2026-12-10').pct).toBe(100);
  });
  it('isReviewed needs all 5 with any status', () => {
    const s = makeState();
    s.prayers['2026-12-10'] = { fajr: 'masjid', dhuhr: 'alone', asr: 'missed', maghrib: 'alone' };
    expect(isReviewed(s, '2026-12-10')).toBe(false);
    s.prayers['2026-12-10'].isha = 'missed';
    expect(isReviewed(s, '2026-12-10')).toBe(true);
  });
});

describe('streak', () => {
  const today = '2026-12-10';
  it('today unreviewed keeps yesterday streak', () => {
    const s = makeState();
    for (const k of ['2026-12-09', '2026-12-08', '2026-12-07']) markAll(s, k);
    expect(currentStreak(s, today)).toBe(3);
    markAll(s, today);
    expect(currentStreak(s, today)).toBe(4);
  });
  it('a gap breaks it and missed prayers still count', () => {
    const s = makeState();
    markAll(s, '2026-12-09', 'missed');
    markAll(s, '2026-12-08');
    s.prayers['2026-12-07'] = { fajr: 'alone' };
    markAll(s, '2026-12-06');
    expect(currentStreak(s, today)).toBe(2);
  });
  it('no days gives 0; last7Nights is oldest first', () => {
    const s = makeState();
    expect(currentStreak(s, today)).toBe(0);
    markAll(s, today);
    const n = last7Nights(s, today);
    expect(n).toHaveLength(7);
    expect(n[0]).toEqual({ date: '2026-12-04', reviewed: false, notStarted: false });
    expect(n[6]).toEqual({ date: today, reviewed: true, notStarted: false });
  });
});

describe('paused items keep history', () => {
  it('count on marked past days only, in day progress and report', () => {
    const s = makeState([
      makeItem({ id: 'live', kind: 'deed', order: 0 }),
      makeItem({ id: 'paused', kind: 'deed', order: 1, active: false }),
      makeItem({ id: 'pz', kind: 'zikr', order: 2, active: false, timesPerDay: 2 }),
    ]);
    s.itemLogs['2026-12-08'] = { paused: 1, pz: 1 };
    const marked = dayProgress(s, '2026-12-08');
    expect(marked.deeds).toEqual({ done: 1, total: 2 });
    expect(marked.azkar).toEqual({ done: 1, total: 2 });
    const unmarked = dayProgress(s, '2026-12-09');
    expect(unmarked.deeds).toEqual({ done: 0, total: 1 });
    expect(unmarked.azkar).toEqual({ done: 0, total: 0 });
    // due lists keep the live flag
    expect(dueItemsOn(s, '2026-12-08').map((d) => d.item.id)).toEqual(['live']);
    const r = buildReport(s, '2026-12-07', '2026-12-09', '2026-12-10', 6);
    expect(r.deeds.map((d) => d.item.id)).toEqual(['live', 'paused']);
    expect(r.deeds[1]).toMatchObject({ done: 1, target: 1, pct: 100 });
    expect(r.azkar[0].strip).toEqual(['notDue', 'partial', 'notDue']);
    expect(r.azkar[0].daysDue).toBe(1);
    // deleted still excluded
    s.items.paused = { ...s.items.paused, deletedAt: 1 };
    expect(dayProgress(s, '2026-12-08').deeds).toEqual({ done: 0, total: 1 });
  });
});
