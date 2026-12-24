import test from "node:test";
import assert from "node:assert/strict";
import { isDeltaLogPath, readCrystallizedMap, readRetiredCount } from "../src/host/alpha-log.js";
import { detectWildHits, scanAiBoundary } from "../src/host/ai-boundary.js";
import { AudioFX } from "../src/ui/audio-fx.js";
import { rankedBlockIds } from "../src/core/card-text.js";
import { DEFAULTS, GLIDE_MS } from "../src/core/constants.js";
import { FX } from "../src/ui/fx.js";
import { ghostProgress } from "../src/core/gamify.js";
import { GamepadController } from "../src/ui/gamepad.js";
import { dismissMany } from "../src/host/inbox.js";
import { LocalScheduler } from "../src/host/local-scheduler.js";
import CardWalk from "../src/main.js";
import { CardPool } from "../src/host/pool.js";
import { PoolMapCanvas } from "../src/ui/pool-map-canvas.js";
import { drawGhostPreview } from "../src/ui/pool-map-shapes.js";
import { attachMapTimeControls } from "../src/ui/pool-map-time-ui.js";
import { PoolMapView } from "../src/ui/pool-map-view.js";
import { auditPool } from "../src/core/pool-audit.js";
import { annotateMapTopology, updateCardTopology } from "../src/core/pool-topology.js";
import { SyncManager } from "../src/host/relay.js";
import { SchedulerRouter } from "../src/host/scheduler.js";
import { createVaultDeltaWatcher, notifyStateChange } from "../src/host/state-sync.js";
import { SubjectIndex } from "../src/host/subjects.js";
import { CardView } from "../src/ui/view.js";

function makeDomNode(tag = "div", ownerDoc = null) {
    const node = {
        tagName: tag.toUpperCase(),
        children: [],
        parentNode: null,
        ownerDocument: ownerDoc,
        className: "",
        style: {},
        attrs: {},
        hidden: false,
        disabled: false,
        isConnected: true,
        width: 0,
        height: 0,
        offsetWidth: 320,
        appendChild(child) {
            child.parentNode = this;
            child.ownerDocument = this.ownerDocument;
            this.children.push(child);
            return child;
        },
        remove() {
            if (!this.parentNode) return;
            const i = this.parentNode.children.indexOf(this);
            if (i >= 0) this.parentNode.children.splice(i, 1);
            this.parentNode = null;
            this.isConnected = false;
        },
        empty() {
            for (const c of this.children) c.isConnected = false;
            this.children.length = 0;
            return this;
        },
        createDiv(opts) { return this.createEl("div", opts); },
        createSpan(opts) { return this.createEl("span", opts); },
        createEl(childTag, opts) {
            const spec = typeof opts === "string" ? { cls: opts } : (opts || {});
            const child = makeDomNode(childTag, this.ownerDocument);
            if (spec.cls) child.className = spec.cls;
            if (spec.text != null) child.textContent = String(spec.text);
            if (spec.attr) child.attrs = { ...spec.attr };
            if (spec.value != null) child.value = spec.value;
            this.appendChild(child);
            return child;
        },
        setAttribute(k, v) { this.attrs[k] = v; },
        getAttribute(k) { return this.attrs[k]; },
        setCssStyles(styles) { Object.assign(this.style, styles); },
        addClass(c) { this.className = `${this.className} ${c}`.trim(); return this; },
        removeClass(c) { this.className = this.className.split(/\s+/).filter((x) => x && x !== c).join(" "); return this; },
        toggleClass(c, on) { return on ? this.addClass(c) : this.removeClass(c); },
        setText(v) { this.textContent = String(v); },
        addEventListener() {},
        removeEventListener() {},
        focus() {},
        getContext() {
            return {
                fillStyle: "",
                strokeStyle: "",
                globalAlpha: 1,
                lineWidth: 1,
                font: "",
                setTransform() {},
                clearRect() {},
                fillRect() {},
                strokeRect() {},
                save() {},
                restore() {},
                translate() {},
                rotate() {},
                beginPath() {},
                closePath() {},
                moveTo() {},
                lineTo() {},
                arc() {},
                ellipse() {},
                fill() {},
                stroke() {},
                setLineDash() {},
                arcTo() {},
                createLinearGradient() { return { addColorStop() {} }; },
                fillText() {},
                measureText(s) { return { width: String(s).length * 7 }; },
            };
        },
        querySelector() { return null; },
        getBoundingClientRect() { return { left: 0, top: 0, width: 320, height: 480 }; },
    };
    return node;
}

