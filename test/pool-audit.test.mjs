import test from "node:test";
import assert from "node:assert/strict";
import { PILLAR_BASE_HEIGHT, aggregateSubRecords, appendLinkToSubjectRules, applyCardMetrics, auditPool, generateUniqueBlockId, mapFace, pillarHeight, recomputeMapStats, tutorFoundationDepth } from "../src/core/pool-audit.js";
import { reviewCard, createNewCard, DAY_MS } from "../src/core/fsrs.js";

const sample = (text, links = [], path = "Tech/Systems.md") => ({
    it: { text, links, file: { path }, kind: "card", line: 0 },
});

test("Map distinguishes eight states and keeps duplicate warnings independent of progress", () => {
    const a = sample("- [[Git]] #card ^dup", ["git"]);
    const b = sample("- Memory #card ^DUP", [], "Other.md");
    const record = { s: 11, reps: 2, lapses: 1, last: 1, due: 2 };
    const map = auditPool([
        { ...a, record }, b, sample("- 买牛奶，记得取快递 #card"),
        sample("- Explain how? #card\n  - Answer"),
        sample("- [[Git]] #card", ["git"]), sample("- 四个原则 #card\n  - Answer", ["git"]),
        sample("- [[Git]] what? #card", ["git"]), sample("- Old #card <!-- nid:123 -->"),
    ], ["Git", "Rust", "rust"], 20 * DAY_MS);
    assert.deepEqual(map.cards.map(c => c.category), ["active_fsrs", "overgrown_or_dupid", "fleeting_pseudo",
        "unanchored_knowledge", "empty_shell", "elliptical_stem", "outline_ready", "anki_legacy"]);
    assert.equal(map.duplicates[0].length, 2);
    assert.equal(map.cards[0].braced, true);
    assert.ok(map.cards[0].solid < map.cards[0].height);
    assert.deepEqual(map.empty, ["Rust"]);
    assert.equal(map.active, 1);
    assert.equal(map.missing, 4);
    assert.equal(map.uncategorized, 4);
});

test("Journal containers never become districts, regular notes and inherited links inform grouping", () => {
    const m = auditPool([
        sample("first note"), sample("second", [], "Tech/Kernel.md"),
        { ...sample("daily", [], "Daily/2026-12-11.md"), journal: true },
        { ...sample("daily", ["git"], "Daily/2026-12-11.md"), journal: true, subject: "Tools" },
        sample("related", ["git", "linux"]),
    ]);
    const [a, b, c, d, e] = m.cards;
    assert.equal(a.district, b.district);
    assert.notEqual(a.court, b.court);
    assert.equal(a.district, "Tech");
    assert.notEqual(c.district, "Daily");
    assert.equal(d.district, "Tools");
    assert.equal(e.court, "git");
    assert.equal(e.district, "Tech");
    assert.equal(m.uncategorized, 1);
});

test("Area is proportional to counts and every card has one unique contained footprint, even at 4k", () => {
    for (const n of [0, 1, 63, 4000]) {
        const m = auditPool(Array.from({ length: n }, (_, i) => sample("text", ["topic" + i % 113], "dir" + (i % 7) + "/note.md")));
        assert.equal(m.cards.length, n);
        assert.equal(new Set(m.cards.map(c => [c.x, c.y].join())).size, n);
        for (const d of m.districts) {
            assert.ok(Math.abs(d.w * d.h / (m.w * m.h) - d.count / n) < 1e-8);
            for (const c of d.cards) {
                assert.ok(c.size > 0 && c.x - c.size / 2 >= d.x && c.x + c.size / 2 <= d.x + d.w);
                assert.ok(c.y - c.size / 2 >= d.y && c.y + c.size / 2 <= d.y + d.h);
            }
        }
    }
});

test("Rating heights follow FSRS and map faces hide clozes, reverse cards and nested answers", () => {
    assert.equal(pillarHeight({ s: 4, reps: 0 }), 3.4);
    assert.equal(pillarHeight({ s: 36500, reps: 12 }), 74);
    assert.ok(pillarHeight({ s: 2.31, reps: 1 }) > pillarHeight({ s: 1, reps: 6 }));
    const rec = reviewCard(createNewCard(1), 3, 1).card;
    assert.ok(pillarHeight(rec) > 15 && pillarHeight(rec) < 25);
    const it = sample("- question #card ^abc\n    - answer").it;
    assert.doesNotMatch(mapFace(it, {}, false), /answer/);
    assert.doesNotMatch(mapFace(it, { reverse: true }, false), /question/);
    assert.match(mapFace(it, {}, true), /answer/);
    assert.doesNotMatch(mapFace(sample("- A ==secret== #card").it, {}, false), /secret/);
    assert.match(mapFace({ ...it, text: "==one== ==two==", kind: "cloze" }, { targetCloze: 1 }, false), /two/);
});

