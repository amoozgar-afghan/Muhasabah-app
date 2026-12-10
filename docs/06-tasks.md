# 06 · Build plan: ordered agent tasks

Deadline: **Sun 13 Dec 11:59 PM ET = Mon 14 Dec 9:29 AM Kabul**. Sunday is only for demo video + submission. **Feature freeze: Sat 12 Dec 6 PM Kabul.**

How to use: five Sonnet agents (core, ui, daily, manage, platform) each own a set of tasks and files; see **`docs/09-agents.md`** for owners, waves, worktrees and launch commands. Tasks are sized for ~30–90 min of agent work. After each task the agent ticks it in its own log `docs/progress/<agent>.md`, commits, and runs `scripts/agent-merge.sh`.

Owners: T01 done · **core** T03, T17 · **ui** T02, T04, T18 · **daily** T05, T06, T11, T12, T10 · **manage** T07, T08, T09, T15, T16 · **platform** T13, T14, T19, T20.

Wherever a task below says `en.ts`, it means **your own namespace files** in `src/i18n/en/` (08 §4).

**Every task:** read `AGENTS.md`, `docs/PROGRESS.md`, and `docs/08-interfaces.md` (exact names and signatures; don't invent your own). "Files" = what you create or change; touch nothing else unless it blocks you. "Done when" items are checks you run or describe; list the device checks for Elias in your log (`docs/progress/<agent>.md`).

Legend: **Must** = needed for the demo. **Should** = do if on time. **Could** = cut first.

---

## Thursday 10 Dec — foundation + the core loop

### T01 · Scaffold the project — Must
**Files:** everything from the template at repo root, `app.json`, `package.json`, `tsconfig.json`, `eas.json`, `jest.config.js` or `package.json#jest`, `src/__tests__/smoke.test.ts`, `.gitignore`.
1. In a temp dir: `npx create-expo-app@latest muhasabah --template default@58` (if that tag fails, run `npx create-expo-app@latest` and pick SDK 58). Move all files (incl. dotfiles) into the repo root. Keep `docs/`, `design/`, `AGENTS.md`, `CLAUDE.md`, `Islamic App design.webp` (add the .webp to `.gitignore`).
2. Run `npm run reset-project` if the template has it (answer "delete"), then delete any leftover example components/hooks/constants. Keep `app/_layout.tsx` + one `app/index.tsx` that renders "Muhasabah".
3. `git init`, commit "T01: template".
4. Install (versions: 08 §1): `npx expo install expo-local-authentication expo-notifications expo-haptics expo-font react-native-svg @react-native-async-storage/async-storage @react-native-community/datetimepicker @expo-google-fonts/marcellus @expo-google-fonts/amiri @expo-google-fonts/plus-jakarta-sans` · `npm i zustand date-fns` · `npx expo install jest-expo jest @types/jest --dev`.
5. `package.json`: scripts `typecheck: "tsc --noEmit"`, `test: "jest"`, `lint: "expo lint"`; `"jest": { "preset": "jest-expo" }`.
6. `app.json` (`expo` key): name "Muhasabah", slug `muhasabah`, scheme `muhasabah`, `userInterfaceStyle: "automatic"`, `android.package: "app.muhasabah"`, `ios.bundleIdentifier: "app.muhasabah"`, splash/background `#0E2420`, plugins: keep template ones and add `["expo-local-authentication", { "faceIDPermission": "Allow Muhasabah to use Face ID to keep your journal private." }]`, `"expo-notifications"`, `"expo-font"`, `"@react-native-community/datetimepicker"` (only if its docs list a plugin). Remove `newArchEnabled` if the template doesn't set it.
7. `tsconfig.json`: `strict: true`. Path alias: if the template maps `@/*` → `./*`, change it to `"@/*": ["./src/*"]` and fix template imports; write the result in PROGRESS.
8. `eas.json`: `{ "cli": { "version": ">= 27.7.0", "appVersionSource": "remote" }, "build": { "development": { "developmentClient": true, "distribution": "internal" }, "preview": { "distribution": "internal", "android": { "buildType": "apk" } }, "production": {} } }`.
9. `src/__tests__/smoke.test.ts`: `expect(1 + 1).toBe(2)`.
**Done when:** `npm run typecheck`, `npm test`, `npm run lint` pass; `npx expo start` shows "Muhasabah" in Expo Go (Elias scans); `npx expo-doctor` has no errors (warnings ok, note them).

### T02 · Theme, fonts, base components — Must (*parallel-safe with T03*)
**Files:** `src/theme/{tokens.ts,ThemeProvider.tsx,fonts.ts}`, `src/components/{Text,Star,StarWatermark,Card,ArchCard,Pill,Toggle,Segmented,CheckCircle,StepDots,Bar,ProgressRing,SavedPill,ScreenHeader,Sheet,Toast,icons}.tsx`, `src/i18n/{en.ts,t.ts}` + an empty `src/i18n/en/<ns>.ts` for every namespace in 08 §4, `app/_layout.tsx`, `app/dev-components.tsx`.
- Tokens exactly per `docs/05-design-tokens.md` + `onPopover` (08 §4). Fonts via `useFonts` in `app/_layout.tsx` with `SplashScreen.preventAutoHideAsync()` / `hideAsync()` when loaded.
- `ThemeProvider` reads `settings.theme`/`arabicSize`: until T03 lands use a local constant `{ theme: 'dark', arabicSize: 'large' }` with a `// T03: read from store` comment. If T03 is already merged, read `useSettings()`.
- Props exactly per 08 §5. `SavedPill` until T03: accept an optional `at?: number` prop for the gallery.
- Icon paths: copy the `<path d=...>` strings from `design/v2/*.html` (Home.html has the nav icons; Muhasabah.html has mosque/person/x/check).
- `Toast`: a single absolute view at top, fades in/out with `Animated` (no reanimated needed), auto-hides after 2.5 s.
- `app/dev-components.tsx`: scroll view showing every component in both palettes (a toggle at the top switches palette locally).
**Done when:** typecheck/lint pass; gallery renders every component in dark and light without warnings (Elias opens `/dev-components`: type the URL in Expo Go dev menu or add a temp link).

### T03 · Domain logic + store + tests — Must (*parallel-safe with T02*)
**Files:** `src/domain/{types,dates,hijri,schedule,progress,streak,qada,report,presets,ids}.ts`, `src/domain/__tests__/*.test.ts`, `src/store/{useAppStore,selectors,migrations,reportRange}.ts`.
- Implement exactly 08 §2–3 and the rules in `docs/03-data-model.md` (incl. "Rule details"). Presets = all rows of `docs/07-presets.md`. Leave `loadDemoData` calling a stub `buildDemoState` that returns `initialPersisted()` with `onboarded: true` (T17 fills it).
- Tests (use fixed dates, never the real clock; pass `today` explicitly):
  - dates: `addDays` across month/year end; `weekRange` for weekStartsOn 6/0/1 on 2026-12-10 (Thu): Sat → 12-05..12-11, Sun → 12-06..12-12, Mon → 12-07..12-13; `last7('2026-12-10')[0] === '2026-12-04'`.
  - hijri: the 5 vectors + offset vector in 08 §2.
  - schedule: each `Schedule` type; endDate; paused/deleted excluded; flexible `doneElsewhere`.
  - progress: totals with fixed x5 zikr; flexible done elsewhere excluded.
  - streak: today unreviewed keeps yesterday's streak; gap breaks it; missed prayers still count as reviewed.
  - qada: only explicit missed; base + missed − madeUp; undo; items only on reviewed days, only before today, only ≥ qadaSince; flexible finished period.
  - report: possible/prayed/split for a 7-day fixture; month boundary range; `to` clamped to today.
  - store (one test file with `useAppStore.getState()`): date guard rejects today−7 and today+1 for `setPrayer`; `togglePlan` accepts today+1; `addPreset` twice returns null.
**Done when:** `npm test` green with ≥ 30 assertions; typecheck and lint pass.

### T04 · Navigation shell + floating tab bar — Must
**Files:** `app/_layout.tsx`, `app/index.tsx`, `app/(tabs)/{_layout,index,report,muhasabah,qada,my-list}.tsx`, `app/settings.tsx`, `app/onboarding.tsx` (placeholder), `src/components/TabBar.tsx`.
- Root layout: keep splash until fonts loaded **and** `useAppStore(s => s.hasHydrated)`. Providers per 08 §7. Register all stack routes now with their `presentation` (formSheet ones from 08 §7) so later tasks only add files.
- `app/index.tsx`: `<Redirect href={onboarded ? '/(tabs)' : '/onboarding'} />`. Placeholder onboarding has a button "Continue" calling `completeOnboarding({ presetIds: [], reminderTime: {hour:21, minute:30} })`.
- `TabBar` (custom `tabBar` prop): per 05 "Floating nav"; labels Home · Report · Muhasabah · Qada · My List; `accessibilityRole="tab"`, `accessibilityState={{ selected }}`; bottom = `insets.bottom + 18`. Center star 64px lifted −30 with Crescent icon.
- Each placeholder tab: `ScreenHeader` + `StarWatermark`, bottom padding 120. Home has the gear → `router.push('/settings')`.
- Also create a placeholder file for every other route in 08 §7 (settings, item/[id], add/*, schedule/[id], report-range, qada-add) so daily and manage only replace files.
**Done when:** all 5 tabs and Settings navigate on the phone; bar matches `design/v2/Home.html`; fresh install shows onboarding placeholder, after Continue the tabs, and a reload keeps you on tabs.

### T05 · Muhasabah — Obligatory — Must
**Files:** `app/(tabs)/muhasabah.tsx`, `src/components/{DateStrip,PrayerStar,StatusPopover,ItemRow}.tsx`, `src/i18n/en.ts` (muhasabah keys).
- Spec `04 §3 Obligatory`, design `design/v2/Muhasabah.html`. Selected date local state, default `useToday()`; reset to today when the screen gains focus on a new day (`useFocusEffect`).
- Popover: render inside the prayers card under the row; caret `left` = center of the tapped PrayerStar (measure with `onLayout` of each star). Tap outside = transparent `Pressable` overlay over the card.
- Azkar card = `useDueItems(date, { kind: 'zikr', category: 'obligatory' })`; deeds card = same with `kind: 'deed'` (hidden if empty). Temporary: if there are no items, show a `__DEV__`-only button "Add sample azkar" that calls `addPreset('morning-azkar')`, `addPreset('ayat-kursi-salah')`.
- Haptics `selectionAsync` on pick/tap; on reviewed false→true: `notificationAsync(Success)` + `showToast(t('toast.dayDone'))`.
- a11y labels: "Fajr: masjid", "Fajr: not marked"; item rows "Morning azkar, 1 of 1 done".
**Done when:** mark prayers/azkar for today and for 3 days ago → reload app → still there; popover caret points at the tapped prayer for all 5; only 7 chips exist; tapping the current status clears it; typecheck/lint/test pass.

**Thursday checkpoint:** Elias can open the app, mark today's prayers and a few azkar, reload, and see them saved.

---

## Friday 11 Dec — complete every tab

### T06 · Muhasabah — Extra + Plan for tomorrow — Must
**Files:** `app/(tabs)/muhasabah.tsx`, `src/components/PlanCard.tsx`, `en.ts`.
- Design `design/v2/MuhasabahExtra.html`, spec `04 §3 Extra`, rules "Plan chips" in 03. Groups: night / quran / charity+other / extra azkar; hide empty groups. `PLANNED` pill if `plans[selected]` includes the id. Flexible `doneElsewhere` → opacity 0.5 + "Done this week"/"Done this month", not tappable.
- PlanCard for `addDays(selected, 1)`: chips from `itemsDueTomorrowForPlan`; selected chip = brass; footer "N planned. Tomorrow night you'll see plan vs done."
- Empty Extra: "No extras yet. Add good deeds in My List." with button → My List.
**Done when:** tapping chips tonight sets `plans[today+1]` (unit-test `togglePlan` + `itemsDueTomorrowForPlan`); selecting yesterday's chip shows PLANNED on rows that were planned for yesterday (plan from the day-before chip to set this up); flexible item done on another day of the week shows dimmed.

### T07 · My List + item form — Must
**Files:** `app/(tabs)/my-list.tsx`, `app/add/custom.tsx`, `app/item/[id].tsx`, `src/components/ItemForm.tsx`, `src/components/WeekdayChips.tsx`, `en.ts`. Use core's `scheduleSummary` from `src/domain/schedule.ts`; if its output is wrong, file a Request to core.
- Design `design/v2/MyList.html`, `design/v2/AddItem.html`. Form fields + validation per 04 §6 and 03 "Schedule options". Title required (1–60 chars). Weekdays need ≥1 day. Save disabled until valid. Delete → `Alert` confirm → `deleteItem` → `router.back()`.
- My List buttons: "Add zikr" → `/add/zikr`, "Add good deed" → `/add/deed` (until T08 exists, route to `/add/custom?kind=…`).
**Done when:** create, edit, pause, delete a zikr and a deed; Muhasabah reflects it immediately; paused item disappears from Muhasabah but its old marks still count in Report.

### T08 · Add zikr / Add good deed preset pickers — Must
**Files:** `app/add/zikr.tsx`, `app/add/deed.tsx`, `src/components/PresetRow.tsx`, `en.ts`.
- Design `design/v2/AddZikr.html`. Search: case-insensitive on title + arabic with harakat stripped (`s.replace(/[ً-ْٰ]/g, '')`). Chips (zikr): All / Morning & evening / After salah / Before sleep / Anytime. Deeds: All / Night & fasting / Quran & learning / Charity & others.
- Row "+" → `addPreset(id)`; "Added" when an undeleted item has that presetId. Fasting or Tahajjud → after adding, `router.push('/schedule/' + newId)` (if T09 not done, `/item/[id]`).
**Done when:** adding a preset twice is impossible (shows Added); search "kursi" and "الكرسي" both find Ayat al-Kursi.

### T09 · Schedule sheet (fasting / tahajjud) — Should
**Files:** `app/schedule/[id].tsx`, `en.ts`.
- Design `design/v2/EditDeed.html`. Fasting options → Schedule per 03 table. "Every day for a period": two date rows (DateTimePickerAndroid). "Days I choose": `WeekdayChips`. Toggles: "Make up missed fasts in Qada" (allowQada). "Remind me the night before" is not in V1: leave it out. Tahajjud (presetId `tahajjud`): "Every night" / "Nights I choose". Other items: generic choices Every day / Some days.
**Done when:** fasting set to white days shows in Muhasabah exactly on Hijri 13–15 (unit test: hijriDays [13,14,15], offset 0 → due on 2026-12-23, 24, 25; not due on 12-22 or 12-26).

### T10 · Onboarding — Must
**Files:** `app/onboarding.tsx`, `en.ts`.
- Design `design/v2/Onboarding.html`, spec 04 §1, picks `ONBOARDING_PICKS` (07). Time row → DateTimePickerAndroid time mode. CTA flow per 03 "Onboarding". If T13 isn't done, call a local no-op `syncReminders` import guarded with a TODO.
**Done when:** fresh install (Settings → Reset, or clear Expo Go data) → onboarding → lands on Muhasabah with the chosen items; Skip lands with none.

### T11 · Home dashboard — Must
**Files:** `app/(tabs)/index.tsx`, `src/components/{StreakCard,TodayCard,WeekPrayerGrid,PlanVsDoneCard}.tsx`, `en.ts`.
- Design `design/v2/Home.html`, spec 04 §2. Date line `formatShort(today) + ' · ' + formatHijri(toHijri(today, hijriOffset))`. CTA text: not started / some marked / reviewed. CTA → `router.navigate('/(tabs)/muhasabah')`. Week grid = `useReport(weekRange(today))`.
**Done when:** with demo data (or hand-entered), streak, ring and week totals equal `currentStreak`, `dayProgress`, `buildReport` (add one test that runs these on a fixture and checks the numbers the cards display).

### T12 · Report — Must
**Files:** `app/(tabs)/report.tsx`, `app/report-range.tsx`, `src/store/reportRange.ts` (if T03 didn't), `src/components/{PrayerGrid,StatTile,AzkarStrip}.tsx`, `en.ts`.
- Design `design/v2/Report.html`, `ReportRange.html`; rules "Report ranges" in 03. Range sheet: 4 quick picks + FROM/TO rows opening the date picker (the inline calendar in the design is not needed for V1) + CTA "Show report for N days".
- Month grid: 5 rows × N dots in a horizontal `ScrollView`.
**Done when:** week totals equal the Home week card; custom range 25 Nov – 5 Dec works; › disabled on the current week/month.

### T13 · Reminders (notifications) — Must
**Files:** `src/features/reminders/reminderService.ts`, `app/_layout.tsx` (handler + deep link hook). Call sites in Onboarding (daily, T10) and Settings (manage, T16) are not yours.
- 08 §6 exactly. Nudge: second DAILY trigger 23:00, body "If you haven't yet, take a minute for Muhasabah." Content: title/body from 07 "Strings", `data: { url: '/muhasabah' }`.
- Dev helper: export `scheduleTestReminder(seconds)` (TIME_INTERVAL trigger); manage adds the `__DEV__` Settings row.
**Done when (phone):** reminder set 2 min ahead arrives; tapping it with the app killed opens Muhasabah; turning reminders off → `getAllScheduledNotificationsAsync()` returns [] (log it).

### T14 · App lock — Must (Elias's explicit requirement)
**Files:** `src/features/lock/{lockService.ts,LockGate.tsx,LockScreen.tsx}`, `app/_layout.tsx` (wrap). The Settings toggle is manage's (T16) and calls `enableLock()`.
- 08 §6 + the flow in 02 "App lock flow" (incl. `authInProgress` ref). Privacy cover shows on `inactive` and `background` while `appLock` is on. Lock state lives in a React ref/state in LockGate, never persisted.
- Expo Go note: biometrics work in Expo Go on Android. Face ID on iOS needs a dev build (not needed for the demo).
**Done when (phone):** (test with a temporary `__DEV__` button inside LockScreen's file or a dev route you own, since Settings may not exist yet) fingerprint prompt appears, "Use PIN/pattern" fallback works; with only PIN/pattern set the credential prompt appears; with no screen lock the toggle stays off and shows "Set a screen lock on your phone first"; app switcher shows the cover; no prompt loop after unlock; lock-after 1 min respected.

### T15 · Qada — Must
**Files:** `app/(tabs)/qada.tsx`, `app/qada-add.tsx`, `src/components/QadaRow.tsx`, `en.ts`.
- Design `design/v2/Qada.html`, spec 04 §5, rules "Qada edge cases" in 03. Long-press row → `Alert` "Undo last made up?" → `qadaUndo`. Sub-line for items: `base > 0` → "From earlier · X of Y made up"; else "Missed " + up to 3 short weekday names from `missedDates`.
- Add sheet: target list (5 prayers + items with allowQada), stepper 1–999, CTA "Add N".
**Done when:** Fajr missed yesterday adds 1 to Fajr; "Made up" lowers it; undo restores; base of 6 on Fasting shows "0 of 6 made up"; empty state shows when all 0.

### T16 · Settings — Must
**Files:** `app/settings.tsx`, `src/components/SettingsRow.tsx`, `en.ts`.
- Design `design/v2/Settings.html` (has Reminders + Qada only); add PRIVACY, APPEARANCE, DATA, ABOUT in the same row style. Values: Lock after (Immediately / 1 min / 5 min) and Theme / Arabic size / Week starts / Hijri adjustment open an `Alert` with buttons or a small option sheet; Hijri adjustment shows today's Hijri date live. Qada toggles: every non-deleted deed. ABOUT: version from `expo-constants` (`Constants.expoConfig?.version`) + hadith line.
- Effects per 03 "Settings effects"; export/reset per 03.
**Done when:** each row visibly changes something (theme flips; week start moves the Home grid; Hijri offset moves the Home date; qada toggle adds/removes the deed on Qada; reset returns to onboarding).

**Friday checkpoint:** every tab works end-to-end on the phone with real data. Bugs go into the owning agent's log under Requests.

---

## Saturday 12 Dec — demo data, polish, freeze

### T17 · Demo seed — Must
**Files:** `src/store/demoSeed.ts`, `src/store/__tests__/demoSeed.test.ts`. (The Settings dev row is manage's in T16; the Home long-press is daily's in T11.)
- Exactly 03 "Demo seed contents". Deterministic (`mulberry32(1447)`), relative to `today`.
**Done when:** test asserts `currentStreak === 12`, today has 4 of 5 prayers, `prayerOwed('fajr') ≥ 30`, fasting base 6; one tap gives that state on the phone.

### T18 · Polish pass — Should
Remove `app/dev-components.tsx` and the T05 dev button. Empty states everywhere. Light theme check on every screen. Arabic size applied. a11y labels on all icon buttons. Press feedback (opacity 0.7). `KeyboardAvoidingView` in forms. Long titles `numberOfLines={1}`. 360dp-wide screen check (emulator "Small Phone"). RTL smoke test: temporarily `I18nManager.forceRTL(true)`, reload, check, revert.
**Done when:** checklist above ticked in your log with any leftovers listed.

### T19 · Release build — Must
**Files:** `assets/images/{icon.png,adaptive-icon.png,splash-icon.png}`, `app.json` (icon/adaptiveIcon/splash), `eas.json`.
- Icon: brass 8-point star (05 Motifs polygon) with crescent on `#0E2420`, 1024×1024; adaptive foreground with 66% safe zone; write the SVG to `assets/source/icon.svg`, then `npm i -D @resvg/resvg-js` and a script `scripts/make-icons.mjs` that renders the PNGs (the laptop has no rsvg/ImageMagick).
- Build: `eas build -p android --profile preview` (Elias's account is logged in on the laptop; build runs in the cloud; ~15–30 min queue). Fallback: `npx expo prebuild -p android && npx expo run:android --variant release` (needs JDK 17 + SDK, both present).
**Done when:** APK installed on Elias's phone; lock + reminder + deep link verified in the release build; APK path/URL in your log.

### T20 · README + submission assets — Must
`README.md` (what/why, features, screenshots, tech, how to run, privacy statement: no network, no accounts, data stays on device). Screenshots from the device into `docs/screenshots/`.

**FREEZE Sat 6 PM Kabul.** After that only crash fixes.

## Sunday 13 Dec — demo & submission (no feature work)
Record the 4-min video following the demo story in `docs/01-product-spec.md`, upload, submit before **Mon 9:29 AM Kabul** (aim for Sun evening).

## Cut list (in order, if behind)
1. Gentle nudge reminder (T13 part) 2. Report custom range sheet (keep Week/Month) 3. Reorder in My List 4. Light theme polish 5. Schedule sheet → generic ItemForm schedule picker instead 6. Lock-after delay (lock immediately only).
Never cut: prayers marking, azkar/deeds tracking, Extra + plan, Home streak, Report week, Qada prayers, app lock, nightly reminder.