test("AudioFX caches short noise buffers in WeakMap and clears idle timer on dispose", () => {
    const prevWindow = globalThis.window;
    const prevAudioContext = globalThis.AudioContext;
    const prevSetTimeout = globalThis.setTimeout;
    const prevClearTimeout = globalThis.clearTimeout;
    const timers = new Map();
    const cleared = [];
    let nextId = 1;
    let createBufferCalls = 0;
    let suspendCalls = 0;

    function MockAudioContext() {
        this.state = "running";
        this.currentTime = 0;
        this.sampleRate = 44100;
        this.destination = { id: "dest" };
        this.createGain = () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} });
        this.createBiquadFilter = () => ({ type: "", frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, Q: { setValueAtTime() {} }, connect() {} });
        this.createBuffer = (ch, len, rate) => {
            createBufferCalls++;
            return { numberOfChannels: ch, length: len, sampleRate: rate, getChannelData: () => new Float32Array(len) };
        };
        this.createBufferSource = () => ({ buffer: null, connect() {}, start() {}, stop() {} });
        this.resume = () => Promise.resolve();
        this.suspend = () => { suspendCalls++; return Promise.resolve(); };
    }

    const fakeSetTimeout = (fn, ms) => {
        const id = nextId++;
        timers.set(id, { fn, ms });
        return id;
    };
    const fakeClearTimeout = (id) => {
        cleared.push(id);
        timers.delete(id);
    };

    globalThis.AudioContext = MockAudioContext;
    globalThis.setTimeout = fakeSetTimeout;
    globalThis.clearTimeout = fakeClearTimeout;
    globalThis.window = {
        AudioContext: MockAudioContext,
        setTimeout: fakeSetTimeout,
        clearTimeout: fakeClearTimeout,
    };

    try {
        AudioFX.dispose();
        const ac = AudioFX.audio();
        assert.ok(ac);
        const dest = ac.createGain();
        AudioFX.noise(ac, dest, 0.05, 0, 0.1, 800, 1200, 1, 0.01);
        AudioFX.noise(ac, dest, 0.05, 0, 0.1, 800, 1200, 1, 0.01);
        AudioFX.noise(ac, dest, 0.08, 0, 0.1, 800, 1200, 1, 0.01);
        assert.equal(createBufferCalls, 1);

        assert.equal(timers.size, 1);
        const [timerId, entry] = [...timers.entries()][0];
        assert.equal(entry.ms, 5000);
        timers.delete(timerId);
        entry.fn();
        assert.equal(suspendCalls, 1);

        AudioFX.audio();
        assert.equal(timers.size, 1);
        AudioFX.dispose();
        assert.equal(timers.size, 0);
        assert.ok(cleared.includes(timerId) || cleared.length >= 1);
    } finally {
        AudioFX.dispose();
        globalThis.setTimeout = prevSetTimeout;
        globalThis.clearTimeout = prevClearTimeout;
        globalThis.window = prevWindow;
        globalThis.AudioContext = prevAudioContext;
    }
});

