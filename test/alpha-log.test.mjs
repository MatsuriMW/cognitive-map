import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS } from "../src/core/constants.js";
import { logDismissedKey, logHelpedCard, logPromotedKey, logRetiredCard, readAllDeltaLogs, readAlphaSummary, readHelpedCount, readWeeklyPromotedCount } from "../src/host/alpha-log.js";

function makeAlphaPlugin(initial = {}) {
    const files = new Map();
    const makeEntry = (p, c) => ({ file: { path: p, basename: p.split("/").pop().replace(/\.md$/, "") }, content: c });
    for (const [p, c] of Object.entries(initial)) files.set(p, makeEntry(p, c));
    const folders = new Set(["Card Inbox"]);
    return {
        settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
        tracker: { businessDay: () => "2026-12-09" },
        app: {
            vault: {
                getAbstractFileByPath: (p) => files.get(p)?.file || (folders.has(p) ? { path: p } : null),
                createFolder: async (p) => folders.add(p),
                create: async (p, content) => { const e = makeEntry(p, content); files.set(p, e); return e.file; },
                cachedRead: async (f) => files.get(f.path).content,
                process: async (f, fn) => { const e = files.get(f.path); e.content = fn(e.content); },
            },
        },
        _files: files,
    };
}

test("alpha-log records _helped.md, _retired.md, counts weekly promoted, and supports undo", async () => {
    const p = makeAlphaPlugin({
        "Card Inbox/_promoted.md": "---\nprivate: true\n---\n\n- 2026-12-01 `old1`\n- 2026-12-05 `w1` [[Redis]]\n- 2026-12-09 `w2`\n",
    });
    assert.equal(await readWeeklyPromotedCount(p, "2026-12-09"), 2);

    const item = { file: { path: "Concepts/Redis.md" }, line: 9, text: "- [[Redis]] 为什么用 HSETNX？ #card" };
    assert.equal(await readHelpedCount(p, item), 0);

    const h1 = await logHelpedCard(p, item, "2026-12-09");
    assert.equal(h1.ok, true);
    assert.equal(h1.count, 1);
    assert.equal(await readHelpedCount(p, item), 1);
    assert.match(p._files.get("Card Inbox/_helped.md").content, /private: true/);

    assert.equal(await h1.undo(), true);
    assert.equal(await readHelpedCount(p, item), 0);

    const r1 = await logRetiredCard(p, item, { tag: "obsolete", todayIso: "2026-12-09" });
    assert.equal(r1.ok, true);
    const retired = p._files.get("Card Inbox/_retired.md").content;
    assert.match(retired, /\[obsolete\] \[\[Redis\]\] · Concepts\/Redis\.md#L10/);
    assert.equal(await r1.undo(), true);
    assert.doesNotMatch(p._files.get("Card Inbox/_retired.md").content, /\[obsolete\]/);

    await logHelpedCard(p, item, "2026-12-09");
    await logHelpedCard(p, { file: { path: "Concepts/HTTP.md" }, line: 2, text: "- [[HTTP]] 幂等 #card" }, "2026-12-09");
    assert.ok(p._internalWriteAt > 0);
    assert.deepEqual(await readAlphaSummary(p, "2026-12-09"), { weeklyPromoted: 2, totalHelped: 2 });

    let reads = 0;
    const origRead = p.app.vault.cachedRead;
    p.app.vault.cachedRead = async (f) => { reads++; return origRead(f); };
    // readAlphaSummary above populated the cache, so readHelpedCount hits cache with 0 reads
    assert.equal(await readHelpedCount(p, item), 1);
    assert.equal(await readHelpedCount(p, item), 1);
    assert.equal(reads, 0, "cached lookup avoids rescanning _helped.md");
});

test("unified delta log helpers read all logs and deduplicate promoted/dismissed writes with undo", async () => {
    const p = makeAlphaPlugin();
    const prom = await logPromotedKey(p, { key: "k1", text: "- [[Cache]] #ct/check", src: "Notes/A.md#L2", day: "2026-12-10" });
    assert.equal(prom.ok, true);
    assert.equal(prom.skipped, false);
    const promDup = await logPromotedKey(p, { key: "k1", text: "- [[Cache]]", src: "Notes/A.md#L2", day: "2026-12-10" });
    assert.equal(promDup.skipped, true);

    const dis = await logDismissedKey(p, { key: "k2", text: "- No link", fallbackTopic: "Fallback", day: "2026-12-10" });
    assert.equal(dis.ok, true);
    const disDup = await logDismissedKey(p, { key: "k2", text: "- No link", day: "2026-12-10" });
    assert.equal(disDup.skipped, true);

    const all = await readAllDeltaLogs(p);
    assert.match(all.promoted, /`k1` \[\[Cache\]\] · Notes\/A\.md#L2/);
    assert.match(all.dismissed, /`k2` \[\[Fallback\]\]/);

    assert.equal(await dis.undo(), true);
    assert.equal(await prom.undo(), true);
    const after = await readAllDeltaLogs(p);
    assert.doesNotMatch(after.promoted, /k1/);
    assert.doesNotMatch(after.dismissed, /k2/);
});
