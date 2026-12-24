import test from "node:test";
import assert from "node:assert/strict";
import { auditPool } from "../src/core/pool-audit.js";
import {
    activeSpotlights,
    annotateMapTopology,
    buildMapTopologyProfile,
    buildSpatialWalkOrder,
    detectCrystallizeCourts,
    resolveDraftPlacement,
} from "../src/core/pool-topology.js";

test("annotateMapTopology detects shallowTower (with helped/burned exemptions), deepSeed, and hub nodes", () => {
    const mk = (path, text, links, rec, extra = {}) => ({
        it: { file: { path, basename: path.split("/").pop().replace(/\.md$/, "") }, line: 0, text, kind: "card", links },
        noteKey: `b:${path}#1`,
        subject: extra.subject || path.split("/")[0],
        records: rec ? [rec] : [],
        helped: extra.helped || 0,
        tutorCount: extra.tutorCount || 0,
    });

    const map = auditPool([
        mk("Arch/A.md", "- Hub Q [[Alpha]] [[Beta]] [[Gamma]] #card", ["alpha", "beta", "gamma"], { s: 65, reps: 4, d: 4, q: 2, due: 1000, last: 500, ivl: 65 }),
        mk("Math/B.md", "- Shallow exempt helped [[Alpha]] #card", ["alpha"], { s: 70, reps: 5, d: 3, q: 2, due: 1000, last: 500, ivl: 70 }, { helped: 1 }),
        mk("Sys/C.md", "- Burned [[Beta]] #card", ["beta"], { s: 200, reps: 6, d: 3, q: -1, due: 1000, last: 500, ivl: 200 }),
        mk("Bio/D.md", "- DeepSeed [[Gamma]] #card", ["gamma"], { s: 5, reps: 1, d: 5, q: 2, due: 1000, last: 500, ivl: 5 }, { tutorCount: 2 }),
        mk("Arch/E.md", "- Mid shallow [[Alpha]] #card", ["alpha"], { s: 35, reps: 3, d: 5, q: 2, due: 1000, last: 500, ivl: 35 }),
    ]);
    annotateMapTopology(map);

    const [hub, helpedExempt, burned, deepSeed, midShallow] = map.cards;
    assert.equal(hub.topology.shallowTower, 2);
    assert.equal(hub.topology.isHub, true);
    assert.ok(hub.topology.hubDistricts >= 3);
    assert.ok(hub.topology.bridgeUids.length >= 2);
    assert.equal(helpedExempt.topology.shallowTower, 0);
    assert.equal(burned.topology.shallowTower, 0);
    assert.equal(deepSeed.topology.deepSeed, true);
    assert.equal(midShallow.topology.shallowTower, 1);
    assert.equal(map.shallowCount, 2);
    assert.equal(map.deepSeedCount, 1);
    assert.equal(map.hubCount, 1);
});

test("buildSpatialWalkOrder keeps due cards first, orders by fixed subjectOrder, and walks #ct ladder within courts", () => {
    const items = [
        { id: "c1", file: { path: "B.md", basename: "B" }, line: 1, links: ["http"], typeTag: "#ct/check" },
        { id: "c2", file: { path: "A.md", basename: "A" }, line: 1, links: ["http"], typeTag: "#ct/term" },
        { id: "c3", file: { path: "A.md", basename: "A" }, line: 5, links: ["http"], typeTag: "#ct/correction" },
        { id: "c4", file: { path: "C.md", basename: "C" }, line: 1, links: ["fsrs"], typeTag: "#ct/term" },
        { id: "c5", file: { path: "D.md", basename: "D" }, line: 1, links: ["fsrs"], typeTag: "" },
    ];
    const meta = {
        c1: { isDue: false, subject: "Sys", court: "http", typeTag: "#ct/check" },
        c2: { isDue: false, subject: "Sys", court: "http", typeTag: "#ct/term" },
        c3: { isDue: false, subject: "Sys", court: "http", typeTag: "#ct/correction" },
        c4: { isDue: true, subject: "Cog", court: "fsrs", typeTag: "#ct/term" },
        c5: { isDue: false, subject: "Cog", court: "fsrs", typeTag: "" },
    };
    const ordered = buildSpatialWalkOrder(items, (it) => meta[it.id], ["Sys", "Cog"]).map((it) => it.id);
    assert.equal(ordered[0], "c4", "due card stays ahead of non-due cards");
    assert.deepEqual(ordered.slice(1), ["c2", "c3", "c1", "c5"], "Sys precedes Cog and http court walks term -> correction -> check");
});

