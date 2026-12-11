# 03 · Data model & business rules

All types live in `src/domain/types.ts`. All rules below are implemented as **pure functions** in `src/domain/*` with unit tests.

## Core types
```ts
export type DateKey = string;                 // 'YYYY-MM-DD', device-local
export type ItemId = string;                  // nanoid-like, see ids.ts
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday (date-fns getDay)

export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYERS)[number];
export type PrayerStatus = 'masjid' | 'alone' | 'missed';

export type ItemKind = 'zikr' | 'deed';
export type Category = 'obligatory' | 'extra';
export type DeedGroup = 'night' | 'quran' | 'charity' | 'other'; // grouping on Extra page

export type Schedule =
  | { type: 'daily' }                              // every day
  | { type: 'weekdays'; days: Weekday[] }          // e.g. Mon+Thu = [1,4]
  | { type: 'hijriDays'; days: number[] }          // e.g. white days [13,14,15]
  | { type: 'weeklyAny' }                          // once per week, any day (flexible)
  | { type: 'monthlyAny' }                         // once per Gregorian month, any day (flexible)
  | { type: 'once'; date: DateKey };               // a single date

export interface Item {
  id: ItemId;
  kind: ItemKind;
  presetId?: string;          // set when created from a preset
  title: string;              // 'Ayat al-Kursi after salah'
  arabic?: string;            // optional Arabic text (rendered with Amiri, RTL)
  note?: string;              // 'Al-Kahf', '2 pages', '20 min'
  category: Category;         // where it appears in Muhasabah
  group: DeedGroup;           // zikr items use 'other' (ignored)
  timesPerDay: number;        // 1..10 ; deeds almost always 1
  schedule: Schedule;
  startDate: DateKey;         // first day it applies (creation day by default)
  endDate?: DateKey;          // optional (e.g. fasting first 9 days of Dhul Hijjah)
  active: boolean;            // paused items are hidden from Muhasabah but keep history
  allowQada: boolean;         // can be made up when missed
  qadaSince?: DateKey;        // misses before this date never count (set when allowQada turns on)
  order: number;              // manual sort within My List
  createdAt: number;          // ms
  deletedAt?: number;         // soft delete
}

export interface QadaState {
  prayerBase: Record<PrayerName, number>;   // older misses user added manually
  prayerMadeUp: Record<PrayerName, number>;
  itemBase: Record<ItemId, number>;         // e.g. 6 Ramadan fasts owed
  itemMadeUp: Record<ItemId, number>;
  log: { id: string; at: number; date: DateKey; target: PrayerName | ItemId; delta: 1 | -1 }[];
}

export interface Settings {
  reminderEnabled: boolean;      // default true (after permission)
  reminderTime: { hour: number; minute: number }; // default 21:30
  nudgeEnabled: boolean;         // default false (23:00)
  appLock: boolean;              // default false
  lockAfterMs: 0 | 60000 | 300000; // default 0 (immediately)
  theme: 'dark' | 'light' | 'system'; // default 'dark'
  arabicSize: 'normal' | 'large';  // default 'large'
  weekStartsOn: 0 | 1 | 6;       // default 6 (Saturday)
  hijriOffset: -2 | -1 | 0 | 1 | 2; // default 0
}

export interface PersistedState {
  schemaVersion: 1;
  onboarded: boolean;
  profile: { name?: string };
  items: Record<ItemId, Item>;
  prayers: Record<DateKey, Partial<Record<PrayerName, PrayerStatus>>>;
  itemLogs: Record<DateKey, Record<ItemId, number>>;  // times done that day (0..timesPerDay)
  plans: Record<DateKey, ItemId[]>;                     // plans[D] = what I intend to do ON day D (set the night before)
  dayOverrides: Record<DateKey, { add?: ItemId[]; remove?: ItemId[] }>; // My List per-day selection (11 Dec)
  qada: QadaState;
  settings: Settings;
}
```

