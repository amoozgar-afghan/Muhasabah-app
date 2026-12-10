# ui log

Role: `.claude/agents/ui.md`. Newest notes on top in each section.

## Tasks
- [x] T02 Theme, fonts, base components
- [x] T04 Navigation shell + floating tab bar
- [ ] T18 Polish pass

## Notes
- T04: root layout waits for fonts + `hasHydrated`, registers every 08 §7 route (formSheet ones use detents [0.6, 1], grabber), `app/index.tsx` redirects by `onboarded`, `/dev-components` stays a route. `TabBar` (custom `tabBar` via `expo-router/js-tabs`, since `Tabs` from `expo-router` is deprecated in SDK 58). Placeholders created for all tabs, settings, onboarding (Continue button), item/[id], add/*, schedule/[id], report-range, qada-add. ThemeProvider uses `useSettings()`, SavedPill reads `lastSavedAt` (optional `at` prop kept). Typed routes verified (.expo/types generated via `expo start`).
  - **app/_layout.tsx now owned by platform** (and app/index.tsx). Platform: add LockGate inside ThemeProvider; sheet options live in the `SHEET` const.
  - New keys: `common.mainNavigation`. Home placeholder gear uses `a11y.settings`.
- T02: tokens/fonts/ThemeProvider, all base components (Text variants, Star, StarWatermark, Card, ArchCard, Pill, Toggle, Segmented, CheckCircle, StepDots, Bar, ProgressRing, SavedPill, ScreenHeader, Sheet, Toast, icons), i18n namespaces + `t()`, root layout (fonts + splash, SafeAreaProvider > ThemeProvider > Stack + ToastHost), `app/dev-components.tsx`.
  - Deviations: `ThemeProvider` takes an optional `forceScheme` prop (gallery palette switch only). Settings are a local constant until T03 (`// T03` comments in ThemeProvider and SavedPill; `SavedPill` takes optional `at`). `app/index.tsx` temporarily redirects to `/dev-components` (T04 replaces it). LockGate not yet in root layout (platform adds it later). TabBar is T04.
  - Added `STAR_POINTS` export to tokens.ts. i18n: ui keys in common/tabs/a11y only; other namespace files are empty stubs for their owners.

## Phone checks for Elias
- T02: run `npx expo start`, open in Expo Go; the app opens directly on the gallery (/dev-components). Check: Marcellus/Jakarta/Amiri fonts render (Arabic line is right-to-left, brass/gold), splash hides after fonts load, tap Dark/Light top-right and verify every card is legible in both palettes, toggles flip, segmented controls switch, "Show toast" fades in at top and disappears after ~2.5s, no yellow/red warnings.

- T04: fresh install (clear Expo Go app data) shows onboarding placeholder; tap Continue lands on tabs; reload keeps tabs. Tap all 5 tabs (bar floats above the gesture area, center star lifted, active tab brass with dot) and the gear on Home opens Settings. In /dev-components nothing changed. Check formSheet detents later when real sheets land.

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
