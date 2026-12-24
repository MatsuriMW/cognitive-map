import test from "node:test";
import assert from "node:assert/strict";
import { DAY_MS, FSRS6_DEFAULTS, createNewCard, reviewCard } from "../src/core/fsrs.js";
import { auditPool, PILLAR_BASE_HEIGHT } from "../src/core/pool-audit.js";
import { buildRevlogIndex, projectMapAtOffset, replayCardAt } from "../src/core/pool-map-time.js";

test("projectMapAtOffset simulates future decay accurately without mutating source cards", () => {
    const now = Date.UTC(2026, 11, 13, 12, 0, 0);
    const rec = { s: 10, d: 5, q: 2, reps: 3, lapses: 0, last: now - 10 * DAY_MS, due: now, ivl: 10, added: "2026-11-20" };
    const map = auditPool([{
        it: { file: { path: "Sys/A.md", basename: "A" }, line: 0, text: "- Q [[Sys]] #card", kind: "card", links: ["sys"] },
        noteKey: "b:Sys/A.md#1",
        subCardIds: ["b:Sys/A.md#1:0"],
        records: [rec],
        weights: FSRS6_DEFAULTS,
    }], [], now);
    const origRecall = map.cards[0].recall;
    const snap = projectMapAtOffset(map, 14, { nowMs: now, todayIso: "2026-12-13", isLocal: true });
    assert.equal(map.cards[0].recall, origRecall, "source map card recall must remain unchanged");
    const sim = snap.cards.get(map.cards[0].uid);
    assert.ok(sim.recall < 0.85);
    assert.ok(sim.solid < sim.height);
    assert.deepEqual(snap.weatheringUids, [map.cards[0].uid]);
    assert.deepEqual(snap.summary, { visibleCount: 1, activeCount: 1, weatheringCount: 1, helpedCount: 0 });
});

test("buildRevlogIndex and projectMapAtOffset reconstruct past chronicle and handle missing Anki logs honestly", () => {
    const day0 = Date.UTC(2026, 11, 1, 12, 0, 0);
    const day10 = day0 + 10 * DAY_MS;
    const day12 = day0 + 12 * DAY_MS;
    const opts = {
        w: FSRS6_DEFAULTS,
        retention: 0.9,
        maxInterval: 36500,
        learnSteps: [60000, 600000],
        relearnSteps: [600000],
        nextDayDueMs: (d) => day0 + d * DAY_MS,
        dayDiff: (a, b) => Math.max(0, Math.floor((b - a) / DAY_MS)),
        fuzzRand: null,
    };
    const r1 = reviewCard(createNewCard(day0, "2026-12-01"), 3, day0, opts).card;
    const r2 = reviewCard(r1, 3, day10, { ...opts, nextDayDueMs: (d) => day10 + d * DAY_MS }).card;
    const rFirstLater = reviewCard(createNewCard(day10, "2026-12-01"), 3, day10, { ...opts, nextDayDueMs: (d) => day10 + d * DAY_MS }).card;

    const revlog = [
        [day0, "b:Sys/A.md#1:0", 3, 2000, 0, 1],
        [day10, "b:Sys/A.md#1:0", 3, 2000, 1, 2],
        [day10, "b:Sys/D.md#4:0", 3, 2000, 0, 1],
    ];
    const idx = buildRevlogIndex(revlog);
    const replayedMid = replayCardAt(idx.get("b:Sys/A.md#1:0"), day0 + 5 * DAY_MS, FSRS6_DEFAULTS);
    assert.equal(replayedMid.reps, 1);

    const map = auditPool([
        {
            it: { file: { path: "Sys/A.md", basename: "A" }, line: 0, text: "- Logged [[Sys]] #card <!-- cw:key=k1 -->", kind: "card", links: ["sys"], at: day0 },
            noteKey: "b:Sys/A.md#1",
            subCardIds: ["b:Sys/A.md#1:0"],
            records: [r2],
            helped: 1,
        },
        {
            it: { file: { path: "Sys/B.md", basename: "B" }, line: 0, text: "- Imported [[Sys]] #card", kind: "card", links: ["sys"], at: day0 - 30 * DAY_MS },
            noteKey: "b:Sys/B.md#2",
            subCardIds: ["b:Sys/B.md#2:0"],
            records: [{ s: 40, d: 4, q: 2, reps: 5, lapses: 0, last: day10, due: day12 + 30 * DAY_MS, ivl: 40, added: "2026-11-01" }],
        },
        {
            it: { file: { path: "Sys/C.md", basename: "C" }, line: 0, text: "- FutureNew [[Sys]] #card", kind: "card", links: ["sys"], at: day10 },
            noteKey: "b:Sys/C.md#3",
            subCardIds: ["b:Sys/C.md#3:0"],
            records: [{ s: 2, d: 5, q: 2, reps: 1, lapses: 0, last: day10, due: day12, ivl: 2, added: "2026-12-11" }],
        },
        {
            it: { file: { path: "Sys/D.md", basename: "D" }, line: 0, text: "- PreFirstReview [[Sys]] #card", kind: "card", links: ["sys"], at: day0 - 5 * DAY_MS },
            noteKey: "b:Sys/D.md#4",
            subCardIds: ["b:Sys/D.md#4:0"],
            records: [rFirstLater],
        },
    ], [], day12);

    const past = projectMapAtOffset(map, -7, {
        nowMs: day12,
        todayIso: "2026-12-13",
        revlogIndex: idx,
        helpedEntries: [{ date: "2026-12-10", key: "k1", src: "Sys/A.md#L1" }],
        isLocal: true,
    });
    const simA = past.cards.get(map.cards[0].uid);
    const simB = past.cards.get(map.cards[1].uid);
    const simC = past.cards.get(map.cards[2].uid);
    const simD = past.cards.get(map.cards[3].uid);

    assert.ok(simA.height > PILLAR_BASE_HEIGHT && simA.height < map.cards[0].height);
    assert.equal(simA.helped, 0, "helped logged on 2026-12-10 must be dark on 2026-12-06");
    assert.equal(simB.approximate, true);
    assert.equal(simB.height, PILLAR_BASE_HEIGHT, "missing revlog card must never fabricate past height");
    assert.equal(simC.hidden, true, "card added after target date must be hidden");
    assert.equal(simD.hidden, false);
    assert.equal(simD.approximate, false, "fully-logged card before first review is honest base, not approximate");
    assert.equal(simD.height, PILLAR_BASE_HEIGHT);
    assert.equal(past.approximateCount, 1);
    assert.deepEqual(past.summary, { visibleCount: 3, activeCount: 1, weatheringCount: 1, helpedCount: 0 });

    assert.equal(projectMapAtOffset(map, -7, { nowMs: day12, todayIso: "2026-12-13", isLocal: false }), null, "Anki mode disables past replay");
});
