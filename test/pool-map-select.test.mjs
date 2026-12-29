import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DEFAULTS } from "../src/core/constants.js";
import { clozeNumbers, rankedBlockIds } from "../src/core/card-text.js";
import { migrateFsrsNoteKey } from "../src/core/fsrs-state.js";
import { itemUid } from "../src/core/item-ref.js";
import { auditPool } from "../src/core/pool-audit.js";
import { buildContrastDraftBlock, buildContrastLlmPrompt, contrastPairKey } from "../src/core/pool-contrast-draft.js";
import {
    MAP_MULTI_SELECT_MAX,
    buildOrderedSelectionWalkIntent,
    reconcileMultiSelection,
    removeMultiSelectionByUid,
    swapMultiSelectionOrder,
    toggleMultiSelection,
} from "../src/core/pool-map-selection-state.js";
import { insertWikiLinkInCardBlock, planSkybridgeLink, sharedBridgeLinks } from "../src/core/pool-skybridge-planner.js";
import { buildWalkPlan } from "../src/core/review-scope.js";
import { bumpTutorDepth, getTutorDepthMap } from "../src/host/alpha-log.js";
import { saveInboxDraft } from "../src/host/harvest.js";
import { LocalScheduler } from "../src/host/local-scheduler.js";
import { CardPool } from "../src/host/pool.js";
import { applySkybridgeLinkEdits } from "../src/host/pool-skybridge-vault-writer.js";
import { initI18n } from "../src/i18n/i18n.js";
import { collectBridgeNeighbors } from "../src/ui/pool-map-shapes.js";

test.beforeEach(() => initI18n(() => "en"));

function makeCard(id, opts = {}) {
    const path = opts.path || `Notes/${id}.md`;
    const line = opts.line ?? 0;
    const text = opts.text || `- Question ${id} #card\n  - Answer ${id}`;
    const it = {
        kind: opts.kind || "card",
        file: { path, basename: path.split("/").pop().replace(/\.md$/, ""), stat: { ctime: 1000 } },
        line,
        end: line + text.split(/\r?\n/).length - 1,
        text,
        links: opts.links || [],
        lang: !!opts.lang,
    };
    return {
        uid: itemUid(it),
        it,
        journal: !!opts.journal,
        district: opts.district || "Tech",
        court: opts.court || id,
        links: (opts.links || []).map((l) => l.toLowerCase()),
        noteKey: opts.noteKey || `h:${path}#${id}`,
        draft: opts.draft || null,
        duplicate: opts.duplicate || 0,
    };
}

function makeVaultPlugin(fileMap, caches = {}) {
    const files = new Map();
    const folders = new Set();
    const cachesByPath = new Map(Object.entries(caches));
    const lsStore = {};
    for (const [p, content] of Object.entries(fileMap)) {
        const dir = p.includes("/") ? p.split("/").slice(0, -1).join("/") : "";
        if (dir) folders.add(dir);
        files.set(p, {
            file: {
                path: p,
                basename: p.split("/").pop().replace(/\.md$/, ""),
                stat: { ctime: Date.UTC(2026, 11, 1), mtime: 1, size: content.length },
            },
            content,
        });
    }
    const plugin = {
        settings: { ...DEFAULTS, schedulerMode: "local", inboxFolder: "Card Inbox" },
        tracker: {
            businessDay: () => "2026-12-29",
            businessMoment: () => ({ valueOf: () => Date.UTC(2026, 11, 29) }),
        },
        lsGet: (k) => lsStore[k] ?? null,
        lsSet: (k, v) => { lsStore[k] = v; },
        subjects: { of: () => "Tech", list: () => [] },
        ankiClient: { nidOf: () => null },
        app: {
            internalPlugins: { getPluginById: () => null },
            metadataCache: {
                getFileCache: (f) => cachesByPath.get(f.path) || null,
                getFirstLinkpathDest: () => null,
            },
            vault: {
                getMarkdownFiles: () => [...files.values()].map((e) => e.file),
                getAbstractFileByPath: (p) => files.get(p)?.file || (folders.has(p) ? { path: p } : null),
                createFolder: async (p) => { folders.add(p); },
                create: async (p, content) => {
                    const entry = {
                        file: {
                            path: p,
                            basename: p.split("/").pop().replace(/\.md$/, ""),
                            stat: { ctime: Date.UTC(2026, 11, 29), mtime: 1, size: content.length },
                        },
                        content,
                    };
                    files.set(p, entry);
                    return entry.file;
                },
                cachedRead: async (f) => files.get(f.path).content,
                process: async (f, fn) => {
                    const entry = files.get(f.path);
                    entry.content = fn(entry.content);
                    entry.file.stat.mtime += 1;
                    entry.file.stat.size = entry.content.length;
                },
                trash: async (f) => { files.delete(f.path); },
            },
        },
        _files: files,
        _ls: lsStore,
    };
    plugin.poolService = new CardPool(plugin);
    const local = new LocalScheduler(plugin);
    local.loaded = true;
    local.scheduleSave = () => {};
    plugin.scheduler = { local, isLocal: () => true, noteKey: (it) => local.noteKey(it) };
    return plugin;
}

