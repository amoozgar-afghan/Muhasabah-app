import { itemOwed, missedItemUnits, missedPrayerCount, prayerOwed, qadaSummary } from '../qada';
import { makeItem, makeState, markAll } from '../testUtils';

const today = '2026-12-10';

describe('qada prayers', () => {
  it('counts only explicit missed; base + missed - madeUp', () => {
    const s = makeState();
    s.prayers['2026-12-08'] = { fajr: 'missed', dhuhr: 'alone' };
    s.prayers['2026-12-09'] = { fajr: 'missed' };
    s.prayers['2026-12-07'] = { asr: 'masjid' }; // unmarked/other: nothing
    s.qada.prayerBase.fajr = 30;
    s.qada.prayerMadeUp.fajr = 5;
    expect(missedPrayerCount(s, 'fajr')).toBe(2);
    expect(missedPrayerCount(s, 'dhuhr')).toBe(0);
    expect(prayerOwed(s, 'fajr')).toBe(27);
    expect(prayerOwed(s, 'dhuhr')).toBe(0);
  });
  it('owed never goes below zero and summary totals add up', () => {
    const s = makeState();
    s.qada.prayerMadeUp.isha = 4;
    expect(prayerOwed(s, 'isha')).toBe(0);
    s.qada.prayerBase.fajr = 10;
    s.prayers['2026-12-09'] = { fajr: 'missed' };
    const q = qadaSummary(s, today);
    expect(q.prayers.rows).toHaveLength(5);
    expect(q.prayers.totalOwed).toBe(11);
    expect(q.prayers.totalEver).toBe(11);
    expect(q.prayers.madeUp).toBe(4);
    expect(q.prayers.rows[0].missedDates).toEqual(['2026-12-09']);
  });
});

describe('qada items', () => {
  const fast = makeItem({
    id: 'fast', kind: 'deed', allowQada: true, qadaSince: '2026-12-01', startDate: '2026-11-01',
    schedule: { type: 'weekdays', days: [1, 4] },
  });
  it('counts misses only on reviewed days, before today, from qadaSince', () => {
    const s = makeState([fast]);
    // Mon 12-07 reviewed & missed; Thu 12-03 not reviewed; Thu 11-26 before qadaSince; Thu 12-10 today
    markAll(s, '2026-12-07');
    markAll(s, '2026-11-26');
    markAll(s, today);
    expect(missedItemUnits(s, 'fast', today)).toBe(1);
    s.itemLogs['2026-12-07'] = { fast: 1 };
    expect(missedItemUnits(s, 'fast', today)).toBe(0);
  });
  it('timesPerDay shortfall counts units; base and madeUp apply', () => {
    const z = makeItem({ id: 'z', timesPerDay: 3, allowQada: true, startDate: '2026-12-08', qadaSince: '2026-12-08' });
    const s = makeState([z]);
    markAll(s, '2026-12-08');
    s.itemLogs['2026-12-08'] = { z: 1 };
    markAll(s, '2026-12-09');
    expect(missedItemUnits(s, 'z', today)).toBe(5);
    s.qada.itemBase.z = 2;
    s.qada.itemMadeUp.z = 3;
    expect(itemOwed(s, 'z', today)).toBe(4);
  });
  it('allowQada off / deleted items give nothing; summary lists base>0 items', () => {
    const off = makeItem({ id: 'off', kind: 'deed', startDate: '2026-12-01' });
    const s = makeState([off]);
    markAll(s, '2026-12-08');
    expect(missedItemUnits(s, 'off', today)).toBe(0);
    expect(qadaSummary(s, today).items).toHaveLength(0);
    s.qada.itemBase.off = 6;
    const rows = qadaSummary(s, today).items;
    expect(rows).toHaveLength(1);
    expect(rows[0].owed).toBe(6);
    s.items.off = { ...off, deletedAt: 1 };
    expect(qadaSummary(s, today).items).toHaveLength(0);
  });
  it('flexible: finished period with no completion and a reviewed day counts one', () => {
    const w = makeItem({ id: 'w', kind: 'deed', allowQada: true, startDate: '2026-11-21', qadaSince: '2026-11-21', schedule: { type: 'weeklyAny' } });
    const s = makeState([w]);
    // periods (Sat start): 11-21..11-27, 11-28..12-04, 12-05..12-11 (current, ignored)
    markAll(s, '2026-11-24'); // reviewed in period 1, nothing done -> missed
    markAll(s, '2026-12-01'); // reviewed in period 2, done -> fine
    s.itemLogs['2026-12-02'] = { w: 1 };
    markAll(s, '2026-12-08'); // current period
    expect(missedItemUnits(s, 'w', today)).toBe(1);
    // a finished period with no reviewed day does not count
    const s2 = makeState([w]);
    expect(missedItemUnits(s2, 'w', today)).toBe(0);
  });
});
