import { buildInbox, unreadCount } from '../inbox';
import { makeItem, makeState, markAll } from '../testUtils';

// Fri 11 Dec 2026, 10 PM local. Week starts Saturday (default 6): this week = 5–11 Dec.
const NOW = new Date(2026, 11, 11, 22, 0);
const ONBOARDED = new Date(2026, 11, 1, 12, 0).getTime();

describe('buildInbox', () => {
  it('lists one nightly reminder per day for the last 7 days with the unmarked prayers', () => {
    const s = makeState([], { onboardedAt: ONBOARDED });
    s.prayers['2026-12-11'] = { fajr: 'masjid', dhuhr: 'alone' };
    const nightly = buildInbox(s, NOW).filter((e) => e.kind === 'nightly');
    expect(nightly).toHaveLength(7);
    expect(nightly[0]).toMatchObject({ date: '2026-12-11', missing: ['asr', 'maghrib', 'isha'] });
    expect(nightly[6].date).toBe('2026-12-05');
  });

  it('skips reminders that have not fired yet and those before onboarding', () => {
    const s = makeState([], { onboardedAt: new Date(2026, 11, 10, 12).getTime() });
    const early = new Date(2026, 11, 11, 20, 0); // before 9:30 PM
    const nightly = buildInbox(s, early).filter((e) => e.kind === 'nightly');
    expect(nightly.map((e) => e.date)).toEqual(['2026-12-10']);
  });

  it('has no nightly entries while reminders are off', () => {
    const s = makeState([], { onboardedAt: ONBOARDED });
    s.settings.reminderEnabled = false;
    expect(buildInbox(s, NOW).some((e) => e.kind === 'nightly')).toBe(false);
  });

  it('adds plan, streak, qada and last-week entries', () => {
    const tahajjud = makeItem({ id: 't', title: 'Tahajjud', kind: 'deed' });
    const s = makeState([tahajjud], { onboardedAt: ONBOARDED });
    s.plans['2026-12-11'] = ['t'];
    for (const d of ['2026-12-08', '2026-12-09', '2026-12-10']) markAll(s, d, 'masjid');
    markAll(s, '2026-12-03', 'alone', { fajr: 'missed' });
    const kinds = buildInbox(s, NOW);
    expect(kinds.find((e) => e.kind === 'plan')).toMatchObject({ titles: ['Tahajjud'] });
    expect(kinds.find((e) => e.kind === 'streak')).toMatchObject({ nights: 3 });
    expect(kinds.find((e) => e.kind === 'qada')).toMatchObject({ owed: 1 });
    // last week = 28 Nov – 4 Dec, counted from onboarding day 1 Dec: 4 days x 5
    expect(kinds.find((e) => e.kind === 'week')).toMatchObject({ date: '2026-12-04', prayed: 4, possible: 20 });
  });

  it('is sorted newest first and counts unread after the read mark', () => {
    const s = makeState([], { onboardedAt: ONBOARDED });
    const list = buildInbox(s, NOW);
    for (let i = 1; i < list.length; i++) expect(list[i - 1].at).toBeGreaterThanOrEqual(list[i].at);
    expect(unreadCount(list, new Date(2026, 11, 10, 23).getTime())).toBe(1);
  });
});