test("resolveDraftPlacement locates both persisted drafts and unpersisted harvest candidates", () => {
    const map = auditPool([
        {
            it: { file: { path: "Sys/HTTP.md", basename: "HTTP" }, line: 0, text: "- [[HTTP]] safety #card", kind: "card", links: ["http"] },
            noteKey: "b:Sys/HTTP.md#1",
            subject: "Sys",
            records: [{ s: 10, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 10 }],
        },
        {
            it: { file: { path: "Math/Proof.md", basename: "Proof" }, line: 0, text: "- [[HTTP]] state machine #card", kind: "card", links: ["http"] },
            noteKey: "b:Math/Proof.md#1",
            subject: "Math",
            records: [{ s: 20, reps: 3, d: 4, q: 2, due: 1000, last: 500, ivl: 20 }],
        },
        {
            it: { file: { path: "Card Inbox/2026-12-13.md", basename: "2026-12-13" }, line: 4, text: "- [[HTTP]] draft #card", kind: "card", links: ["http"] },
            subject: "Sys",
            draft: { file: { path: "Card Inbox/2026-12-13.md" }, line: 4, text: "- [[HTTP]] draft #card" },
        },
    ]);
    annotateMapTopology(map);
    const rules = [{ name: "Sys", links: new Set(["http"]) }];

    const draftPl = resolveDraftPlacement({ uid: "Card Inbox/2026-12-13.md#4", links: ["http"] }, map, rules);
    assert.equal(draftPl.mode, "draft");
    assert.equal(draftPl.card.uid, "Card Inbox/2026-12-13.md#4");
    assert.equal(draftPl.courtCount, 1, "excludes draft itself from formal court count");
    assert.equal(draftPl.bridgeCount, 1, "detects cross-district bridge count for persisted drafts");

    const ghostPl = resolveDraftPlacement({ uid: "", links: ["http"], text: "[[HTTP]] idempotency" }, map, rules);
    assert.equal(ghostPl.mode, "ghost");
    assert.equal(ghostPl.district, "Sys");
    assert.ok(Number.isFinite(ghostPl.x) && Number.isFinite(ghostPl.y));

    const lapsePl = resolveDraftPlacement({ uid: "", existingCardRef: "Sys/HTTP.md#L1", links: ["http"], text: "re-asked" }, map, rules);
    assert.equal(lapsePl.mode, "lapse");
    assert.equal(lapsePl.card.uid, "Sys/HTTP.md#0");
    assert.equal(lapsePl.stabilityDays, 10);
    assert.equal(lapsePl.bridgeCount, 1);
});

test("detectCrystallizeCourts, activeSpotlights, and buildMapTopologyProfile identify consolidation and frontier targets", () => {
    const mk = (path, text, links, typeTag, rec) => ({
        it: { file: { path, basename: path.split("/").pop().replace(/\.md$/, "") }, line: 0, text, kind: "card", links, typeTag },
        noteKey: `b:${path}#1`,
        subject: path.split("/")[0],
        records: rec ? [rec] : [],
    });
    const map = auditPool([
        mk("Sys/1.md", "- [[Cache]] hit #ct/term #card", ["cache"], "#ct/term", { s: 10, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 10 }),
        mk("Sys/2.md", "- [[Cache]] miss #ct/term #card", ["cache"], "#ct/term", { s: 12, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 12 }),
        mk("Sys/3.md", "- [[Cache]] stampede #card", ["cache"], "", { s: 8, reps: 1, d: 5, q: 2, due: 1000, last: 500, ivl: 8 }),
        mk("Sys/4.md", "- [[Cache]] TTL #ct/term #card", ["cache"], "#ct/term", null),
    ], ["NewTopic"]);
    annotateMapTopology(map);
    const cryst = detectCrystallizeCourts(map, 3);
    assert.equal(cryst.length, 1);
    assert.equal(cryst[0].court, "Cache");
    assert.equal(cryst[0].reason, "fragments");

    const spots = activeSpotlights({ newtopic: "2026-12-10", expired: "2026-12-01" }, "2026-12-13", 7);
    assert.equal(spots.has("newtopic"), true);
    assert.equal(spots.has("expired"), false);

    const prof = buildMapTopologyProfile(map, {
        boostLinks: ["NewTopic"],
        tutorTopics: ["QueueTopic"],
        spotlights: { newtopic: "2026-12-10" },
        todayIso: "2026-12-13",
    });
    assert.equal(prof.spotlightTopics.has("newtopic"), true);
    assert.equal(prof.frontierTopics.has("queuetopic"), true);
});

