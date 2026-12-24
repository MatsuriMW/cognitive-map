import test from "node:test";
import assert from "node:assert/strict";
import { ESLint } from "eslint";

const PROBE_GLOBALS = Object.fromEntries(
    ["app", "plugin", "poolService", "el", "it", "file", "trimSlashes", "dir", "p", "s", "restore", "d", "lineNo"]
        .map((k) => [k, "readonly"]),
);
const eslint = new ESLint({
    overrideConfigFile: "eslint.config.mjs",
    overrideConfig: [{ files: ["src/**/*.js"], languageOptions: { globals: PROBE_GLOBALS } }],
});

async function lintSrc(code, filePath = "src/sample.js") {
    const [result] = await eslint.lintText(code, { filePath });
    return result.messages;
}

function assertViolation(messages, expectedRuleId, msgSubstr) {
    const hit = messages.find((m) => m.ruleId === expectedRuleId && (!msgSubstr || m.message.includes(msgSubstr)));
    assert.ok(
        hit,
        `Expected ${expectedRuleId}${msgSubstr ? ` matching "${msgSubstr}"` : ""}, got: ${JSON.stringify(messages)}`,
    );
}

test("ESLint base guardrails block unsafe DOM, hardcoded .obsidian, console.log, and fake undo stubs", async () => {
    assertViolation(await lintSrc("el.innerHTML = '<b>x</b>';"), "no-restricted-syntax", "innerHTML");
    assertViolation(await lintSrc("el.outerHTML = '<b>x</b>';"), "no-restricted-syntax", "innerHTML");
    assertViolation(await lintSrc("el.insertAdjacentHTML('beforeend', 'x');"), "no-restricted-syntax", "insertAdjacentHTML");
    assertViolation(await lintSrc("export const pth = '.obsidian/plugins';"), "no-restricted-syntax", ".obsidian");
    assertViolation(await lintSrc("export const pth = `${dir}/.obsidian/plugins`;"), "no-restricted-syntax", ".obsidian");
    assertViolation(await lintSrc("console.log('debug', dir);"), "no-console");
    assertViolation(await lintSrc("export const op = { undo: async () => false };"), "no-restricted-syntax", "undo");
    assertViolation(await lintSrc("export const op = { undo: () => { return false; } };"), "no-restricted-syntax", "undo");
});

test("ESLint scoped guardrails block direct violations and bypass variants outside owner modules", async () => {
    // 1. Direct & bypass probes of external plugins
    assertViolation(await lintSrc("export const ad = app.plugins.plugins['agent-deck'];"), "no-restricted-syntax", "src/host/bridges.js");
    assertViolation(await lintSrc("export const ad = plugin?.app?.plugins?.plugins?.['agent-deck'];"), "no-restricted-syntax", "src/host/bridges.js");
    assertViolation(await lintSrc("export const pl = app.plugins['plugins'];"), "no-restricted-syntax", "src/host/bridges.js");
    assertViolation(await lintSrc("const { plugins } = app.plugins; void plugins;"), "no-restricted-syntax", "src/host/bridges.js");

    // 2. Cognitive Delta lifecycle log filenames (string literal + template literal)
    for (const name of ["_dismissed.md", "_promoted.md", "_helped.md", "_retired.md"]) {
        assertViolation(await lintSrc(`export const lp = "Card Inbox/${name}";`), "no-restricted-syntax", "src/host/alpha-log.js");
        assertViolation(await lintSrc(`export const lp = \`\${dir}/${name}\`;`), "no-restricted-syntax", "src/host/alpha-log.js");
    }

    // 3. Raw inboxFolder slash trimming
    assertViolation(await lintSrc("export const box = trimSlashes(p.settings.inboxFolder || '');"), "no-restricted-syntax", "getInboxDir");
    assertViolation(await lintSrc("export const box = trimSlashes(s?.inboxFolder);"), "no-restricted-syntax", "getInboxDir");

    // 4. Raw 1-based / 0-based file.path#L template locators
    assertViolation(await lintSrc("export const ref = `${it.file.path}#L${it.line}`;"), "no-restricted-syntax", "itemSrcRef");
    assertViolation(await lintSrc("export const ref = `${file.path}#L${lineNo}`;"), "no-restricted-syntax", "itemSrcRef");

    // 5. Direct poolService.cache mutation outside vault-edit.js / main.js
    assertViolation(await lintSrc("plugin.poolService.cache = null;"), "no-restricted-syntax", "invalidateVaultCaches");
    assertViolation(await lintSrc("poolService.cache = null;"), "no-restricted-syntax", "invalidateVaultCaches");

    // 6. L0 purity against DOM/browser globals
    assertViolation(await lintSrc("export const k = window.location.href;", "src/core/item-ref.js"), "no-restricted-globals");
    assertViolation(await lintSrc("export const k = document.body;", "src/core/item-ref.js"), "no-restricted-globals");

    // 7. Direct AudioFX access outside audio-fx / fx / sound-controller
    assertViolation(await lintSrc("export const play = () => AudioFX.up(0.2);"), "no-restricted-syntax", "sound-controller.js");
});

