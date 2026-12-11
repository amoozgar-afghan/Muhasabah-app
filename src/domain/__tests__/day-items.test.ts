import {
  editableWeekDays,
  isOnDay,
  myListDays,
  onDaysState,
  withDaysReset,
  withItemOnDays,
} from '../day-items';
import { dayProgress } from '../progress';
import { missedItemUnits } from '../qada';
import { dueItemsOn, statusOn } from '../schedule';
import { makeItem, makeState, markAll } from '../testUtils';

const TODAY = '2026-12-11'; // Friday

describe('past days show the current list', () => {
  const item = makeItem({ id: 'z', category: 'obligatory', startDate: TODAY });

  it('an item added today is due on earlier days in Muhasabah mode', () => {
    const s = makeState([item]);
    expect(dueItemsOn(s, '2026-12-08', undefined, TODAY).map((e) => e.item.id)).toEqual(['z']);
    expect(dueItemsOn(s, '2026-12-08')).toEqual([]); // no today → strict start date
  });

  it('a future start date is still respected', () => {
    const s = makeState([makeItem({ id: 'f', startDate: '2026-12-20' })]);
    expect(dueItemsOn(s, '2026-12-12', undefined, TODAY)).toEqual([]);
  });

  it('history counts a pre-start day only when it was marked', () => {
    const s = makeState([item]);
    expect(dayProgress(s, '2026-12-08').azkar).toEqual({ done: 0, total: 0 });
    s.itemLogs['2026-12-08'] = { z: 1 };
    expect(dayProgress(s, '2026-12-08').azkar).toEqual({ done: 1, total: 1 });
  });
});

describe('per-day selection', () => {
  const daily = makeItem({ id: 'd' });
  const monday = makeItem({ id: 'm', schedule: { type: 'weekdays', days: [1] } });

  it('removes a daily item from one day only', () => {
    const s = makeState([daily]);
    s.dayOverrides = withItemOnDays(s, daily, [TODAY], false, TODAY);
    expect(s.dayOverrides[TODAY]).toEqual({ remove: ['d'] });
    expect(statusOn(s, daily, TODAY, false, TODAY)).toBeNull();
    expect(statusOn(s, daily, '2026-12-10', false, TODAY)).not.toBeNull();
    expect(isOnDay(s, daily, TODAY, TODAY)).toBe(false);
  });

  it('adds an item to a day its schedule skips, and clears the override when it matches again', () => {
    const s = makeState([monday]);
    s.dayOverrides = withItemOnDays(s, monday, [TODAY], true, TODAY);
    expect(s.dayOverrides[TODAY]).toEqual({ add: ['m'] });
    expect(statusOn(s, monday, TODAY, false, TODAY)).toEqual({ kind: 'fixed', done: 0, target: 1 });
    s.dayOverrides = withItemOnDays(s, monday, [TODAY], false, TODAY);
    expect(s.dayOverrides).toEqual({});
  });

  it('applies to the whole week and reports all / some / none', () => {
    const s = makeState([daily]);
    const week = editableWeekDays(TODAY, 6); // Sat 5 – Fri 11
    expect(week).toHaveLength(7);
    expect(onDaysState(s, daily, week, TODAY)).toBe('all');
    s.dayOverrides = withItemOnDays(s, daily, [TODAY], false, TODAY);
    expect(onDaysState(s, daily, week, TODAY)).toBe('some');
    s.dayOverrides = withItemOnDays(s, daily, week, false, TODAY);
    expect(onDaysState(s, daily, week, TODAY)).toBe('none');
    s.dayOverrides = withDaysReset(s.dayOverrides, week);
    expect(onDaysState(s, daily, week, TODAY)).toBe('all');
  });

  it('leaves days older than the editable window alone', () => {
    const s = makeState([daily]);
    s.dayOverrides = withItemOnDays(s, daily, ['2026-12-01'], false, TODAY);
    expect(s.dayOverrides).toEqual({});
  });

  it('a removed day is not counted as missed for qada', () => {
    const q = makeItem({ id: 'q', category: 'obligatory', allowQada: true, startDate: '2026-12-09' });
    const s = makeState([q]);
    markAll(s, '2026-12-09');
    markAll(s, '2026-12-10');
    expect(missedItemUnits(s, 'q', TODAY)).toBe(2);
    s.dayOverrides = withItemOnDays(s, q, ['2026-12-10'], false, TODAY);
    expect(missedItemUnits(s, 'q', TODAY)).toBe(1);
  });

  it('a marked removed day still counts in history', () => {
    const s = makeState([daily]);
    s.dayOverrides = withItemOnDays(s, daily, [TODAY], false, TODAY);
    expect(dayProgress(s, TODAY).azkar.total).toBe(0);
    s.itemLogs[TODAY] = { d: 1 };
    expect(dayProgress(s, TODAY).azkar).toEqual({ done: 1, total: 1 });
  });
});

describe('myListDays', () => {
  it('covers the last 7 days and the rest of the week', () => {
    // Week starts Monday: Mon 7 – Sun 13; last 7 = Sat 5 – Fri 11 → Sat 5 – Sun 13.
    const days = myListDays(TODAY, 1);
    expect(days[0]).toBe('2026-12-05');
    expect(days[days.length - 1]).toBe('2026-12-13');
  });
});