## Store actions (`useAppStore`)
```
completeOnboarding({ name?, presetIds[], reminderTime })
setPrayer(date, prayer, status | null)        // null clears
tapItem(date, itemId)                          // 0→1→…→timesPerDay→0 (cycle)
setItemCount(date, itemId, n)
togglePlan(date, itemId)                       // date = the day being planned (tomorrow)
addItem(partial) / updateItem(id, patch) / setItemActive(id, bool) / deleteItem(id) / reorderItems(kind, ids[])
qadaMadeUp(target) / qadaUndo(target) / qadaAddBase(target, n)   // exact signatures: docs/08-interfaces.md §3
updateSettings(patch)
exportData(): string                           // JSON
resetAll()
loadDemoData()                                 // dev/demo only, see store/demoSeed.ts
```
Every mutating action also sets transient `lastSavedAt = Date.now()` (not persisted) → drives the "Saved just now" pill.

Editable dates: `date` must be within `[today-6, today]` (`togglePlan`: `[today-5, today+1]`). Actions ignore other dates (guard in the action, not only in UI).

## Rules (pure functions)

### dates.ts
`todayKey()`, `toKey(date)`, `fromKey(key)`, `addDays(key, n)`, `diffDays(a, b)`, `dayOfWeek(key): Weekday`, `rangeKeys(from, to)`, `weekRange(key, weekStartsOn) → {from,to}`, `monthRange(key)`, `last7(today)` (today last), `formatDay(key)` ("Thursday, 10 December").

### hijri.ts
`toHijri(key, offset) → { year, month, day, monthName }` using the tabular (Kuwaiti) algorithm, then shift by `offset` days. Month names: Muharram, Safar, Rabi al-Awwal, Rabi al-Thani, Jumada al-Ula, Jumada al-Akhirah, Rajab, Sha'ban, Ramadan, Shawwal, Dhu al-Qadah, Dhu al-Hijjah. Tests: a few known dates (accept ±1 day; the offset setting exists for that reason).

### schedule.ts
- `isActiveOn(item, date)`: `active && !deletedAt && date >= startDate && (!endDate || date <= endDate)`.
- `isFixedDue(item, date, hijriOffset)`:
  - daily → true; weekdays → `days.includes(dayOfWeek(date))`; hijriDays → `days.includes(toHijri(date).day)`; once → `date === schedule.date`; flexible types → false.
- `periodOf(item, date, weekStartsOn)` for flexible: weeklyAny → week range; monthlyAny → month range.
- `dueItemsOn(state, date, category?)` returns `{ item, status }[]` where for **fixed** items status = `{ done: count, target: timesPerDay }`, and for **flexible** items they appear every day of the period: if done on another day in the period → `{ doneElsewhere: true }` (render dimmed "Done this week"), else normal.

### progress.ts
- `dayProgress(state, date)` → `{ prayers: {done, total:5}, azkar: {done, total}, deeds: {done, total}, pct }`.
  - prayers done = count of `masjid|alone`.
  - azkar/deeds total = Σ timesPerDay of due fixed items + 1 per flexible item not done elsewhere; done = Σ min(count, timesPerDay).
- `isReviewed(state, date)` = all 5 prayers have a status (any of the 3). This is "Muhasabah done" for that night.

### streak.ts
- `currentStreak(state, today)`: count consecutive reviewed days going backwards, starting at today if reviewed, else at yesterday. (So the streak doesn't look broken during the day before tonight's review.)
- `last7Nights(state, today)` → booleans for the Home stars.

### qada.ts
- A day can only create a miss if the user marked it. Prayers: only explicit `missed`. Items: a missed occurrence is counted only on **reviewed days** (`isReviewed`) strictly before today, where the item was fixed-due, active, `allowQada`, date ≥ `qadaSince`, and `count < timesPerDay` (counts `timesPerDay - count` units). Flexible items: a finished period (period end < today) with no completion and ≥1 reviewed day in it counts 1.
- `prayerOwed(state, p) = max(0, prayerBase[p] + missedCount(p) - prayerMadeUp[p])`.
- `itemOwed(state, id) = max(0, itemBase[id] + missedUnits(id) - itemMadeUp[id])`.
- `qadaSummary(state)` → `{ prayers: { totalOwed, totalEver, madeUp, rows[] }, items: rows[] }` where only items with `allowQada` or a non-zero base/owed appear.

