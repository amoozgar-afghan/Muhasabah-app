// Notifications screen (bell): an in-app list of the app's own local reminders, derived from state.
// Nothing is fetched or stored per entry: the list is rebuilt from settings and logs, so it always
// matches what the phone reminders said (or would have said) on each night.
import { addDays, fromKey, toKey, weekRange } from './dates';
import { journeyStart } from './journey';
import { isReviewed } from './progress';
import { prayerOwed } from './qada';
import { PRAYERS } from './types';
import type { DateKey, ItemId, PersistedState, PrayerName } from './types';

export type InboxEntry =
  | { kind: 'nightly'; id: string; at: number; date: DateKey; missing: PrayerName[] }
  | { kind: 'plan'; id: string; at: number; date: DateKey; titles: string[] }
  | { kind: 'week'; id: string; at: number; date: DateKey; prayed: number; possible: number }
  | { kind: 'qada'; id: string; at: number; date: DateKey; owed: number }
  | { kind: 'streak'; id: string; at: number; date: DateKey; nights: number };

/** How many days back the list goes. */
export const INBOX_DAYS = 7;
/** Hour (local) of the morning entries: plan for today, streak, qada. */
export const MORNING_HOUR = 8;
/** Streak entry from this many nights in a row. */
export const STREAK_MIN = 3;

function at(k: DateKey, hour: number, minute = 0): number {
  const d = fromKey(k);
  d.setHours(hour, minute, 0, 0);
  return d.getTime();
}

function streakEndingOn(state: PersistedState, k: DateKey): number {
  let n = 0;
  let d = k;
  const js = journeyStart(state);
  while (d >= js && isReviewed(state, d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/**
 * Entries newest first, none after `now` and none before onboarding (`state.onboardedAt`).
 * - nightly: the nightly reminder on each of the last 7 days (only while reminders are on);
 *   lists that day's prayers still unmarked.
 * - plan: today's planned extras ("plan for tomorrow" made last night), 8 AM.
 * - streak: from 3 nights in a row through yesterday, 8 AM today.
 * - qada: prayers still owed, 8 AM today.
 * - week: last week's prayers, at the reminder time on its last day.
 */
export function buildInbox(state: PersistedState, now: Date): InboxEntry[] {
  const nowMs = now.getTime();
  const today = toKey(now);
  const since = state.onboardedAt ?? 0;
  const s = state.settings;
  const js = journeyStart(state);
  const out: InboxEntry[] = [];
  const keep = (e: InboxEntry) => {
    if (e.at <= nowMs && e.at >= since) out.push(e);
  };

  if (s.reminderEnabled) {
    for (let i = 0; i < INBOX_DAYS; i++) {
      const date = addDays(today, -i);
      if (date < js) continue;
      const day = state.prayers[date] ?? {};
      const missing = PRAYERS.filter((p) => !day[p]);
      keep({
        kind: 'nightly',
        id: `nightly-${date}`,
        at: at(date, s.reminderTime.hour, s.reminderTime.minute),
        date,
        missing,
      });
    }
  }

  const planned = (state.plans[today] ?? [])
    .map((id: ItemId) => state.items[id])
    .filter((it) => it && !it.deletedAt)
    .map((it) => it.title);
  if (planned.length) keep({ kind: 'plan', id: `plan-${today}`, at: at(today, MORNING_HOUR), date: today, titles: planned });

  const nights = streakEndingOn(state, addDays(today, -1));
  if (nights >= STREAK_MIN) {
    keep({ kind: 'streak', id: `streak-${today}`, at: at(today, MORNING_HOUR), date: today, nights });
  }

  const owed = PRAYERS.reduce((n, p) => n + prayerOwed(state, p), 0);
  if (owed > 0) keep({ kind: 'qada', id: `qada-${today}`, at: at(today, MORNING_HOUR) + 1, date: today, owed });

  const lastWeek = weekRange(addDays(weekRange(today, s.weekStartsOn).from, -1), s.weekStartsOn);
  let prayed = 0;
  let possible = 0;
  let startDay = since ? toKey(new Date(since)) : lastWeek.from;
  if (js > startDay) startDay = js;
  for (let d = lastWeek.from; d <= lastWeek.to; d = addDays(d, 1)) {
    if (d < startDay) continue;
    possible += PRAYERS.length;
    const day = state.prayers[d] ?? {};
    prayed += PRAYERS.filter((p) => day[p] === 'masjid' || day[p] === 'alone').length;
  }
  if (possible > 0) {
    keep({
      kind: 'week',
      id: `week-${lastWeek.to}`,
      at: at(lastWeek.to, s.reminderTime.hour, s.reminderTime.minute) + 1,
      date: lastWeek.to,
      prayed,
      possible,
    });
  }

  return out.sort((a, b) => b.at - a.at);
}

export function unreadCount(entries: InboxEntry[], readAt: number): number {
  return entries.filter((e) => e.at > readAt).length;
}
