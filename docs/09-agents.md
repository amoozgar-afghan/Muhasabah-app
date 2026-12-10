# 09 · Agent team: who builds what, in which order

Five Sonnet agents build the app. Each one has a role file in `.claude/agents/<name>.md`, its own git worktree and branch, and **owns** a fixed set of files. Nobody edits another agent's files, so agents can run at the same time without stepping on each other.

| Agent | Role file | Branch / worktree | Tasks (in order) | Owns |
|---|---|---|---|---|
| **core** | `.claude/agents/core.md` | `agent/core` · `../muhasabah-wt/core` | T03 → T17 → QA tests + domain fixes | `src/domain/**`, `src/store/**`, i18n `prayers, status, schedule` |
| **ui** | `.claude/agents/ui.md` | `agent/ui` · `../muhasabah-wt/ui` | T02 → T04 → T18 | `src/theme/**`, base components, `src/i18n/{en.ts,t.ts}`, root + tabs layouts until T04 is merged, i18n `common, tabs, a11y` |
| **daily** | `.claude/agents/daily.md` | `agent/daily` · `../muhasabah-wt/daily` | T05 → T06 → T11 → T12 → T10 | Muhasabah, Home, Report, Onboarding screens + their components, i18n `muhasabah, home, report, onboarding, toast` |
| **manage** | `.claude/agents/manage.md` | `agent/manage` · `../muhasabah-wt/manage` | T07 → T08 → T09 → T15 → T16 | My List, add/edit/schedule sheets, Qada, Settings + their components, i18n `myList, item, qada, settings` |
| **platform** | `.claude/agents/platform.md` | `agent/platform` · `../muhasabah-wt/platform` | T13 → T14 → T19 → T20 | `src/features/**`, root `app/_layout.tsx` after T04, `assets/**`, `app.json`, `eas.json`, `package.json` deps, `README.md`, i18n `lock, reminders` |

The main folder (`~/Projects/Muhasabah App`, branch `main`) is the **integration folder**. No agent works there. Elias runs `npx expo start` there and every agent's finished task lands there by fast-forward merge, so the phone always shows the latest merged app.

## Order (waves)

```
Thu evening   wave 1:  core T03  ║  ui T02                       (parallel)
              wave 2:  ui T04  (needs T02 + T03 merged)
              wave 3:  daily T05 ║ platform T13 ║ manage T07       (start once T04 is merged)
Fri           daily  T06 → T11 → T12 → T10 (T10 after platform T13 is merged)
              manage T08 → T09 → T15 → T16 (T16 after platform T13 + T14 are merged)
              platform T14
              core   T17 (demo seed, early Fri so daily can check Home/Report numbers) → QA
Sat (≤ 6 PM)  ui T18 polish  ║  platform T19 release APK → T20 README  ║  core QA
```
At most 4 agents run at once (wave 3 onward: daily, manage, platform, plus core or ui). If Elias wants fewer windows: run **core then ui** in one window on Thursday, and **daily + manage + platform** on Friday.

"Wait for X" means: `git log main --oneline | grep "T0X"` shows X's commit. If it isn't there yet, the agent does the parts of its task that don't need X, writes `WAITING on TXX` in its log, and stops.

## Ownership rules (the only way parallel work stays safe)
1. Edit only files your role file lists, plus new files inside your own folders. Need a change in someone else's file? Write it under **Requests** in your log (`docs/progress/<you>.md`) and work around it (local helper in your own folder). Elias or the coordinator forwards it.
2. **i18n is split by namespace.** `src/i18n/en.ts` (ui) only imports and merges `src/i18n/en/<namespace>.ts`. Each agent owns its namespace files (table above) and adds keys only there.
3. **Domain/store belong to core.** Screen agents may add pure helpers in a *new* file `src/domain/<agent>-<topic>.ts` (+ test) if core's API lacks something, and note it in Requests so core can absorb it later.
4. **Dependencies:** all runtime deps are already installed (T01). Only platform edits `package.json`. Anyone else who needs a package: Request, don't install.
5. **Shared route registration:** ui registers every route of `docs/08-interfaces.md §7` in the root Stack in T04 so screen agents only create their route files.
6. **Logs, not PROGRESS ticks.** Each agent writes status, decisions, device checks for Elias and requests in `docs/progress/<agent>.md` (its own file → no merge conflicts). `docs/PROGRESS.md` is maintained by Elias/the coordinator (they tick tasks from the logs).

## One-time setup (Elias, in a terminal, ~5 min)
```bash
cd ~/Projects/"Muhasabah App" && bash scripts/agents-setup.sh
```
It creates the 5 worktrees in `~/Projects/muhasabah-wt/` (outside the app folder so Metro, Jest and tsc never see them) and runs `npm ci` in each.

## Launch an agent
One terminal per agent:
```bash
cd ~/Projects/muhasabah-wt/core && claude --model sonnet "You are the core agent. Read .claude/agents/core.md and do your next task."
```
Replace `core` with `ui`, `daily`, `manage` or `platform`. To continue later, start a fresh session with the same line: the agent reads its log and picks the next unchecked task. One task per session keeps context small (fresh session per task is preferred).

## Finishing a task (every agent)
1. `npm run typecheck && npm test && npm run lint` green.
2. Update your log (`docs/progress/<you>.md`): tick, notes, device checks for Elias.
3. `git add -A && git commit -m "T05: Muhasabah obligatory view"`.
4. `bash scripts/agent-merge.sh` → rebases your branch on `main`, re-runs the checks, fast-forwards `main`. If it says main moved, run it again. If the rebase has a conflict in a file you don't own, stop and write it in Requests.
5. Before starting the next task: `git rebase main` (pick up others' work); run `npm ci` if `package.json` changed.

## Using them as Claude Code subagents instead
The role files have subagent frontmatter (`model: sonnet`), so a main Claude session can also call them ("use the core agent to do T03"). Only do that **one at a time** in the same folder; parallel work needs the worktrees above.
