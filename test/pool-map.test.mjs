import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS } from "../src/core/constants.js";
import { t } from "../src/i18n/i18n.js";
import { buildHelpedLookup, bumpTutorDepth, getTutorDepthMap, helpedCountInLookup } from "../src/host/alpha-log.js";
import { mergeState } from "../src/host/local-scheduler.js";
import { drawOverlays, drawRuler } from "../src/ui/pool-map-overlays.js";
import { collectBridgeNeighbors, drawGrid, drawPillar } from "../src/ui/pool-map-shapes.js";
import { PoolMapCanvas } from "../src/ui/pool-map-canvas.js";
import { MAP_WIKI_URL, renderMapGuide, summarizeMapPool } from "../src/ui/pool-map-inspector.js";
import { attachMapCreatedFilters, buildMapCreatedTests, buildMapFilterTests } from "../src/ui/pool-map-time-ui.js";
import { PoolMapView } from "../src/ui/pool-map-view.js";
import { auditPool, pillarHeight } from "../src/core/pool-audit.js";
import { SchedulerRouter } from "../src/host/scheduler.js";
import { ReviewTracker } from "../src/host/tracker.js";
import { applyMapWalkPlan } from "../src/ui/ui-shared.js";

test("Map rotation fixes the chosen ground pivot, and ground and screen coordinates round-trip", () => {
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        invalidate() {}, scale: 1.3, cx: 500, cy: 300, map: { w: 700, h: 482 },
    });
    cv.reset();
    cv.pivot = { x: 215, y: -51 };
    const project = () => {
        cv.ca = Math.cos(cv.angle);
        cv.sa = Math.sin(cv.angle);
        return cv.project(cv.pivot.x, cv.pivot.y);
    };
    const before = project();
    for (let i = 0; i < 36; i++) {
        cv.rotate(Math.PI / 18);
        const p = project(), world = cv.ground(p.x, p.y);
        assert.ok(Math.hypot(p.x - before.x, p.y - before.y) < 1e-7);
        assert.ok(Math.hypot(world.x - cv.pivot.x, world.y - cv.pivot.y) < 1e-7);
    }
});

test("Rapid zoom uses the current pan even before a frame, and reset discards the previous pan", () => {
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        invalidate() {}, width: 800, height: 600, cx: 608, cy: 411,
    });
    cv.reset();
    cv.magnify(2, 500, 400);
    cv.magnify(0.5, 500, 400);
    assert.ok(Math.abs(cv.panX) < 1e-8 && Math.abs(cv.panY) < 1e-8);
});

async function liveMapHarness() {
    const it = { file: { path: "Tech/A.md" }, line: 0, end: 0, kind: "card", text: "- Question #card ^abc\n  - Answer", links: [] };
    const p = {
        settings: { ...DEFAULTS, schedulerMode: "local", fsrsBurySiblings: false, fxAnim: true, fxSound: false, reviewLog: false, gamifyEnabled: true },
        app: { vault: { cachedRead: async () => it.text } },
        local: { playMode: true },
        isPlayMode() { return true; },
        views: () => [],
        saveLocal() {},
        sync: {},
    };
    p.scheduler = new SchedulerRouter(p);
    p.scheduler.local.scheduleSave = () => {};
    p.tracker = new ReviewTracker(p);
    const noteKey = p.scheduler.noteKey(it);
    const map = auditPool([{ it, noteKey }]);
    const c = map.cards[0];
    const view = new PoolMapView(null, p);
    const canvas = {
        trail: [], pulses: [], playMode: true, flowTier: 0, scale: 1,
        win: { performance: { now: () => 1000 } },
        invalidate() { this.invalidated = (this.invalidated || 0) + 1; },
        focus() { this.focused = true; },
        addPulse(pulse) { this.pulses.push({ ...pulse, start: 1000 }); },
    };
    Object.assign(view, {
        app: p.app, map, canvas,
        byUid: new Map([[c.uid, c]]),
        byNoteKey: new Map([[noteKey, c]]),
        search: { value: "" }, area: { value: "" }, type: { value: "" }, tests: {},
        position: { setText() {} }, clearBtn: { disabled: false }, walkBtn: { disabled: false },
        stats: { empty() {}, createEl() { return { createEl() {}, createSpan() {}, dataset: {}, onclick: null }; }, querySelectorAll() { return []; } },
        empty: { setText() {} },
        hud: { setText(tx) { this.text = tx; }, toggleClass() {} },
        updateStats() {}, apply() {},
    });
    return { p, it, c, view, canvas, state: p.scheduler.local.state };
}

