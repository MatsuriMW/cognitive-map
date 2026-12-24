import test from "node:test";
import assert from "node:assert/strict";
import { adoptDiskState, mergeFsrsState, reconcileFirstSeen } from "../src/core/fsrs-state.js";
import {
    buildWalkPlan,
    createCreatedReviewScope,
    createdWindowRange,
    isIsoDay,
    isoDayFromMs,
    matchCreatedWindow,
    normalizeWalkScope,
    resolveCardBornDay,
    weekStartIso,
} from "../src/core/review-scope.js";
import { cardBornDay, syncPoolFirstSeen } from "../src/host/card-ledger.js";

test("weekStartIso and createdWindowRange handle Mon/Wed/Sun, cross-year, and leap days", () => {
    assert.equal(isIsoDay("2026-12-24"), true);
    assert.equal(isIsoDay("2026-02-30"), false);
    assert.equal(isIsoDay(""), false);

    assert.equal(weekStartIso("2026-12-21"), "2026-12-21");
    assert.equal(weekStartIso("2026-12-23"), "2026-12-21");
    assert.equal(weekStartIso("2026-12-27"), "2026-12-21");
    assert.equal(weekStartIso("2026-01-01"), "2025-12-29");
    assert.equal(weekStartIso("2024-03-01"), "2024-02-26");

    assert.deepEqual(createdWindowRange("today", "2026-12-24"), {
        preset: "today", startIso: "2026-12-24", endIso: "2026-12-24",
    });
    assert.deepEqual(createdWindowRange("week", "2026-12-24"), {
        preset: "week", startIso: "2026-12-21", endIso: "2026-12-24",
    });
    assert.deepEqual(createdWindowRange("7d", "2026-12-24"), {
        preset: "7d", startIso: "2026-12-18", endIso: "2026-12-24",
    });
    assert.deepEqual(createdWindowRange("30d", "2026-12-24"), {
        preset: "30d", startIso: "2026-11-25", endIso: "2026-12-24",
    });
    assert.deepEqual(createdWindowRange("all", "2026-12-24"), {
        preset: "all", startIso: "", endIso: "",
    });

    const week = createdWindowRange("week", "2026-12-24");
    assert.equal(matchCreatedWindow("2026-12-20", week), false);
    assert.equal(matchCreatedWindow("2026-12-21", week), true);
    assert.equal(matchCreatedWindow("2026-12-24", week), true);
    assert.equal(matchCreatedWindow("2026-12-25", week), false);
    assert.equal(matchCreatedWindow("", week), false);
    assert.equal(matchCreatedWindow("", createdWindowRange("all", "2026-12-24")), true);
});

test("resolveCardBornDay enforces journal > earliest(firstSeen, added, anki) > item.at", () => {
    const item = { at: Date.UTC(2026, 5, 10, 12, 0, 0) };
    assert.equal(resolveCardBornDay(item, {
        journalDay: "2026-12-20",
        firstSeenDay: "2026-12-01",
        addedDays: ["2026-11-15"],
        ankiCreatedDay: "2026-10-01",
    }), "2026-12-20");

    assert.equal(resolveCardBornDay(item, {
        firstSeenDay: "2026-12-24",
        addedDays: ["2026-12-10", "2026-12-12"],
        ankiCreatedDay: "2026-12-08",
    }), "2026-12-08");

    assert.equal(resolveCardBornDay(item, {
        firstSeenDay: "2026-12-24",
        addedDays: ["invalid"],
    }), "2026-12-24");

    assert.equal(resolveCardBornDay(item, {
        dayOfMs: () => "2026-06-10",
    }), "2026-06-10");
    assert.equal(isoDayFromMs(NaN), "");
});

test("reconcileFirstSeen, adoptDiskState, and mergeFsrsState maintain seen ledger safely", () => {
    const emptyGuard = reconcileFirstSeen({ seen: { a: "2026-12-01" }, seenInit: true }, [], "2026-12-24");
    assert.equal(emptyGuard.changed, false);
    assert.deepEqual(emptyGuard.seen, { a: "2026-12-01" });

    const initial = reconcileFirstSeen({}, [
        { key: "old-note", fallbackDay: "2026-01-10", isJournal: false },
        { key: "journal-note", fallbackDay: "2026-12-22", isJournal: true },
    ], "2026-12-24");
    assert.equal(initial.seenInit, true);
    assert.equal(initial.changed, true);
    assert.deepEqual(initial.seen, {
        "old-note": "2026-01-10",
        "journal-note": "2026-12-22",
    });

    const next = reconcileFirstSeen(initial, [
        { key: "old-note", fallbackDay: "2026-01-10", isJournal: false },
        { key: "new-in-old-note", fallbackDay: "2026-01-10", isJournal: false },
        { key: "new-journal", fallbackDay: "2026-12-23", isJournal: true },
    ], "2026-12-24");
    assert.equal(next.changed, true);
    assert.deepEqual(next.seen, {
        "old-note": "2026-01-10",
        "new-in-old-note": "2026-12-24",
        "new-journal": "2026-12-23",
    });

    const adoptedBad = adoptDiskState({ v: 1, updatedAt: 1, cards: {}, byDay: {}, revlog: [], seen: ["bad"] }, 100);
    assert.equal(adoptedBad, null);

    const adopted = adoptDiskState({
        v: 1, updatedAt: 5, cards: {}, byDay: {}, revlog: [],
        seen: { a: "2026-12-10", bad: "not-a-date" }, seenInit: true,
    }, 100);
    assert.deepEqual(adopted.seen, { a: "2026-12-10" });
    assert.equal(adopted.seenInit, true);

    const merged = mergeFsrsState(
        { v: 1, updatedAt: 1, cards: {}, byDay: {}, revlog: [], seen: { a: "2026-12-10", b: "2026-12-20" }, seenInit: true },
        { v: 1, updatedAt: 2, cards: {}, byDay: {}, revlog: [], seen: { a: "2026-12-12", b: "2026-12-18", c: "2026-12-24" } },
        100,
    );
    assert.deepEqual(merged.seen, { a: "2026-12-10", b: "2026-12-18", c: "2026-12-24" });
    assert.equal(merged.seenInit, true);
});

