import { initialFormState, isValid, toFormValues, toggleDay, validateForm } from '../manage-form';

const today = '2026-12-10';

describe('manage-form', () => {
  it('requires a title of 1-60 chars', () => {
    const f = initialFormState('zikr', today);
    expect(validateForm(f, today).title).toBe(true);
    expect(isValid({ ...f, title: '  x ' }, today)).toBe(true);
    expect(validateForm({ ...f, title: 'a'.repeat(61) }, today).title).toBe(true);
  });
  it('needs at least one weekday', () => {
    const f = { ...initialFormState('zikr', today), title: 'A', mode: 'weekdays' as const };
    expect(validateForm(f, today).days).toBe(true);
    expect(isValid({ ...f, days: toggleDay([], 4) }, today)).toBe(true);
  });
  it('rejects past once date and end before start', () => {
    const f = { ...initialFormState('deed', today), title: 'A', mode: 'once' as const, onceDate: '2026-12-01' };
    expect(validateForm(f, today).onceDate).toBe(true);
    expect(validateForm({ ...f, mode: 'daily', endDate: '2026-12-01' }, today).endDate).toBe(true);
  });
  it('builds values: deeds force times 1, trims, drops empty optionals', () => {
    const f = { ...initialFormState('deed', today), title: ' Visit ', timesPerDay: 5, arabic: ' ', allowQada: true };
    const v = toFormValues('deed', f);
    expect(v).toMatchObject({ title: 'Visit', timesPerDay: 1, arabic: undefined, allowQada: true });
    expect(toFormValues('zikr', { ...f, timesPerDay: 99 }).timesPerDay).toBe(10);
    expect(toFormValues('zikr', f).allowQada).toBe(false);
  });
});
