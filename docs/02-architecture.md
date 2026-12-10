# 02 · Architecture & stack

## Stack (decided — do not swap without asking Elias)
Resolved versions (Expo SDK 58, RN 0.88, React 19.3, zustand 5, date-fns 4) and exact contracts: `docs/08-interfaces.md`.
| Concern | Choice | Why |
|---|---|---|
| Framework | **Expo (latest stable SDK)**, React Native, **TypeScript strict** | Fastest path, runs in Expo Go on Android for dev |
| Navigation | **Expo Router** (file-based), Tabs + stack modals | Familiar to a Next.js/Vue-router dev |
| State + persistence | **Zustand** + `persist` middleware + `@react-native-async-storage/async-storage` (`createJSONStorage`) | Tiny API, works in Expo Go, data is small JSON |
| Dates | **date-fns** (local time only) + own `hijri.ts` (tabular/Kuwaiti algorithm + user offset) | No timezone headaches; Hermes Intl calendars are unreliable |
| SVG | `react-native-svg` | 8-point star, rings, arches |
| Fonts | `expo-font` + `@expo-google-fonts/marcellus`, `@expo-google-fonts/amiri`, `@expo-google-fonts/plus-jakarta-sans` | Design fonts |
| App lock | `expo-local-authentication` | Device biometrics or PIN/pattern/password |
| Reminders | `expo-notifications` (local, DAILY trigger) | Nightly Muhasabah |
| Haptics | `expo-haptics` | Light tap feedback on marking |
| Sheets | Expo Router stack routes with `presentation: 'formSheet'`, `sheetAllowedDetents: [0.6, 1]`, content in our `Sheet` wrapper (decided) | Native bottom sheet on Android, no extra deps |
| Date/time pickers | `@react-native-community/datetimepicker` (`DateTimePickerAndroid.open`) via `npx expo install` (decided) | Native dialogs, works in Expo Go |
| Confirms | RN `Alert.alert` | No custom dialog |
| Animation | `react-native-reanimated` (already in template) — only for small touches | Keep it light |
| Tests | `jest-expo` + `@testing-library/react-native` only where cheap; **unit tests required for `src/domain/*`** | Logic is where bugs hide |
| Lint/format | template ESLint (`npx expo lint`) + Prettier | |

Always install native deps with `npx expo install <pkg>` so versions match the SDK. Before using any library API, check its current docs (Context7 or docs.expo.dev) — do not code from memory.

