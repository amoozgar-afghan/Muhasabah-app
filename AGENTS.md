# AGENTS.md — instructions for coding agents

You are building **Muhasabah**, a private, offline React Native (Expo) app for nightly Islamic self-accountability. The owner is **Elias** (software engineer: React, Vue, Laravel, Flutter). Hackathon deadline is hard: **Mon 14 Dec 9:29 AM Kabul**; feature freeze **Sat 12 Dec 6 PM Kabul**.

## Read before any task
1. `docs/06-tasks.md` — find your task (e.g. T05). Do **only** that task.
2. `docs/PROGRESS.md` — what is done, known bugs, decisions made by earlier agents.
3. The docs your task references. Always skim:
   - `docs/01-product-spec.md` (principles + features)
   - `docs/02-architecture.md` (stack, folders, rules)
   - `docs/03-data-model.md` (types, store actions, business rules)
   - `docs/04-screens-ux.md` (per-screen spec)
   - `docs/05-design-tokens.md` (colors, type, motifs)
   - `docs/07-presets.md` (azkar/deed content)
   - `docs/08-interfaces.md` (**exact** file names, exports, signatures, props, versions: implement these, don't invent new ones)
4. Screen designs: `design/v2/<Screen>.html` (read the markup: inline styles are the spec, `{{...}}` are bindings, the `<script>` at the bottom holds sample data; they do not render standalone, the live canvas is https://claude.ai/artifact/7bewvNEYnRtxyqCTZv7U7Q). These are **references, not pixel specs**, and pages will be refined later.

## Non-negotiable rules
- **Stack is fixed:** Expo (latest SDK) + Expo Router + TypeScript strict + Zustand/AsyncStorage + date-fns + react-native-svg. No new dependency without a clear need; if you add one, use `npx expo install` and note it in `docs/PROGRESS.md`.
- **Check current docs** (Context7 / docs.expo.dev) before using any library API, especially `expo-local-authentication`, `expo-notifications`, `expo-router`. Do not code from memory.
- **No backend, no network, no analytics, no accounts.** All data stays on the device.
- **No counters / gamification.** "Times per day" = occasions, not repetitions. No points, badges or confetti.
- **No Save button in Muhasabah.** Every tap autosaves. Forms (add/edit item, settings sheets) may have Save.
- **Screens are thin.** Business rules live in `src/domain/*` (pure, tested). Components read via selectors and mutate via store actions only.
- **Dates are `DateKey` strings** (`YYYY-MM-DD`, local). Use helpers in `src/domain/dates.ts`. Never `new Date().toISOString().slice(0,10)` (that's UTC and wrong in Kabul at night).
- **No hex colors in components.** Use `useTheme()` tokens. Dark is default; light must not break.
- **All user-facing strings in `src/i18n/en.ts`** via `t('key')`. Use `start/end` margins/paddings (RTL-ready). Arabic text: Amiri font, `writingDirection: 'rtl'`.
- **Accessibility:** touch targets ≥ 44, labels on icon-only buttons, status never shown by color alone.
- **Do not copy** `Islamic App design.webp` (third-party Dribbble shot). Use Draft 2 only.
- Don't touch files outside your task's scope except to fix something that blocks it (note it in PROGRESS).

## Definition of done (every task)
1. `npm run typecheck` passes.
2. `npm test` passes (add tests for any new domain function).
3. `npm run lint` has no errors.
4. The task's "Done when" in `docs/06-tasks.md` is met. If it needs a real device (lock, notifications), say exactly what Elias should check.
5. Update `docs/PROGRESS.md`: tick the task, add a 1–3 line note (decisions, deviations, known issues, new deps).
6. Commit: `git add -A && git commit -m "T05: Muhasabah obligatory view"` (one commit per task, more if large).

## When unsure
- Spec gap that doesn't change the product → choose the simplest reasonable option, write it under "Decisions" in PROGRESS.md.
- Anything that changes what the user sees in a big way, the data model, or the stack → stop and write the question under "Questions for Elias" in PROGRESS.md, then continue with the rest of the task.
- If you're running out of time on a task, ship the Must parts, list leftovers in PROGRESS.md.

## Commands
```
npx expo start            # dev server (scan QR in Expo Go on Android)
npm run typecheck
npm test
npm run lint
```

## Folder map (target)
```
app/            routes (Expo Router)          src/theme/       tokens, ThemeProvider
src/components/ shared UI                     src/domain/      pure logic + __tests__
src/store/      Zustand store, selectors      src/features/    lock/, reminders/
src/i18n/       strings                       docs/            specs (read-only unless noted)
design/v2/      HTML design references        docs/PROGRESS.md  (agents write here)
```