test("toggleMultiSelection upgrades inspected card, preserves order, caps at 4, and rejects drafts", () => {
    const a = makeCard("A"), b = makeCard("B"), c = makeCard("C"), d = makeCard("D"), e = makeCard("E");
    const draft = makeCard("Draft", { draft: { text: "- D #card" } });

    const rDraft = toggleMultiSelection([], draft, { seedCard: a });
    assert.equal(rDraft.changed, false);
    assert.equal(rDraft.reason, "draft");

    const rSeed = toggleMultiSelection([], b, { seedCard: a });
    assert.equal(rSeed.changed, true);
    assert.equal(rSeed.reason, "seeded");
    assert.deepEqual(rSeed.next.map((x) => x.uid), [a.uid, b.uid]);

    const r3 = toggleMultiSelection(rSeed.next, c);
    const r4 = toggleMultiSelection(r3.next, d);
    assert.equal(r4.next.length, MAP_MULTI_SELECT_MAX);

    const rMax = toggleMultiSelection(r4.next, e);
    assert.equal(rMax.changed, false);
    assert.equal(rMax.reason, "max");

    const rRem = toggleMultiSelection(r4.next, b);
    assert.equal(rRem.reason, "removed");
    assert.deepEqual(rRem.next.map((x) => x.uid), [a.uid, c.uid, d.uid]);

    const swapped = swapMultiSelectionOrder([a, b], 0, 1);
    assert.deepEqual(swapped.map((x) => x.uid), [b.uid, a.uid]);

    const afterRm = removeMultiSelectionByUid([a, b, c], b.uid);
    assert.deepEqual(afterRm.next.map((x) => x.uid), [a.uid, c.uid]);

    const map = { cards: [a, b, c], byUid: new Map([[a.uid, a], [b.uid, b], [c.uid, c]]) };
    const rec = reconcileMultiSelection([a.uid, "missing#0", b.uid, c.uid], map, {
        metricOf: (x) => (x === b ? { hidden: true } : { hidden: false }),
    });
    assert.deepEqual(rec.map((x) => x.uid), [a.uid, c.uid]);
});

