import { dueItemsOn, isActiveOn, isFixedDue, isFlexible, itemsDueTomorrowForPlan, periodOf, scheduleSummary } from '../schedule';
import { makeItem, makeState } from '../testUtils';

// 2026-12-10 is a Thursday, Hijri 29 Jumada al-Akhirah 1448
describe('schedule', () => {
  it('isActiveOn respects active, deleted, start and end', () => {
    const i = makeItem({ id: 'a', startDate: '2026-12-05', endDate: '2026-12-12' });
    expect(isActiveOn(i, '2026-12-04')).toBe(false);
    expect(isActiveOn(i, '2026-12-05')).toBe(true);
    expect(isActiveOn(i, '2026-12-12')).toBe(true);
    expect(isActiveOn(i, '2026-12-13')).toBe(false);
    expect(isActiveOn({ ...i, active: false }, '2026-12-06')).toBe(false);
    expect(isActiveOn({ ...i, deletedAt: 1 }, '2026-12-06')).toBe(false);
  });
  it('isFixedDue per schedule type', () => {
    const k = '2026-12-10';
    expect(isFixedDue(makeItem({ id: 'd' }), k, 0)).toBe(true);
    expect(isFixedDue(makeItem({ id: 'w', schedule: { type: 'weekdays', days: [1, 4] } }), k, 0)).toBe(true);
    expect(isFixedDue(makeItem({ id: 'w', schedule: { type: 'weekdays', days: [1] } }), k, 0)).toBe(false);
    const white = makeItem({ id: 'h', schedule: { type: 'hijriDays', days: [29] } });
    expect(isFixedDue(white, k, 0)).toBe(true);
    expect(isFixedDue(white, k, 1)).toBe(false);
    expect(isFixedDue(makeItem({ id: 'o', schedule: { type: 'once', date: k } }), k, 0)).toBe(true);
    expect(isFixedDue(makeItem({ id: 'o', schedule: { type: 'once', date: k } }), '2026-12-11', 0)).toBe(false);
    expect(isFixedDue(makeItem({ id: 'f', schedule: { type: 'weeklyAny' } }), k, 0)).toBe(false);
    expect(isFlexible({ type: 'monthlyAny' })).toBe(true);
    expect(isFlexible({ type: 'daily' })).toBe(false);
  });
  it('periodOf', () => {
    const w = makeItem({ id: 'w', schedule: { type: 'weeklyAny' } });
    expect(periodOf(w, '2026-12-10', 6)).toEqual({ from: '2026-12-05', to: '2026-12-11' });
    expect(periodOf(makeItem({ id: 'm', schedule: { type: 'monthlyAny' } }), '2026-12-10', 6)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(periodOf(makeItem({ id: 'd' }), '2026-12-10', 6)).toBeNull();
  });
  it('dueItemsOn sorts by order, filters, excludes paused/deleted, flags doneElsewhere', () => {
    const items = [
      makeItem({ id: 'b', order: 2, kind: 'deed', schedule: { type: 'weeklyAny' } }),
      makeItem({ id: 'a', order: 1, category: 'obligatory', timesPerDay: 5 }),
      makeItem({ id: 'p', order: 3, active: false }),
      makeItem({ id: 'x', order: 4, deletedAt: 5 }),
    ];
    const s = makeState(items);
    s.itemLogs['2026-12-08'] = { b: 1 };
    s.itemLogs['2026-12-10'] = { a: 2 };
    const due = dueItemsOn(s, '2026-12-10');
    expect(due.map((d) => d.item.id)).toEqual(['a', 'b']);
    expect(due[0].status).toEqual({ kind: 'fixed', done: 2, target: 5 });
    const flex = due[1].status;
    expect(flex.kind === 'flexible' && flex.doneElsewhere).toBe(true);
    // on the day it was done, it is not "elsewhere"
    const on8 = dueItemsOn(s, '2026-12-08').find((d) => d.item.id === 'b')!;
    expect(on8.status.kind === 'flexible' && on8.status.doneElsewhere).toBe(false);
    expect(dueItemsOn(s, '2026-12-10', { category: 'obligatory' })).toHaveLength(1);
    expect(dueItemsOn(s, '2026-12-10', { kind: 'deed' })).toHaveLength(1);
  });
  it('scheduleSummary', () => {
    const s = (p: Parameters<typeof makeItem>[0]) => scheduleSummary(makeItem(p));
    expect(s({ id: 'a' })).toBe('Every day');
    expect(s({ id: 'a', timesPerDay: 5 })).toBe('5 times a day · every day');
    expect(s({ id: 'a', schedule: { type: 'weekdays', days: [1, 4] } })).toBe('Mon & Thu');
    expect(s({ id: 'a', schedule: { type: 'weekdays', days: [6, 1, 3] } })).toBe('Sat, Mon, Wed');
    expect(s({ id: 'a', schedule: { type: 'weekdays', days: [0, 1, 2, 3, 4, 5, 6] } })).toBe('Every day');
    expect(s({ id: 'a', schedule: { type: 'weekdays', days: [0, 1, 2, 3, 4] } })).toBe('Sun–Thu');
    expect(s({ id: 'a', schedule: { type: 'hijriDays', days: [13, 14, 15] } })).toBe('13–15 of each Hijri month');
    expect(s({ id: 'a', schedule: { type: 'weeklyAny' } })).toBe('Once a week');
    expect(s({ id: 'a', schedule: { type: 'monthlyAny' } })).toBe('Once a month');
    expect(s({ id: 'a', schedule: { type: 'once', date: '2026-12-18' } })).toBe('Once · Fri 18 Dec');
    expect(s({ id: 'a', endDate: '2026-12-18' })).toBe('Every day · until 18 Dec');
    expect(s({ id: 'a', timesPerDay: 2, schedule: { type: 'weekdays', days: [1, 4] } })).toBe('2 times a day · Mon & Thu');
  });
  it('itemsDueTomorrowForPlan: extras only, flexible only if not done, sorted', () => {
    const items = [
      makeItem({ id: 'zikr', kind: 'zikr', order: 0 }),
      makeItem({ id: 'quran', kind: 'deed', group: 'quran', order: 1 }),
      makeItem({ id: 'night', kind: 'deed', group: 'night', order: 2 }),
      makeItem({ id: 'ob', kind: 'deed', category: 'obligatory', order: 3 }),
      makeItem({ id: 'fl', kind: 'deed', group: 'charity', schedule: { type: 'weeklyAny' }, order: 4 }),
      makeItem({ id: 'fri', kind: 'deed', group: 'night', schedule: { type: 'weekdays', days: [1] }, order: 5 }),
    ];
    const s = makeState(items);
    // tomorrow = Fri 2026-12-11 (period Sat 12-05 .. Fri 12-11)
    expect(itemsDueTomorrowForPlan(s, '2026-12-10').map((i) => i.id)).toEqual(['night', 'quran', 'fl', 'zikr']);
    s.itemLogs['2026-12-07'] = { fl: 1 };
    expect(itemsDueTomorrowForPlan(s, '2026-12-10').map((i) => i.id)).toEqual(['night', 'quran', 'zikr']);
  });
});
