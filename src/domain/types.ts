export type DateKey = string; // 'YYYY-MM-DD', device-local
export type ItemId = string;
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYERS)[number];
export type PrayerStatus = 'masjid' | 'alone' | 'missed';

export type ItemKind = 'zikr' | 'deed';
export type Category = 'obligatory' | 'extra';
export type DeedGroup = 'night' | 'quran' | 'charity' | 'other';
/** How dates are shown: Gregorian, Hijri (Islamic lunar) or Solar Hijri (Shamsi). */
export type CalendarKind = 'gregorian' | 'hijri' | 'shamsi';

export type Schedule =
  | { type: 'daily' }
  | { type: 'weekdays'; days: Weekday[] }
  | { type: 'hijriDays'; days: number[] }
  | { type: 'weeklyAny' }
  | { type: 'monthlyAny' }
  | { type: 'once'; date: DateKey };

export interface Item {
  id: ItemId;
  kind: ItemKind;
  presetId?: string;
  title: string;
  arabic?: string;
  note?: string;
  category: Category;
  group: DeedGroup;
  timesPerDay: number;
  /** Optional repeat count shown as a label (e.g. 100 for istighfar). Not counted: one tick = the whole set. */
  reps?: number;
  schedule: Schedule;
  startDate: DateKey;
  endDate?: DateKey;
  active: boolean;
  allowQada: boolean;
  qadaSince?: DateKey;
  order: number;
  createdAt: number;
  deletedAt?: number;
}

export interface QadaState {
  prayerBase: Record<PrayerName, number>;
  prayerMadeUp: Record<PrayerName, number>;
  itemBase: Record<ItemId, number>;
  itemMadeUp: Record<ItemId, number>;
  log: { id: string; at: number; date: DateKey; target: PrayerName | ItemId; delta: 1 | -1 }[];
  /** Set by "Reset Qada": misses before this day are no longer counted. */
  countFrom?: DateKey;
}

export interface Settings {
  reminderEnabled: boolean;
  reminderTime: { hour: number; minute: number };
  nudgeEnabled: boolean;
  appLock: boolean;
  lockAfterMs: 0 | 60000 | 300000;
  theme: 'dark' | 'light' | 'system';
  arabicSize: 'normal' | 'large';
  weekStartsOn: 0 | 1 | 6;
  hijriOffset: -2 | -1 | 0 | 1 | 2;
  calendar: CalendarKind;
}

/** Per-day change to the list: `add` shows an item that its schedule would not; `remove` hides one it would. */
export interface DayOverride {
  add?: ItemId[];
  remove?: ItemId[];
}

export interface PersistedState {
  schemaVersion: 1;
  onboarded: boolean;
  profile: { name?: string };
  items: Record<ItemId, Item>;
  prayers: Record<DateKey, Partial<Record<PrayerName, PrayerStatus>>>;
  itemLogs: Record<DateKey, Record<ItemId, number>>;
  plans: Record<DateKey, ItemId[]>;
  /** Per-day item selection from My List (absent day = the item schedules decide). */
  dayOverrides: Record<DateKey, DayOverride>;
  qada: QadaState;
  settings: Settings;
  /** First-run guide: 'pending' after onboarding until the person starts or declines it. */
  guide: 'pending' | 'done';
  /** Notifications screen: entries at or before this time count as read (ms). */
  inboxReadAt: number;
  /** When onboarding finished (ms); the notifications list starts here. */
  onboardedAt?: number;
  /**
   * First day the person tracks (day 1 of their journey). Set when onboarding finishes; moved back
   * at most 6 days with "+ Earlier day". Days before it are "not started", never counted as missed.
   * Absent = no limit (data from before this field; the store fills it in on load).
   */
  startDate?: DateKey;
  /** The "What will you hold yourself to?" setup still has to be shown (it comes after the guide). */
  setupPending?: boolean;
  /** Free-text nightly reflection per day ("what went well, what to improve"). */
  reflections: Record<DateKey, string>;
  /**
   * Set while sample data is shown: the person's own data from before "Explore with sample data".
   * "Remove sample data" puts it back.
   */
  sampleBackup?: Omit<PersistedState, 'sampleBackup'>;
  /** Web preview: the "lock and reminders are in the phone app" notice was closed. */
  webNoticeDismissed?: boolean;
}

export type ZikrPickerCategory = 'morningEvening' | 'afterSalah' | 'beforeSleep' | 'anytime';
export interface Preset {
  id: string;
  kind: ItemKind;
  title: string;
  arabic?: string;
  note?: string;
  category: Category;
  group: DeedGroup;
  timesPerDay: number;
  reps?: number;
  schedule: Schedule;
  allowQada: boolean;
  pickerCategory?: ZikrPickerCategory;
}
export type QadaTarget = PrayerName | ItemId;
export type DueStatus =
  | { kind: 'fixed'; done: number; target: number }
  | {
      kind: 'flexible';
      done: number;
      target: 1;
      doneElsewhere: boolean;
      period: { from: DateKey; to: DateKey };
    };
export interface DueEntry {
  item: Item;
  status: DueStatus;
}
export interface Ratio {
  done: number;
  total: number;
}
export interface DayProgress {
  prayers: Ratio;
  azkar: Ratio;
  deeds: Ratio;
  pct: number;
}