test("buildOrderedSelectionWalkIntent feeds audit_all buildWalkPlan in exact order with mixed due/not-due/lang cards", () => {
    const dueCard = makeCard("Due", { noteKey: "k:due" });
    const matureCard = makeCard("Mature", { noteKey: "k:mature" });
    const langCard = makeCard("Lang", { noteKey: "k:lang", lang: true });
    const pausedCard = makeCard("Paused", { noteKey: "k:paused" });

    const intent = buildOrderedSelectionWalkIntent([matureCard, langCard, dueCard, pausedCard], { label: "Pick 4" });
    assert.equal(intent.item, undefined, "ordered selection walk must omit item so walkMode is not hijacked");
    assert.equal(intent.scope.mode, "audit_all");
    assert.equal(intent.scope.bypassGoal, true);
    assert.equal(intent.scope.bypassFilters, true);
    assert.deepEqual(intent.scope.orderedKeys, [matureCard.uid, langCard.uid, dueCard.uid, pausedCard.uid]);

    const plan = buildWalkPlan({
        order: [dueCard.it], // regular filtered order only has 1 due card
        allItems: [dueCard.it, pausedCard.it, matureCard.it, langCard.it],
        scope: intent.scope,
        openSet: new Set(["k:due"]),
        dueSet: new Set(["k:due"]),
        noteKeyOf: (it) => ({ [dueCard.it.file.path]: "k:due", [matureCard.it.file.path]: "k:mature", [langCard.it.file.path]: "k:lang", [pausedCard.it.file.path]: "k:paused" }[it.file.path]),
    });

    assert.deepEqual(plan.items.map(itemUid), [matureCard.uid, langCard.uid, dueCard.uid, pausedCard.uid]);
    assert.equal(plan.reviewableCount, 1);
    assert.equal(plan.inspectOnlyCount, 3);
    assert.equal(plan.inspectOnlyUids.has(matureCard.uid), true);
    assert.equal(plan.reviewableUids.has(dueCard.uid), true);
});

test("buildContrastDraftBlock generates symmetric dedupe key, valid #ct/contrast before #card, and saves cleanly to Card Inbox", async () => {
    const a = makeCard("A", { links: ["redis"], text: "- What does [[Redis]] store in RAM? #card\n  - KV", court: "Redis" });
    const b = makeCard("B", { links: ["kafka"], text: "- How does [[Kafka]] persist log segments? #card\n  - Append log", court: "Kafka" });
    const map = { cards: [a, b], linkIndex: new Map([["redis", [a]], ["kafka", [b]]]), linkNames: new Map([["redis", "Redis"], ["kafka", "Kafka"]]) };

    assert.equal(contrastPairKey(a, b), contrastPairKey(b, a), "contrast dedupe key must be symmetric");

    const built = buildContrastDraftBlock(a, b, { map, coolIso: "2026-12-29", langCode: "zh" });
    const firstLine = built.text.split("\n")[0];
    assert.ok(firstLine.indexOf("#ct/contrast") > 0, "first line includes #ct/contrast");
    assert.ok(firstLine.indexOf("#ct/contrast") < firstLine.indexOf("#card"), "#ct/contrast must precede #card");
    assert.ok(/<!--\s*cw:[^>]*(?:key=[A-Za-z0-9_-]+)[^>]*-->$/.test(firstLine), "line 1 ends with cw comment carrying key");
    assert.ok(built.text.includes("[[Redis]]") && built.text.includes("[[Kafka]]"));

    const prompt = buildContrastLlmPrompt(a, b, { map, coolIso: "2026-12-29", langCode: "en" });
    assert.equal(prompt.key, built.key);
    assert.ok(prompt.prompt.includes("[[Redis]]") && prompt.prompt.includes("[[Kafka]]"));

    const plugin = makeVaultPlugin({});
    plugin.settings.cardTypes = "辨析：#ct/contrast";
    const saved = await saveInboxDraft(plugin, built.text, { dateIso: "2026-12-29", key: built.key });
    assert.equal(saved.ok, true);
    const dup = await saveInboxDraft(plugin, built.text, { dateIso: "2026-12-29", key: built.key });
    assert.equal(dup.ok, false);
    assert.equal(dup.reason, "harvestDupKey");

    const pool = await plugin.poolService.walk();
    assert.equal(pool.inbox.length, 1);
    assert.equal(pool.inbox[0].type, "辨析");
    assert.equal(await saved.undo(), true);
    assert.equal(plugin._files.has(saved.path), false);
});