test("Map syncs live with CardView selection, rating hints, non-punitive answers, burn, star, and goal celebration", async () => {
    const { p, it, c, view, canvas, state } = await liveMapHarness();
    const info = await p.scheduler.inspectItem(it);
    view.onWalkEvent({ type: "select", it, st: info, flow: { count: 4 } });
    assert.equal(canvas.activeWalk, c);
    assert.equal(canvas.flowTier, 1);
    assert.equal(canvas.predictions, null);

    view.onWalkEvent({ type: "select", it, st: { ...info, revealed: true }, flow: { count: 4 } });
    assert.deepEqual(Object.keys(canvas.predictions), ["1", "2", "3", "4"]);
    assert.ok(canvas.predictions[1].ivl < 1);
    assert.ok(typeof canvas.predictions[3].h === "number" && canvas.predictions[3].ivl > 0 && canvas.predictions[3].label);

    view.onWalkEvent({ type: "hint", ease: 3 });
    assert.equal(canvas.hint, 3);

    const ans = await p.scheduler.answer(info.card, 1, 2);
    view.onWalkEvent({ type: "answer", it, ease: 1, card: info.card, res: ans, flow: { count: 5 } });
    assert.equal(canvas.pulses.at(-1).kind, "checkin");
    assert.equal(canvas.trail.length, 1);
    assert.equal(c.category, "active_fsrs");
    assert.equal(c.height, pillarHeight(state.cards[info.card.cardId]));

    view.onWalkEvent({ type: "answer", it, ease: 3, card: info.card, res: ans, stageHit: { major: true, from: { id: 0 }, to: { id: 2 } }, flow: { count: 6 } });
    assert.equal(canvas.pulses.at(-1).kind, "milestone");

    view.onWalkEvent({ type: "burn", it, card: info.card });
    assert.equal(c.burned, true);
    assert.equal(c.stage, 4);
    assert.equal(canvas.pulses.at(-1).kind, "burn");

    view.onWalkEvent({ type: "helped", it, delta: 1 });
    assert.equal(c.helped, 1);
    assert.equal(canvas.pulses.at(-1).kind, "star");

    view.onWalkEvent({ type: "goalMet", goal: 20 });
    assert.ok(canvas.goalCelebrate);

    view.onWalkEvent({ type: "playMode", on: false });
    assert.equal(canvas.playMode, false);
});

test("Map seeds today's walk trail from revlog without duplicating consecutive stops", async () => {
    const { p, it, c, view, canvas, state } = await liveMapHarness();
    const now = Date.now(), nk = p.scheduler.noteKey(it);
    state.revlog.push(
        [now - 86400000 * 3, `${nk}:0`, 3, 1000, 3, 1],
        [now - 2000, `${nk}:0`, 3, 1000, 5, 2],
        [now - 1000, `${nk}:1`, 3, 1000, 5, 2],
    );
    view.seedTrail();
    assert.deepEqual(canvas.trail, [c]);
});

test("applyMapWalkPlan pins target card first and scopes walk order cleanly", () => {
    const a = { file: { path: "A.md" }, line: 0 }, b = { file: { path: "B.md" }, line: 2 }, c = { file: { path: "C.md" }, line: 5 };
    assert.deepEqual(applyMapWalkPlan([a, b], { pinItem: b }), [b, a]);
    const scope = { label: "Tech", keys: new Set(["C.md#5"]) };
    assert.deepEqual(applyMapWalkPlan([a, b], { scope, allItems: [a, b, c] }), [c]);
    assert.deepEqual(applyMapWalkPlan([a, b, c], { scope, pinItem: a, allItems: [a, b, c] }), [a, c]);
});

test("buildHelpedLookup matches readHelpedCount without double-counting", () => {
    const item = { file: { path: "Tech/A.md" }, line: 4, text: "- Card <!-- cw: key=abc123 -->" };
    const lookup = buildHelpedLookup([
        { key: "abc123", src: "Tech/A.md#L5" },
        { key: "abc123", src: "Other.md#L1" },
        { key: "other", src: "Tech/A.md#L5" },
    ]);
    assert.equal(helpedCountInLookup(lookup, item), 3);
    assert.equal(helpedCountInLookup(lookup, { file: { path: "None.md" }, line: 0, text: "- X" }), 0);
});

test("Tutor rounds deepen underground foundation progressively and persist across state merges", async () => {
    const { p, it, c, view, canvas } = await liveMapHarness();
    const lsStore = {}, emitted = [];
    p.lsGet = k => lsStore[k] || null;
    p.lsSet = (k, v) => { lsStore[k] = v; };
    p.emitMap = evt => { emitted.push(evt); view.onWalkEvent(evt); };

    assert.equal(bumpTutorDepth(p, it, 1), 1);
    assert.equal(emitted.at(-1).count, 1);
    assert.equal(c.tutorCount, 1);
    const d1 = c.depth;
    assert.ok(d1 > 10);
    assert.equal(canvas.pulses.at(-1).kind, "dig");

    assert.equal(bumpTutorDepth(p, it, 1), 2);
    assert.equal(c.tutorCount, 2);
    assert.ok(c.depth > d1);
    assert.equal(getTutorDepthMap(p).get(p.scheduler.noteKey(it)), 2);

    const merged = mergeState({ cards: {}, byDay: {}, revlog: [], tutor: { a: 1 } }, { cards: {}, byDay: {}, revlog: [], tutor: { a: 3, b: 2 } });
    assert.deepEqual(merged.tutor, { a: 3, b: 2 });

    let reloaded = false;
    view.loadMap = (force, opts) => { reloaded = { force, opts }; };
    view.onWalkEvent({ type: "inboxChanged" });
    assert.deepEqual(reloaded, { force: true, opts: { keepCamera: true } });
});

test("focusDistrict zooms into a district, toggles back on repeat click, and updates pivot", () => {
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        invalidate() {}, width: 900, height: 600, win: { performance: { now: () => 0 } },
        map: { w: 700, h: 482 },
    });
    cv.reset();
    const d = { name: "Tech", x: -120, y: -60, w: 180, h: 140 };
    cv.focusDistrict(d);
    assert.equal(cv.focusedDistrict, d);
    assert.deepEqual(cv.pivot, { x: -30, y: 10 });
    assert.ok((cv.cameraAnim?.to?.zoom || cv.zoom) > 1.3);
    cv.focusDistrict(d);
    assert.equal(cv.focusedDistrict, null);
    assert.deepEqual(cv.pivot, { x: 0, y: 0 });
    assert.equal(cv.cameraAnim?.to?.zoom ?? cv.zoom, 1);
});