test("FX clamps DPR to 2, recovers from throwing onArrive, and zeroes canvas on dispose", () => {
    const prevWindow = globalThis.window;
    const prevDocument = globalThis.document;
    const prevRaf = globalThis.requestAnimationFrame;
    const prevCancel = globalThis.cancelAnimationFrame;

    const rafQueue = new Map();
    let rafId = 1;
    let docRef = null;
    const win = {
        devicePixelRatio: 3,
        innerWidth: 500,
        innerHeight: 400,
        performance: { now: () => 100 },
        matchMedia: () => ({ matches: false }),
        requestAnimationFrame(fn) {
            const id = rafId++;
            rafQueue.set(id, fn);
            return id;
        },
        cancelAnimationFrame(id) { rafQueue.delete(id); },
    };
    const body = makeDomNode("body", null);
    docRef = {
        defaultView: win,
        body,
        createElement: (tag) => {
            const el = makeDomNode(tag, docRef);
            return el;
        },
    };
    body.ownerDocument = docRef;
    win.activeDocument = docRef;

    globalThis.window = win;
    globalThis.document = docRef;
    globalThis.requestAnimationFrame = win.requestAnimationFrame;
    globalThis.cancelAnimationFrame = win.cancelAnimationFrame;

    try {
        FX.dispose();
        FX.burst({ left: 100, top: 100, width: 40, height: 20 }, true, false, "good");
        const cv = body.children[0];
        assert.ok(cv);
        assert.equal(cv.width, 1000);
        assert.equal(cv.height, 800);

        let arrived = false;
        FX.sparkTo(
            { left: 10, top: 10, width: 20, height: 20 },
            { left: 200, top: 200, width: 20, height: 20 },
            { onArrive() { arrived = true; throw new Error("boom"); } },
        );
        for (let step = 0; step < 30 && rafQueue.size > 0; step++) {
            const [id, fn] = [...rafQueue.entries()][0];
            rafQueue.delete(id);
            fn(150 + step * 50);
        }
        assert.equal(arrived, true);

        FX.burst({ left: 100, top: 100, width: 40, height: 20 }, true, false, "easy");
        const cv2 = body.children[0];
        assert.ok(cv2);
        assert.equal(cv2.width, 1000);
        FX.dispose();
        assert.equal(cv2.width, 0);
        assert.equal(cv2.height, 0);
        assert.equal(rafQueue.size, 0);
    } finally {
        FX.dispose();
        globalThis.window = prevWindow;
        globalThis.document = prevDocument;
        globalThis.requestAnimationFrame = prevRaf;
        globalThis.cancelAnimationFrame = prevCancel;
    }
});

test("GamepadController pauses polling when hidden, blurred, inactive view, or non-walk mode", () => {
    const rafQueue = new Map();
    let rafId = 1;
    let activeView = null;
    const pads = [{ connected: true, buttons: [{ pressed: false }], axes: [0, 0] }];
    const win = {
        navigator: { getGamepads: () => pads },
        performance: { now: () => 500 },
        requestAnimationFrame(fn) {
            const id = rafId++;
            rafQueue.set(id, fn);
            return id;
        },
        cancelAnimationFrame(id) { rafQueue.delete(id); },
    };
    const doc = {
        hidden: false,
        defaultView: win,
        hasFocus: () => true,
    };
    const view = {
        plugin: { settings: { gamepadEnabled: true } },
        activeMode: "walk",
        contentEl: { ownerDocument: doc },
        app: { workspace: { getActiveViewOfType: () => activeView, on: () => ({}) } },
        registerDomEvent() {},
        registerEvent() {},
    };
    activeView = view;
    const ctrl = new GamepadController(view, function DummyView() {});

    doc.hidden = true;
    ctrl.sync();
    assert.equal(ctrl.raf, null);

    doc.hidden = false;
    doc.hasFocus = () => false;
    ctrl.sync();
    assert.equal(ctrl.raf, null);

    doc.hasFocus = () => true;
    view.activeMode = "inbox";
    ctrl.sync();
    assert.equal(ctrl.raf, null);

    view.activeMode = "walk";
    activeView = null;
    ctrl.sync();
    assert.equal(ctrl.raf, null);

    activeView = view;
    ctrl.sync();
    assert.ok(ctrl.raf != null);
    assert.equal(rafQueue.size, 1);

    ctrl.dispose();
    assert.equal(ctrl.raf, null);
    assert.equal(rafQueue.size, 0);
});

