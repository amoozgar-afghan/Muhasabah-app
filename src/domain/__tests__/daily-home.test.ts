import { buildHomeModel } from '../daily-home';
import { dayProgress } from '../progress';
import { buildReport } from '../report';
import { currentStreak } from '../streak';
import { weekRange } from '../dates';
import { buildDemoState } from '../../store/demoSeed';

const TODAY = '2026-12-10';
const s = buildDemoState(TODAY);

describe('home model on the demo fixture', () => {
  const m = buildHomeModel(s, TODAY);
  it('streak, ring and cta match the domain', () => {
    expect(m.streak).toBe(currentStreak(s, TODAY));
    expect(m.streak).toBe(12);
    expect(m.progress).toEqual(dayProgress(s, TODAY));
    expect(m.progress.pct).toBe(65);
    expect(m.doneTotal).toEqual({ done: 4 + 7 + 2, total: 5 + 11 + 4 });
    expect(m.cta).toBe('continue');
    expect(m.nights).toHaveLength(7);
  });
  it('week totals match buildReport and core numbers', () => {
    const { from, to } = weekRange(TODAY, s.settings.weekStartsOn);
    const r = buildReport(s, from, to, TODAY, s.settings.weekStartsOn);
    expect(m.week.prayed).toBe(r.prayers.prayed);
    expect(m.week.masjid + m.week.alone + m.week.missed).toBe(r.prayers.masjid + r.prayers.alone + r.prayers.missed);
    expect(m.week.days).toHaveLength(r.days.length);
    expect(m.week.days.every((d) => d.dots.length === 5)).toBe(true);
    if (s.settings.weekStartsOn === 6) {
      expect(m.week).toMatchObject({ possible: 30, prayed: 26, masjid: 20, alone: 6, missed: 3 });
    }
  });
});
