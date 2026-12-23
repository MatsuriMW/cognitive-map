# Contributing to Cognitive Map

Thanks for contributing! This guide documents the repository's public architecture invariants, verification gate, and pull request workflow for both human and AI contributors.

## Source & Build

- `src/*.js` is the single source of truth, bundled to `main.js` via `npm run build` (`esbuild.config.mjs`).
- Do not hand-edit generated `main.js`.

## Architecture & Hard Invariants

1. **Strict 4-layer hierarchy (`test/arch.test.mjs`)**:
   - **L0** (pure utilities & models, 12 files): `constants.js`, `utils.js`, `card-meta.js`, `card-text.js`, `delta.js`, `delta-draft.js`, `delta-rules.js`, `fsrs.js`, `gamify.js`, `i18n.js`, `subjects.js`, `pool-audit.js`.
   - **L1** (services, schedulers, storage): `alpha-log.js`, `anki.js`, `harvest.js`, `inbox.js`, `local-scheduler.js`, `pool.js`, `relay.js`, `scheduler.js`, `tracker.js`, `tutor-llm.js`, `vault-edit.js`.
   - **L2** (UI, views, canvas): all view/component/map modules listed in `LAYERS`.
   - **L3** (entry): `main.js`.
   - Imports must be strictly acyclic, never upward across layers, and never import `main.js`.
   - Every `src/*.js` file must be declared in `LAYERS` and stay `<= 450` lines.
2. **Runtime & global isolation (`test/arch.test.mjs`, `eslint.config.mjs`)**:
   - Zero Node.js built-in or `electron` imports anywhere in `src/*.js`.
   - L0 forbids `obsidian`, `@codemirror/*`, and browser DOM globals (`window`, `document`, `HTMLElement`, `NodeFilter`, `ResizeObserver`, `Worker`, `requestAnimationFrame`, `getComputedStyle`, `createFragment`).
   - L1 forbids `@codemirror/*`.
3. **Obsidian DOM & path hygiene (`eslint.config.mjs`)**:
   - Avoid raw `innerHTML` / `outerHTML` assignment and `insertAdjacentHTML()`; use Obsidian DOM helpers.
   - Never hardcode `.obsidian` paths; use `vault.configDir` or `manifest.dir`.
4. **Cross-file parity (`test/arch.test.mjs`)**:
   - `STR.zh` and `STR.en` in `src/i18n.js` must have identical keys with zero unused keys.
   - Keep all referenced `--cw-*` CSS custom properties and explicit button overrides declared in `styles.css`.
   - Keep `manifest.json`, `package.json`, and `versions.json` version-synced.
5. **Privacy & credentials**:
   - Do not commit personal paths, private vault names, or hardcoded tokens.
   - Sync/Upstash tokens belong only in runtime plugin `data.json`.

## Local Verification

Run the full check before marking a PR ready:

```sh
npm run check
```

(`npm run lint && npm test && npm run build && node --check main.js`)

## Pull Request Workflow

- Open single-topic, structurally complete PRs against `main` (for larger iterations or UX refactors, complete the cohesive design, clean up superseded paths, and verify on one feature branch rather than splitting half-finished work for a smaller diff; use `gh pr create --draft` before local checks pass, then `gh pr ready`).
- Summarize the intent contract, scope, and exact verification commands in the PR body.
- Address review feedback with follow-up commits on the same branch (briefly explain any unaddressed suggestion). Do not push directly to `main` or self-merge without explicit approval.