test("Curated filter __subjects__, onDistrictFocus sync, focusBounds, and follow close-up work seamlessly", async () => {
    const { p, c, view } = await liveMapHarness();
    const d1 = { name: "Tech", x: -120, y: -60, w: 120, h: 120, cards: [{ ...c, subject: "Tech" }] };
    const d2 = { name: "Other", x: 10, y: -60, w: 120, h: 120, cards: [{ ...c, uid: "B#0", district: "Other", subject: null }] };
    view.map.districts = [d1, d2];
    view.map.cards = [...d1.cards, ...d2.cards];
    view.apply = PoolMapView.prototype.apply;
    view.onDistrictFocus(d1);
    assert.equal(view.area.value, "Tech");
    view.area.value = "__subjects__";
    view.apply({ keepView: true });
    assert.deepEqual(view.matches, d1.cards);
    view.onDistrictFocus(null);
    assert.equal(view.area.value, "");

    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        invalidate() {}, width: 900, height: 600, win: { performance: { now: () => 0 } },
        map: { w: 700, h: 482 },
    });
    cv.reset();
    cv.focusBounds([d1]);
    assert.equal(cv.focusedDistrict, null);
    assert.ok((cv.cameraAnim?.to?.zoom || cv.zoom) > 1.2);
    cv.follow = true;
    cv.focusCardClose({ x: 30, y: 20, height: 24 });
    assert.ok((cv.cameraAnim?.to?.zoom || cv.zoom) >= 3);
    assert.deepEqual(cv.pivot, { x: 30, y: 20 });
    assert.equal(p.isPlayMode(), true);
});

test("renderMapGuide displays architecture, usage, FSRS-6, memory palace, Lynch/Tufte inspirations and Wiki link", () => {
    const makeNode = (tag, opts = {}) => {
        const node = { tag, cls: opts.cls || "", text: opts.text || "", attr: opts.attr || {}, children: [], onclick: null };
        node.createDiv = (cls) => { const d = makeNode("div", { cls }); node.children.push(d); return d; };
        node.createEl = (t, o = {}) => { const e = makeNode(t, o); node.children.push(e); return e; };
        node.empty = () => { node.children = []; };
        return node;
    };
    const host = makeNode("div");
    let closed = false;
    renderMapGuide(host, () => { closed = true; });
    const flat = [];
    const walk = (n) => { flat.push(n); for (const c of n.children) walk(c); };
    walk(host);
    const secs = flat.filter(n => n.cls === "cw-map-guide-sec");
    assert.equal(secs.length, 5);
    assert.deepEqual(secs.map(s => s.open), [true, true, false, false, false]);
    const wiki = flat.find(n => n.tag === "a");
    assert.equal(wiki.attr.href, MAP_WIKI_URL);
    assert.equal(wiki.attr.target, "_blank");
    const closeBtn = flat.find(n => n.tag === "button");
    closeBtn.onclick();
    assert.equal(closed, true);
});

