import { clampBase, qadaSubline } from '../manage-qada';

describe('manage-qada', () => {
  it('base > 0 shows "X of Y made up"', () => {
    expect(qadaSubline({ base: 6, madeUp: 0, missedDates: ['2026-12-08'] })).toEqual({ kind: 'earlier', done: 0, total: 6 });
  });
  it('otherwise up to 3 latest missed weekdays', () => {
    const r = qadaSubline({ base: 0, madeUp: 0, missedDates: ['2026-12-01', '2026-12-02', '2026-12-08', '2026-12-09'] });
    expect(r).toEqual({ kind: 'missed', days: ['Wed', 'Tue', 'Wed'] });
    expect(qadaSubline({ base: 0, madeUp: 0, missedDates: [] })).toEqual({ kind: 'none' });
  });
  it('clamps stepper to 1..999', () => {
    expect(clampBase(0)).toBe(1);
    expect(clampBase(5000)).toBe(999);
    expect(clampBase(NaN)).toBe(1);
  });
});