test("Map front conceals the embedded answer, while the back preserves Obsidian image references and Markdown", () => {
    const it = sample("- **Prompt** [[topic]] #card ^abc\n  - ![[Pasted image 20261212.png|420]]\n  - ![diagram](../assets/figure.png)\n  - `code` and ==answer==").it;
    assert.equal(mapFace(it, {}, false), "- **Prompt** [[topic]]");
    assert.equal(mapFace(it, {}, true), it.text.replace(" #card ^abc", ""));
});

test("Map tracks stage, burned monuments, helped stars, legacyCount, district stats, and pure repair helpers", () => {
    const m = auditPool([
        { ...sample("- A #card", ["git"], "Tech/A.md"), record: { s: 22, ivl: 22, reps: 4, q: 2, last: DAY_MS, due: 100 * DAY_MS }, helped: 2 },
        { ...sample("- B #card", ["git"], "Tech/A.md"), record: { s: 210, ivl: 210, reps: 8, q: -1, last: DAY_MS, due: 300 * DAY_MS } },
        { ...sample("- C #card <!-- nid:99 -->", [], "Tech/B.md"), legacy: true },
    ], [], 2 * DAY_MS);
    const [a, b, c] = m.cards;
    assert.equal(a.stage, 2);
    assert.equal(a.burned, false);
    assert.equal(a.helped, 2);
    assert.equal(a.recall, 1);
    assert.equal(b.burned, true);
    assert.equal(b.stage, 4);
    assert.equal(c.category, "anki_legacy");
    assert.equal(m.legacyCount, 1);
    assert.equal(a.districtObj.active, 2);
    assert.equal(a.districtObj.mature, 2);
    assert.equal(a.districtObj.helped, 1);

    const added = appendLinkToSubjectRules("Tech: linux | Tech\nLife: health", "Tech", "Docker");
    assert.equal(added.changed, true);
    assert.equal(added.text, "Tech: linux, Docker | Tech\nLife: health");
    assert.equal(appendLinkToSubjectRules(added.text, "Tech", "docker").changed, false);

    const id = generateUniqueBlockId(new Set(["q-aaaa"]), () => 0);
    assert.match(id, /^q-[a-z0-9]{4}$/);
    assert.notEqual(id, "q-aaaa");
});

test("tutorFoundationDepth scales monotonically and inbox drafts route to real districts without skewing stats", () => {
    assert.equal(tutorFoundationDepth(0), 0);
    const d1 = tutorFoundationDepth(1), d2 = tutorFoundationDepth(2), d3 = tutorFoundationDepth(3);
    assert.ok(d1 > 10 && d2 > d1 && d3 > d2);
    assert.equal(tutorFoundationDepth(100), 46);

    const m = auditPool([
        { ...sample("- Formal #card", ["git"], "Tech/A.md"), subject: "Tech", tutorCount: 2 },
        { ...sample("- Draft [[Git]] #card", ["git"], "Inbox/2026-12-13.md"), journal: true, subject: "Tech", draft: { text: "- Draft [[Git]] #card" } },
    ]);
    const [formal, draft] = m.cards;
    assert.equal(formal.depth, d2);
    assert.equal(draft.category, "inbox_draft");
    assert.equal(draft.district, "Tech");
    assert.equal(draft.height, 11);
    assert.equal(draft.solid, 0);
    assert.equal(m.draftCount, 1);
    assert.equal(m.active, 0);
    assert.equal(m.missing, 0);
    assert.equal(m.uncategorized, 0);
    assert.equal(formal.districtObj.drafts, 1);
});

test("District landmark picks tallest active pillar and weathering triggers cleanly at due <= now and R < 0.90", () => {
    const now = 30 * DAY_MS;
    const m = auditPool([
        { ...sample("- Short #card", ["git"], "Tech/A.md"), subject: "Tech", record: { s: 4, ivl: 4, reps: 1, q: 2, last: 20 * DAY_MS, due: 24 * DAY_MS } },
        { ...sample("- Tall #card", ["git"], "Tech/A.md"), subject: "Tech", record: { s: 60, ivl: 60, reps: 5, q: 2, last: 29 * DAY_MS, due: 89 * DAY_MS } },
        { ...sample("- Fresh #card", ["rust"], "Lang/B.md"), subject: "Lang" },
    ], [], now);
    const [short, tall, fresh] = m.cards;
    assert.ok(short.recall < 0.9 && short.solid < short.height);
    assert.equal(tall.recall, 1);
    assert.equal(tall.solid, tall.height);
    assert.equal(tall.districtObj.landmark, tall);
    assert.equal(fresh.districtObj.landmark, null);
});