test("Map handles live helped/tutor stats, burn undo, passive refill select, goalCelebrate pre-start, horizon ground, and revision tracking", async () => {
    const { p, it, c, view, state } = await liveMapHarness();
    view.inspected = c;
    const info = await p.scheduler.inspectItem(it);
    view.onWalkEvent({ type: "select", it, st: info, reason: "refill", flow: { count: 2 } });
    assert.equal(view.inspected, c, "passive refill select must not dismiss inspector");

    view.onWalkEvent({ type: "helped", it, delta: 1 });
    assert.equal(view.map.helpedTotal, 1);
    assert.equal(c.districtObj.helpedHits, 1);
    assert.equal(c.courtObj.alphaHits, 1);

    view.onWalkEvent({ type: "tutor", it, count: 2, delta: 1 });
    assert.equal(view.map.tutoredCount, 1);
    assert.equal(c.districtObj.tutored, 1);

    const revBefore = view.revision();
    state.updatedAt = Date.now() + 1000;
    assert.notEqual(view.revision(), revBefore);

    await p.scheduler.answer(info.card, 4, 2);
    view.onWalkEvent({ type: "burn", it, card: info.card });
    assert.equal(c.burned, true);
    view.onWalkEvent({ type: "burn", it, card: info.card, undone: true });
    assert.equal(c.burned, false);

    // goalCelebrate with frame timestamp earlier than start must not throw
    let saveDepth = 0;
    const ctxStub = {
        save() { saveDepth++; }, restore() { saveDepth--; }, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
        quadraticCurveTo() {}, bezierCurveTo() {}, arc() {}, ellipse() {}, roundRect() {},
        fill() {}, stroke() {}, setLineDash() {}, measureText: () => ({ width: 20 }), fillText() {},
    };
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        ctx: ctxStub, width: 800, height: 600, scale: 1, cx: 400, cy: 300, ca: 1, sa: 0,
        tx: 0, ty: 0, zoom: 1, angle: 0, pivot: { x: 0, y: 0 },
        map: view.map, trail: [c], pulses: [], rail: [], districtHits: [],
        goalCelebrate: { start: 5000 },
        paper: "#fff", ink: "#000", edge: "#888", accent: "#06c", hot: ["#f90"], root: ["#123", "#234", "#345"], monument: ["#eee"],
    });
    assert.doesNotThrow(() => drawOverlays(cv, 4990));
    assert.equal(saveDepth, 0);
    drawRuler(cv);
    assert.equal(saveDepth, 0, "drawRuler without predictions must balance ctx.save/restore");
    cv.activeWalk = c;
    cv.predictions = { 1: { h: 6, ivl: 0.1, label: "Again" }, 3: { h: 18, ivl: 3, label: "Good" } };
    drawRuler(cv);
    assert.equal(saveDepth, 0, "drawRuler with predictions must balance ctx.save/restore");

    const elStub = {
        style: {},
        getBoundingClientRect: () => ({ left: 0, top: 0 }),
        addEventListener() {},
    };
    const hoverCv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        el: elStub, pointers: new Map(), rail: [], districtHits: [], emptyHits: [],
        hovered: null, hoveredDistrict: null, hoveredEmpty: null, hint: null,
        invalidateCount: 0,
        invalidate() { this.invalidateCount++; },
        pick: () => null,
    });
    hoverCv.bind();
    elStub.onpointermove({ pointerId: 1, pointerType: "mouse", clientX: 100, clientY: 100 });
    elStub.onpointermove({ pointerId: 1, pointerType: "mouse", clientX: 120, clientY: 120 });
    assert.equal(hoverCv.invalidateCount, 0, "hovering over empty space must not queue redundant redraws");

    assert.equal(MAP_WIKI_URL, "https://github.com/MatsuriMW/cognitive-map/wiki");
    const horizon = cv.ground(400, -10000);
    assert.ok(Number.isFinite(horizon.x) && Number.isFinite(horizon.y));

    const orderedPlan = applyMapWalkPlan([
        { file: { path: "A.md" }, line: 1 },
        { file: { path: "B.md" }, line: 2 },
        { file: { path: "C.md" }, line: 3 },
    ], {
        scope: { keys: new Set(["A.md#1", "C.md#3"]), orderedKeys: ["C.md#3", "A.md#1"] },
    });
    assert.deepEqual(orderedPlan.map(x => `${x.file.path}#${x.line}`), ["C.md#3", "A.md#1"]);

    view.onWalkEvent({ type: "previewDraft", preview: { uid: "", links: ["sys"], text: "Draft preview" } });
    assert.ok(view.canvas.ghostPreview);
    view.onWalkEvent({ type: "previewDraft", preview: null });
    assert.equal(view.canvas.ghostPreview, null);

    // #ct/check watchtower pillar and boundaryMode floor/overlays draw safely
    c.it.typeTag = "#ct/check";
    c.districtObj.boundaryZone = "cliff";
    c.districtObj.watchtowers = 0;
    cv.boundaryMode = true;
    cv.cliffFill = "#e0a53c24";
    cv.cliffStroke = "#e0a53cbb";
    cv.blue = ["#51aef4", "#216ab4", "#103765"];
    cv.fresh = ["#e4f4ff", "#7ba6c7", "#436e93"];
    cv.rock = ["#738599", "#45566c", "#253344"];
    cv.legacy = ["#aabacb", "#76899f", "#4e6074"];
    cv.slab = "#d0dbe6";
    cv.litSlab = "#dde8f5";
    cv.cbd = "#d2e9ff";
    cv.base = "#ecf1f8";
    cv.shadow = "#0b172a44";
    cv.hits = [];
    cv.emptyHits = [];
    assert.doesNotThrow(() => {
        cv.floor();
        drawPillar(cv, c, 1000);
        drawOverlays(cv, 1000);
    });
    assert.equal(saveDepth, 0);
});

test("PoolMapCanvas supports right-drag pan, 2-finger pinch+pan, and double-click zoom", () => {
    const winHandlers = new Map();
    const elListeners = new Map();
    const el = {
        style: {},
        clientWidth: 800,
        clientHeight: 600,
        width: 800,
        height: 600,
        getContext: () => ({}),
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
        addEventListener(type, fn) { elListeners.set(type, fn); },
        removeEventListener(type) { elListeners.delete(type); },
        setPointerCapture() {},
        remove() {},
    };
    const host = {
        ownerDocument: {
            defaultView: {
                ResizeObserver: class { observe() {} disconnect() {} },
                performance: { now: () => 100 },
                requestAnimationFrame: () => 1,
                cancelAnimationFrame() {},
                addEventListener(type, fn) { winHandlers.set(type, fn); },
                removeEventListener(type) { winHandlers.delete(type); },
            },
        },
        createEl: () => el,
    };
    const picked = [];
    const cv = new PoolMapCanvas(host, (c) => picked.push(c));
    cv.map = { w: 700, h: 482, cards: [], districts: [], empty: [] };
    cv.width = 800; cv.height = 600;
    cv.scale = 1; cv.ca = 1; cv.sa = 0;
    cv.updateCenter();
    cv.invalidate = () => {};

    // Right-drag pan
    el.onpointerdown({ button: 2, pointerId: 1, clientX: 100, clientY: 100, shiftKey: false });
    el.onpointermove({ pointerId: 1, clientX: 150, clientY: 130, shiftKey: false });
    assert.equal(cv.panX, 50);
    assert.equal(cv.panY, 30);
    assert.equal(cv._suppressCtx, true);
    let ctxPrevented = false;
    elListeners.get("contextmenu")?.({ preventDefault() { ctxPrevented = true; } });
    assert.equal(ctxPrevented, true);
    el.onpointerup({ button: 2, pointerId: 1, clientX: 150, clientY: 130 });

    // 2-finger pinch + midpoint pan
    cv.panX = 0; cv.panY = 0; cv.zoom = 1;
    el.onpointerdown({ button: 0, pointerId: 10, clientX: 100, clientY: 100 });
    el.onpointerdown({ button: 0, pointerId: 11, clientX: 200, clientY: 100 });
    el.onpointermove({ pointerId: 10, clientX: 120, clientY: 140 });
    assert.notEqual(cv.panY, 0, "2-finger midpoint shift pans camera");
    el.onpointerup({ button: 0, pointerId: 10, clientX: 120, clientY: 140 });
    el.onpointerup({ button: 0, pointerId: 11, clientX: 200, clientY: 100 });

    // Double-click empty ground animates zoom
    let animCall = null;
    cv.animateTo = (wx, wy, wz, z) => { animCall = { wx, wy, wz, z }; };
    el.ondblclick({ clientX: 400, clientY: 300 });
    assert.ok(animCall && animCall.z > 1);

    cv.dispose();
    assert.equal(winHandlers.size, 0, "dispose removes window key/blur listeners");
});