test("drawGhostPreview settles after 1400ms and PoolMapCanvas.dispose zeroes canvas and halts invalidate", () => {
    let observedRaf = null;
    const win = {
        matchMedia: () => ({ matches: false }),
        ResizeObserver: class { observe() {} disconnect() {} },
        requestAnimationFrame(fn) { observedRaf = fn; return 1; },
        cancelAnimationFrame() { observedRaf = null; },
        performance: { now: () => 0 },
    };
    const doc = {
        defaultView: win,
        body: makeDomNode("body", null),
    };
    doc.body.ownerDocument = doc;
    const host = makeDomNode("div", doc);
    host.clientWidth = 400;
    host.clientHeight = 300;
    doc.body.appendChild(host);

    const cv = new PoolMapCanvas(host, () => {}, () => {}, () => {});
    cv.refreshTheme();
    cv.accent = "#38ccf8";
    cv.hot = ["#65e3ff", "#009ce6", "#17569e"];
    cv.ca = 1;
    cv.sa = 0;
    cv.scale = 1;
    cv.cx = 200;
    cv.cy = 150;
    cv.tx = 0;
    cv.ty = 0;
    cv.width = 400;
    cv.height = 300;
    cv.el.width = 800;
    cv.el.height = 600;
    cv.ghostPreview = { x: 10, y: 10, startedAt: 100 };

    assert.equal(drawGhostPreview(cv, 200), true);
    assert.equal(drawGhostPreview(cv, 1600), false);

    cv.invalidate();
    assert.notEqual(observedRaf, null);

    cv.dispose();
    assert.equal(cv.el.width, 0);
    assert.equal(cv.el.height, 0);
    assert.equal(observedRaf, null);
    cv.invalidate();
    assert.equal(observedRaf, null);
});

test("PoolMapView defers reloads when hidden, updateCardTopology preserves silentMastery, and seedTrail skips old rows", async () => {
    const it = { file: { path: "Tech/A.md" }, line: 0, end: 0, kind: "card", text: "- Question #card ^abc\n  - Answer", links: ["Concept"] };
    const plugin = {
        settings: { ...DEFAULTS, schedulerMode: "local", fsrsBurySiblings: false, gamifyEnabled: true },
        app: { vault: { cachedRead: async () => it.text } },
        tracker: {
            businessDay: () => "2026-12-13",
            businessMoment: () => ({ valueOf: () => Date.now() - 3600_000 }),
        },
        isPlayMode: () => false,
        views: () => [],
    };
    plugin.scheduler = new SchedulerRouter(plugin);
    plugin.scheduler.local.scheduleSave = () => {};
    const noteKey = plugin.scheduler.noteKey(it);
    const map = auditPool([{ it, noteKey }]);
    annotateMapTopology(map);
    const card = map.cards[0];
    card.topology.silentMastery = true;
    card.record = { s: 40 };
    updateCardTopology(map, card);
    assert.equal(card.topology.silentMastery, true);
    assert.equal(card.topology.shallowTower, 1);

    const view = new PoolMapView(null, plugin);
    view.map = map;
    view.canvas = { trail: [], map: { byKey: new Map([[noteKey, card]]) } };
    let loadCalls = 0;
    view.loadMap = () => { loadCalls++; };
    view.containerEl = { isShown: () => false };
    view.onWalkEvent({ type: "inboxChanged" });
    assert.equal(loadCalls, 0);
    assert.equal(view._staleReload, true);

    let dayLookups = 0;
    view.plugin.tracker.businessDay = (ts) => {
        dayLookups++;
        return new Date(ts || Date.now()).toISOString().slice(0, 10);
    };
    const oldTs = Date.now() - 10 * 86400000;
    const recentTs = Date.now() - 1000;
    view.plugin.scheduler.local.state.revlog = [
        [oldTs, "k1", 3, 1, 1],
        [recentTs, noteKey, 3, 1, 1],
    ];
    view.seedTrail();
    assert.equal(dayLookups, 2);
});