test("mega-container links & language cards do not spam Hubs or Crystallization, and draft preview matches project links", () => {
    const entries = [];
    const districts = ["AI", "Math", "Sys", "Bio"];
    for (let i = 0; i < 40; i++) {
        const d = districts[i % districts.length];
        entries.push({
            it: { file: { path: `${d}/L${i}.md`, basename: `L${i}` }, line: 0, text: `- phrase ${i} [[MegaLog]] #card`, kind: "card", links: ["megalog"], lang: true },
            noteKey: `b:${d}/L${i}.md#1`,
            subject: d,
            records: [{ s: 10, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 10 }],
        });
    }
    const map = auditPool(entries);
    annotateMapTopology(map);
    assert.equal(map.hubCount, 0, "mega-container link across 40 language cards must not mark them as Hubs");
    assert.equal(detectCrystallizeCourts(map, 3).length, 0, "language cards excluded from crystallization suggestions");

    const rules = [{ name: "AI", links: new Set(["codex", "agent"]) }];
    const ghost = resolveDraftPlacement({ uid: "", links: [], projects: ["codex"], text: "Plain question" }, map, rules);
    assert.equal(ghost.district, "AI");
    assert.equal(ghost.courtCount, 10, "falls back to formal district card count when no sub-court matches");
    assert.equal(ghost.denseWarning, false, "no false dense-court warning on whole-district fallback");

    const plainTextGhost = resolveDraftPlacement({ uid: "", links: [], projects: [], text: "为什么这里有这么多 agent worktree 分支？" }, map, rules);
    assert.equal(plainTextGhost.district, "AI", "plain-text candidate matches configured subject keyword");

    // Single-link copycats across 3 districts must NOT become Hubs, whereas 8+ legacy fragmented courts rank configured subjects first
    const fragEntries = [];
    for (let i = 0; i < 8; i++) {
        fragEntries.push({
            it: { file: { path: `AI/F${i}.md`, basename: `F${i}` }, line: 0, text: `- [[Agent]] fragment ${i} #card`, kind: "card", links: ["agent"] },
            noteKey: `b:AI/F${i}.md#1`,
            subject: "AI",
            legacy: true,
            records: [],
        });
        fragEntries.push({
            it: { file: { path: `Other/U${i}.md`, basename: `U${i}` }, line: 0, text: `- [[Unclassified]] note ${i} #card`, kind: "card", links: ["unclassified"] },
            noteKey: `b:Other/U${i}.md#1`,
            subject: null,
            journal: true,
            legacy: true,
            records: [],
        });
    }
    fragEntries.push({
        it: { file: { path: "Math/M1.md", basename: "M1" }, line: 0, text: "- [[Agent]] math tie #card", kind: "card", links: ["agent"] },
        noteKey: "b:Math/M1.md#1",
        subject: "Math",
        records: [{ s: 12, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 12 }],
    });
    fragEntries.push({
        it: { file: { path: "Sys/S1.md", basename: "S1" }, line: 0, text: "- [[Agent]] sys tie #card", kind: "card", links: ["agent"] },
        noteKey: "b:Sys/S1.md#1",
        subject: "Sys",
        records: [{ s: 12, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 12 }],
    });
    const fragMap = auditPool(fragEntries);
    annotateMapTopology(fragMap);
    assert.equal(fragMap.hubCount, 0, "single-link nodes spanning 3 districts need >= 2 distinct crossLinks to be Hubs");
    const cryst = detectCrystallizeCourts(fragMap, 3);
    assert.equal(cryst.length, 2);
    assert.equal(cryst[0].court, "Agent", "configured subject court ranks ahead of uncategorized court");
});

test("detectCrystallizeCourts stamps crystallizeSuggest only onto top maxSuggestions courts", () => {
    const entries = [];
    const topics = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"];
    for (const [ti, name] of topics.entries()) {
        const count = 4 + ti;
        for (let i = 0; i < count; i++) {
            entries.push({
                it: { file: { path: `AI/${name}_${i}.md`, basename: `${name}_${i}` }, line: 0, text: `- [[${name}]] item ${i} #card`, kind: "card", links: [name.toLowerCase()] },
                noteKey: `b:AI/${name}_${i}.md#1`,
                subject: "AI",
                records: [{ s: 12, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 12 }],
            });
        }
    }
    const map = auditPool(entries);
    annotateMapTopology(map);
    const sug = detectCrystallizeCourts(map, 2);
    assert.equal(sug.length, 2);
    const stamped = map.districts.flatMap((d) => d.courts).filter((c) => c.crystallizeSuggest);
    assert.equal(stamped.length, 2, "only top maxSuggestions courts may carry non-null crystallizeSuggest");
    assert.deepEqual(stamped.map((c) => c.name).sort(), sug.map((s) => s.court).sort());
});
