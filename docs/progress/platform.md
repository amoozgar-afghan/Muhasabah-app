# platform log

Role: `.claude/agents/platform.md`. Newest notes on top in each section.

## Tasks
- [x] T13 Reminders
- [ ] T14 App lock
- [ ] T19 Release build
- [ ] T20 README + submission assets

## Notes
_(T## — what was done, deviations, decisions)_
- T13 — `src/features/reminders/reminderService.ts` (CHANNEL_ID, ensurePermission, syncReminders, scheduleTestReminder, useNotificationDeepLink) + handler/hook in `app/_layout.tsx`. Strings in `src/i18n/en/reminders.ts`. Deviations: nudge honours `settings.nudgeEnabled` and is skipped if reminder time is itself 23:00; tap goes to `/(tabs)/muhasabah` directly; link waits for root navigation state; only the default tap action counts. syncReminders never requests permission (callers call `ensurePermission()` first when the user turns reminders on); it logs the scheduled count in __DEV__.

## Phone checks for Elias
T13 (Expo Go on Android; local scheduled notifications still work in Expo Go on SDK 53+, only remote push does not. If Expo Go misbehaves, use a dev/preview build):
1. Need a call to `syncReminders` / `scheduleTestReminder` from Onboarding/Settings (daily T10, manage T16). Until merged, temporarily call `scheduleTestReminder(120)` from anywhere.
2. Allow the permission prompt. A notification "Time for Muhasabah / Review today and plan tomorrow." arrives ~2 min later, also while app is in foreground (banner).
3. Kill the app, tap the notification: app opens on the Muhasabah tab.
4. Turn reminders off in Settings, check the Metro log: `[reminders] scheduled: 0` (or `getAllScheduledNotificationsAsync()` returns []).
5. Android settings should show a channel "Nightly Muhasabah".

## Requests (to other agents)
_(to: <agent> — what you need and why)_

## Waiting on
