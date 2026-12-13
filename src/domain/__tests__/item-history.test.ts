import { buildDemoState } from '../../store/demoSeed';
import { buildItemHistory } from '../item-history';

const TODAY = '2026-12-13'; // Sunday

describe('buildItemHistory', () => {
  const state = buildDemoState(TODAY);

  it('lays out whole weeks ending with the current one', () => {
    const h = buildItemHistory(state, state.items['demo-quran'], TODAY, 6, 6);
    // demo starts 27 days back (a Monday): the empty week before it is dropped
    expect(h.weeks).toHaveLength(5);
    expect(h.weeks.every((w) => w.length === 7)).toBe(true);
    const flat = h.weeks.flat();
    expect(flat.some((c) => c.date === TODAY)).toBe(true);
    expect(flat.filter((c) => c.date > TODAY).every((c) => c.cell === 'future')).toBe(true);
    expect(flat.filter((c) => c.date < state.startDate!).every((c) => c.cell === 'preStart')).toBe(true);
  });

  it('counts done over due for a daily deed', () => {
    const h = buildItemHistory(state, state.items['demo-quran'], TODAY, 6);
    expect(h.flexible).toBe(false);
    expect(h.last30.due).toBe(28); // demo journey is 28 days
    expect(h.last30.done).toBeGreaterThan(20);
    expect(h.lastDone).toBe(TODAY);
    expect(h.daysMarked).toBe(h.last30.done);
  });

  it('counts weeks for a once-a-week deed', () => {
    const h = buildItemHistory(state, state.items['demo-charity'], TODAY, 6);
    expect(h.flexible).toBe(true);
    expect(h.last30.due).toBeGreaterThanOrEqual(4);
    expect(h.last30.done).toBe(h.last30.due);
    expect(h.weeks.flat().filter((c) => c.cell === 'none')).toHaveLength(0);
  });
});

it('keeps only the current week for a journey that starts today', () => {
  const state = { ...buildDemoState(TODAY), startDate: TODAY };
  const h = buildItemHistory(state, state.items['demo-quran'], TODAY, 6, 6);
  expect(h.weeks).toHaveLength(1);
});
