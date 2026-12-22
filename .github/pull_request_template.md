## Summary / Intent Contract

- What problem does this change solve and what is the intended behavioral contract?
- Keep changes minimal and scoped to the root cause.

## Architecture & Invariants (`CONTRIBUTING.md`)

- [ ] Edited `src/*.js` only (no hand-edited `main.js`)
- [ ] Respects `LAYERS` (acyclic, no upward imports, `<= 450` lines per file)
- [ ] No Node/Electron imports; L0 free of DOM/Obsidian/`@codemirror/*`; L1 free of `@codemirror/*`
- [ ] No raw `innerHTML`/`outerHTML`/`insertAdjacentHTML` or hardcoded `.obsidian` paths
- [ ] `STR.zh`/`STR.en`, `--cw-*` CSS variables, and `manifest.json`/`package.json`/`versions.json` stay synced (if touched)
- [ ] No personal paths, private vault names, or tokens committed

## Verification

- [ ] `npm run check`

## Risk / Notes

- Any edge cases, follow-ups, or unverified platform behavior.
