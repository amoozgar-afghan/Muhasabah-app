import { dayProgress, isReviewed } from '../../domain/progress';
import { itemOwed, prayerOwed, qadaSummary } from '../../domain/qada';
import { buildReport } from '../../domain/report';
import { dueItemsOn } from '../../domain/schedule';
import { currentStreak } from '../../domain/streak';
import { buildDemoState, mulberry32 } from '../demoSeed';

const TODAY = '2026-12-10';
const s = buildDemoState(TODAY);

describe('demo seed', () => {
  it('is deterministic', () => {
    expect(buildDemoState(TODAY)).toEqual(s);
    const a = mulberry32(1447);
    const b = mulberry32(1447);
    expect([a(), a()]).toEqual([b(), b()]);
  });

  it('has a 12-night streak, broken at today-13, and 4/5 prayers today', () => {
    expect(s.onboarded).toBe(true);
    expect(s.profile.name).toBe('Elias');
    expect(currentStreak(s, TODAY)).toBe(12);
    expect(isReviewed(s, '2026-11-27')).toBe(false); // today-13: Asr unmarked
    expect(Object.keys(s.prayers[TODAY] ?? {})).toHaveLength(4);
    expect(s.prayers[TODAY]?.isha).toBeUndefined();
    expect(dayProgress(s, TODAY).prayers).toEqual({ done: 4, total: 5 });
    // marking Isha live makes it 13
    const live = { ...s, prayers: { ...s.prayers, [TODAY]: { ...s.prayers[TODAY], isha: 'masjid' as const } } };
    expect(currentStreak(live, TODAY)).toBe(13);
  });

  it('has qada: fajr owed >= 30 and fasting base 6 (+1 missed Thursday)', () => {
    expect(prayerOwed(s, 'fajr')).toBeGreaterThanOrEqual(30);
    expect(s.qada.itemBase['demo-fasting']).toBe(6);
    expect(itemOwed(s, 'demo-fasting', TODAY)).toBe(7);
    expect(qadaSummary(s, TODAY).items.map((r) => r.target)).toContain('demo-fasting');
  });

  it('has items, plans, mixed prayer statuses and a populated report', () => {
    expect(Object.keys(s.items)).toHaveLength(11);
    expect(Object.keys(s.plans).length).toBeGreaterThan(15);
    const r = buildReport(s, '2026-11-14', TODAY, TODAY, 6);
    expect(r.days).toHaveLength(27);
    expect(r.prayers.masjid).toBeGreaterThan(40);
    expect(r.prayers.alone).toBeGreaterThan(20);
    expect(r.prayers.missed).toBeGreaterThan(5);
    expect(r.prayers.missedBy.fajr).toBeGreaterThan(r.prayers.missedBy.maghrib);
    expect(r.azkar.length).toBe(5);
    expect(r.deeds.length).toBe(6);
    expect(r.deeds.find((d) => d.item.id === 'demo-fasting')).toMatchObject({ done: expect.any(Number) });
  });

  it('this week: charity done (dimmed), salat al-tasbih still due, azkar partly done today', () => {
    const due = dueItemsOn(s, TODAY);
    const charity = due.find((d) => d.item.id === 'demo-charity')!;
    expect(charity.status.kind === 'flexible' && charity.status.doneElsewhere).toBe(true);
    const tasbih = due.find((d) => d.item.id === 'demo-salat-tasbih')!;
    expect(tasbih.status.kind === 'flexible' && tasbih.status.doneElsewhere).toBe(false);
    expect(s.itemLogs[TODAY]['demo-morning-azkar']).toBe(1);
    expect(s.itemLogs[TODAY]['demo-evening-azkar']).toBeUndefined();
    expect(s.itemLogs[TODAY]['demo-ayat-kursi-salah']).toBe(4);
  });

  it('exactly one Thursday fast missed in the last 14 days', () => {
    const missed = ['2026-12-03', '2026-11-26'].filter((d) => !s.itemLogs[d]?.['demo-fasting']);
    expect(missed).toEqual(['2026-12-03']);
  });
});