test("animateAngle, animated reset, focusCourt, collectBridgeNeighbors, and legend spotlight rendering work seamlessly", () => {
    // 1. animateAngle & animated reset
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        invalidate() {}, scale: 1.3, cx: 500, cy: 300, width: 800, height: 600,
        map: { w: 700, h: 482, cards: [], districts: [], empty: [] },
        win: { performance: { now: () => 0 } },
    });
    cv.reset();
    cv.pivot = { x: 40, y: -25 };
    cv.animateAngle(cv.angle + Math.PI / 2);
    assert.ok(cv.cameraAnim?.pivotRotate, "animateAngle schedules pivot-preserving rotation");
    assert.ok(Math.abs(cv.cameraAnim.pivotRotate.delta - Math.PI / 2) < 1e-6);
    cv.reset(true);
    assert.ok(cv.cameraAnim?.fullReset, "reset(true) schedules smooth full reset");
    cv.reset();
    assert.equal(cv.cameraAnim, null, "sync reset() stays immediate for deterministic callers");

    // 2. focusCourt zoom & repeat toggle back to parent district
    const d = { name: "Tech", x: -120, y: -60, w: 180, h: 140 };
    const r = { name: "Cache", x: -100, y: -40, w: 50, h: 40 };
    cv.focusCourt(d, r, true);
    assert.equal(cv.focusedDistrict, d);
    assert.equal(cv.focusedCourt, r);
    assert.ok((cv.cameraAnim?.to?.zoom || cv.zoom) >= 2.2);
    cv.focusCourt(d, r, true);
    assert.equal(cv.focusedDistrict, d);
    assert.equal(cv.focusedCourt, null, "repeat focusCourt returns up to parent district");

    // 3. collectBridgeNeighbors resolves shared link names with verified & cross-district priority
    const c1 = { uid: "a#1", district: "D1", court: "Alpha", noteKey: "k1", links: ["beta", "gamma"], record: { s: 10 }, it: { text: "[[Beta]] [[Gamma]]" } };
    const c2 = { uid: "b#1", district: "D2", court: "Beta", noteKey: "k2", links: ["beta"], record: { s: 15 }, it: { text: "[[Beta]]" } };
    const c3 = { uid: "c#1", district: "D1", court: "Gamma", noteKey: "k3", links: ["gamma"], record: { s: 40 }, it: { text: "[[Gamma]]" } };
    const cSameCourt = { uid: "d#1", district: "D1", court: "Alpha", noteKey: "k4", links: ["beta"], record: { s: 99 }, it: { text: "" } };
    const mapStub = {
        cards: [c1, c2, c3, cSameCourt],
        linkIndex: new Map([["beta", [c1, c2, cSameCourt]], ["gamma", [c1, c3]]]),
        linkNames: new Map([["beta", "Beta"], ["gamma", "Gamma"]]),
    };
    const neighbors = collectBridgeNeighbors(c1, mapStub, { verifiedBridges: new Set(["k1|k3"]) });
    assert.equal(neighbors.length, 2, "excludes same-court card");
    assert.equal(neighbors[0].card, c3, "verified bridge sorts first");
    assert.equal(neighbors[0].verified, true);
    assert.deepEqual(neighbors[0].sharedLinks, ["Gamma"]);
    assert.equal(neighbors[1].card, c2);
    assert.deepEqual(neighbors[1].sharedLinks, ["Beta"]);

    // 4. drawFloor / drawPillar / drawOverlays with legendHighlight, bridgeFocus, hoverCardActive, courtHits
    let saveDepth = 0;
    const ctxStub = {
        save() { saveDepth++; }, restore() { saveDepth--; }, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
        quadraticCurveTo() {}, bezierCurveTo() {}, arc() {}, ellipse() {}, roundRect() {},
        fill() {}, stroke() {}, setLineDash() {}, measureText: () => ({ width: 24 }), fillText() {},
    };
    Object.assign(c1, { x: 0, y: 0, size: 10, height: 20, solid: 20, stage: 2, recall: 1, category: "active_fsrs" });
    Object.assign(c2, { x: 30, y: 10, size: 10, height: 15, solid: 15, stage: 1, recall: 1, category: "active_fsrs" });
    Object.assign(c3, { x: -25, y: 15, size: 10, height: 18, solid: 18, stage: 2, recall: 1, category: "active_fsrs" });
    d.courts = [r]; r.cards = [c1]; d.cards = [c1, c3];
    const renderCv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        ctx: ctxStub, width: 900, height: 600, scale: 3, cx: 450, cy: 300, ca: 1, sa: 0,
        tx: 0, ty: 0, zoom: 2, angle: 0, pivot: { x: 0, y: 0 },
        map: { w: 200, h: 140, districts: [d], cards: [c1, c2, c3], empty: [], linkIndex: mapStub.linkIndex, linkNames: mapStub.linkNames },
        trail: [], pulses: [], rail: [], districtHits: [], courtHits: [], hits: [], emptyHits: [],
        verifiedBridges: new Set(["k1|k3"]), legendHighlight: new Set([c1, c3]),
        _legendXray: true, bridgeFocus: c2, hovered: c1, hoverCardActive: true, focusedCourt: r,
        paper: "#fff", ink: "#000", edge: "#888", accent: "#06c", hot: ["#f90"], root: ["#123", "#234", "#345"],
        monument: ["#eee"], blue: ["#51aef4", "#216ab4", "#103765"], fresh: ["#e4f4ff", "#7ba6c7", "#436e93"],
        rock: ["#738599", "#45566c", "#253344"], legacy: ["#aabacb", "#76899f", "#4e6074"],
        slab: "#d0dbe6", litSlab: "#dde8f5", cbd: "#d2e9ff", base: "#ecf1f8", shadow: "#0b172a44",
    });
    assert.doesNotThrow(() => {
        renderCv.floor();
        drawPillar(renderCv, c1, 1000);
        drawPillar(renderCv, c2, 1000);
        drawOverlays(renderCv, 1000);
    });
    assert.equal(saveDepth, 0);
    assert.ok(renderCv.courtHits.some(h => h.r === r), "zoomed-in court label registers clickable hit box");
});

