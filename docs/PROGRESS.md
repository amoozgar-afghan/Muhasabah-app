# PROGRESS

Kept by Elias / the coordinator. **Agents don't edit this file**: they write to `docs/progress/<agent>.md` (team setup: `docs/09-agents.md`). Ticks below are copied from those logs.

## Environment (checked 10 Dec)
Node 24.18 · npm 11 · git 2.53 · OpenJDK 17 (JAVA_HOME set in ~/.bashrc) · Android SDK 36/37, build-tools 36, emulator + KVM, AVD `Medium_Phone_API_37.0` · Android Studio (snap) · EAS CLI 27.7 logged in. Not installed: Watchman (optional), Android cmdline-tools (only for local builds without Studio). Phone: latest Expo Go from Play Store (SDK 58).

## Tasks
### Thursday 10 Dec
- [x] T01 Scaffold the project
- [ ] T02 Theme, fonts, base components
- [ ] T03 Domain logic + store + tests
- [ ] T04 Navigation shell + floating tab bar
- [ ] T05 Muhasabah — Obligatory

### Friday 11 Dec
- [ ] T06 Muhasabah — Extra + Plan for tomorrow
- [ ] T07 My List + item form
- [ ] T08 Add zikr / Add good deed preset pickers
- [ ] T09 Schedule sheet (fasting / tahajjud)
- [ ] T10 Onboarding
- [ ] T11 Home dashboard
- [ ] T12 Report
- [ ] T13 Reminders (notifications)
- [ ] T14 App lock
- [ ] T15 Qada
- [ ] T16 Settings

### Saturday 12 Dec (freeze 6 PM Kabul)
- [ ] T17 Demo seed
- [ ] T18 Polish pass
- [ ] T19 Release build
- [ ] T20 README + submission assets

## Task notes
_(T## — what was done, deviations, follow-ups)_

- **T01** — Expo SDK 58 `default@58` template (expo 58.1.2, RN 0.88.2, React 19.3, TS 6.0), reset to blank. **Routes live in root `app/`** (template puts them in `src/app/`; moved so every path in the docs stays valid). **Alias `@/*` → `./src/*`** (template already had it, plus `@/assets/*` → `./assets/*`). TS 6 no longer auto-loads `@types/*`, so `tsconfig.json` has `"types": ["jest"]`: add more there if a later task needs global types. typecheck/test/lint green, `expo-doctor` 20/20, Android bundle exports. Elias: run `npx expo start`, scan in Expo Go, expect a plain "Muhasabah" text screen.
  - Kept from template, currently unused: `@expo/ui`, `expo-device`, `expo-glass-effect`, `expo-image`, `expo-symbols`, `expo-web-browser`, `react-native-gesture-handler`, `.claude/settings.json` (enables the Expo Claude plugin), `.vscode/`. Removed: template `LICENSE` (Expo's copyright), template `AGENTS.md` (ours kept), reset script. App icon/adaptive icon are still the Expo defaults.

## Decisions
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