test("insertWikiLinkInCardBlock preserves clozes, ^block-id ownership, comments, CRLF, and idempotency", () => {
    const cases = [
        {
            name: "plain Q&A card",
            raw: "- What is CAP theorem? #card\n  - Tradeoff under partitions",
            link: "Distributed",
            expectHead: "- What is CAP theorem? [[Distributed]] #card",
        },
        {
            name: "multi-cloze ==...== with ^block-id",
            raw: "- ==Redis== uses ==single thread== ^q-1a2b",
            link: "Cache",
            expectHead: "- ==Redis== uses ==single thread== [[Cache]] ^q-1a2b",
        },
        {
            name: "numbered {{c1::}} {{c2::}} with #ct, #card, nid, cw, ^block-id",
            raw: "- {{c1::Alpha}} vs {{c2::Beta}} #ct/contrast #card <!-- nid:999 --> <!-- cw:src=a#L1 --> ^q-ab12",
            link: "Systems",
            expectHead: "- {{c1::Alpha}} vs {{c2::Beta}} [[Systems]] #ct/contrast #card <!-- nid:999 --> <!-- cw:src=a#L1 --> ^q-ab12",
        },
        {
            name: "earlier HTML comment on same line is not swallowed",
            raw: "- <!-- memo --> ==Signal== over ==Noise== #card <!-- cw:key=k1 --> ^q-c0",
            link: "InfoTheory",
            expectHead: "- <!-- memo --> ==Signal== over ==Noise== [[InfoTheory]] #card <!-- cw:key=k1 --> ^q-c0",
        },
        {
            name: "Windows CRLF preserved",
            raw: "- Question with {1:blank} #card\r\n  - Detail ^q-crlf",
            link: "Win",
            expectHead: "- Question with {1:blank} [[Win]] #card",
            crlf: true,
        },
    ];

    for (const tc of cases) {
        const res = insertWikiLinkInCardBlock(tc.raw, tc.link);
        assert.equal(res.changed, true, tc.name);
        const lines = res.text.split(/\r?\n/);
        assert.equal(lines[0], tc.expectHead, tc.name);
        if (tc.crlf) assert.ok(res.text.includes("\r\n"), `${tc.name} preserves CRLF`);

        assert.deepEqual(
            clozeNumbers(res.text),
            clozeNumbers(tc.raw),
            `${tc.name} must preserve clozeNumbers()`,
        );
        const beforeIds = rankedBlockIds({ text: tc.raw, line: 0, end: tc.raw.split(/\r?\n/).length - 1 });
        const afterIds = rankedBlockIds({ text: res.text, line: 0, end: lines.length - 1 });
        assert.deepEqual(afterIds, beforeIds, `${tc.name} must preserve ^block-id ownership`);

        // Idempotent second insertion (case-insensitive)
        const again = insertWikiLinkInCardBlock(res.text, tc.link.toLowerCase());
        assert.equal(again.changed, false, `${tc.name} idempotent`);
        assert.equal(again.alreadyHas, true, `${tc.name} detects existing link`);
    }
});

