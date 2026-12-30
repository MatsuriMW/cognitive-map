import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import eslintConfig from "../eslint.config.mjs";
import { STR } from "../src/i18n/i18n.js";
import {
    LAYER_PLACEMENT_HINTS,
    LEGACY_GENERIC_FILES,
    checkDirectiveComments,
    checkGenericFilenameRatchet,
    checkLayersAndCycles,
    runArchLint,
} from "../scripts/lint-arch.mjs";

const SRC_DIR = path.resolve("src");

function readSrcFiles(dir = SRC_DIR, base = dir, out = []) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        const abs = path.join(dir, ent.name);
        if (ent.isDirectory()) readSrcFiles(abs, base, out);
        else if (ent.name.endsWith(".js")) out.push(path.relative(base, abs).replace(/\\/g, "/"));
    }
    return out.sort();
}

test("path-derived lint-arch passes cleanly on the real src/ tree", () => {
    const res = runArchLint();
    assert.equal(res.ok, true, res.errors.join("\n"));
    assert.ok(res.fileCount >= 60);
});

test("lint-arch blocks stray root files, layer leaks, cycles, and unreasoned suppressions", () => {
    const layerErrs = checkLayersAndCycles({
        "stray.js": "export const x = 1;\n",
        "core/bad.js": 'import { y } from "../host/h.js";\nexport const x = y;\n',
        "host/h.js": 'import { x } from "../core/bad.js";\nexport const y = x;\n',
        "main.js": "export default {};\n",
    });
    assert.ok(layerErrs.some((e) => e.includes("Unlayered path: src/stray.js")));
    assert.ok(layerErrs.some((e) => e.includes("Layer violation: src/core/bad.js")));
    assert.ok(layerErrs.some((e) => e.includes("Circular dependency")));

    const dirErrs = checkDirectiveComments({
        "core/bad.js": "// eslint-disable-next-line no-undef\n// @ts-ignore\n// @ts-expect-error\nexport const a = 1;\n",
        "core/good.js": "// eslint-disable-next-line no-undef -- ambient\n// @ts-expect-error -- stub\nexport const b = 1;\n",
        "core/safe.js": 'export const s = "// eslint-disable-next-line foo // @ts-ignore";\n',
    });
    assert.equal(dirErrs.length, 3, dirErrs.join("; "));

    const astOnlyErrs = checkLayersAndCycles({
        "core/safe.js": 'export const note = "import { bad } from \'../host/bad.js\';";\n// export { x } from "../ui/leak.js";\n',
        "core/broken.js": "export const broken = (\n",
        "main.js": "export default {};\n",
    });
    assert.ok(!astOnlyErrs.some((e) => e.includes("core/safe.js")), astOnlyErrs.join("; "));
    assert.ok(astOnlyErrs.some((e) => e.includes("Syntax parse error in src/core/broken.js")), astOnlyErrs.join("; "));
});

test("lint-arch generic filename ratchet enforces hints, allows domain subdirs, and flags stale entries", () => {
    for (const hintDir of Object.keys(LAYER_PLACEMENT_HINTS)) {
        assert.ok(fs.existsSync(path.resolve(hintDir)), `LAYER_PLACEMENT_HINTS dir must exist: ${hintDir}`);
    }

    const hintDirs = Object.keys(LAYER_PLACEMENT_HINTS);
    const blockedErrs = checkGenericFilenameRatchet({
        "core/utils.js": "",
        "core/helpers.js": "",
        "ui/common.js": "",
        "core/service.js": "",
        "host/anki/service.js": "",
        "core/date-helpers.js": "",
    });
    assert.equal(blockedErrs.length, 3, blockedErrs.join("\n"));
    for (const bad of ["src/core/helpers.js", "src/ui/common.js", "src/core/service.js"]) {
        const hit = blockedErrs.find((e) => e.includes(bad));
        assert.ok(hit, `Expected error for ${bad}, got:\n${blockedErrs.join("\n")}`);
        for (const dir of hintDirs) {
            assert.ok(hit.includes(dir), `Error for ${bad} must include hint dir ${dir}: ${hit}`);
        }
    }
    assert.ok(!blockedErrs.some((e) => e.includes("core/utils.js")));
    assert.ok(!blockedErrs.some((e) => e.includes("host/anki/service.js")));
    assert.ok(!blockedErrs.some((e) => e.includes("core/date-helpers.js")));

    const staleErrs = checkGenericFilenameRatchet({ "core/date-helpers.js": "" }, LEGACY_GENERIC_FILES);
    assert.ok(staleErrs.some((e) => e.includes("stale entry") && e.includes("src/core/utils.js")), staleErrs.join("\n"));

    const bypassErrs = checkGenericFilenameRatchet({
        "./core/utils.js": "",
        "./core/service.js": "",
        "core//service.js": "",
    });
    assert.equal(bypassErrs.length, 1, bypassErrs.join("\n"));
    assert.ok(bypassErrs[0].includes("src/core/service.js"), bypassErrs[0]);

    const unlayeredErrs = checkLayersAndCycles({ "stray.js": "export const x = 1;\n" });
    for (const dir of hintDirs) {
        assert.ok(unlayeredErrs[0].includes(dir), `Unlayered error must include hint dir ${dir}: ${unlayeredErrs[0]}`);
    }
});