### report.ts
`buildReport(state, from, to)` (clamped to ≤ today):
- prayers: `{ possible: 5*days, prayed, masjid, alone, missed, unmarked, grid: PrayerName × DateKey → status|null, missedBy: Record<PrayerName, number> }`, percents computed on marked prayers.
- azkar rows: `{ item, daysDone, daysDue, strip: DateKey→'done'|'partial'|'none'|'notDue' }`.
- deeds rows: `{ item, done, target }` where target = fixed-due days in range (+ number of flexible periods overlapping the range).
- planVsDone for a single day: `plans[date]` mapped to done/not done.

## Presets (`src/domain/presets.ts`)
See `docs/07-presets.md` for the content. A preset is an `Item` template without id/dates. `presetToItem(preset, today)` creates an Item.

## Default state
Prayers always exist (not Items). Fresh install: `items = {}`, `onboarded=false`, settings defaults above, qada zeros for 5 prayers.

## Demo seed (`store/demoSeed.ts`)
Generates ~28 days back from today: realistic prayers (Fajr missed ~25%, mostly masjid Maghrib/Isha), azkar mostly done, tahajjud 3 nights/week, Mon/Thu fasting with one miss, plans for most nights, qada base 30 Fajr + 6 Ramadan fasts, ~12-night current streak, today partially filled (4/5 prayers, Isha open) so the demo can mark Isha live. Must be deterministic (seeded random) so the video is reproducible.

## Rule details (filled 10 Dec, so agents don't have to decide)
Exact function signatures: `docs/08-interfaces.md`.

**Day boundary.** A day is local midnight to midnight. Reviewing after midnight = tap yesterday's chip. No prayer-time logic.

**tapItem(date, id).** `n = count ?? 0; next = n >= timesPerDay ? 0 : n + 1`. Ignored if `!isEditable(date)` or the item isn't due/active that day. `setItemCount` clamps to `0..timesPerDay`. A count of 0 deletes the key (keeps JSON small).

**setPrayer.** `null` deletes the key. Haptic + toast "Muhasabah done for tonight. May Allah accept." fire in the UI when `isReviewed` flips false→true for that date (compare before/after in the screen, not in the store).

**togglePlan(date, id).** Allowed for `today-5 … today+1` (you plan tomorrow from today; from a past chip you plan its next day). Only `category === 'extra'` items. Toggling removes/adds the id; empty arrays delete the key.

**Plan chips for day D+1** (`itemsDueTomorrowForPlan`): extra items fixed-due on D+1, plus extra flexible items whose period containing D+1 has no completion yet. Sorted: night, quran, charity, other, then azkar; then by `order`.

**Schedule options in the UI → `Schedule`**
| UI choice | Schedule | Extra fields |
|---|---|---|
| Every day | `{type:'daily'}` | — |
| Some days / Days I choose / Nights I choose | `{type:'weekdays', days}` (≥1 day required) | — |
| Mondays & Thursdays | `{type:'weekdays', days:[1,4]}` | — |
| 3 days every month (white days) | `{type:'hijriDays', days:[13,14,15]}` | — |
| Every day for a period | `{type:'daily'}` | `startDate`, `endDate` both required, end ≥ start |
| Once a week | `{type:'weeklyAny'}` | — |
| Once a month | `{type:'monthlyAny'}` | — |
| Once, on a date | `{type:'once', date}` | date ≥ today |
`ItemForm` shows: Every day · Some days · Once a week · Once a month · Once (date). Hijri days and "for a period" are only offered in the Schedule sheet (T09). Editing an item whose schedule the form can't show (hijriDays) shows it read-only with a "Change in schedule" link to `/schedule/[id]`.

**Times per day.** Zikr 1–10. Deeds are forced to 1 in the form (stepper hidden for deeds).