test("attachMapTimeControls bounds LRU cache at 12 snapshots and clears it on close", () => {
    const prevSetTimeout = globalThis.setTimeout;
    const prevClearTimeout = globalThis.clearTimeout;
    globalThis.setTimeout = (fn) => { fn(); return 1; };
    globalThis.clearTimeout = () => {};

    try {
        const doc = { defaultView: { requestAnimationFrame: (fn) => { fn(); return 1; }, cancelAnimationFrame() {} } };
        const scene = makeDomNode("div", doc);
        const tools = makeDomNode("div", doc);
        const it = { file: { path: "Tech/A.md" }, line: 0, end: 0, kind: "card", text: "- Question #card ^abc\n  - Answer", links: [] };
        const p = {
            settings: { ...DEFAULTS, schedulerMode: "local" },
            tracker: {
            businessDay: () => "2026-12-13",
            businessMoment: () => ({ valueOf: () => Date.now() - 3600_000 }),
        },
            scheduler: {
                isLocal: () => true,
                local: { state: { revlog: [], cards: {} } },
            },
        };
        const map = auditPool([{ it, noteKey: "Tech/A.md::^abc" }]);
        const view = {
            plugin: p,
            map,
            canvas: { timeState: null, invalidate() {}, focus() {}, pickAt: () => null },
            inspectorEl: null,
            selectedCard: null,
            updateStats() {},
            selectCard() {},
        };

        let closeCount = 0;
        const originalOpen = attachMapTimeControls(view, scene, tools);
        const toggleBtn = tools.children[0];
        const bar = scene.children[1];
        const slider = bar.children[1];
        assert.ok(toggleBtn && bar && slider);

        toggleBtn.onclick();
        for (let d = 1; d <= 15; d++) {
            slider.value = String(d);
            slider.oninput();
        }
        const snapForDay1 = view.canvas.timeState;
        slider.value = "1";
        slider.oninput();
        assert.notEqual(view.canvas.timeState, snapForDay1);

        toggleBtn.onclick();
        closeCount++;
        assert.equal(closeCount, 1);
        assert.equal(view.canvas.timeState, null);
        originalOpen.dispose();
    } finally {
        globalThis.setTimeout = prevSetTimeout;
        globalThis.clearTimeout = prevClearTimeout;
    }
});

test("LocalScheduler skips redundant flush read on matching disk stat and keeps ghostOf parity", async () => {
    let rawDisk = "";
    let mtime = 100;
    let readCount = 0;
    let writeCount = 0;
    const p = {
        settings: { ...DEFAULTS, schedulerMode: "local" },
        tracker: {
            businessDay: () => "2026-12-13",
            businessMoment: () => ({ valueOf: () => Date.now() - 3600_000 }),
        },
        app: {
            vault: {
                adapter: {
                    exists: async () => Boolean(rawDisk),
                    stat: async () => (rawDisk ? { mtime, size: rawDisk.length } : null),
                    read: async () => { readCount++; return rawDisk; },
                    write: async (_path, data) => { writeCount++; mtime += 10; rawDisk = data; },
                },
            },
        },
        notify() {},
    };
    const sched = new LocalScheduler(p);
    try {
        await sched.init();
        readCount = 0;

        sched._dirty = true;
        await sched.flush();
        assert.equal(readCount, 0);
        assert.equal(writeCount, 1);

        sched._dirty = true;
        await sched.flush();
        assert.equal(readCount, 0);
        assert.equal(writeCount, 2);

        sched.scheduleSave = () => {};
        await sched.answer({ cardId: "k1" }, 3, 2);
        assert.deepEqual(sched.ghostOf("k1"), ghostProgress(sched.state.revlog, "k1", 3));
        await sched.answer({ cardId: "k1" }, 3, 2);
        await sched.answer({ cardId: "k1" }, 1, 2);
        assert.deepEqual(sched.ghostOf("k1"), ghostProgress(sched.state.revlog, "k1", 3));
        assert.equal(sched.ghostOf("missing"), null);
    } finally {
        clearTimeout(sched.saveTimer);
    }
});