test("healthMode palette, drawGrid frame, priority district labels, rulerHits, and point-array focusBounds work cleanly", () => {
    let saveDepth = 0;
    const ctxStub = {
        save() { saveDepth++; }, restore() { saveDepth--; }, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
        quadraticCurveTo() {}, bezierCurveTo() {}, arc() {}, ellipse() {}, roundRect() {},
        fill() {}, stroke() {}, setLineDash() {}, measureText: () => ({ width: 20 }), fillText() {},
    };
    const dInactiveHuge = { name: "HugeEmpty", x: -80, y: -50, w: 120, h: 100, count: 500, active: 0, drafts: 0, courts: [], cards: [] };
    const cAct = { uid: "a1", district: "ActiveSmall", court: "Alpha", x: 50, y: 10, size: 10, height: 26, solid: 26, stage: 2, recall: 0.8, category: "active_fsrs", links: [], record: { s: 25 } };
    const dActiveSmall = { name: "ActiveSmall", x: 35, y: 0, w: 40, h: 35, count: 5, active: 1, drafts: 0, courts: [], cards: [cAct] };
    dInactiveHuge.courts = [{ name: "HugeEmpty", x: -80, y: -50, w: 120, h: 100, cards: [] }];
    dActiveSmall.courts = [{ name: "Alpha", x: 35, y: 0, w: 40, h: 35, cards: [cAct] }];

    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        ctx: ctxStub, width: 900, height: 600, scale: 1.5, cx: 450, cy: 300, ca: 1, sa: 0,
        tx: 0, ty: 0, zoom: 1, angle: 0, pivot: { x: 0, y: 0 },
        map: { w: 200, h: 140, districts: [dInactiveHuge, dActiveSmall], cards: [cAct], empty: [] },
        trail: [], pulses: [], rail: [], rulerHits: [], districtHits: [], courtHits: [], hits: [], emptyHits: [],
        healthMode: true, hoveredRuler: 7, activeRulerDays: 7,
        gridColor: "#333", paper: "#fff", ink: "#000", edge: "#888", accent: "#06c", hot: ["#f90"],
        root: ["#123", "#234", "#345"], monument: ["#eee"], blue: ["#51aef4", "#216ab4", "#103765"],
        fresh: ["#e4f4ff", "#7ba6c7", "#436e93"], rock: ["#738599", "#45566c", "#253344"], legacy: ["#aabacb", "#76899f", "#4e6074"],
        healthGood: ["#4bd29b", "#2a8c66", "#16503a"], healthWarn: ["#f2b755", "#be7c1e", "#6d450c"], healthBad: ["#f27676", "#b84545", "#692222"],
        weatherWarn: "#e8a849",
        invalidate() {}, win: { performance: { now: () => 0 } },
    });
    assert.doesNotThrow(() => {
        drawGrid(cv);
        drawPillar(cv, cAct, 1000);
        drawOverlays(cv, 1000);
        drawRuler(cv);
    });
    assert.equal(saveDepth, 0);
    assert.ok(cv.rulerHits.length >= 5, "drawRuler registers clickable day ticks");
    assert.ok(cv.districtHits.some(h => h.d === dActiveSmall), "active district wins priority label even when smaller");

    // focusBounds accepts card arrays in addition to district boxes
    cv.focusBounds([cAct, { x: -40, y: -20, size: 10 }]);
    assert.ok((cv.cameraAnim?.to?.zoom || cv.zoom) >= 1.15);
});

test("summarizeMapPool syncs firstSeen and populates bornDay for formal cards and inbox drafts", () => {
    let syncedPool = null;
    const item = { file: { path: "notes/a.md" }, line: 2, text: "- Q #card\n  - A", kind: "card", links: [] };
    const draft = { file: { path: "Inbox/d.md" }, line: 0, end: 1, text: "- D #card", dateIso: "2026-12-23", cards: [] };
    const pool = { card: [item], cloze: [], inbox: [draft] };
    const plugin = {
        scheduler: {
            local: {
                noteKey: () => "k:1",
                subCardsOf: () => [],
                state: { cards: {} },
                resolveWeights: () => null,
            },
            noteKey: () => "k:1",
            syncFirstSeen(pl) { syncedPool = pl; },
            bornDayOf: (it) => (it === item ? "2026-12-24" : ""),
        },
        subjects: { list: () => [], ruleSubject: () => null },
        poolService: { journalDate: () => null },
        ankiClient: { nidOf: () => null },
    };
    const cards = summarizeMapPool(plugin, pool, []);
    assert.equal(syncedPool, pool);
    assert.equal(cards.length, 2);
    assert.equal(cards[0].bornDay, "2026-12-24");
    assert.equal(cards[1].bornDay, "2026-12-23");
    assert.ok(cards[1].draft);
});

