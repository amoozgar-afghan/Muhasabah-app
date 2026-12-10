import { isFixedDue } from '../schedule';
import { buildSchedulePatch, detectMode, initialSchedState, isSchedValid, schedKind } from '../manage-schedule';
import { makeItem } from '../testUtils';

describe('manage-schedule', () => {
  it('white days are due on Hijri 13-15 (offset 0)', () => {
    const item = makeItem({ id: 'f', presetId: 'fasting', schedule: { type: 'weekdays', days: [1, 4] } });
    const st = { ...initialSchedState('fasting', item), mode: 'white' as const };
    const patch = buildSchedulePatch('fasting', st);
    expect(patch.schedule).toEqual({ type: 'hijriDays', days: [13, 14, 15] });
    const fasted = { ...item, ...patch };
    for (const k of ['2026-12-23', '2026-12-24', '2026-12-25']) expect(isFixedDue(fasted, k, 0)).toBe(true);
    for (const k of ['2026-12-22', '2026-12-26']) expect(isFixedDue(fasted, k, 0)).toBe(false);
  });
  it('detects modes and validates', () => {
    expect(schedKind({ presetId: 'fasting' })).toBe('fasting');
    expect(detectMode('fasting', makeItem({ id: 'a', schedule: { type: 'weekdays', days: [4, 1] } }))).toBe('monThu');
    expect(detectMode('fasting', makeItem({ id: 'a', schedule: { type: 'weekdays', days: [2] } }))).toBe('choose');
    expect(detectMode('tahajjud', makeItem({ id: 'a' }))).toBe('every');
    const base = { startDate: '2026-12-10', days: [] };
    expect(isSchedValid({ ...base, mode: 'choose' })).toBe(false);
    expect(isSchedValid({ ...base, mode: 'period' })).toBe(false);
    expect(isSchedValid({ ...base, mode: 'period', endDate: '2026-12-09' })).toBe(false);
    expect(isSchedValid({ ...base, mode: 'period', endDate: '2026-12-18' })).toBe(true);
  });
  it('fasting drops end date outside period mode', () => {
    const p = buildSchedulePatch('fasting', { mode: 'monThu', days: [], startDate: '2026-12-10', endDate: '2026-12-20' });
    expect(p.endDate).toBeUndefined();
    const g = buildSchedulePatch('generic', { mode: 'every', days: [], startDate: '2026-12-10', endDate: '2026-12-20' });
    expect(g.endDate).toBe('2026-12-20');
  });
});