test("planSkybridgeLink enforces journal lock, double-journal warning, same-court, megaLimit, and shared intersection", () => {
    const jCard = makeCard("J", { journal: true, district: "Daily", court: "Redis", links: ["redis"], text: "- [[Redis]] note #card" });
    const kCard = makeCard("K", { journal: false, district: "Tech", court: "Kafka", links: ["kafka"], text: "- [[Kafka]] note #card" });
    const jCard2 = makeCard("J2", { journal: true, district: "Other", court: "Queue", links: ["queue"], text: "- [[Queue]] note #card" });
    const sameCourtB = makeCard("S2", { journal: false, district: "Tech", court: "Kafka", links: ["broker"], text: "- [[Broker]] #card" });

    const megaCards = Array.from({ length: 40 }, (_, i) => makeCard(`M${i}`));
    const map = {
        cards: [jCard, kCard, jCard2, sameCourtB, ...megaCards],
        linkIndex: new Map([
            ["redis", [jCard]],
            ["kafka", [kCard]],
            ["queue", [jCard2]],
            ["broker", [sameCourtB]],
            ["mega", megaCards],
        ]),
        linkNames: new Map([["redis", "Redis"], ["kafka", "Kafka"], ["queue", "Queue"], ["mega", "Mega"]]),
    };

    // Single journal + non-journal -> locks default edit to non-journal card K only
    const p1 = planSkybridgeLink(jCard, kCard, map);
    assert.equal(p1.oneJournal, true);
    assert.equal(p1.touchesJournal, false);
    assert.equal(p1.linkName, "Redis");
    assert.equal(p1.edits.length, 1);
    assert.equal(p1.edits[0].card, kCard);
    assert.equal(p1.willCreateBridge, true);

    // Double journal -> flags bothJournal and touchesJournal
    const p2 = planSkybridgeLink(jCard, jCard2, map);
    assert.equal(p2.bothJournal, true);
    assert.equal(p2.touchesJournal, true);

    // Same court -> warns and willCreateBridge is false
    const pSame = planSkybridgeLink(kCard, sameCourtB, map);
    assert.equal(pSame.sameCourt, true);
    assert.equal(pSame.willCreateBridge, false);

    // Mega link rejected
    const pMega = planSkybridgeLink(jCard, kCard, map, { customLink: "Mega" });
    assert.equal(pMega.isMega, true);
    assert.equal(pMega.willCreateBridge, false);

    // Invalid link syntax rejected
    const pBad = planSkybridgeLink(jCard, kCard, map, { customLink: "Bad|Link" });
    assert.equal(pBad.linkError, "invalid");
    assert.equal(pBad.edits.length, 0);

    // Custom brand-new concept edits both cards to establish intersection
    const pCustom = planSkybridgeLink(kCard, makeCard("N", { district: "Sys", court: "Net", links: ["tcp"] }), map, { customLink: "Backpressure" });
    assert.equal(pCustom.direction, "both");
    assert.equal(pCustom.edits.length, 2);

    // Already bridged detection
    const b1 = makeCard("B1", { district: "D1", court: "C1", links: ["redis"] });
    const b2 = makeCard("B2", { district: "D2", court: "C2", links: ["redis"] });
    const pAlready = planSkybridgeLink(b1, b2, map);
    assert.equal(pAlready.alreadyBridged, true);
    assert.deepEqual(sharedBridgeLinks(b1, b2, map), ["Redis"]);
});

