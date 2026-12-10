import { canGoNext, isValidCustom, resolveRange, shiftAnchor } from '../daily-report';

const TODAY = '2026-12-10'; // Thursday

describe('daily-report helpers', () => {
  it('resolves week and month ranges', () => {
    expect(resolveRange({ mode: 'week', anchor: TODAY }, TODAY, 6)).toEqual({ from: '2026-12-05', to: '2026-12-11' });
    expect(resolveRange({ mode: 'month', anchor: TODAY }, TODAY, 6)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(resolveRange({ mode: 'custom', anchor: TODAY, from: '2026-11-25', to: '2026-12-05' }, TODAY, 6)).toEqual({
      from: '2026-11-25',
      to: '2026-12-05',
    });
  });
  it('shifts weeks and months', () => {
    const w = resolveRange({ mode: 'week', anchor: TODAY }, TODAY, 6);
    expect(shiftAnchor('week', w, -1)).toBe('2026-11-28');
    const m = resolveRange({ mode: 'month', anchor: TODAY }, TODAY, 6);
    expect(shiftAnchor('month', m, -1)).toBe('2026-11-30');
    expect(shiftAnchor('month', m, 1)).toBe('2027-01-01');
  });
  it('disables next when the range contains today', () => {
    expect(canGoNext({ to: '2026-12-11' }, TODAY)).toBe(false);
    expect(canGoNext({ to: '2026-12-04' }, TODAY)).toBe(true);
  });
  it('validates custom ranges', () => {
    expect(isValidCustom('2026-11-25', '2026-12-05', TODAY)).toBe(true);
    expect(isValidCustom('2026-12-06', '2026-12-05', TODAY)).toBe(false);
    expect(isValidCustom('2026-12-01', '2026-12-11', TODAY)).toBe(false);
    expect(isValidCustom('2025-01-01', '2026-12-10', TODAY)).toBe(false);
  });
});