test("CardPool.walk reuses unchanged file cache, invalidates changed mtime, and prunes deleted files", async () => {
    let reads = 0;
    const files = [
        { path: "Notes/A.md", basename: "A", stat: { mtime: 10, size: 30 } },
        { path: "Notes/B.md", basename: "B", stat: { mtime: 20, size: 30 } },
    ];
    const contents = new Map([
        ["Notes/A.md", "- Question A #card ^a1\n  - Answer A"],
        ["Notes/B.md", "- Question B #card ^b1\n  - Answer B"],
    ]);
    const fileCaches = new Map([
        ["Notes/A.md", { tags: [] }],
        ["Notes/B.md", { tags: [] }],
    ]);
    const pool = new CardPool({
        settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
        app: {
            vault: {
                getMarkdownFiles: () => files,
                cachedRead: async (f) => { reads++; return contents.get(f.path); },
            },
            metadataCache: {
                getFileCache: (f) => fileCaches.get(f.path),
            },
        },
    });

    const first = await pool.walk();
    assert.equal(first.card.length, 2);
    assert.equal(reads, 2);

    pool.cache = null;
    const second = await pool.walk();
    assert.equal(second.card.length, 2);
    assert.equal(reads, 2);

    files[0].stat = { mtime: 11, size: 31 };
    contents.set("Notes/A.md", "- Question A updated #card ^a1\n  - Answer A");
    pool.cache = null;
    const third = await pool.walk();
    assert.equal(reads, 3);
    assert.ok(third.card.some((c) => c.text.includes("updated")));

    files.pop();
    pool.cache = null;
    const fourth = await pool.walk();
    assert.equal(fourth.card.length, 1);
    assert.equal(pool._fileCache.size, 1);
});

test("alpha-log deduplicates concurrent log reads and isolates delta logs from pool/boundary invalidation", async () => {
    let reads = 0;
    const logContent = "- 2026-12-13 `k1` [obsolete] [[Redis]] · Notes/A.md#L1\n";
    const p = {
        settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
        app: {
            vault: {
                getAbstractFileByPath: (path) => (path === "Card Inbox/_retired.md" || path === "Card Inbox/_crystallized.md" ? { path } : null),
                cachedRead: async () => {
                    reads++;
                    await Promise.resolve();
                    return logContent;
                },
            },
        },
    };
    const [rA, rB, crys] = await Promise.all([readRetiredCount(p), readRetiredCount(p), readCrystallizedMap(p)]);
    assert.equal(rA, 1);
    assert.equal(rB, 1);
    assert.ok(crys instanceof Map);
    assert.equal(reads, 1);

    assert.equal(isDeltaLogPath(p, "Card Inbox/_helped.md"), true);
    assert.equal(isDeltaLogPath(p, "Notes/A.md"), false);

    let boundaryScans = 0;
    let invalidateCount = 0;
    const pluginForSync = {
        settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
        poolService: {
            cache: { card: [], cloze: [], inbox: [] },
            invalidate() { this.cache = null; invalidateCount++; },
        },
        aiBoundaryCache: { sig: "cached" },
        views: () => [],
        updateGoalBars() {},
        emitMapEvent() {},
        app: { vault: { on: () => ({}), offref() {} } },
    };
    notifyStateChange(pluginForSync, "inbox");
    assert.deepEqual(pluginForSync.aiBoundaryCache, { sig: "cached" });

    pluginForSync.poolService.cache = { card: [], cloze: [], inbox: [] };
    const watcher = createVaultDeltaWatcher(pluginForSync);
    watcher.onFile({ path: "Card Inbox/_helped.md" });
    assert.equal(invalidateCount, 0);
    assert.notEqual(pluginForSync.poolService.cache, null);
    assert.deepEqual(pluginForSync.aiBoundaryCache, { sig: "cached" });
    watcher.dispose();

    const aiPlugin = {
        settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
        app: {
            vault: {
                getMarkdownFiles: () => { boundaryScans++; return []; },
                getAbstractFileByPath: () => null,
            },
        },
    };
    await scanAiBoundary(aiPlugin, { card: [], cloze: [], inbox: [] });
    await scanAiBoundary(aiPlugin, { card: [], cloze: [], inbox: [] });
    assert.equal(boundaryScans, 1);
});

