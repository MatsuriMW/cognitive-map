import test from "node:test";
import assert from "node:assert/strict";
import { auditPool } from "../src/core/pool-audit.js";
import { annotateMapTopology, canonicalBridgeId, pickRedTeamBundle } from "../src/core/pool-topology.js";
import { pickWalkRedTeamCards } from "../src/ui/redteam-tutor.js";
import { buildRedTeamClipboardPrompt, buildRedTeamSystemPrompt } from "../src/host/tutor-llm.js";

test("canonicalBridgeId orders keys deterministically and ignores self-pairs", () => {
    assert.equal(canonicalBridgeId("b:Z.md#1", "b:A.md#2"), "b:A.md#2|b:Z.md#1");
    assert.equal(canonicalBridgeId("b:A.md#2", "b:Z.md#1"), "b:A.md#2|b:Z.md#1");
    assert.equal(canonicalBridgeId("b:A.md#2", "b:A.md#2"), "");
});

test("pickRedTeamBundle prefers cross-district mature check/correction cards and skips empty shells", () => {
    const mk = (path, text, links, typeTag, rec) => ({
        it: { file: { path, basename: path.split("/").pop().replace(/\.md$/, "") }, line: 0, text, kind: "card", links, typeTag },
        noteKey: `b:${path}#1`,
        subject: path.split("/")[0],
        records: rec ? [rec] : [],
    });
    const map = auditPool([
        mk("Arch/A.md", "- [[HTTP]] idempotent design #ct/term #card", ["http"], "#ct/term", { s: 15, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 15 }),
        mk("API/B.md", "- [[HTTP]] PUT replaces whole resource #ct/check #card", ["http"], "#ct/check", { s: 45, reps: 4, d: 4, q: 2, due: 1000, last: 500, ivl: 45 }),
        mk("API/C.md", "- [[HTTP]] #card", ["http"], "", null), // empty_shell -> must be skipped
        mk("Arch/D.md", "- [[HTTP]] retry storm #ct/correction #card", ["http"], "#ct/correction", { s: 30, reps: 3, d: 5, q: 2, due: 1000, last: 500, ivl: 30 }),
    ]);
    annotateMapTopology(map);
    const bundle = pickRedTeamBundle(map.cards[0], map, 3);
    assert.equal(bundle.length, 3);
    assert.equal(bundle[0].it.file.path, "Arch/A.md");
    assert.equal(bundle[1].it.file.path, "API/B.md");
    assert.equal(bundle[2].it.file.path, "Arch/D.md");
});

test("buildRedTeamSystemPrompt enforces anti-spoiler and strips cw metadata", () => {
    const cards = [
        { text: "- [[HTTP]] PUT replaces resource #ct/check #card <!-- cw:key=k1;src=a.md#L1 -->", typeTag: "#ct/check" },
        { text: "- [[HTTP]] PATCH partial update #ct/contrast #card", typeTag: "#ct/contrast" },
    ];
    const sysZh = buildRedTeamSystemPrompt({ langCode: "zh", cards });
    assert.match(sysZh, /不要复述或点名/);
    assert.doesNotMatch(sysZh, /<!-- cw:/);
    const sysEn = buildRedTeamSystemPrompt({ langCode: "en", cards });
    assert.match(sysEn, /Do NOT name or restate/);
    const clip = buildRedTeamClipboardPrompt({ langCode: "en", cards });
    assert.match(clip, /Red-Team/);
});

test("pickWalkRedTeamCards falls back to pool cache when cognitive map is not open", () => {
    const cMain = { file: { path: "Sys/A.md" }, line: 0, text: "- [[HTTP]] idempotent retry rule for gateways #ct/term #card", links: ["http"], typeTag: "#ct/term", lang: false };
    const cCheck = { file: { path: "API/B.md" }, line: 2, text: "- [[HTTP]] verify PUT preserves required keys #ct/check #card", links: ["http"], typeTag: "#ct/check", lang: false };
    const cLang = { file: { path: "Lang/C.md" }, line: 1, text: "- [[HTTP]] English phrase reading practice #card", links: ["http"], typeTag: "", lang: true };
    const plugin = {
        mapViews: () => [],
        poolService: { cache: { card: [cMain, cCheck, cLang], cloze: [] } },
    };
    const bundle = pickWalkRedTeamCards(plugin, cMain, 3);
    assert.equal(bundle.length, 2);
    assert.equal(bundle[0], cMain);
    assert.equal(bundle[1], cCheck, "skips lang card and picks check neighbor from pool cache");
});
