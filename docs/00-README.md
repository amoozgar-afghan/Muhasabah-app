# Muhasabah — plan & docs index

| File | What it is | Who reads it |
|---|---|---|
| `../AGENTS.md` | Rules + definition of done for coding agents | every agent, every task |
| `../CLAUDE.md` | Points Claude Code to AGENTS.md | auto-loaded |
| `01-product-spec.md` | Principles, features, demo story | everyone |
| `02-architecture.md` | Stack, folders, lock & reminder flows | agents |
| `03-data-model.md` | Types, store actions, business rules | agents |
| `04-screens-ux.md` | Per-screen spec mapped to design files | agents, Elias when redesigning |
| `05-design-tokens.md` | Colors, type, radius, motifs, components | agents |
| `06-tasks.md` | Ordered tasks T01–T20 by day, cut list | Elias (dispatch), agents |
| `07-presets.md` | Azkar & deed preset content (proof-read Arabic) | agents, Elias |
| `08-interfaces.md` | Exact contracts: versions, function signatures, component props, routes | every agent, every task |
| `09-agents.md` | The 5-agent team: roles, file ownership, order, worktrees, launch + merge | Elias, every agent |
| `progress/<agent>.md` | Each agent's log: ticks, notes, phone checks, requests | agents write, Elias reads |
| `PROGRESS.md` | Live checklist, decisions, questions, bugs | agents write, Elias reads |
| `../design/v2/*.html` | Draft 2 screen references (from the design canvas) | agents |

## How Elias runs the build
**Current way: 5 parallel agents, see `docs/09-agents.md`.** The steps below are the older one-session-at-a-time way and still work.

1. Open Claude Code (Sonnet) in this folder.
2. Prompt: `Do task T01 from docs/06-tasks.md. Follow AGENTS.md.`
3. When it finishes: run it on the phone (`npx expo start`), glance at PROGRESS.md, then next task in a **fresh session**.
4. T02 and T03 can run in parallel in two sessions (different folders of the code). Everything else in order.
5. Redesigning a page later: update the design canvas or `design/v2/<Screen>.html` + the screen's section in `04-screens-ux.md`, then ask an agent to "restyle screen X to match design/v2/X.html; do not change domain/store code".