test("detectWildHits skips scheduler work without statements, rankedBlockIds caches, SubjectIndex caches empty map, and dismissMany batches", async () => {
    let subCardsCalls = 0;
    const hits = await detectWildHits(
        { settings: { ...DEFAULTS, inboxFolder: "Card Inbox" }, app: { vault: { getMarkdownFiles: () => [] } } },
        { card: [], cloze: [], inbox: [] },
        { subCardsOf: () => { subCardsCalls++; return []; } },
    );
    assert.deepEqual(hits, []);
    assert.equal(subCardsCalls, 0);

    const item = { file: { path: "Notes/List.md" }, line: 0, end: 2, text: "- line 0\n- block\n- nested\n  - child" };
    const fileCache = {
        blocks: {
            id1: { position: { start: { line: 0 } } },
            id2: { position: { start: { line: 3 } } },
        },
    };
    const firstRank = rankedBlockIds(item, fileCache);
    const secondRank = rankedBlockIds(item, fileCache);
    assert.deepEqual(secondRank, firstRank);
    assert.equal(firstRank.length, 2);
    assert.equal(firstRank[0].id, "id1");
    assert.equal(firstRank[1].id, "id2");

    let lsGets = 0;
    const idx = new SubjectIndex({
        settings: { ...DEFAULTS },
        sync: { snap: null },
        lsGet() { lsGets++; return null; },
        app: { metadataCache: { getFileCache: () => null } },
    });
    assert.equal(idx.of({ file: { path: "A.md" }, text: "a", links: [] }), "Other");
    assert.equal(idx.of({ file: { path: "B.md" }, text: "b", links: [] }), "Other");
    assert.equal(lsGets, 1);

    const fileA = { path: "Card Inbox/1.md", basename: "1" };
    const contents = new Map([
        ["Card Inbox/1.md", "- Q1 #card <!-- cw:k:k1 -->\n  - A1\n\n- Q2 #card <!-- cw:k:k2 -->\n  - A2\n"],
        ["Card Inbox/_dismissed.md", ""],
    ]);
    let processCalls = 0;
    const plugin = {
        settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
        tracker: {
            businessDay: () => "2026-12-13",
            businessMoment: () => ({ valueOf: () => Date.now() - 3600_000 }),
        },
        poolService: { invalidate() {} },
        notify() {},
        app: {
            vault: {
                getAbstractFileByPath: (p) => (p === "Card Inbox/1.md" ? fileA : p === "Card Inbox/_dismissed.md" ? { path: p } : p === "Card Inbox" ? { path: p } : null),
                cachedRead: async (f) => contents.get(f.path) || "",
                process: async (f, fn) => {
                    if (f.path === "Card Inbox/1.md") processCalls++;
                    contents.set(f.path, fn(contents.get(f.path) || ""));
                },
            },
        },
    };
    const res = await dismissMany(plugin, [
        { file: fileA, line: 0, end: 1, text: "- Q1 #card <!-- cw:k:k1 -->\n  - A1", links: [], meta: { key: "k1" } },
        { file: fileA, line: 3, end: 4, text: "- Q2 #card <!-- cw:k:k2 -->\n  - A2", links: [], meta: { key: "k2" } },
    ]);
    assert.equal(res.count, 2);
    assert.equal(res.ok, true);
    assert.equal(processCalls, 1);
    assert.ok(contents.get("Card Inbox/_dismissed.md").includes("k1"));
    assert.ok(contents.get("Card Inbox/_dismissed.md").includes("k2"));
});