test("ESLint allowlists grant each owner module ONLY its own boundary and reject other violations", async () => {
    assert.deepEqual(await lintSrc("export const ad = plugin?.app?.plugins?.plugins?.['agent-deck'];", "src/host/bridges.js"), []);
    assertViolation(await lintSrc("export const lp = '_dismissed.md';", "src/host/bridges.js"), "no-restricted-syntax", "src/host/alpha-log.js");
    assertViolation(await lintSrc("el.innerHTML = '';", "src/host/bridges.js"), "no-restricted-syntax", "innerHTML");

    assert.deepEqual(await lintSrc("export const lp = `${dir}/_promoted.md`;", "src/host/alpha-log.js"), []);
    assertViolation(await lintSrc("export const ad = app.plugins.plugins['x'];", "src/host/alpha-log.js"), "no-restricted-syntax", "src/host/bridges.js");

    assert.deepEqual(await lintSrc("export const box = trimSlashes(p.settings.inboxFolder || '');", "src/core/item-ref.js"), []);
    assert.deepEqual(await lintSrc("export const ref = `${it.file.path}#L${(it.line ?? 0) + 1}`;", "src/core/item-ref.js"), []);
    assertViolation(await lintSrc("plugin.poolService.cache = null;", "src/core/item-ref.js"), "no-restricted-syntax", "invalidateVaultCaches");

    assert.deepEqual(await lintSrc("plugin.poolService.cache = null;", "src/host/vault-edit.js"), []);
    assertViolation(await lintSrc("export const op = { undo: async () => false };", "src/host/vault-edit.js"), "no-restricted-syntax", "undo");

    assert.deepEqual(await lintSrc("export const play = (AudioFX) => AudioFX.up(0.2);", "src/ui/sound-controller.js"), []);
});

test("ESLint clean negative controls allow sanctioned patterns without false positives", async () => {
    const cleanCode = [
        "console.warn('[card-walk] ok');",
        "console.error('[card-walk] err');",
        "export const cached = plugin.poolService.cache;",
        "export const label = d.file.basename + '#L' + (d.line + 1);",
        "export const op = { undo: async () => { await restore(); return true; } };",
    ].join("\n");
    assert.deepEqual(await lintSrc(cleanCode), []);
});

test("ESLint CRLF guard blocks bare .split('\\n') / .split(/\\n/) while allowing CRLF-safe splits", async () => {
    for (const bad of [
        'export const a = s.split("\\n");',
        "export const a = s.split('\\n');",
        "export const a = s.split(/\\n/);",
        "export const a = s.split(/\\n/g);",
        'export const a = s?.split("\\n");',
        'export const a = s["split"]("\\n");',
        'export const a = s.split("\\n", 1);',
    ]) {
        assertViolation(await lintSrc(bad), "no-restricted-syntax", "splitLines");
    }
    for (const good of [
        "export const a = s.split(/\\r?\\n/);",
        "export const a = s.split(/\\n{2,}/);",
        'export const a = s.split(",");',
    ]) {
        assert.deepEqual(await lintSrc(good), [], good);
    }
});
