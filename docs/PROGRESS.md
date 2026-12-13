# PROGRESS

Kept by Elias / the coordinator. **Agents don't edit this file**: they write to `docs/progress/<agent>.md` (team setup: `docs/09-agents.md`). Ticks below are copied from those logs.

## Environment (checked 10 Dec)
Node 24.18 · npm 11 · git 2.53 · OpenJDK 17 (JAVA_HOME set in ~/.bashrc) · Android SDK 36/37, build-tools 36, emulator + KVM, AVD `Medium_Phone_API_37.0` · Android Studio (snap) · EAS CLI 27.7 logged in. Not installed: Watchman (optional), Android cmdline-tools (only for local builds without Studio). Phone: latest Expo Go from Play Store (SDK 58).

## Tasks
### Thursday 10 Dec
- [x] T01 Scaffold the project
- [x] T02 Theme, fonts, base components
- [x] T03 Domain logic + store + tests
- [x] T04 Navigation shell + floating tab bar
- [x] T05 Muhasabah — Obligatory

### Friday 11 Dec
- [x] T06 Muhasabah — Extra + Plan for tomorrow
- [x] T07 My List + item form
- [x] T08 Add zikr / Add good deed preset pickers
- [x] T09 Schedule sheet (fasting / tahajjud)
- [x] T10 Onboarding
- [x] T11 Home dashboard
- [x] T12 Report
- [x] T13 Reminders (notifications)
- [x] T14 App lock
- [x] T15 Qada
- [x] T16 Settings

### Saturday 12 Dec (freeze 6 PM Kabul)
- [x] T17 Demo seed
- [ ] T18 Polish pass
- [ ] T19 Release build (icons done, APK pending)
- [ ] T20 README + submission assets (README draft done, screenshots pending)