test("applySkybridgeLinkEdits handles same-file multi-edit, cross-file rollback, full noteKey migration, undo, and stale metadataCache bridge visibility", async () => {
    const plugin = makeVaultPlugin({
        "Notes/Same.md": "- First question #card\n  - A1\n- Second question #card\n  - A2\n",
        "Notes/Other.md": "- Cross question #card\n  - A3\n",
    });
    const sameFile = plugin._files.get("Notes/Same.md").file;
    const otherFile = plugin._files.get("Notes/Other.md").file;
    const it1 = { kind: "card", file: sameFile, line: 0, end: 1, text: "- First question #card\n  - A1", links: [] };
    const it2 = { kind: "card", file: sameFile, line: 2, end: 3, text: "- Second question #card\n  - A2", links: [] };
    const it3 = { kind: "card", file: otherFile, line: 0, end: 1, text: "- Cross question #card\n  - A3", links: [] };

    // Seed hash-keyed FSRS state (cards, seen, revlog, tutor, bridges) + lsGet("tutor-depth")
    const local = plugin.scheduler.local;
    const oldK1 = local.noteKey(it1);
    const oldK3 = local.noteKey(it3);
    assert.ok(oldK1.startsWith("h:"), "hash noteKey expected without ^block-id");
    local.state.cards[`${oldK1}:0`] = { s: 12, d: 5, q: 2, due: 2000, ivl: 12, reps: 3, lapses: 0, last: 1000 };
    local.state.seen = { [oldK1]: "2026-12-01" };
    local.state.revlog = [
        [2000, "z:other:0", 3, 1000, 5, 2],
        [1000, `${oldK1}:0`, 3, 1200, 3, 1],
    ];
    local.state.bridges = [oldK1 < oldK3 ? `${oldK1}|${oldK3}` : `${oldK3}|${oldK1}`];
    bumpTutorDepth(plugin, it1, 2);
    assert.equal(local.state.tutor[oldK1], 2);
    assert.equal(getTutorDepthMap(plugin).get(oldK1), 2);

    // 1. Same-file atomic 2-card edit + migration + undo
    const next1 = insertWikiLinkInCardBlock(it1.text, "BridgeTerm").text;
    const next2 = insertWikiLinkInCardBlock(it2.text, "BridgeTerm").text;
    const resSame = await applySkybridgeLinkEdits(plugin, [
        { item: it1, after: next1 },
        { item: it2, after: next2 },
    ]);
    assert.equal(resSame.ok, true);
    assert.equal(resSame.changedCount, 2);
    assert.equal(resSame.fileCount, 1);
    assert.equal(
        plugin._files.get("Notes/Same.md").content,
        "- First question [[BridgeTerm]] #card\n  - A1\n- Second question [[BridgeTerm]] #card\n  - A2\n",
    );

    const newK1 = local.noteKey({ ...it1, text: next1 });
    assert.notEqual(newK1, oldK1);
    assert.equal(local.state.cards[`${oldK1}:0`], undefined);
    assert.equal(local.state.cards[`${newK1}:0`].s, 12);
    assert.equal(local.state.seen[newK1], "2026-12-01");
    assert.equal(local.state.tutor[newK1], 2);
    assert.equal(local.state.tutor[oldK1], undefined);
    assert.equal(getTutorDepthMap(plugin).get(newK1), 2);
    assert.equal(plugin._ls["tutor-depth"][oldK1], undefined);
    assert.equal(local.state.bridges.length, 1);
    assert.ok(local.state.bridges[0].includes(newK1) && !local.state.bridges[0].includes(oldK1));
    // revlog stays strictly sorted by timestamp via normalizeRevlog
    assert.deepEqual(local.state.revlog.map((r) => r[0]), [1000, 2000]);
    assert.equal(local.state.revlog[0][1], `${newK1}:0`);

    // Undo restores both blocks AND reverses full noteKey migration
    assert.equal(await resSame.undo(), true);
    assert.equal(
        plugin._files.get("Notes/Same.md").content,
        "- First question #card\n  - A1\n- Second question #card\n  - A2\n",
    );
    assert.equal(local.state.cards[`${oldK1}:0`].s, 12);
    assert.equal(local.state.tutor[oldK1], 2);
    assert.equal(getTutorDepthMap(plugin).get(oldK1), 2);
    assert.ok(local.state.bridges[0].includes(oldK1));

    // 2. Cross-file edit rolls back file 1 if file 2 fails/drifts
    const resFail = await applySkybridgeLinkEdits(plugin, [
        { item: it1, after: next1 },
        { item: { ...it3, text: "- Stale mismatch #card" }, after: "- Stale mismatch [[X]] #card" },
    ]);
    assert.equal(resFail.ok, false);
    assert.equal(
        plugin._files.get("Notes/Same.md").content,
        "- First question #card\n  - A1\n- Second question #card\n  - A2\n",
        "file 1 must be rolled back when file 2 fails",
    );

    // 3. Cross-file edit succeeds and CardPool.walk() sees [[BridgeTerm]] immediately even with empty metadataCache!
    const next3 = insertWikiLinkInCardBlock(it3.text, "BridgeTerm").text;
    const resCross = await applySkybridgeLinkEdits(plugin, [
        { item: it1, after: next1 },
        { item: it3, after: next3 },
    ]);
    assert.equal(resCross.ok, true);
    const pool = await plugin.poolService.walk();
    const walked1 = pool.card.find((x) => x.file.path === "Notes/Same.md" && x.line === 0);
    const walked3 = pool.card.find((x) => x.file.path === "Notes/Other.md" && x.line === 0);
    assert.ok(walked1.links.includes("bridgeterm"), "pool.js unions extractWikiLinks even when metadataCache is empty");
    assert.ok(walked3.links.includes("bridgeterm"));

    const map = auditPool([
        { it: walked1, subject: "Sys", journal: false, noteKey: local.noteKey(walked1) },
        { it: walked3, subject: "Net", journal: false, noteKey: local.noteKey(walked3) },
    ]);
    const c1 = map.cards.find((c) => c.it === walked1);
    const c3 = map.cards.find((c) => c.it === walked3);
    const neighbors = collectBridgeNeighbors(c1, map);
    assert.ok(neighbors.some((n) => n.card === c3 && n.sharedLinks.includes("BridgeTerm")));
});