test("buildMapCreatedTests, buildMapFilterTests, and attachMapCreatedFilters filter natural day/week and preserve counts", () => {
    const tests = buildMapCreatedTests("2026-12-24");
    const todayCard = { draft: null, bornDay: "2026-12-24" };
    const monCard = { draft: null, bornDay: "2026-12-21" };
    const sunCard = { draft: null, bornDay: "2026-12-20" };
    const draftToday = { draft: { text: "d" }, bornDay: "2026-12-24" };

    assert.equal(tests.mapCreatedToday(todayCard), true);
    assert.equal(tests.mapCreatedToday(monCard), false);
    assert.equal(tests.mapCreatedToday(draftToday), false);

    assert.equal(tests.mapCreatedWeek(todayCard), true);
    assert.equal(tests.mapCreatedWeek(monCard), true);
    assert.equal(tests.mapCreatedWeek(sunCard), false);
    assert.equal(tests.mapCreatedWeek(draftToday), false);

    const viewStub = {
        plugin: { tracker: { businessDay: () => "2026-12-24" }, scheduler: { noteKey: () => "k" } },
        notes: { open: new Set() },
    };
    const allTests = buildMapFilterTests(viewStub);
    assert.equal("mapCreatedToday" in allTests, false, "status dropdown excludes orthogonal created filters");
    assert.equal("mapCreatedWeek" in allTests, false, "status dropdown excludes orthogonal created filters");

    const makeBtn = (text) => {
        const attrs = {};
        return {
            text, attrs, onclick: null,
            setText(v) { this.text = v; },
            setAttribute(k, v) { attrs[k] = v; },
        };
    };
    const made = [];
    const bar = {
        createSpan: () => ({
            createEl: (_tag, opts) => {
                const b = makeBtn(opts.text);
                made.push(b);
                return b;
            },
        }),
    };
    let applied = 0;
    const vw = { type: { value: "mapMissing" }, createdFilter: "", apply() { applied++; } };
    const ctrl = attachMapCreatedFilters(vw, bar);
    ctrl.sync({ mapCreatedToday: 3, mapCreatedWeek: 8 });
    assert.ok(made[0].text.endsWith("· 3"));
    assert.ok(made[1].text.endsWith("· 8"));
    assert.equal(made[0].attrs["aria-pressed"], "false");

    made[0].onclick();
    assert.equal(vw.createdFilter, "mapCreatedToday");
    assert.equal(vw.type.value, "mapMissing", "toggling created pill keeps status dropdown intact");
    assert.equal(applied, 1);
    ctrl.sync();
    assert.ok(made[0].text.endsWith("· 3"));
    assert.equal(made[0].attrs["aria-pressed"], "true");

    made[0].onclick();
    assert.equal(vw.createdFilter, "");
    assert.equal(vw.type.value, "mapMissing");
    assert.equal(applied, 2);
});

test("PoolMapView.walkCurrentScope routes pure created presets and narrowed audit_all scopes", () => {
    const calls = [];
    const c1 = { uid: "notes/a.md#1", draft: null };
    const c2 = { uid: "notes/b.md#2", draft: null };
    const makeView = (overrides) => Object.assign(Object.create(PoolMapView.prototype), {
        matches: [c1, c2],
        area: { value: "" },
        type: { value: "" },
        createdFilter: "mapCreatedToday",
        search: { value: "" },
        legendFilter: null,
        plugin: { walkFromMap(intent) { calls.push(intent); } },
        ...overrides,
    });

    makeView({}).walkCurrentScope();
    assert.deepEqual(calls.at(-1), { preset: "today" });

    makeView({ createdFilter: "mapCreatedWeek" }).walkCurrentScope();
    assert.deepEqual(calls.at(-1), { preset: "week" });

    makeView({ createdFilter: "mapCreatedWeek", type: { value: "mapMissing" } }).walkCurrentScope();
    const combined = calls.at(-1);
    assert.equal(combined.preset, undefined);
    assert.equal(combined.scope.mode, "audit_all");
    assert.equal(combined.scope.bypassGoal, true);
    assert.equal(combined.scope.bypassFilters, true);
    assert.ok(combined.scope.label.includes(t("mapCreatedWeek")));
    assert.ok(combined.scope.label.includes(t("mapMissing")));

    makeView({ area: { value: "Tech" }, search: { value: "cache" } }).walkCurrentScope();
    const scoped = calls.at(-1);
    assert.equal(scoped.preset, undefined);
    assert.equal(scoped.scope.mode, "audit_all");
    assert.equal(scoped.scope.bypassGoal, true);
    assert.equal(scoped.scope.bypassFilters, true);
    assert.deepEqual([...scoped.scope.keys], ["notes/a.md#1", "notes/b.md#2"]);
    assert.ok(scoped.scope.label.includes("Tech"));
    assert.ok(scoped.scope.label.includes("cache"));
});