## Run targets
- Dev: `npx expo start` → Expo Go on an Android phone (Elias's device). iOS via Expo Go also fine but Face ID in Expo Go is limited; test lock on Android.
- Demo build: Android APK via `eas build -p android --profile preview` (decided: Elias is logged in to EAS on the laptop). Fallback: `npx expo prebuild -p android` + `npx expo run:android --variant release` (JDK 17 + Android SDK are installed).

## Folder structure
```
app/                         # Expo Router routes (screens are thin)
  _layout.tsx                # fonts, theme provider, LockGate, notification response listener
  onboarding.tsx
  (tabs)/
    _layout.tsx              # custom floating tab bar with star center button
    index.tsx                # Home
    report.tsx
    muhasabah.tsx
    qada.tsx
    my-list.tsx
  settings.tsx
  item/[id].tsx              # edit zikr/deed (modal)
  add/zikr.tsx               # preset picker (modal)
  add/deed.tsx               # preset picker (modal)
  add/custom.tsx             # write my own (modal, ?kind=zikr|deed)
  schedule/[id].tsx          # schedule sheet (fasting/tahajjud style)
  report-range.tsx           # custom range sheet
  qada-add.tsx               # add older missed balance sheet
src/
  theme/        tokens.ts, ThemeProvider.tsx, useTheme.ts, fonts.ts
  components/   Star.tsx, ArchCard.tsx, Card.tsx, Pill.tsx, Toggle.tsx, DateStrip.tsx,
                PrayerStar.tsx, StatusPopover.tsx, CheckCircle.tsx, StepDots.tsx,
                ProgressRing.tsx, Bar.tsx, Segmented.tsx, Sheet.tsx, ScreenHeader.tsx,
                SavedPill.tsx, EmptyState.tsx, Text.tsx (Body/Heading/Arabic variants)
  domain/       types.ts, dates.ts, hijri.ts, schedule.ts, progress.ts, streak.ts,
                qada.ts, report.ts, presets.ts, ids.ts  (+ __tests__/)
  store/        useAppStore.ts (single persisted store), selectors.ts, migrations.ts, demoSeed.ts
  features/
    lock/       LockGate.tsx, lockService.ts
    reminders/  reminderService.ts
  i18n/         en.ts, t.ts         # all user-facing strings
  hooks/        useToday.ts, useSelectedDate.ts, useSaved.ts
```

## Rules of the architecture
1. **Screens are thin.** A route file composes components and calls selectors/actions. No date math or business rules inside JSX files. This keeps designs swappable: when Elias refines a page, only the route + components change.
2. **Domain is pure.** `src/domain/*` has no React, no store, no Expo imports. Pure functions over plain data → easy to unit test.
3. **One store.** `useAppStore` holds all persisted state (see 03-data-model). Actions are the only way to mutate. Selectors are memo-friendly functions in `selectors.ts` that call domain functions.
4. **Dates are strings.** A day is `DateKey = 'YYYY-MM-DD'` in device local time. Never store `Date` objects or UTC ISO strings for days. Use `src/domain/dates.ts` helpers (`todayKey()`, `addDays(key, n)`, `weekRange(key, weekStartsOn)`, `dayOfWeek(key)`).
5. **Strings via `t()`.** Every user-facing string lives in `src/i18n/en.ts`. RTL readiness: use `marginStart/End`, `paddingStart/End`, `start/end` (not left/right), `flexDirection: 'row'` (RN flips automatically under RTL), icons that imply direction flip with `I18nManager.isRTL`.
6. **Theme tokens only.** No hex colors in components; use `useTheme()` tokens (see 05-design-tokens). Dark is default; light palette exists so the toggle works.
7. **Accessibility.** Touch targets ≥ 44pt, `accessibilityLabel` on icon-only buttons (e.g. "Fajr: masjid"), `accessibilityState={{selected}}` on chips/toggles.

## App lock flow (`src/features/lock`)
```
LockGate (wraps the Stack in app/_layout.tsx)
  state: locked (bool), lastBackgroundAt (ms)
  on mount: if settings.appLock → locked = true
  AppState listener:
    'background' → lastBackgroundAt = now; showPrivacyCover = true
    'active'     → showPrivacyCover = false;
                   if appLock && now - lastBackgroundAt >= lockAfterMs → locked = true
  when locked: render <LockScreen/> instead of children, auto-call unlock() once
  unlock(): LocalAuthentication.authenticateAsync({
              promptMessage: t('lock.prompt'), cancelLabel: t('common.cancel'),
              disableDeviceFallback: false })
            success → locked = false
            failure/cancel → stay on LockScreen with "Unlock" button
```
Gotchas:
- The system auth prompt itself can fire AppState `inactive`/`background` on some Android devices. Ignore AppState changes while an auth call is in flight (`authInProgress` ref), otherwise you'll loop.
- Enabling lock: check `hasHardwareAsync()` is not required; use `getEnrolledLevelAsync()` — `SecurityLevel.NONE` means no screen lock is set → refuse with a friendly message. Then require one successful `authenticateAsync` before saving `appLock = true`.
- iOS: add the config plugin with `faceIDPermission` in `app.json` (needed for dev/prod builds; Expo Go iOS falls back to passcode).
- Lock state is in memory only; never persist "unlocked".

## Reminders (`src/features/reminders`)
- On onboarding finish and whenever reminder settings change: `cancelAllScheduledNotificationsAsync()` then schedule.
- Nightly: `scheduleNotificationAsync({ content: { title, body, data: { url: '/muhasabah' } }, trigger: { type: SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'muhasabah' } })`.
- Android: create channel `muhasabah` with `setNotificationChannelAsync` before scheduling. Request permission with `requestPermissionsAsync()` when user turns reminders on.
- `setNotificationHandler` at module scope in `_layout.tsx` to show alerts in foreground.
- Tap on notification → `addNotificationResponseReceivedListener` (and `getLastNotificationResponseAsync` on cold start) → `router.push(data.url)`.
- "Gentle nudge": second DAILY trigger at 23:00. Best effort; we can't conditionally cancel without background tasks, so the body is phrased neutrally ("If you haven't yet, take a minute for Muhasabah"). Optional; cut if time is short.

## Persistence & migrations
- `persist` with `name: 'muhasabah-v1'`, `version: 1`, `migrate` function in `store/migrations.ts` (no-op for v1, but present).
- Persist the whole state except transient UI (`partialize`).
- `hasHydrated` flag; render a splash/blank until hydrated (prevents onboarding flash).

## Performance
Data size: ~5 prayer marks + ~15 item logs per day → years fit easily in JSON. Selectors compute over date ranges ≤ 31 days for UI; Report custom range capped at 366 days.
