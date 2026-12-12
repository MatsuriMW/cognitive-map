import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS } from "../src/constants.js";
import { buildHelpedLookup, bumpTutorDepth, getTutorDepthMap, helpedCountInLookup } from "../src/alpha-log.js";
import { mergeState } from "../src/local-scheduler.js";
import { drawOverlays, drawRuler } from "../src/pool-map-overlays.js";
import { PoolMapCanvas } from "../src/pool-map-canvas.js";
import { MAP_WIKI_URL, renderMapGuide } from "../src/pool-map-inspector.js";
import { PoolMapView } from "../src/pool-map-view.js";
import { auditPool, pillarHeight } from "../src/pool-audit.js";
import { SchedulerRouter } from "../src/scheduler.js";
import { ReviewTracker } from "../src/tracker.js";
import { applyMapWalkPlan } from "../src/ui-shared.js";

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
});
