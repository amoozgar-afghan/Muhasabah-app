import { calDate, calFormatMonth, calMonthRange, toShamsi } from '../calendar';
import { diffDays } from '../dates';

describe('calendar', () => {
  it('converts to Solar Hijri (Shamsi)', () => {
    expect(toShamsi('2024-03-20')).toMatchObject({ year: 1403, month: 1, day: 1, monthName: 'Hamal' });
    expect(toShamsi('2025-03-21')).toMatchObject({ year: 1404, month: 1, day: 1 });
    expect(toShamsi('2025-03-20')).toMatchObject({ year: 1403, month: 12, day: 30 }); // 1403 is leap
    expect(toShamsi('2026-12-11')).toMatchObject({ year: 1405, month: 9, day: 20, monthName: 'Qaws' });
    expect(toShamsi('2026-09-22')).toMatchObject({ year: 1405, month: 6, day: 31 });
    expect(toShamsi('2026-09-23')).toMatchObject({ year: 1405, month: 7, day: 1 });
  });

  it('gives one shape for all three calendars', () => {
    expect(calDate('2026-12-11', 'gregorian')).toMatchObject({ year: 2026, month: 12, day: 11, monthName: 'December' });
    expect(calDate('2026-12-11', 'hijri').year).toBe(1448);
    expect(calDate('2026-12-11', 'shamsi').year).toBe(1405);
    expect(calFormatMonth('2026-12-11', { calendar: 'shamsi', hijriOffset: 0 })).toBe('Qaws 1405 SH');
  });

  it('cuts months by the chosen calendar', () => {
    const g = calMonthRange('2026-02-14', { calendar: 'gregorian', hijriOffset: 0 });
    expect(g).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    for (const cal of ['hijri', 'shamsi'] as const) {
      const r = calMonthRange('2026-12-11', { calendar: cal, hijriOffset: 0 });
      expect(calDate(r.from, cal).day).toBe(1);
      const len = diffDays(r.to, r.from) + 1;
      expect(len).toBeGreaterThanOrEqual(29);
      expect(len).toBeLessThanOrEqual(31);
      expect(r.from <= '2026-12-11' && r.to >= '2026-12-11').toBe(true);
    }
    // Shamsi: Qaws 1405 runs 22 Nov – 21 Dec 2026 (30 days).
    expect(calMonthRange('2026-12-11', { calendar: 'shamsi', hijriOffset: 0 })).toEqual({
      from: '2026-11-22',
      to: '2026-12-21',
    });
  });
});