test("migrateFsrsNoteKey preserves normalizeRevlog dedupe/order while migrating tutor and bridges", () => {
    const state = {
        v: 1,
        cards: { "h:a#1:0": { s: 4, reps: 1, last: 200 } },
        byDay: {},
        revlog: [
            [300, "h:a#1:0", 3, 1000, 4, 2],
            [100, "h:b#2:0", 3, 1000, 1, 1],
            [300, "h:a#2:0", 3, 1000, 4, 2], // collides after migration -> must dedupe
        ],
        tutor: { "h:a#1": 3, "h:a#2": 1 },
        bridges: ["h:a#1|h:b#2", "h:a#1|h:a#2"],
    };
    assert.equal(migrateFsrsNoteKey(state, "h:a#1", "h:a#2"), true);
    assert.deepEqual(state.revlog.map((r) => [r[0], r[1]]), [
        [100, "h:b#2:0"],
        [300, "h:a#2:0"],
    ]);
    assert.equal(state.tutor["h:a#2"], 3);
    assert.equal(state.tutor["h:a#1"], undefined);
    // self-bridge dropped, remaining bridge canonicalized
    assert.deepEqual(state.bridges, ["h:a#2|h:b#2"]);
});

test("CardPool.walk excludes pseudo wikilinks in fenced code, inline code, and comments from links and lang detection", async () => {
    const md = [
        "- Real note [[BridgeTerm]] #card",
        "  - inline `[[EnglishLang]]` and ``[[InlineFake]]``",
        "  - %% [[ObsidianFake]] %% and <!-- [[HtmlFake]] -->",
        "  - ```md",
        "    [[FencedFake]]",
        "    ```",
    ].join("\n");
    const plugin = makeVaultPlugin({ "Notes/CodeCard.md": md });
    plugin.settings = { ...plugin.settings, langPattern: "EnglishLang", langGuess: false };
    const pool = await plugin.poolService.walk();
    const walked = pool.card.find((x) => x.file.path === "Notes/CodeCard.md" && x.line === 0);
    assert.ok(walked);
    assert.deepEqual(walked.links, ["bridgeterm"]);
    assert.equal(walked.lang, false);
});

test("selection bar CSS prevents orphan clear button wrapping across wide and narrow containers", () => {
    const css = fs.readFileSync(path.resolve("styles.css"), "utf8");
    const barBlock = css.match(/\.cw-map-select-bar\s*\{[^}]*\}/)?.[0] || "";
    assert.ok(barBlock.includes("flex-wrap: nowrap"), "outer selection bar must keep main wrap group and clear button on a non-wrapping rail");
    assert.ok(barBlock.includes("width: fit-content"), "selection bar must size to fit-content instead of left:50% half-container shrink-to-fit");
    assert.ok(!barBlock.includes("left: 50%"), "avoid left:50% shrink-to-fit trap that clips wide bars at 50% width");
    assert.match(css, /\.cw-map-sel-main\s*\{[^}]*flex-wrap:\s*wrap[^}]*min-width:\s*0/);
    assert.match(css, /\.cw-map button\.cw-map-sel-clear\s*\{[^}]*flex-shrink:\s*0/);
    assert.match(css, /\.cw-map-sel-name\s*\{[^}]*max-width:\s*96px/);
});
