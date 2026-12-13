import type { PersistedState, QadaState, Settings } from '../domain/types';

export const DEFAULT_SETTINGS: Settings = {
  reminderEnabled: true,
  reminderTime: { hour: 21, minute: 30 },
  nudgeEnabled: false,
  appLock: false,
  lockAfterMs: 0,
  theme: 'dark',
  arabicSize: 'large',
  weekStartsOn: 6,
  hijriOffset: 0,
  calendar: 'gregorian',
};

function emptyQada(): QadaState {
  const zeros = () => ({ fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 });
  return { prayerBase: zeros(), prayerMadeUp: zeros(), itemBase: {}, itemMadeUp: {}, log: [] };
}

export function initialPersisted(): PersistedState {
  return {
    schemaVersion: 1,
    onboarded: false,
    profile: {},
    items: {},
    prayers: {},
    itemLogs: {},
    plans: {},
    dayOverrides: {},
    reflections: {},
    qada: emptyQada(),
    settings: { ...DEFAULT_SETTINGS, reminderTime: { ...DEFAULT_SETTINGS.reminderTime } },
    guide: 'done',
    inboxReadAt: 0,
  };
}