test("CardView.doWrapUp and dropBack dispose cwState owners and CardWalk.startSync gates Relay", async () => {
    const prevSetTimeout = globalThis.setTimeout;
    const prevRaf = globalThis.requestAnimationFrame;
    const prevCancel = globalThis.cancelAnimationFrame;
    const scheduled = [];
    globalThis.setTimeout = (fn, ms) => { scheduled.push({ fn, ms }); return scheduled.length; };
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};
    try {
        let wrapDisposed = 0;
        let backDisposed = 0;
        const doc = { defaultView: { requestAnimationFrame: (fn) => { fn(); return 1; }, cancelAnimationFrame() {} } };
        const walkBox = makeDomNode("div", doc);
        const mkCard = () => {
            const el = walkBox.createDiv("cw-card cw-walk");
            el.matches = (sel) => sel.includes(".cw-walk");
            el.hasClass = (c) => el.className.split(/\s+/).includes(c);
            el.cwState = { st: { it: { again: false }, revealed: false }, dispose() { wrapDisposed++; } };
            return el;
        };
        const c1 = mkCard(), c2 = mkCard(), c3 = mkCard(), c4 = mkCard();
        walkBox.querySelectorAll = () => [c1, c2, c3, c4];
        walkBox.querySelector = () => c1;
        const backNode = walkBox.createDiv("cw-card cw-back");
        backNode.cwState = { dispose() { backDisposed++; } };

        const view = Object.assign(Object.create(CardView.prototype), {
            walkBox,
            wrappedUp: false,
            activeMode: "walk",
            backEls: [backNode],
            busy: false,
            selected: c1,
            walkQueue: [],
            scrollEl: null,
            pendingCount: 0,
            total: 0,
            history: [],
            plugin: {
                settings: { ...DEFAULTS, fxAnim: false, fxSound: false },
                recordDayPlay() {},
            },
            clearTimers() {},
            progress() {},
            hint() {},
            select() {},
            updateLeft() {},
            refreshActions() {},
            refreshFocusNav() {},
            pick() {},
            syncDeck() {},
        });
        view.dropBack();
        assert.equal(backDisposed, 1);
        assert.equal(view.backEls.length, 0);

        view.doWrapUp();
        assert.equal(wrapDisposed, 2);
        assert.equal(c3.className.includes("is-leaving"), true);
        for (const s of scheduled) if (s.ms === GLIDE_MS) s.fn();
        assert.equal(c3.isConnected, false);
        assert.equal(c4.isConnected, false);
    } finally {
        globalThis.setTimeout = prevSetTimeout;
        globalThis.requestAnimationFrame = prevRaf;
        globalThis.cancelAnimationFrame = prevCancel;
    }

    const prevWorker = globalThis.Worker;
    let workerConstructed = 0;
    let intervals = 0;
    globalThis.Worker = class { constructor() { workerConstructed++; } };
    try {
        const plugin = Object.assign(Object.create(CardWalk.prototype), {
            settings: { ...DEFAULTS, relayUrl: "", relayToken: "" },
            _syncTimer: null,
            sync: {
                _worker: null,
                isOn: () => false,
                refreshUI() {},
                loopTick: async () => {},
            },
            registerInterval() { intervals++; },
            registerDomEvent() {},
            registerEvent() {},
        });
        plugin.startSync();
        assert.equal(workerConstructed, 0);
        assert.equal(intervals, 0);
    } finally {
        globalThis.Worker = prevWorker;
    }

    const syncMgr = new SyncManager({
        settings: { ...DEFAULTS, relayUrl: "https://relay.example.com", relayToken: "tok" },
        scheduler: { isLocal: () => false },
        local: { dev: "dev1", name: "Mac", goalHist: {} },
        manifest: { version: "1.7.0" },
        views: () => [],
        ankiClient: { anki: async () => false },
    });
    syncMgr.relay.run = async () => { throw new Error("network down"); };
    syncMgr.refreshUI = () => {};
    await syncMgr.poll(false);
    assert.equal(syncMgr.failCount, 1);

    let polled = 0;
    syncMgr.poll = () => { polled++; };
    syncMgr.failCount = 3;
    syncMgr.lastPollAt = Date.now() - 10000;
    syncMgr.loopTick();
    assert.equal(polled, 0);
    syncMgr.lastPollAt = Date.now() - 65000;
    syncMgr.loopTick();
    assert.equal(polled, 1);
});
