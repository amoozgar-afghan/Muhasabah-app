# platform log

Role: `.claude/agents/platform.md`. Newest notes on top in each section.

## Tasks
- [x] T13 Reminders
- [x] T14 App lock
- [ ] T19 Release build (icons done, T19a; EAS build pending)
- [ ] T20 README + submission assets

## Notes
_(T## — what was done, deviations, decisions)_
- T10 (reassigned from daily) — `app/onboarding.tsx`, `src/i18n/en/onboarding.ts`. Single screen, so the design's step dots are omitted. Finish = completeOnboarding, ensurePermission, reminderEnabled = granted, syncReminders, then router.replace('/(tabs)/muhasabah'). Skip runs the same with no presets (name empty). Picker uses the non-deprecated `onValueChange`; the time row is Android-only (Expo Go iOS would need an inline picker, not needed for demo).
- T19a — icons generated and wired. The __DEV__ lock pill moved to bottom-start above the tab bar, 60% opacity.
- T14 — `src/features/lock/{lockService,LockGate,LockScreen}.tsx/ts`, LockGate inside ThemeProvider in `app/_layout.tsx`, strings in `src/i18n/en/lock.ts`. Deviations: LockScreen is an overlay above the children (children stay mounted, hidden from accessibility) so navigation state survives instead of being unmounted. If the phone's screen lock was removed later, unlock disables appLock rather than locking the user out forever. `authInProgress` stays set 600 ms after the prompt closes. manage: Settings toggle = `const r = await enableLock(); if (r.ok) updateSettings({ appLock: true }) else show r.message`.
- T13 — `src/features/reminders/reminderService.ts` (CHANNEL_ID, ensurePermission, syncReminders, scheduleTestReminder, useNotificationDeepLink) + handler/hook in `app/_layout.tsx`. Strings in `src/i18n/en/reminders.ts`. Deviations: nudge honours `settings.nudgeEnabled` and is skipped if reminder time is itself 23:00; tap goes to `/(tabs)/muhasabah` directly; link waits for root navigation state; only the default tap action counts. syncReminders never requests permission (callers call `ensurePermission()` first when the user turns reminders on); it logs the scheduled count in __DEV__.

## Phone checks for Elias
T10 Onboarding (clear Expo Go data or Settings > Reset first):
1. Fresh launch shows onboarding: Arabic line, title, locked "Five daily prayers" card, 8 pick cards (first 3 + Quran on), name field, reminder row at 9:30 PM.
2. Toggle cards: star check appears; CTA text updates ("Continue with N picks").
3. Tap the time button: native time dialog, pick a time, the button updates.
4. Continue: notification permission prompt appears, then you land on Muhasabah with the picked azkar/deeds listed (My List shows them). Enter a name and check Home greeting.
5. Fresh again, Skip: lands on Muhasabah with no azkar/deeds. After either path a reminder is scheduled if permission was granted.
T14 (Android, Expo Go; a __DEV__ pill "DEV: enable lock" at top-start of every screen stands in for Settings until T16; it calls `enableLock()` then saves `appLock`). lockAfterMs defaults to what the store has (change via store/Settings T16; 0 = lock on every return):
1. No screen lock on the phone: tap the pill, it shows "Set a screen lock on your phone first" and stays off.
2. With fingerprint: tap the pill, fingerprint prompt, then pill reads "DEV: disable lock".
3. Press Home, reopen: with lockAfterMs 0 the lock screen + prompt appear; "use PIN/pattern" in the prompt works. With 1 min, a quick return does not lock, a return after >1 min does.
4. Open the app switcher: Muhasabah thumbnail is the plain "Muhasabah is locked" cover.
5. Cancel the prompt: lock screen stays with an Unlock button, no prompt loop; Unlock re-prompts.
6. Only PIN/pattern set (no biometrics): credential prompt appears.
T13 (Expo Go on Android; local scheduled notifications still work in Expo Go on SDK 53+, only remote push does not. If Expo Go misbehaves, use a dev/preview build):
1. Need a call to `syncReminders` / `scheduleTestReminder` from Onboarding/Settings (daily T10, manage T16). Until merged, temporarily call `scheduleTestReminder(120)` from anywhere.
2. Allow the permission prompt. A notification "Time for Muhasabah / Review today and plan tomorrow." arrives ~2 min later, also while app is in foreground (banner).
3. Kill the app, tap the notification: app opens on the Muhasabah tab.
4. Turn reminders off in Settings, check the Metro log: `[reminders] scheduled: 0` (or `getAllScheduledNotificationsAsync()` returns []).
5. Android settings should show a channel "Nightly Muhasabah".

## Dependencies added
- `@resvg/resvg-js` (dev) for `scripts/make-icons.mjs` (renders `assets/source/icon.svg` and `assets/images/{icon,adaptive-icon,splash-icon}.png`). Wired in app.json (icon, android.adaptiveIcon bg #0E2420, expo-splash-screen image + imageWidth 140). The old template `android-icon-*` PNGs and `assets/expo.icon` (iOS) remain unused/untouched.

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
