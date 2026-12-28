import test from "node:test";
import assert from "node:assert/strict";
import { extractWikiLinks, firstWikiLink, getInboxDir, itemSrcRef, itemUid, partitionInboxDrafts } from "../src/core/item-ref.js";

test("itemUid and itemSrcRef separate 0-based internal IDs from 1-based line refs", () => {
    const it = { file: { path: "Notes/A.md" }, line: 4 };
    assert.equal(itemUid(it), "Notes/A.md#4");
    assert.equal(itemSrcRef(it), "Notes/A.md#L5");
    assert.equal(itemUid(null), "");
    assert.equal(itemSrcRef(null), "");
});

test("extractWikiLinks and firstWikiLink handle aliases, headings, basenames, and dedupe", () => {
    const md = "Compare [[Dir/TopicA|Alias]] with [[Dir/TopicA#Section]] and [[topica]] #ct/contrast";
    assert.deepEqual(extractWikiLinks(md), ["Dir/TopicA", "topica"]);
    assert.deepEqual(extractWikiLinks(md, { basename: true, lower: true }), ["topica"]);
    assert.equal(firstWikiLink(md, { basename: true }), "TopicA");
    assert.equal(firstWikiLink("no links <!-- cw:src=[[Hidden]] -->", { stripMarks: true }), "");
});

test("extractWikiLinks with excludeCode ignores fenced code, inline code, and comments", () => {
    const md = [
        "Real [[Dir/RealLink|Alias]] and [[KeepMe]].",
        "```md",
        "[[FencedBacktick]]",
        "```",
        "~~~md",
        "[[FencedTilde]]",
        "~~~",
        "Inline `[[InlineOne]]` and ``[[InlineTwo]]`` plus %% [[ObsComment]] %% and <!-- [[HtmlComment]] -->.",
    ].join("\n");
    assert.deepEqual(
        extractWikiLinks(md, { basename: true, stripMarks: true, excludeCode: true }),
        ["RealLink", "KeepMe"],
    );
});

test("getInboxDir normalizes slashes and partitionInboxDrafts separates ready, cooling, and stale drafts", () => {
    assert.equal(getInboxDir({ settings: { inboxFolder: "/Card Inbox/" } }), "Card Inbox");
    assert.equal(getInboxDir({ settings: {} }), "");
    const drafts = [
        { dateIso: "2026-12-10", meta: { cool: "2026-12-12" } },
        { dateIso: "2026-12-13", meta: { cool: "2026-12-15" } },
        { dateIso: "2026-11-20", meta: { cool: "2026-11-21" } },
        { dateIso: "2026-12-11", meta: {} },
    ];
    const parts = partitionInboxDrafts(drafts, "2026-12-13", 14);
    assert.equal(parts.ready.length, 2);
    assert.equal(parts.cooling.length, 1);
    assert.equal(parts.stale.length, 1);
});
