#!/usr/bin/env bash
# Run from an agent worktree after committing a finished task.
# Rebases this branch on main, re-checks, then fast-forwards main (the integration folder).
set -euo pipefail
BR="$(git branch --show-current)"
case "$BR" in agent/*) ;; *) echo "Run this from an agent worktree (branch agent/*), not $BR"; exit 1;; esac
if [ -n "$(git status --porcelain)" ]; then echo "Commit your work first."; exit 1; fi
MAIN="$(git worktree list --porcelain | sed -n '1s/^worktree //p')"
if ! git rebase main; then
  echo "Rebase conflict. Resolve files you own, 'git rebase --continue', rerun. Conflict in a file you don't own: 'git rebase --abort' and write it under Requests in your log."
  exit 1
fi
if ! git diff --quiet "ORIG_HEAD" HEAD -- package.json package-lock.json 2>/dev/null; then npm ci --no-audit --no-fund; fi
npm run typecheck && npm test --silent && npm run lint
if git -C "$MAIN" merge --ff-only "$BR"; then
  echo "Merged $BR into main at $MAIN"
else
  echo "main moved or the integration folder has local changes. Run this script again (if it keeps failing, tell Elias)."
  exit 1
fi