**scheduleSummary examples.** daily x1 "Every day"; daily x5 "5 times a day · every day"; weekdays [1,4] "Mon & Thu"; weekdays 3+ days "Sat, Mon, Wed"; all 7 → "Every day"; [0..4] "Sun–Thu"; hijriDays [13,14,15] "13–15 of each Hijri month"; weeklyAny "Once a week"; monthlyAny "Once a month"; once "Once · Fri 18 Dec"; with endDate "… · until 18 Dec". Prefix "N times a day · " when timesPerDay > 1.

**allowQada / qadaSince.** Preset defaults per 07-presets. When created with allowQada → `qadaSince = startDate`. Turning it on later (Settings or form) → `qadaSince = today` (old misses don't suddenly appear). Turning it off keeps `qadaSince` but the item leaves the Qada list unless `itemBase - itemMadeUp > 0`.

**Qada edge cases.** `qadaMadeUp` is a no-op when owed is 0. `qadaUndo` removes the newest log entry for that target and decrements madeUp (never below 0); no-op with no log. `qadaAddBase(target, n)` adds n (sheet stepper 1–999). Changing a past prayer from missed to anything else lowers missed automatically (it's derived). If `madeUp` then exceeds base+missed, owed shows 0 (`max(0, …)`). Deleted items never appear in Qada.

**Report ranges.** Week = `weekRange(anchor, weekStartsOn)`, arrows ±7 days. Month = `monthRange(anchor)`, arrows ±1 month. "›" disabled when the range contains today. Custom: from ≤ to ≤ today, max 366 days; quick picks `thisWeek | lastWeek | last30 | thisMonth` (Ramadan quick pick from the design is dropped for V1). Default on open: Week containing today.

**Home week grid** uses the same `weekRange(today, weekStartsOn)` as Report Week, so the numbers match.

**Settings effects.** `weekStartsOn` → weekRange everywhere and weekly flexible periods. `hijriOffset` → every `toHijri` call (Home date, hijriDays schedules). `theme`, `arabicSize` → ThemeProvider. Reminder fields → `syncReminders(settings)` after every change. `appLock` → only via `enableLock()` success; turning off needs no auth. `lockAfterMs` → LockGate grace.

**Onboarding.** `completeOnboarding` creates items from the picked presets (in pick order, `order` 0..n), sets `profile.name` (trimmed, undefined if empty), `settings.reminderTime`, `onboarded = true`. Then the screen calls `ensurePermission()`; `reminderEnabled = granted`; then `syncReminders`. Skip = same with `presetIds: []`.

**Export / reset.** Export: `Share.share({ title: 'Muhasabah data', message: exportData() })`. Reset: `Alert` "Reset all data?" → second `Alert` "This can't be undone." (destructive) → `resetAll()` → `syncReminders(DEFAULT_SETTINGS)` (cancels all) → `router.replace('/onboarding')`.

**Streak (decided, Elias may revise).** A night counts once all 5 prayers are marked with any status, missed included. **Deed misses (decided, Elias may revise)** go to Qada only on reviewed days.

**Demo seed contents** (`buildDemoState(today)`, seed 1447, 28 days `today-27 … today`): name "Elias"; items from presets: morning-azkar, evening-azkar, ayat-kursi-salah (5x), before-sleep, istighfar (3x, extra), tahajjud (weekdays [0,2,4]), fasting (weekdays [1,4], allowQada), quran (daily, allowQada, "2 pages"), kahf, charity (weeklyAny), salat-tasbih (weeklyAny); all with `startDate = today-27`. Prayers: all 5 marked on every day from `today-12` to `today-1` (Home shows a 12-night streak; marking Isha live makes it 13); `today-13` has Asr unmarked to break the streak; older days mostly complete; Fajr missed ~25%, Maghrib/Isha mostly masjid; today: Fajr..Maghrib marked, Isha unmarked. Azkar ~85% done; one Thursday fast missed in the last 14 days; plans for most nights; `qada.prayerBase.fajr = 30`, `qada.itemBase[fastingId] = 6`. Current week target split ≈ 19 masjid / 9 alone / 7 missed is nice-to-have, not required.
