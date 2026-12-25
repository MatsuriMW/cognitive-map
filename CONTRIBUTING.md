# Contributing to Cognitive Map

Thanks for contributing! This guide documents the repository's public architecture invariants, verification gate, and pull request workflow for both human and AI contributors.

## Source & Build

- `src/` (`src/core/`, `src/i18n/`, `src/host/`, `src/ui/`, `src/main.js`) is the single source of truth, bundled to `main.js` via `npm run build` (`esbuild.config.mjs`).
- Do not hand-edit generated `main.js`.

## Architecture & Hard Invariants

1. **Path-derived 4-layer hierarchy (`scripts/lint-arch.mjs`)**:
   - **L0** (pure utilities, models & i18n, 21 files): `src/core/` (18) and `src/i18n/` (3).
   - **L1** (services, schedulers, storage, 16 files): `src/host/`.
   - **L2** (UI, views, canvas, 32 files): `src/ui/`.
   - **L3** (entry, 1 file): `src/main.js`.
   - Imports must be strictly acyclic, never upward across layers, and never import `src/main.js`.
   - Layers are derived directly from directory paths (no manual `LAYERS` map); every `src/**/*.js` file must live in one of the four layers and stay `<= 520` lines.
2. **Runtime & global isolation (`scripts/lint-arch.mjs`, `eslint.config.mjs`)**:
   - Zero Node.js built-in or `electron` imports anywhere in `src/**/*.js`.
   - L0 (`src/core/**/*.js`, `src/i18n/**/*.js`) forbids `obsidian`, `@codemirror/*`, and browser DOM globals (`window`, `document`, `HTMLElement`, `NodeFilter`, `ResizeObserver`, `Worker`, `requestAnimationFrame`, `getComputedStyle`, `createFragment`).
   - L1 (`src/host/**/*.js`) forbids `@codemirror/*`.
3. **Obsidian DOM & path hygiene (`eslint.config.mjs`)**:
   - Avoid raw `innerHTML` / `outerHTML` assignment and `insertAdjacentHTML()`; use Obsidian DOM helpers.
   - Never hardcode `.obsidian` paths; use `vault.configDir` or `manifest.dir`.
4. **Cross-file parity (`test/arch.test.mjs`)**:
   - `STR.zh` (`src/i18n/i18n-zh.js`) and `STR.en` (`src/i18n/i18n-en.js`) must have identical keys with zero unused keys (dynamic key whitelist in `test/arch.test.mjs`: `ease1`–`ease4`, `r7`, `r30`, `rAll`).
   - Keep all referenced `--cw-*` CSS custom properties and explicit button overrides declared in `styles.css`.
   - Keep `manifest.json`, `package.json`, `versions.json`, and `package-lock.json` version-synced.
5. **Privacy & credentials**:
   - Do not commit personal paths, private vault names, or hardcoded tokens.
   - Sync/Upstash tokens belong only in runtime plugin `data.json`.

## Local Verification

Run the full check before marking a PR ready (CI in `.github/workflows/ci.yml` runs on Node 22 across `ubuntu-latest` and `windows-latest`):

```sh
npm run check
```

(`npm run lint && npm test && npm run build && node --check main.js`; or use diff-routed `npm run verify:fast` / `npm run verify:full` via `scripts/verify-loop.mjs`.)

If you enable `lefthook.yml`, local hooks run automatically:
- `pre-commit`: `eslint` on staged files, `git diff --cached --check`, and `gitleaks protect --staged --no-banner`.
- `pre-push`: `npm run lint && npm test`.

## Pull Request Workflow

- Open single-topic, structurally complete PRs against `main` (for larger iterations or UX refactors, complete the cohesive design, clean up superseded paths, and verify on one feature branch rather than splitting half-finished work for a smaller diff; use `gh pr create --draft` before local checks pass, then `gh pr ready`).
- Summarize the intent contract, scope, and exact verification commands in the PR body.
- Address review feedback with follow-up commits on the same branch (briefly explain any unaddressed suggestion). Do not push directly to `main` or self-merge without explicit approval.
