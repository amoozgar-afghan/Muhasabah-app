import { buildHomeModel } from '../daily-home';
import { buildInbox } from '../inbox';
import {
  canAddEarlierDay,
  daysTracked,
  earlierStart,
  inferStartDate,
  isFirstReview,
  isFirstWeek,
  visibleDays,
} from '../journey';
import { prayerOwed, qadaSummary } from '../qada';
import { buildReport } from '../report';
import { currentStreak, last7Nights } from '../streak';
import { makeItem, makeState, markAll } from '../testUtils';

// Fri 11 Dec 2026. Week starts Saturday (default 6): this week = 5–11 Dec.
const TODAY = '2026-12-11';

describe('journey start', () => {
  it('counts days tracked from the start (day 1 = start day)', () => {
    expect(daysTracked({ startDate: TODAY }, TODAY)).toBe(1);
    expect(daysTracked({ startDate: '2026-12-05' }, TODAY)).toBe(7);
    expect(isFirstWeek({ startDate: '2026-12-05' }, TODAY)).toBe(true);
    expect(isFirstWeek({ startDate: '2026-12-04' }, TODAY)).toBe(false);
    expect(isFirstWeek({}, TODAY)).toBe(false);
  });

  it('shows only days from the start in the date strip, at most 7', () => {
    expect(visibleDays({ startDate: TODAY }, TODAY)).toEqual([TODAY]);
    expect(visibleDays({ startDate: '2026-12-09' }, TODAY)).toEqual(['2026-12-09', '2026-12-10', TODAY]);
    expect(visibleDays({ startDate: '2026-11-01' }, TODAY)).toHaveLength(7);
    expect(visibleDays({}, TODAY)).toHaveLength(7);
  });

  it('moves the start back one day at a time, at most 6 days before today', () => {
    let s = { startDate: TODAY };
    for (let i = 0; i < 6; i++) {
      expect(canAddEarlierDay(s, TODAY)).toBe(true);
      s = { startDate: earlierStart(s, TODAY) };
    }
    expect(s.startDate).toBe('2026-12-05');
    expect(canAddEarlierDay(s, TODAY)).toBe(false);
    expect(earlierStart(s, TODAY)).toBe('2026-12-05');
    expect(canAddEarlierDay({}, TODAY)).toBe(false);
  });

  it('infers a start for older data from the earliest record, else today', () => {
    expect(inferStartDate({ prayers: {}, itemLogs: {} }, TODAY)).toBe(TODAY);
    expect(
      inferStartDate({ prayers: { '2026-12-08': { fajr: 'alone' } }, itemLogs: { '2026-12-03': { x: 1 } } }, TODAY),
    ).toBe('2026-12-03');
  });

  it('knows the first finished Muhasabah', () => {
    const s = makeState([], { startDate: '2026-12-10' });
    markAll(s, '2026-12-10');
    expect(isFirstReview(s, '2026-12-10')).toBe(true);
    markAll(s, TODAY);
    expect(isFirstReview(s, TODAY)).toBe(false);
    // a reviewed day before the start does not count
    const t = makeState([], { startDate: TODAY });
    markAll(t, '2026-12-09');
    markAll(t, TODAY);
    expect(isFirstReview(t, TODAY)).toBe(true);
  });
});

describe('counting from the start date', () => {
  it('report on day 1 shows 5 of 5, with earlier days of the week as not started', () => {
    const s = makeState([], { startDate: TODAY });
    markAll(s, TODAY, 'masjid');
    const r = buildReport(s, '2026-12-05', TODAY, TODAY, 6);
    expect(r.days).toEqual([TODAY]);
    expect(r.preStart).toHaveLength(6);
    expect(r.prayers.possible).toBe(5);
    expect(r.prayers.prayed).toBe(5);
    expect(r.prayers.unmarked).toBe(0);
  });

  it('report of a range before the start is empty', () => {
    const s = makeState([], { startDate: TODAY });
    const r = buildReport(s, '2026-11-28', '2026-12-04', TODAY, 6);
    expect(r.days).toEqual([]);
    expect(r.prayers.possible).toBe(0);
  });

  it('home week counts only tracked days and labels the first week', () => {
    const s = makeState([], { startDate: '2026-12-10' });
    markAll(s, '2026-12-10', 'alone');
    const m = buildHomeModel(s, TODAY);
    expect(m.week.possible).toBe(10);
    expect(m.week.prayed).toBe(5);
    expect(m.week.days).toHaveLength(7);
    expect(m.week.days.filter((d) => d.notStarted)).toHaveLength(5);
    expect(m.firstWeek).toBe(true);
    expect(m.dayN).toBe(2);
    expect(m.nights.filter((n) => n.notStarted)).toHaveLength(5);
  });

  it('streak and qada ignore days before the start', () => {
    const s = makeState([makeItem({ id: 'q', allowQada: true, kind: 'deed', category: 'obligatory' })], {
      startDate: '2026-12-10',
    });
    markAll(s, '2026-12-08', 'missed');
    markAll(s, '2026-12-09', 'missed');
    markAll(s, '2026-12-10', 'alone');
    expect(currentStreak(s, TODAY)).toBe(1);
    expect(last7Nights(s, TODAY).filter((n) => n.reviewed)).toHaveLength(1);
    expect(prayerOwed(s, 'fajr')).toBe(0);
    // deed q not done on 10 Dec (reviewed) is owed; 8 and 9 Dec are before the start
    expect(qadaSummary(s, TODAY).items[0].missedDates).toEqual(['2026-12-10']);
  });

  it('notifications skip nights before the start', () => {
    const s = makeState([], { onboardedAt: new Date(2026, 11, 1).getTime(), startDate: '2026-12-09' });
    const nightly = buildInbox(s, new Date(2026, 11, 11, 22, 0)).filter((e) => e.kind === 'nightly');
    expect(nightly.map((e) => e.date)).toEqual([TODAY, '2026-12-10', '2026-12-09']);
  });
});
