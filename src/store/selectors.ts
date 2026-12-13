import type { CalOpts } from '../domain/calendar';
import { useEffect, useMemo, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import { addDays, fromKey, todayKey } from '../domain/dates';
import { buildInbox, unreadCount } from '../domain/inbox';
import { dayProgress } from '../domain/progress';
import { qadaSummary } from '../domain/qada';
import { buildReport } from '../domain/report';
import { dueItemsOn } from '../domain/schedule';
import { buildItemHistory } from '../domain/item-history';
import { currentStreak, last7Nights } from '../domain/streak';
import type { Category, DateKey, ItemKind, PersistedState, Settings } from '../domain/types';
import { useAppStore } from './useAppStore';

/** The persisted slices as one memoised object (stable between unrelated store changes). */
function usePersistedSlices(): PersistedState {
  const items = useAppStore((s) => s.items);
  const prayers = useAppStore((s) => s.prayers);
  const itemLogs = useAppStore((s) => s.itemLogs);
  const plans = useAppStore((s) => s.plans);
  const dayOverrides = useAppStore((s) => s.dayOverrides);
  const qada = useAppStore((s) => s.qada);
  const settings = useAppStore((s) => s.settings);
  const onboarded = useAppStore((s) => s.onboarded);
  const profile = useAppStore((s) => s.profile);
  const guide = useAppStore((s) => s.guide);
  const inboxReadAt = useAppStore((s) => s.inboxReadAt);
  const onboardedAt = useAppStore((s) => s.onboardedAt);
  const startDate = useAppStore((s) => s.startDate);
  const reflections = useAppStore((s) => s.reflections);
  return useMemo(
    () => ({
      schemaVersion: 1,
      onboarded,
      profile,
      items,
      prayers,
      itemLogs,
      plans,
      dayOverrides,
      qada,
      settings,
      guide,
      inboxReadAt,
      onboardedAt,
      startDate,
      reflections,
    }),
    [onboarded, profile, items, prayers, itemLogs, plans, dayOverrides, qada, settings, guide, inboxReadAt, onboardedAt, startDate, reflections],
  );
}

/** Today's key; refreshes when the app returns to the foreground or local midnight passes. */
export function useToday(): DateKey {
  const [today, setToday] = useState<DateKey>(() => todayKey());
  useEffect(() => {
    const refresh = () => setToday((cur) => {
      const now = todayKey();
      return now === cur ? cur : now;
    });
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') refresh();
    });
    const nextMidnight = fromKey(addDays(today, 1)).getTime();
    const timer = setTimeout(refresh, Math.max(1000, nextMidnight - Date.now() + 500));
    return () => {
      sub.remove();
      clearTimeout(timer);
    };
  }, [today]);
  return today;
}

export function useDayProgress(date: DateKey) {
  const state = usePersistedSlices();
  return useMemo(() => dayProgress(state, date), [state, date]);
}

/** Items due on a day as the Muhasabah list shows them (past days include items added since). */
export function useDueItems(date: DateKey, filter?: { kind?: ItemKind; category?: Category }) {
  const state = usePersistedSlices();
  const today = useToday();
  const kind = filter?.kind;
  const category = filter?.category;
  return useMemo(
    () => dueItemsOn(state, date, { kind, category }, today),
    [state, date, kind, category, today],
  );
}

export function useStreak() {
  const state = usePersistedSlices();
  const today = useToday();
  return useMemo(
    () => ({ count: currentStreak(state, today), nights: last7Nights(state, today) }),
    [state, today],
  );
}

export function useReport(from: DateKey, to: DateKey) {
  const state = usePersistedSlices();
  const today = useToday();
  return useMemo(
    () => buildReport(state, from, to, today, state.settings.weekStartsOn),
    [state, from, to, today],
  );
}

export function useItemHistory(id: string) {
  const state = usePersistedSlices();
  const today = useToday();
  const item = state.items[id];
  return useMemo(
    () => (item && !item.deletedAt ? buildItemHistory(state, item, today, state.settings.weekStartsOn) : null),
    [state, item, today],
  );
}

export function useQadaSummary() {
  const state = usePersistedSlices();
  const today = useToday();
  return useMemo(() => qadaSummary(state, today), [state, today]);
}

export function useItems(kind: ItemKind) {
  const items = useAppStore((s) => s.items);
  return useMemo(
    () =>
      Object.values(items)
        .filter((i) => i.kind === kind && !i.deletedAt)
        .sort((a, b) => a.order - b.order),
    [items, kind],
  );
}

export function useSettings(): Settings {
  return useAppStore((s) => s.settings);
}

/**
 * The notifications list (local reminders, derived) and how many are unread.
 * Recomputed when state changes, the app comes to the foreground, or each minute while mounted.
 */
export function useInbox() {
  const state = usePersistedSlices();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') tick();
    });
    const timer = setInterval(tick, 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  return useMemo(() => {
    const entries = buildInbox(state, new Date(now));
    return { entries, unread: unreadCount(entries, state.inboxReadAt), now };
  }, [state, now]);
}

/** The chosen calendar (Settings > Calendar) and Hijri offset, for the `cal*` date formatters. */
export function useCalOpts(): CalOpts {
  const calendar = useAppStore((s) => s.settings.calendar ?? 'gregorian');
  const hijriOffset = useAppStore((s) => s.settings.hijriOffset);
  return useMemo(() => ({ calendar, hijriOffset }), [calendar, hijriOffset]);
}
