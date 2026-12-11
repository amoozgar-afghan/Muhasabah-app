import { format } from 'date-fns';
import { fromKey, weekRange } from './dates';
import { daysTracked, isFirstWeek } from './journey';
import { dayProgress, isReviewed } from './progress';
import { buildReport, planVsDone } from './report';
import { currentStreak, last7Nights } from './streak';
import {
  PRAYERS,
  type DateKey,
  type DayProgress,
  type Item,
  type PersistedState,
  type PrayerName,
  type PrayerStatus,
} from './types';

export type CtaState = 'begin' | 'continue' | 'done';

export interface HomeModel {
  streak: number;
  nights: { date: DateKey; reviewed: boolean; notStarted: boolean; letter: string }[];
  /** Day N of the journey (today counts); Infinity when no start date is set. */
  dayN: number;
  /** Until 7 days are tracked the week card says "Your first week". */
  firstWeek: boolean;
  cta: CtaState;
  progress: DayProgress;
  /** Sum of done / total over prayers, azkar, deeds (what "13 of 18 done" shows). */
  doneTotal: { done: number; total: number };
  week: {
    from: DateKey;
    to: DateKey;
    possible: number;
    prayed: number;
    masjid: number;
    alone: number;
    missed: number;
    /** Pre-start days come first with `notStarted` (shown faded, never as missed). */
    days: {
      date: DateKey;
      letter: string;
      isToday: boolean;
      notStarted: boolean;
      dots: (PrayerStatus | null)[];
    }[];
  };
  plan: { item: Item; done: boolean }[];
}

/** Everything the Home cards display, computed from the domain functions. */
export function buildHomeModel(state: PersistedState, today: DateKey): HomeModel {
  const progress = dayProgress(state, today);
  const marked = PRAYERS.filter((p) => state.prayers[today]?.[p]).length;
  const cta: CtaState = isReviewed(state, today) ? 'done' : marked > 0 ? 'continue' : 'begin';
  const { from, to } = weekRange(today, state.settings.weekStartsOn);
  const rep = buildReport(state, from, to, today, state.settings.weekStartsOn);
  const letter = (k: DateKey) => format(fromKey(k), 'EEEEE');
  return {
    streak: currentStreak(state, today),
    dayN: daysTracked(state, today),
    firstWeek: isFirstWeek(state, today),
    nights: last7Nights(state, today).map((n) => ({ ...n, letter: letter(n.date) })),
    cta,
    progress,
    doneTotal: {
      done: progress.prayers.done + progress.azkar.done + progress.deeds.done,
      total: progress.prayers.total + progress.azkar.total + progress.deeds.total,
    },
    week: {
      from,
      to,
      possible: rep.prayers.possible,
      prayed: rep.prayers.prayed,
      masjid: rep.prayers.masjid,
      alone: rep.prayers.alone,
      missed: rep.prayers.missed,
      days: [
        ...rep.preStart.map((d) => ({
          date: d,
          letter: letter(d),
          isToday: false,
          notStarted: true,
          dots: PRAYERS.map(() => null),
        })),
        ...rep.days.map((d, i) => ({
          date: d,
          letter: letter(d),
          isToday: d === today,
          notStarted: false,
          dots: PRAYERS.map((p: PrayerName) => rep.prayers.grid[p][i]),
        })),
      ],
    },
    plan: planVsDone(state, today),
  };
}