test("buildWalkPlan orders audit_all buckets, honors excludeUids, and keeps strict_due compatibility", () => {
    const mk = (path, line, key, born) => ({ file: { path }, line, key, born });
    const cOld = mk("a.md", 1, "k1", "2026-12-01");
    const cInspect = mk("b.md", 2, "k2", "2026-12-23");
    const cNew = mk("c.md", 3, "k3", "2026-12-24");
    const cDue = mk("d.md", 4, "k4", "2026-12-22");
    const cDone = mk("e.md", 5, "k5", "2026-12-24");
    const allItems = [cOld, cInspect, cNew, cDue, cDone];
    const openSet = new Set(["k3", "k4"]);
    const dueSet = new Set(["k4"]);
    const scope = createCreatedReviewScope("week", "2026-12-24", "This week");

    const plan = buildWalkPlan({
        allItems,
        scope,
        openSet,
        dueSet,
        noteKeyOf: (it) => it.key,
        bornDayOf: (it) => it.born,
        excludeUids: new Set(["e.md#5"]),
    });
    assert.deepEqual(plan.items, [cDue, cNew, cInspect]);
    assert.equal(plan.totalCount, 3);
    assert.equal(plan.reviewableCount, 2);
    assert.equal(plan.inspectOnlyCount, 1);
    assert.equal(plan.inspectOnlyUids.has("b.md#2"), true);
    assert.equal(plan.reviewableUids.has("d.md#4"), true);

    const norm = normalizeWalkScope({ mode: "strict_due", keys: new Set(["a.md#1"]) });
    assert.equal(norm.bypassGoal, false);
    assert.equal(norm.bypassFilters, false);
    const strict = buildWalkPlan({
        order: [cDue, cNew],
        allItems: [cDue, cNew, cOld],
        scope: { keys: new Set(["a.md#1"]) },
    });
    assert.deepEqual(strict.items, [cOld]);
});

test("card-ledger syncPoolFirstSeen backfills once and tracks new cards inside old notes", () => {
    const oldMs = Date.UTC(2026, 2, 1, 12, 0, 0);
    const oldItem = { file: { path: "Concepts/Evergreen.md" }, line: 0, text: "- Old #card", at: oldMs };
    const newInOld = { file: { path: "Concepts/Evergreen.md" }, line: 4, text: "- New #card", at: oldMs };
    const jItem = { file: { path: "Daily/2026-12-23.md" }, line: 1, text: "- J #card", at: oldMs };
    const ankiItem = { file: { path: "Legacy/Anki.md" }, line: 2, text: "- A #card", at: oldMs };
    let dirtyCount = 0;
    let today = "2026-12-24";
    const ankiCreatedMs = Date.UTC(2026, 11, 10, 12, 0, 0);
    const plugin = {
        scheduler: {
            local: {
                state: { cards: { "k:old:0": { added: "2026-04-01" } } },
                noteKey: (it) => (it === oldItem ? "k:old" : it === newInOld ? "k:new" : it === jItem ? "k:j" : "k:anki"),
                subCardsOf: (it) => [{ cardId: `${it === oldItem ? "k:old" : "k:other"}:0` }],
                markDirty() { dirtyCount++; },
            },
        },
        poolService: {
            journalDate: (file) => (file.path.startsWith("Daily/") ? { format: () => "2026-12-23" } : null),
        },
        ankiClient: {
            nidOf: (it) => (it === ankiItem ? ankiCreatedMs : null),
        },
        tracker: {
            businessDay: (ms) => {
                if (ms == null) return today;
                return new Date(ms).toISOString().slice(0, 10);
            },
        },
    };

    const pool1 = { at: 100, card: [oldItem, jItem, ankiItem], cloze: [] };
    assert.equal(syncPoolFirstSeen(plugin, pool1), true);
    assert.equal(dirtyCount, 1);
    assert.equal(cardBornDay(plugin, oldItem), "2026-04-01");
    assert.equal(cardBornDay(plugin, jItem), "2026-12-23");
    assert.equal(cardBornDay(plugin, ankiItem), "2026-12-10");

    assert.equal(syncPoolFirstSeen(plugin, pool1), false);
    assert.equal(dirtyCount, 1);

    today = "2026-12-24";
    const pool2 = { at: 200, card: [oldItem, newInOld, jItem, ankiItem], cloze: [] };
    assert.equal(syncPoolFirstSeen(plugin, pool2), true);
    assert.equal(cardBornDay(plugin, newInOld), "2026-12-24");
});