test("Spatial constancy keeps configured subject order even when later districts have more cards", () => {
    const entries = [
        { ...sample("- A #card", ["alpha"], "Tech/A.md"), subject: "SmallSubj", helped: 2 },
        { ...sample("- B1 #card", ["beta"], "Life/B1.md"), subject: "BigSubj" },
        { ...sample("- B2 #card", ["beta"], "Life/B2.md"), subject: "BigSubj" },
        { ...sample("- B3 #card", ["beta"], "Life/B3.md"), subject: "BigSubj" },
        { ...sample("- D1 #card", ["alpha"], "Inbox/1.md"), journal: true, subject: "SmallSubj", draft: { text: "- D1 [[alpha]]" } },
    ];
    const m = auditPool(entries, [], 0, ["SmallSubj", "BigSubj"]);
    assert.deepEqual(m.districts.map(d => d.name), ["SmallSubj", "BigSubj"]);
    assert.equal(m.helpedTotal, 2);
    assert.equal(m.cards[4].alphaBoost, true);
    assert.equal(m.districts[0].courts[0].alphaHits, 2);
    for (const d of m.districts) {
        assert.ok(Math.abs(d.w * d.h / (m.w * m.h) - d.count / entries.length) < 1e-8);
    }
});

test("aggregateSubRecords uses median stability, weakest recall, max difficulty and sets shortTerm phase", () => {
    const now = 40 * DAY_MS;
    const agg = aggregateSubRecords([
        { s: 30, ivl: 30, reps: 5, d: 4.5, lapses: 0, q: 2, last: 39 * DAY_MS, due: 69 * DAY_MS },
        { s: 2, ivl: 2, reps: 1, d: 7.4, lapses: 1, q: 2, last: 10 * DAY_MS, due: 12 * DAY_MS },
        { s: 10, ivl: 10, reps: 4, d: 5.0, lapses: 0, q: -1, last: 38 * DAY_MS, due: 48 * DAY_MS },
    ], now);
    assert.equal(agg.s, 10);
    assert.equal(agg.d, 7.4);
    assert.equal(agg.lapses, 1);
    assert.equal(agg.q, 2);
    assert.ok(agg.recall < 0.7);
    assert.equal(agg.subCount, 3);

    const m = auditPool([
        { ...sample("- Young #card", ["alpha"], "Tech/Y.md"), subject: "Tech", record: { s: 4, reps: 1, last: now, due: now + DAY_MS } },
        { ...sample("- EarlyReps #card", ["alpha"], "Tech/E.md"), subject: "Tech", record: { s: 12, reps: 2, last: now, due: now + DAY_MS } },
        { ...sample("- Solid #card", ["alpha"], "Tech/S.md"), subject: "Tech", record: { s: 12, reps: 4, last: now, due: now + DAY_MS } },
    ], [], now);
    assert.deepEqual(m.cards.map(c => c.shortTerm), [true, true, false]);
});

test("applyCardMetrics, recomputeMapStats, and linkIndex maintain consistent metrics on live updates", () => {
    const now = 40 * DAY_MS;
    const m = auditPool([
        { ...sample("- A #card", ["git"], "Tech/A.md"), subject: "Tech", record: { s: 40, ivl: 40, reps: 5, q: 2, last: 39 * DAY_MS, due: 79 * DAY_MS } },
        { ...sample("- B ==x== ==y==", ["git"], "Tech/B.md"), subject: "Tech", records: [
            { s: 30, ivl: 30, reps: 4, q: 2, last: 39 * DAY_MS, due: 69 * DAY_MS },
            { s: 4, ivl: 4, reps: 2, q: 2, last: 25 * DAY_MS, due: 29 * DAY_MS },
        ] },
    ], [], now);
    const [a, b] = m.cards;
    assert.equal(m.linkIndex.get("git").length, 2);
    assert.ok(b.solid < b.height, "weakest sub-record drives multi-cloze weathering");
    assert.equal(a.districtObj.landmark, a);

    // Tallest pillar lapses -> applyCardMetrics + recomputeMapStats updates landmark & active counts
    applyCardMetrics(a, [], now);
    recomputeMapStats(m);
    assert.equal(a.height, PILLAR_BASE_HEIGHT);
    assert.equal(m.active, 1);
    assert.equal(a.districtObj.landmark, b);
});
