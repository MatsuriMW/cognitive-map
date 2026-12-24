---
name: verify
description: Diff-routed verification loop for Cognitive Map (card-walk) with ESLint, arch lint, targeted tests, oxlint, build syntax check, and artifact budgets.
---

# Cognitive Map (`card-walk`) Verify Skill

Run the project verification runner:

```sh
# Fast diff-routed verification (unions main...HEAD + worktree on feature branches)
npm run verify:fast

# Only inspect uncommitted worktree changes
node scripts/verify-loop.mjs --mode fast --worktree-only

# Full PR/release gate (matches .github/workflows/ci.yml `npm run check` + oxlint + git diff --check)
npm run verify:full
```

## Notes

- Logs and `summary.json` (including `metrics.artifactBudget` for `main.js` and `styles.css`) are written under the system temp dir (`card-walk-verify-*`, pruned to the newest 10 runs).
- Unmapped `src/` changes (including mixed commits) automatically trigger Layer C fallback (`npm run lint` + `test/arch.test.mjs` + `test/lint-guard.test.mjs`).
- `npm run build:sync` and `obsidian vault=<Vault名> dev:errors` remain separate explicit host-reload actions; always back up `fsrs-state.json` and `data.json` before touching a production vault.