test("STR.zh and STR.en have identical keys and zero unused i18n keys", () => {
    const zhKeys = new Set(Object.keys(STR.zh));
    const enKeys = new Set(Object.keys(STR.en));
    assert.deepEqual([...zhKeys].filter((k) => !enKeys.has(k)), []);
    assert.deepEqual([...enKeys].filter((k) => !zhKeys.has(k)), []);

    const i18nBody = fs.readFileSync(path.join(SRC_DIR, "i18n/i18n.js"), "utf8").split("export function initI18n")[1] || "";
    const corpus = [
        i18nBody,
        ...readSrcFiles()
            .filter((f) => !f.startsWith("i18n/"))
            .map((f) => fs.readFileSync(path.join(SRC_DIR, f), "utf8")),
    ].join("\n");
    const dynamic = new Set(["ease1", "ease2", "ease3", "ease4", "r7", "r30", "rAll"]);
    const unused = [...zhKeys].filter((k) => !dynamic.has(k) && !corpus.includes(`"${k}"`));
    assert.deepEqual(unused, []);
});

test("styles.css declares all referenced --cw-* custom properties and preserves Obsidian button overrides", () => {
    const css = fs.readFileSync(path.resolve("styles.css"), "utf8");
    const declared = new Set([...css.matchAll(/(--cw-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
    const referenced = [...css.matchAll(/var\(\s*(--cw-[a-z0-9-]+)/gi)].map((m) => m[1]);
    const undef = [...new Set(referenced.filter((v) => !declared.has(v)))];
    assert.deepEqual(undef, [], `Undefined --cw-* CSS variables: ${undef.join(", ")}`);

    const mapCss = css.split("/* Cognitive map */")[1] || "";
    const mapDecl = new Set([...mapCss.matchAll(/(--cw-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
    const mapRef = [...mapCss.matchAll(/var\(\s*(--cw-[a-z0-9-]+)/gi)].map((m) => m[1]).filter((v) => !v.startsWith("--cw-card") || mapCss.includes(v));
    const mapUndef = [...new Set(mapRef.filter((v) => !mapDecl.has(v)))];
    assert.deepEqual(mapUndef, [], `Undefined --cw-* CSS variables in Cognitive Map: ${mapUndef.join(", ")}`);

    for (const sel of [".cw-view .cw-actions button.mod-cta", ".cw-view button.cw-src-link", ".cw-view button.cw-harvest-parent"]) {
        assert.ok(css.includes(sel), `styles.css must keep explicit override for ${sel}`);
    }
});

test("manifest.json, package.json, and versions.json stay version-synced", () => {
    const manifest = JSON.parse(fs.readFileSync(path.resolve("manifest.json"), "utf8"));
    const pkg = JSON.parse(fs.readFileSync(path.resolve("package.json"), "utf8"));
    const versions = JSON.parse(fs.readFileSync(path.resolve("versions.json"), "utf8"));
    assert.equal(manifest.version, pkg.version);
    assert.equal(versions[manifest.version], manifest.minAppVersion);
});

test("manifest.json and styles.css satisfy Obsidian community plugin review rules", () => {
    const manifest = JSON.parse(fs.readFileSync(path.resolve("manifest.json"), "utf8"));
    assert.ok(!/\bobsidian\b/i.test(manifest.description), `manifest.json description must not mention Obsidian: ${manifest.description}`);
    assert.ok(
        !manifest.description.toLowerCase().startsWith(manifest.name.toLowerCase()),
        `manifest.json description must not start with plugin name "${manifest.name}": ${manifest.description}`
    );
    const css = fs.readFileSync(path.resolve("styles.css"), "utf8");
    assert.ok(!css.includes(":has("), "styles.css must not use :has() selector");
});

test("eslint L0 no-restricted-globals uses path globs for src/core and src/i18n", () => {
    const l0RuleBlock = eslintConfig.find((entry) => entry.rules?.["no-restricted-globals"]);
    assert.ok(l0RuleBlock, "eslint.config.mjs must define an L0 no-restricted-globals override");
    assert.deepEqual([...l0RuleBlock.files].sort(), ["src/core/**/*.js", "src/i18n/**/*.js"]);
});

test("docs architectural SVGs are valid XML documents without Z(S, reps) formula regression", () => {
    const expectedSvgs = [
        "cognitive-map-architecture.svg",
        "cognitive-map-architecture-en.svg",
        "cognitive-map-dsr-anatomy.svg",
        "cognitive-map-dsr-anatomy-en.svg",
        "cognitive-map-pillar-dynamics.svg",
        "cognitive-map-pillar-dynamics-en.svg",
        "cognitive-map-pillar-tiers.svg",
        "cognitive-map-pillar-tiers-en.svg",
    ];
    const docsDir = path.resolve("docs");
    const actualSvgs = fs.readdirSync(docsDir).filter((f) => f.endsWith(".svg")).sort();
    assert.deepEqual(actualSvgs, [...expectedSvgs].sort());
    for (const file of expectedSvgs) {
        const raw = fs.readFileSync(path.join(docsDir, file), "utf8").trim();
        assert.ok(raw.startsWith("<svg"), `${file} must start with <svg`);
        assert.ok(raw.endsWith("</svg>"), `${file} must end with </svg>`);
        assert.equal((raw.match(/<svg\b/g) || []).length, (raw.match(/<\/svg>/g) || []).length, `${file} has unbalanced <svg> tags`);
        assert.ok(!/Z\s*\(\s*S\s*,\s*reps\s*\)/.test(raw), `${file} contains deprecated Z(S, reps) formula`);
    }
});