## Task notes
_(T## — what was done, deviations, follow-ups)_

- **T01** — Expo SDK 58 `default@58` template (expo 58.1.2, RN 0.88.2, React 19.3, TS 6.0), reset to blank. **Routes live in root `app/`** (template puts them in `src/app/`; moved so every path in the docs stays valid). **Alias `@/*` → `./src/*`** (template already had it, plus `@/assets/*` → `./assets/*`). TS 6 no longer auto-loads `@types/*`, so `tsconfig.json` has `"types": ["jest"]`: add more there if a later task needs global types. typecheck/test/lint green, `expo-doctor` 20/20, Android bundle exports. Elias: run `npx expo start`, scan in Expo Go, expect a plain "Muhasabah" text screen.
  - Kept from template, currently unused: `@expo/ui`, `expo-device`, `expo-glass-effect`, `expo-image`, `expo-symbols`, `expo-web-browser`, `react-native-gesture-handler`, `.claude/settings.json` (enables the Expo Claude plugin), `.vscode/`. Removed: template `LICENSE` (Expo's copyright), template `AGENTS.md` (ours kept), reset script. App icon/adaptive icon are still the Expo defaults.

## Decisions
- 2026-12-11: Per-day list. `dayOverrides[D] = { add, remove }` changes the list for one day only; a day without one follows the item schedules. Muhasabah on a past day shows items added since (start date relaxed back to today − 6 via `statusOn(..., today)`); Report/progress count a pre-start or removed day only if it was marked; a removed day never counts as a Qada miss. No schema bump (field defaults to `{}` on load). Domain: `src/domain/day-items.ts`.
- 2026-12-11: Settings gear lives in every tab's app bar (`HeaderActions`, room for a future bell). Form sheets use `nestedScrollEnabled` so content scrolls back up on Android.
- 2026-12-10 (T01): Routes in root `app/`, `@/` = `src/`. `expo-notifications` plugin added without options (local notifications only). App background + splash `#0E2420`.
- 2026-12-10: Versions pinned to Expo SDK 58 / RN 0.88 / zustand 5 / date-fns 4; exact contracts in `docs/08-interfaces.md`.
- 2026-12-10: Sheets = Expo Router `formSheet` routes; pickers = `@react-native-community/datetimepicker`; confirms = `Alert`.
- 2026-12-10: Day boundary is local midnight. Hijri = tabular algorithm + user offset (10 Dec 2026 = 29 Jumada al-Akhirah 1448; the "1 Rajab" in Home.html is sample text).
- 2026-12-10: Report "Ramadan" quick pick and "Remind me the night before" toggle dropped from V1.
- 2026-12-10: Ayat al-Kursi preset Arabic shortened to its name (آيَةُ الْكُرْسِيِّ) so Arabic search finds it.
- 2026-12-10: Release = EAS cloud APK (`preview` profile); local release build is the fallback.
- 2026-12-10: Stack = Expo + Expo Router + TS + Zustand/AsyncStorage + date-fns. Local only.
- 2026-12-10: App lock uses device screen lock via expo-local-authentication with device fallback (no in-app PIN).
- 2026-12-10: Streak = consecutive nights where all 5 prayers were marked (any status).
- 2026-12-10: Deed misses only count toward Qada on days the user reviewed (marked all 5 prayers).

## Questions for Elias
- (open, default applied) Streak counts a night once all 5 prayers are marked, missed included. OK?
- (open, default applied) A missed deed goes to Qada only on days you did Muhasabah. OK?
- (open) Please proofread the Arabic in `docs/07-presets.md`.

## Known bugs

## Dependencies added beyond the plan
- T01: `eslint` ^9 + `eslint-config-expo` ~58 (dev; auto-installed by `expo lint` on first run, creates `eslint.config.js`).

## Architect notes (10 Dec)
- T10 Onboarding was reassigned from daily to platform to run in parallel.
- Web `output` switched from "server" to "single" (server render crashed: AsyncStorage needs `window`).
- `.expo/types` (typed routes) is generated by the dev server; agents start it briefly before typecheck.
- Paused items keep history in Report/Home (core fix after T03).
- Before T19: remove platform's __DEV__ lock pill and other dev-only UI in T18.

## Draft 3: welcome, guide, notifications (11 Dec)
- Flow: `/` → `/welcome` (ʿUmar RA quote) → `/onboarding` → Home, where the guide offer sheet shows once (`guide: 'pending'`). "Show me" runs 6 coach marks (Home, Muhasabah, Qada, Report, My List, Settings); Skip/Back ends it; Settings › About › App guide replays it.
- Guide: `src/features/guide/` — `GuideTarget` wraps a spot on a screen; `GuideOverlay` (root layout) navigates to the step's screen, measures the targets and draws the spotlight with react-native-svg. Steps in `steps.ts`.
- Notifications (bell in every app bar): `src/domain/inbox.ts` derives the list from local data (nightly reminder per day for 7 days, plan for today, streak ≥3, qada owed, last week's prayers). Nothing is fetched; unread = after `inboxReadAt`, marked read when leaving the screen.
- New persisted fields `guide`, `inboxReadAt`, `onboardedAt` (defaults via merge, no migration). New token `scrim`.

## Fresh start: journey start date (11 Dec)
- New persisted `startDate` (day 1). Set by `completeOnboarding` (today), cleared by Reset all data, demo seed sets today-27. Older installs get it on load (merge): earliest day with any prayer/item record, else today.
- `src/domain/journey.ts` holds the rules. Days before the start are "not started": hidden from the Muhasabah date strip, never counted in Report/Home totals, streak, Qada (prayers and items) or the notifications list.
- Muhasabah: "+ Earlier" chip at the start of the date strip moves the start back one day per tap, at most 6 days before today (`addEarlierDay`).
- Report: `buildReport` clamps to the start and returns `preStart` (faded dashed columns in a week view); a range fully before the start shows an empty card with "Show my first week"; the previous arrow stops at the start. "Day N of your journey" badge (✓ when tonight is reviewed) for the first 7 days.
- Home: "Your first week" title for the first 7 days; pre-start days and nights faded. First finished Muhasabah: special toast + "First day complete" card on Muhasabah.
- Fix: `resetAll` now clears optional keys (`onboardedAt`, `startDate`); Zustand `set` merges, so they used to survive a reset.

## Complete-UX pass (13 Dec, architect)
- **Sample data** (Welcome "Explore with sample data first", Settings › Data, Home banner): `loadSampleData` keeps the person's own data in persisted `sampleBackup` and shows the 28-day demo; the same row/banner becomes "Remove sample data", which restores the snapshot (settings and name stay as they are). From Welcome the guide is offered, and removing goes back to Welcome. Replaces the `__DEV__`-only demo rows and Home long-press.
- **Reflection**: free-text note per day at the bottom of Muhasabah › Obligatory, autosaved (500 ms debounce, flush on blur). Persisted `reflections` (defaults to `{}` on load); listed in Report for the range; in export.
- **Restore from backup** (Settings › Data › `/restore` sheet): paste the exported text (web can also choose the downloaded file). `src/store/backup.ts` `parseBackup` validates; `importData` replaces everything.
- **Item history** (`/history/[id]`): from the edit sheet ("See history") and from Report rows. Last 30 days and since-start done/due, days done, last done, 6-week star grid. `src/domain/item-history.ts`.
- **Jumu'ah**: Dhuhr on Fridays is labelled Jumu'ah in Muhasabah (`src/domain/prayer-label.ts`).
- **Web preview notice** on Home (web only, closable): lock and reminders work in the Android app; link in `src/platform/links.ts` (`ANDROID_APP_URL`, points to GitHub Releases: upload the APK there or change it).
- Empty azkar in Muhasabah shows an "Open My List" button (was a dev-only sample button). Dev lock pill removed (T18).
