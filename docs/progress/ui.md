# ui log

Role: `.claude/agents/ui.md`. Newest notes on top in each section.

## Tasks
- [x] T02 Theme, fonts, base components
- [ ] T04 Navigation shell + floating tab bar
- [ ] T18 Polish pass

## Notes
- T02: tokens/fonts/ThemeProvider, all base components (Text variants, Star, StarWatermark, Card, ArchCard, Pill, Toggle, Segmented, CheckCircle, StepDots, Bar, ProgressRing, SavedPill, ScreenHeader, Sheet, Toast, icons), i18n namespaces + `t()`, root layout (fonts + splash, SafeAreaProvider > ThemeProvider > Stack + ToastHost), `app/dev-components.tsx`.
  - Deviations: `ThemeProvider` takes an optional `forceScheme` prop (gallery palette switch only). Settings are a local constant until T03 (`// T03` comments in ThemeProvider and SavedPill; `SavedPill` takes optional `at`). `app/index.tsx` temporarily redirects to `/dev-components` (T04 replaces it). LockGate not yet in root layout (platform adds it later). TabBar is T04.
  - Added `STAR_POINTS` export to tokens.ts. i18n: ui keys in common/tabs/a11y only; other namespace files are empty stubs for their owners.

## Phone checks for Elias
- T02: run `npx expo start`, open in Expo Go; the app opens directly on the gallery (/dev-components). Check: Marcellus/Jakarta/Amiri fonts render (Arabic line is right-to-left, brass/gold), splash hides after fonts load, tap Dark/Light top-right and verify every card is legible in both palettes, toggles flip, segmented controls switch, "Show toast" fades in at top and disappears after ~2.5s, no yellow/red warnings.

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
