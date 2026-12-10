#!/usr/bin/env bash
# One-time: create a git worktree + branch per agent, outside the app folder, and install deps.
set -euo pipefail
MAIN="$(git rev-parse --show-toplevel)"
WT_ROOT="$(dirname "$MAIN")/muhasabah-wt"
AGENTS=(${@:-core ui daily manage platform})
cd "$MAIN"
if [ -n "$(git status --porcelain)" ]; then
  echo "Commit or stash changes in $MAIN first."; exit 1
fi
mkdir -p "$WT_ROOT"
for a in "${AGENTS[@]}"; do
  dir="$WT_ROOT/$a"
  if [ -d "$dir" ]; then echo "= $a exists ($dir)"; continue; fi
  if git show-ref --verify --quiet "refs/heads/agent/$a"; then
    git worktree add "$dir" "agent/$a"
  else
    git worktree add -b "agent/$a" "$dir" main
  fi
  (cd "$dir" && npm ci --no-audit --no-fund)
  echo "+ $a ready: $dir"
done
git worktree list
