import test from "node:test";
import assert from "node:assert/strict";
import { getAgentDeckFolders, getAgentDeckPlugin, getAgentDeckQuestionsApi, getSemanticEmbedder, getSpiralPlugin, getTutorDelegator, openAgentDeckSession } from "../src/host/bridges.js";
import { createVaultDeltaWatcher, notifyStateChange } from "../src/host/state-sync.js";

test("bridges expose external plugin adapters with mobile guards and safe fallbacks", async () => {
    const calls = [];
    const ad = {
        api: {
            getRecentQuestions: async () => [],
            delegate: async () => true,
            openSession: async (agent, sid) => calls.push([agent, sid]),
        },
        settings: {
            dream: { dir: "/Custom/Dream/" },
            doneFile: "/Custom/Done/archive.md",
        },
    };
    const spiral = { settings: { dayCutoff: 4 } };
    const embedder = { embedCached: async () => [] };
    const plugin = {
        mobile: false,
        app: { plugins: { plugins: { "agent-deck": ad, "nautilus-spiral": spiral, "second-brain-local": embedder } } },
    };

    assert.equal(getAgentDeckPlugin(plugin), ad);
    assert.equal(typeof getAgentDeckQuestionsApi(plugin), "function");
    assert.equal(typeof getTutorDelegator(plugin), "function");
    assert.deepEqual(getAgentDeckFolders(plugin), {
        dream: ["Custom/Dream", "Agent Deck/记忆", "Agent Deck/memories"],
        done: ["Custom/Done", "Agent Deck/done"],
    });
    assert.equal(getSpiralPlugin(plugin), spiral);
    assert.equal(getSemanticEmbedder(plugin), embedder);

    assert.equal(await openAgentDeckSession(plugin.app, "agy", "abc"), true);
    assert.deepEqual(calls, [["antigravity", "abc"]]);
    assert.equal(await openAgentDeckSession(plugin.app, "claude", "history"), false);
    assert.equal(await openAgentDeckSession(plugin.app, "claude", "side"), false);

    const mobilePlugin = { ...plugin, mobile: true };
    assert.equal(getAgentDeckPlugin(mobilePlugin), null);
    assert.equal(getSemanticEmbedder(mobilePlugin), null);
});

test("notifyStateChange coordinates cache invalidation, view refreshes, goal bars, and map events", () => {
    const emitted = [];
    let goalCalls = 0, viewRenders = 0, badgeRefreshes = 0, mapLoads = 0;
    const vw1 = { activeMode: "inbox", isEditingInline: () => true, render: () => viewRenders++, refreshTabBadges: () => badgeRefreshes++, updateGoal: () => goalCalls++ };
    const vw2 = { activeMode: "main", isEditingInline: () => false, render: () => viewRenders++, refreshTabBadges: () => badgeRefreshes++, updateGoal: () => goalCalls++ };
    const plugin = {
        poolService: { cache: { card: [] } },
        _deltaPulse: { day: "2026-12-13", count: 2 },
        app: { vault: {} },
        views: () => [vw1, vw2],
        mapViews: () => [{ loadMap: () => mapLoads++ }],
        emitMap: (evt) => emitted.push(evt),
    };

    notifyStateChange(plugin, "goal");
    assert.equal(goalCalls, 2);

    notifyStateChange(plugin, "inbox", { renderViews: true, respectEditing: true });
    assert.equal(plugin.poolService.cache, null);
    assert.equal(plugin._deltaPulse, null);
    assert.equal(viewRenders, 0, "respectEditing skips inline-editing inbox view");
    assert.equal(badgeRefreshes, 1, "respectEditing refreshes non-triage tab badges");
    assert.deepEqual(emitted, [{ type: "inboxChanged" }]);

    notifyStateChange(plugin, "settings", { pool: true, renderViews: true, reloadMap: true });
    assert.equal(viewRenders, 2);
    assert.equal(mapLoads, 1);
});

test("createVaultDeltaWatcher suppresses internal writes and disposes cleanly", async () => {
    const emitted = [];
    let viewRenders = 0;
    const plugin = {
        settings: { inboxFolder: "Card Inbox" },
        poolService: { cache: { card: [] } },
        _deltaPulse: { count: 1 },
        _internalWriteAt: Date.now(),
        app: { vault: {} },
        views: () => [{ activeMode: "inbox", isEditingInline: () => false, render: () => viewRenders++ }],
        emitMap: (e) => emitted.push(e),
    };
    const watcher = createVaultDeltaWatcher(plugin);
    watcher.onFile({ path: "Card Inbox/2026-12-13.md" });
    assert.equal(plugin.poolService.cache, null);
    await new Promise((r) => setTimeout(r, 500));
    assert.equal(viewRenders, 0, "internal write does not schedule external reload");

    plugin._internalWriteAt = Date.now() - 2000;
    watcher.onFile({ path: "Card Inbox/2026-12-13.md" });
    await new Promise((r) => setTimeout(r, 520));
    assert.equal(viewRenders, 1);
    assert.deepEqual(emitted, [{ type: "inboxChanged" }]);
    watcher.dispose();
});