test("PoolMapCanvas separates Shift+click (<7px) multi-select from Shift+drag (>=7px) camera pan and suppresses Shift/Mod dblclick", () => {
    const picks = [];
    const el = {
        style: {},
        addEventListener() {},
        removeEventListener() {},
        setPointerCapture() {},
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
        getContext: () => ({}),
        remove() {},
    };
    const host = {
        createEl: () => el,
        ownerDocument: {
            defaultView: {
                ResizeObserver: class { observe() {} disconnect() {} },
                requestAnimationFrame: () => 1,
                cancelAnimationFrame() {},
                addEventListener() {},
                removeEventListener() {},
                performance: { now: () => 0 },
            },
        },
    };
    const cv = new PoolMapCanvas(host, (c, mod) => picks.push({ c, mod }), null, null);
    const cardA = { uid: "A#0", x: 10, y: 10, height: 20 };
    cv.map = { w: 400, h: 300, cards: [cardA], districts: [], empty: [] };
    cv.scale = 1.5;
    cv.width = 800;
    cv.height = 600;
    cv.ca = 1;
    cv.sa = 0;
    cv.updateCenter();
    cv.hits = [{ c: cardA, top: { x: 200, y: 180 }, bottom: { x: 200, y: 220 }, r: 16 }];

    const ev = (x, y, extra = {}) => ({ pointerId: 1, button: 0, clientX: x, clientY: y, shiftKey: false, metaKey: false, ctrlKey: false, altKey: false, ...extra });

    // 1. Shift+click with 5px trackpad jitter (< 7px) must pick cardA with shift:true and NOT pan
    el.onpointerdown(ev(200, 200, { shiftKey: true }));
    el.onpointermove(ev(205, 200, { shiftKey: true }));
    el.onpointerup(ev(205, 200, { shiftKey: true }));
    assert.equal(cv.panX, 0);
    assert.equal(cv.panY, 0);
    assert.equal(picks.length, 1);
    assert.equal(picks[0].c, cardA);
    assert.deepEqual(picks[0].mod, { shift: true, mod: false });

    // 2. Shift+drag >= 7px starting on pillar must pan camera and NOT call onPick
    el.onpointerdown(ev(200, 200, { shiftKey: true }));
    el.onpointermove(ev(218, 212, { shiftKey: true }));
    el.onpointerup(ev(218, 212, { shiftKey: true }));
    assert.notEqual(cv.panX, 0, "Shift+drag must still pan camera");
    assert.notEqual(cv.panY, 0);
    assert.equal(picks.length, 1, "Shift+drag must not trigger onPick");

    // 3. Cmd/Ctrl+click triggers mod:true pick
    el.onpointerdown(ev(200, 200, { metaKey: true }));
    el.onpointerup(ev(202, 200, { metaKey: true }));
    assert.equal(picks.length, 2);
    assert.deepEqual(picks[1].mod, { shift: false, mod: true });

    // 4. Shift+click on empty ground passes c=null with shift:true
    el.onpointerdown(ev(50, 50, { shiftKey: true }));
    el.onpointerup(ev(50, 50, { shiftKey: true }));
    assert.equal(picks.length, 3);
    assert.equal(picks[2].c, null);
    assert.deepEqual(picks[2].mod, { shift: true, mod: false });

    // 5. Shift+dblclick and Mod+dblclick early-return without focusing or picking
    let focusedClose = 0;
    cv.focusCardClose = () => { focusedClose++; };
    el.ondblclick(ev(200, 200, { shiftKey: true }));
    el.ondblclick(ev(200, 200, { metaKey: true }));
    assert.equal(focusedClose, 0);
    assert.equal(picks.length, 3);
    cv.dispose();
});

test("drawPillar and drawOverlays keep ctx save/restore balanced when multiSelected cards have bridged and preview arcs", () => {
    let saveDepth = 0;
    const ctxStub = {
        save() { saveDepth++; }, restore() { saveDepth--; }, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
        quadraticCurveTo() {}, bezierCurveTo() {}, arc() {}, ellipse() {}, roundRect() {},
        fill() {}, stroke() {}, setLineDash() {}, measureText: () => ({ width: 24 }), fillText() {},
    };
    const c1 = { uid: "A#0", noteKey: "k:a", district: "D1", court: "Redis", x: -40, y: 0, size: 10, height: 24, solid: 24, stage: 2, recall: 1, category: "active_fsrs", links: ["cache"], record: { s: 20 } };
    const c2 = { uid: "B#0", noteKey: "k:b", district: "D2", court: "Kafka", x: 40, y: 10, size: 10, height: 18, solid: 18, stage: 1, recall: 1, category: "active_fsrs", links: ["cache"], record: { s: 10 } };
    const c3 = { uid: "C#0", noteKey: "k:c", district: "D3", court: "SQL", x: 0, y: -35, size: 10, height: 12, solid: 12, stage: 1, recall: 1, category: "active_fsrs", links: ["index"], record: { s: 5 } };
    const map = {
        w: 200, h: 140, districts: [], cards: [c1, c2, c3], empty: [],
        linkIndex: new Map([["cache", [c1, c2]], ["index", [c3]]]),
        linkNames: new Map([["cache", "Cache"], ["index", "Index"]]),
    };
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        ctx: ctxStub, width: 900, height: 600, scale: 1.5, cx: 450, cy: 300, ca: 1, sa: 0,
        tx: 0, ty: 0, zoom: 1.2, angle: 0, pivot: { x: 0, y: 0 }, map,
        trail: [], pulses: [], rail: [], rulerHits: [], districtHits: [], courtHits: [], hits: [], emptyHits: [],
        multiSelected: [c1, c2, c3], multiSelectedSet: new Set([c1, c2, c3]),
        verifiedBridges: new Set(["k:a|k:b"]), bridgePreviewHover: true,
        paper: "#fff", ink: "#000", edge: "#888", accent: "#06c", hot: ["#f90"], root: ["#123", "#234", "#345"],
        monument: ["#eee"], blue: ["#51aef4", "#216ab4", "#103765"], fresh: ["#e4f4ff", "#7ba6c7", "#436e93"],
        rock: ["#738599", "#45566c", "#253344"], legacy: ["#aabacb", "#76899f", "#4e6074"],
        slab: "#d0dbe6", litSlab: "#dde8f5", cbd: "#d2e9ff", base: "#ecf1f8", shadow: "#0b172a44",
    });
    assert.doesNotThrow(() => {
        for (const c of [c1, c2, c3]) drawPillar(cv, c, 1000);
        drawOverlays(cv, 1000);
    });
    assert.equal(saveDepth, 0);
});
