import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { tutorKeyOf } from "../src/host/alpha-log.js";
import { AudioFX } from "../src/ui/audio-fx.js";
import { VIEW } from "../src/core/constants.js";
import { DEFAULTS } from "../src/core/constants.js";
import { createSessionRecap } from "../src/core/gamify.js";
import { LocalScheduler } from "../src/host/local-scheduler.js";
import CardWalk from "../src/main.js";
import { PILLAR_BASE_HEIGHT } from "../src/core/pool-audit.js";
import { t } from "../src/i18n/i18n.js";
import { renderMapInspector } from "../src/ui/pool-map-inspector.js";
import { attachMapHud, buildLegendItems, formatHoverPeek, formatTerritoryPeek } from "../src/ui/pool-map-hud.js";
import { attachMapBoundaryControls, attachMapNav, copyAiContextPack, currentScopeLabel, openCliffWatchtowerPopover, openMapContextMenu, setDistrictSovereignPolicy } from "../src/ui/pool-map-nav.js";
import { attachMapSelection } from "../src/ui/pool-map-selection-bar.js";
import { openRedTeamAudit } from "../src/ui/redteam-tutor.js";
import { PoolMapView } from "../src/ui/pool-map-view.js";
import { attachMapMatchNav, attachMapTimeControls, bindMapKeys } from "../src/ui/pool-map-time-ui.js";
import { renderSync } from "../src/ui/sync-panel.js";
import { ReviewTracker } from "../src/host/tracker.js";
import { openCardTutor } from "../src/ui/tutor-chat.js";
import { renderHarvestPanel } from "../src/ui/harvest-view.js";
import { attachFocusSwipe } from "../src/ui/swipe.js";
import { renderTriageUndoBtn } from "../src/ui/triage-view.js";
import { clearLastUndo, getUndoCount, handleViewKey, renderTypeChips, renderWalkEmptyState, subscribeUndo, syncUndoButtons, triggerLastUndo, undoNotice } from "../src/ui/ui-shared.js";
import { renderWalkCard } from "../src/ui/walk-card.js";

function matchesSimpleSel(el, sel) {
    if (!el || !sel) return false;
    return sel.split(",").map((s) => s.trim()).filter(Boolean).some((part) => {
        if (part.includes(":not(")) {
            const [base, ...nots] = part.split(":not(");
            if (base && !matchesSimpleSel(el, base)) return false;
            return nots.every((n) => !matchesSimpleSel(el, n.replace(/\)$/, "")));
        }
        const dotParts = part.split(".").filter(Boolean);
        if (!part.startsWith(".") && dotParts[0] && el.tagName !== dotParts[0].toUpperCase()) return false;
        const classes = part.startsWith(".") ? dotParts : dotParts.slice(1);
        const tokens = el.className.split(/\s+/).filter(Boolean);
        return classes.every((cls) => tokens.includes(cls));
    });
}

function makeFakeEl(tag = "div") {
    const listeners = new Map();
    const el = {
        tagName: tag.toUpperCase(),
        children: [],
        parentElement: null,
        className: "",
        textContent: "",
        hidden: false,
        disabled: false,
        isConnected: true,
        attrs: {},
        style: {},
        scrollTop: 0,
        selectionStart: 0,
        selectionEnd: 0,
        setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; },
        createDiv(opts) { return this.createEl("div", opts); },
        createSpan(opts) { return this.createEl("span", opts); },
        createSvg(svgTag, opts) { return this.createEl(svgTag, opts); },
        createEl(childTag, opts) {
            const spec = typeof opts === "string" ? { cls: opts } : (opts || {});
            const child = makeFakeEl(childTag);
            child.parentElement = this;
            if (this.ownerDocument) child.ownerDocument = this.ownerDocument;
            if (spec.cls) child.className = spec.cls;
            if (spec.text != null) child.textContent = String(spec.text);
            if (spec.attr) child.attrs = { ...spec.attr };
            if (spec.value != null) child.value = spec.value;
            this.children.push(child);
            return child;
        },
        insertBefore(node, ref) {
            const curIdx = this.children.indexOf(node);
            if (curIdx >= 0) this.children.splice(curIdx, 1);
            const idx = ref ? this.children.indexOf(ref) : -1;
            if (idx >= 0) this.children.splice(idx, 0, node);
            else this.children.push(node);
            node.parentElement = this;
            return node;
        },
        appendChild(node) { this.children.push(node); node.parentElement = this; return node; },
        appendText(txt) { this.textContent += txt; },
        addClass(...cs) {
            const set = new Set(this.className.split(/\s+/).filter(Boolean));
            for (const c of cs) if (c) set.add(c);
            this.className = [...set].join(" ");
            return this;
        },
        removeClass(...cs) {
            const rm = new Set(cs);
            this.className = this.className.split(/\s+/).filter((c) => c && !rm.has(c)).join(" ");
            return this;
        },
        toggleClass(c, on) { return on ? this.addClass(c) : this.removeClass(c); },
        hasClass(c) { return this.className.split(/\s+/).includes(c); },
        matches(sel) { return matchesSimpleSel(this, sel); },
        setAttribute(k, v) { this.attrs[k] = v; },
        setAttr(k, v) { this.attrs[k] = v; },
        setCssStyles(s) { Object.assign(this.style, s); },
        setText(v) { this.textContent = String(v); },
        getText() { return this.textContent; },
        getBoundingClientRect() { return { left: 10, top: 10, width: 80, height: 28, right: 90, bottom: 38 }; },
        scrollIntoView() {},
        focus() {},
        click() { this.onclick?.({ stopPropagation() {}, preventDefault() {}, currentTarget: this }); },
        remove() {
            this.isConnected = false;
            if (this.parentElement) {
                const i = this.parentElement.children.indexOf(this);
                if (i >= 0) this.parentElement.children.splice(i, 1);
                this.parentElement = null;
            }
        },
        addEventListener(type, fn) {
            if (!listeners.has(type)) listeners.set(type, []);
            listeners.get(type).push(fn);
        },
        removeEventListener() {},
        querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
        querySelectorAll(sel) {
            const out = [];
            const walk = (n) => {
                for (const ch of n.children) {
                    if (matchesSimpleSel(ch, sel)) out.push(ch);
                    walk(ch);
                }
            };
            walk(this);
            return out;
        },
        empty() {
            for (const ch of this.children) { ch.isConnected = false; ch.parentElement = null; }
            this.children.length = 0;
            return this;
        },
        findByText(txt) {
            if (this.textContent === txt) return this;
            for (const c of this.children) {
                const hit = c.findByText?.(txt);
                if (hit) return hit;
            }
            return null;
        },
    };
    return el;
}

test("renderMapInspector draft Promote and Dismiss trigger renderViews: true, single loadMap, and undo refresh", async () => {
    const prevCreateFragment = globalThis.createFragment;
    globalThis.createFragment = (fn) => {
        const frag = makeFakeEl("fragment");
        fn(frag);
        return frag;
    };
    clearLastUndo();
    try {
        const inboxPath = "Card Inbox/2026-12-13.md";
        const targetPath = "日记/2026_12_13.md";
        const draftBlock = "- Draft question #card <!-- cw:k:abc1 -->\n  - Answer";
        const files = new Map([
            [inboxPath, { file: { path: inboxPath, basename: "2026-12-13", stat: { ctime: 1 } }, content: draftBlock }],
            [targetPath, { file: { path: targetPath, basename: "2026_12_13", stat: { ctime: 1 } }, content: "# Done\n" }],
        ]);
        const folders = new Set(["Card Inbox", "日记"]);
        const notifyCalls = [];
        const loadCalls = [];
        const plugin = {
            settings: { ...DEFAULTS, inboxFolder: "Card Inbox", inboxPromoteTarget: targetPath, fxSound: false, gamifyEnabled: false },
            poolService: { cache: { card: [], cloze: [], inbox: [] } },
            tracker: { businessDay: () => "2026-12-13", journalPath: () => targetPath },
            subjects: { list: () => [] },
            isPlayMode: () => false,
            recordDayPlay() {},
            views: () => [],
            notify(kind, opts) { notifyCalls.push({ kind, opts }); },
            app: {
                vault: {
                    getAbstractFileByPath(p) {
                        if (files.has(p)) return files.get(p).file;
                        if (folders.has(p)) return { path: p };
                        return null;
                    },
                    createFolder: async (p) => { folders.add(p); },
                    create: async (p, content) => {
                        const entry = { file: { path: p, basename: p.split("/").pop().replace(/\.md$/, ""), stat: { ctime: 1 } }, content };
                        files.set(p, entry);
                        return entry.file;
                    },
                    cachedRead: async (f) => files.get(f.path).content,
                    process: async (f, fn) => { files.get(f.path).content = fn(files.get(f.path).content); },
                },
            },
        };
        const view = {
            plugin,
            app: plugin.app,
            contentEl: { isConnected: true },
            addChild: (c) => c,
            removeChild() {},
            inspect() {},
            async loadMap(force, opts) { loadCalls.push({ force, opts }); },
        };

        // 1. Test Promote
        const host = makeFakeEl("div");
        const draft1 = { file: files.get(inboxPath).file, line: 0, text: draftBlock, cardCount: 1, blankCount: 0, meta: { key: "abc1" } };
        renderMapInspector(view, host, {
            district: "Inbox", court: "Inbox", it: { file: draft1.file, line: 0, text: draftBlock, links: [] }, draft: draft1,
        });
        const promBtn = host.findByText("入正式池") || host.findByText("Promote");
        assert.ok(promBtn, "Promote button rendered");
        await promBtn.onclick();

        assert.equal(loadCalls.length, 1, "Promote must reload map once (not twice)");
        assert.equal(loadCalls[0].force, true);
        assert.equal(loadCalls[0].opts.keepCamera, true);
        assert.ok(loadCalls[0].opts.solidifyText.includes("Draft question #card"));
        assert.deepEqual(notifyCalls, [
            { kind: "goal", opts: undefined },
            { kind: "inbox", opts: { pool: false, onlyInbox: true, mapEvent: null, renderViews: true } },
        ]);

        // Undo Promote triggers single refresh back
        assert.equal(await triggerLastUndo(), true);
        assert.equal(loadCalls.length, 2);
        assert.equal(notifyCalls.filter((x) => x.kind === "inbox").length, 2);

        // 2. Test Dismiss
        notifyCalls.length = 0;
        loadCalls.length = 0;
        const host2 = makeFakeEl("div");
        renderMapInspector(view, host2, {
            district: "Inbox", court: "Inbox", it: { file: draft1.file, line: 0, text: draftBlock, links: [] }, draft: draft1,
        });
        const disBtn = host2.findByText("忽略") || host2.findByText("Dismiss");
        assert.ok(disBtn, "Dismiss button rendered");
        await disBtn.onclick();

        assert.equal(loadCalls.length, 1, "Dismiss must reload map once (not twice)");
        assert.deepEqual(notifyCalls, [
            { kind: "goal", opts: undefined },
            { kind: "inbox", opts: { pool: false, onlyInbox: true, mapEvent: null, renderViews: true } },
        ]);
        assert.equal(await triggerLastUndo(), true);
        assert.equal(loadCalls.length, 2);
        assert.equal(notifyCalls.filter((x) => x.kind === "inbox").length, 2);
    } finally {
        clearLastUndo();
        globalThis.createFragment = prevCreateFragment;
    }
});

test("AudioFX.preview clears pending timers on re-trigger and dispose", () => {
    const prevWindow = globalThis.window;
    const prevSetTimeout = globalThis.setTimeout;
    const prevClearTimeout = globalThis.clearTimeout;
    const scheduled = new Map();
    let nextId = 1;
    let closed = 0;
    const makeParam = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
    globalThis.window = {
        AudioContext: class {
            constructor() { this.currentTime = 0; this.sampleRate = 44100; this.state = "running"; this.destination = {}; }
            createDynamicsCompressor() { return { threshold: makeParam(), knee: makeParam(), ratio: makeParam(), attack: makeParam(), release: makeParam(), connect() {} }; }
            createGain() { return { gain: makeParam(), connect() {} }; }
            createBiquadFilter() { return { Q: makeParam(), frequency: makeParam(), connect() {} }; }
            createDelay() { return { delayTime: makeParam(), connect() {} }; }
            createOscillator() { return { frequency: makeParam(), connect() {}, start() {}, stop() {} }; }
            createBuffer(ch, n) { return { getChannelData: () => new Float32Array(n) }; }
            createBufferSource() { return { buffer: null, connect() {}, start() {}, stop() {} }; }
            close() { closed++; return Promise.resolve(); }
        },
    };
    globalThis.setTimeout = (fn, ms) => {
        const id = nextId++;
        scheduled.set(id, { fn, ms });
        return id;
    };
    globalThis.clearTimeout = (id) => { scheduled.delete(id); };
    try {
        AudioFX.dispose();
        AudioFX.preview(0.5, "marimba");
        assert.equal(scheduled.size, 5);
        AudioFX.preview(0.5, "paper");
        assert.equal(scheduled.size, 5, "re-triggering preview must cancel previous timers first");
        AudioFX.dispose();
        assert.equal(scheduled.size, 0, "dispose must cancel all pending preview timers");
        assert.equal(closed, 1);
    } finally {
        AudioFX.dispose();
        globalThis.window = prevWindow;
        globalThis.setTimeout = prevSetTimeout;
        globalThis.clearTimeout = prevClearTimeout;
    }
});

test("tutorKeyOf uses unified itemUid fallback", () => {
    assert.equal(tutorKeyOf(null, { file: { path: "notes/a.md" }, line: 7 }), "notes/a.md#7");
    assert.equal(tutorKeyOf(null, null), "");
});

test("renderMapInspector renders simulated time metrics and crystallize callout", () => {
    const prevCreateFragment = globalThis.createFragment;
    globalThis.createFragment = (fn) => { const f = makeFakeEl("fragment"); fn(f); return f; };
    try {
        const it = { file: { path: "Sys/A.md", basename: "A" }, line: 2, text: "- [[HTTP]] check #card\n  - A", kind: "card", links: ["http"] };
        const simMetric = {
            ...it, uid: "Sys/A.md#2", district: "Sys", court: "HTTP", category: "active_fsrs",
            height: 30, solid: 21, stage: 2, burned: false, recall: 0.72, helped: 2,
            record: { s: 25.4, reps: 3 }, approximate: true,
        };
        const card = {
            it, uid: "Sys/A.md#2", district: "Sys", court: "HTTP", category: "active_fsrs",
            height: 20, solid: 20, stage: 1, burned: false, recall: 1, helped: 0,
            tutorCount: 0, links: ["http"], duplicate: 0, record: { s: 10, reps: 2 },
            courtObj: { crystallizeSuggest: { count: 4, cards: [] } },
        };
        const host = makeFakeEl("div");
        const view = {
            app: { vault: { cachedRead: async () => it.text } },
            plugin: {
                settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
                subjects: { list: () => [] },
                scheduler: { isLocal: () => true },
                mobile: false,
            },
            canvas: { timeState: { offsetDays: 14 }, metricOf: () => simMetric },
            map: { cards: [card], districts: [] },
            addChild: (x) => x,
            removeChild() {},
            inspect() {},
        };
        renderMapInspector(view, host, card);
        assert.ok(host.findByText(t("mapSimTag", { d: "+14d" })));
        assert.ok(host.findByText(t("mapApproxTag")));
        assert.ok(host.findByText(t("mapRecall", { n: 72 })));
        const findCallout = (n) => n.className === "cw-map-callout" || n.children.some(findCallout);
        assert.ok(findCallout(host), "renders dedicated crystallize callout banner");
    } finally {
        globalThis.createFragment = prevCreateFragment;
    }
});

test("renderMapInspector doQueueTutor and doUncard notify with renderViews: true on action and undo", async () => {
    const prevCreateFragment = globalThis.createFragment;
    globalThis.createFragment = (fn) => { const f = makeFakeEl("fragment"); fn(f); return f; };
    clearLastUndo();
    try {
        const queuePath = "Card Inbox/Tutor Queue.md";
        const files = new Map([
            [queuePath, { file: { path: queuePath, basename: "Tutor Queue", stat: { ctime: 1 } }, content: "" }],
            ["Notes/A.md", { file: { path: "Notes/A.md", basename: "A", stat: { ctime: 1 } }, content: "- Weak question #card\n" }],
        ]);
        const notifyCalls = [];
        const loadCalls = [];
        const plugin = {
            settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
            tracker: { businessDay: () => "2026-12-13" },
            subjects: { list: () => [] },
            scheduler: { isLocal: () => true },
            mobile: false,
            isPlayMode: () => false,
            recordDayPlay() {},
            emitMap() {},
            views: () => [],
            notify(kind, opts) { notifyCalls.push({ kind, opts }); },
            poolService: {
                async uncard() { return { ok: true, undo: async () => true }; },
            },
            app: {
                vault: {
                    getAbstractFileByPath: (p) => files.get(p)?.file || (p === "Card Inbox" ? { path: p } : null),
                    createFolder: async () => {},
                    cachedRead: async (f) => files.get(f.path).content,
                    process: async (f, fn) => { files.get(f.path).content = fn(files.get(f.path).content); },
                },
            },
        };
        const view = {
            plugin,
            app: plugin.app,
            contentEl: { isConnected: true },
            addChild: (x) => x,
            removeChild() {},
            inspect() {},
            async loadMap(force, opts) { loadCalls.push({ force, opts }); },
        };

        const card = {
            category: "fleeting_pseudo",
            district: "Notes",
            court: "Notes",
            uid: "Notes/A.md#0",
            height: 10,
            solid: 10,
            stage: 1,
            recall: 1,
            helped: 0,
            tutorCount: 0,
            links: [],
            duplicate: 0,
            record: { s: 10, reps: 1 },
            it: { file: files.get("Notes/A.md").file, line: 0, text: "- Weak question #card", links: [] },
            topology: { shallowTower: 1 },
        };
        const host = makeFakeEl("div");
        renderMapInspector(view, host, card);
        const findByCls = (n, cls) => String(n.className || "").split(/\s+/).includes(cls) ? n : (n.children || []).map((c) => findByCls(c, cls)).find(Boolean);
        const moreEl = findByCls(host, "cw-map-more");
        assert.ok(moreEl, "renders collapsed secondary actions drawer");
        const tutBtn = moreEl.findByText(t("mapQueueTutor"));
        assert.ok(tutBtn, "Queue Tutor button rendered inside cw-map-more");
        await tutBtn.onclick();
        assert.deepEqual(notifyCalls.filter((x) => x.kind === "inbox"), [{ kind: "inbox", opts: { renderViews: true } }]);
        assert.equal(await triggerLastUndo(), true);
        assert.deepEqual(notifyCalls.filter((x) => x.kind === "inbox"), [
            { kind: "inbox", opts: { renderViews: true } },
            { kind: "inbox", opts: { renderViews: true } },
        ]);

        notifyCalls.length = 0;
        loadCalls.length = 0;
        const dropBtn = moreEl.findByText(t("uncardShort"));
        assert.ok(dropBtn, "Drop card button rendered inside cw-map-more");
        await dropBtn.onclick();
        assert.deepEqual(notifyCalls.filter((x) => x.kind === "pool"), [{ kind: "pool", opts: { renderViews: true } }]);
        assert.equal(loadCalls.length, 1);
        assert.equal(await triggerLastUndo(), true);
        assert.deepEqual(notifyCalls.filter((x) => x.kind === "pool"), [
            { kind: "pool", opts: { renderViews: true } },
            { kind: "pool", opts: { renderViews: true } },
        ]);
        assert.equal(loadCalls.length, 2);
    } finally {
        clearLastUndo();
        globalThis.createFragment = prevCreateFragment;
    }
});

test("PoolMapView.loadMap keepCamera preserves helpedEntries and filter values after cleanup", async () => {
    const helped = [{ date: "2026-12-13", key: "k1", topic: "ai", src: "日记/2026_12_13.md#L1" }];
    let capturedFilters = null;
    const prevFiltersVal = { q: "alpha", area: "AI", type: "due", created: "mapCreatedWeek" };
    const fakeView = Object.assign(Object.create(PoolMapView.prototype), {
        seq: 1,
        map: { cards: [{ uid: "u1" }] },
        helpedEntries: [],
        notes: null,
        retiredCount: 0,
        canvas: { saveCamera: () => ({ x: 1, y: 2, z: 1.5 }), xray: true, alphaMode: false, follow: false, boundaryMode: true },
        inspected: { uid: "u1" },
        search: { value: prevFiltersVal.q },
        area: { value: prevFiltersVal.area },
        type: { value: prevFiltersVal.type },
        createdFilter: prevFiltersVal.created,
        contentEl: Object.assign(makeFakeEl("div"), { addClass() {}, createDiv: () => makeFakeEl("div") }),
        plugin: {
            settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
            tracker: { businessDay: () => "2026-12-13" },
            subjects: { list: () => [{ name: "AI", links: new Set(["ai"]) }], ruleSubject: () => "AI" },
            ankiClient: { nidOf: () => null },
            scheduler: {
                enabled: false,
                noteKey: (it) => `${it.file.path}#${it.line}`,
                local: {
                    noteKey: (it) => `${it.file.path}#${it.line}`,
                    subCardsOf: () => [],
                    resolveWeights: () => null,
                    state: { cards: {} },
                },
            },
            poolService: {
                excludeList: () => [],
                privateRe: () => null,
                journalDate: () => null,
                walk: async () => ({
                    card: [{ file: { path: "AI/A.md", basename: "A", stat: { mtime: 1 } }, line: 0, text: "- [[AI]] card #card", kind: "card", links: ["ai"] }],
                    cloze: [],
                    inbox: [],
                    tutor: [],
                }),
            },
            app: {
                vault: {
                    getAbstractFileByPath: (p) => (p === "Card Inbox/_helped.md" ? { path: p } : null),
                    getMarkdownFiles: () => [],
                    cachedRead: async (f) => (f.path === "Card Inbox/_helped.md" ? `- 2026-12-13 \`k1\` [[AI]] · 日记/2026_12_13.md#L1\n` : ""),
                },
            },
            notify() {},
            views: () => [],
        },
        revision: () => "rev-2",
        cleanup(bumpSeq = true) {
            if (bumpSeq) this.seq++;
            this.helpedEntries = null;
            this.canvas = null;
        },
        build(cam, prevUid, xray, alphaMode, follow, solidifyText, boundaryMode, filters) {
            capturedFilters = filters;
            this.builtWithHelped = this.helpedEntries;
        },
    });
    await fakeView.loadMap(true, { keepCamera: true });
    assert.equal(fakeView.helpedEntries.length, helped.length, "helpedEntries must survive keepCamera cleanup");
    assert.equal(fakeView.builtWithHelped.length, helped.length);
    assert.deepEqual(capturedFilters, prevFiltersVal);
});

test("CardWalk.pruneDuplicateViews keeps active visible leaf per parent group and spares distinct parents", () => {
    const p1 = { currentTab: 1, children: [] };
    const p2 = { currentTab: 0, children: [] };
    const mkLeaf = (id, parent, opts = {}) => {
        const l = {
            id,
            parent,
            detached: false,
            isDeferred: !!opts.deferred,
            tabHeaderEl: { hasClass: (c) => c === "is-active" && !!opts.active },
            view: { containerEl: { isShown: () => !!opts.shown } },
            detach() { this.detached = true; },
        };
        parent.children.push(l);
        return l;
    };
    const l1 = mkLeaf("hidden", p1, { active: false, shown: false });
    const l2 = mkLeaf("visible", p1, { active: true, shown: true });
    const l3 = mkLeaf("otherPane", p2, { active: true, shown: true });
    const fakePlugin = Object.assign(Object.create(CardWalk.prototype), {
        app: {
            workspace: {
                getLeavesOfType: (type) => (type === VIEW ? [l1, l2, l3] : []),
            },
        },
    });
    fakePlugin.pruneDuplicateViews();
    assert.equal(l1.detached, true, "duplicate hidden leaf in same tab group must be detached");
    assert.equal(l2.detached, false, "active/visible leaf must stay attached");
    assert.equal(l3.detached, false, "leaf in separate tab group must stay untouched");
});

test("renderWalkCard renders normal cards without TDZ crash, defers goalTick on reviewable reveal, and supports 1-key answer undo", async () => {
    clearLastUndo();
    const mapEvents = [];
    const restoredItems = [];
    const parent = makeFakeEl("div");
    const it = {
        kind: "card",
        file: { path: "Notes/K.md", basename: "K", stat: { ctime: 1 } },
        line: 0,
        end: 1,
        text: "- Question #card\n  - Answer",
        links: [],
        at: Date.UTC(2026, 11, 8),
    };
    const plugin = {
        mobile: false,
        settings: { ...DEFAULTS, schedulerMode: "local", fxSound: false, fxAnim: false, gamifyEnabled: true, reviewLog: true },
        local: { dev: "pc", name: "Mac", goalHist: {}, dayPlay: {} },
        sync: { goalAll: {}, relay: { on: false } },
        app: { metadataCache: { getFileCache: () => null }, plugins: { plugins: {} } },
        subjects: { list: () => [], of: () => "" },
        poolService: { journalDate: () => null },
        isPlayMode: () => true,
        saveLocal() {},
        recordDayPlay(fn) {
            const dp = (this.local.dayPlay["2026-12-13"] ||= { rescued: 0, milestones: 0, burned: 0, pruned: 0, helped: 0, leechIds: [], ctxExpanded: 0, inboxActed: 0, tutorActed: 0, focusAnswered: 0, reunionHit: 0, subjects: {}, oldest: null });
            return fn(dp, "2026-12-13");
        },
        emitMap(evt) { mapEvents.push(evt); },
        views: () => [],
        onGoalMet() {},
    };
    plugin.tracker = new ReviewTracker(plugin);
    plugin.tracker.businessDay = () => "2026-12-13";
    plugin.tracker.businessMoment = () => ({ valueOf: () => Date.UTC(2026, 11, 13, 0, 0, 0), subtract: () => ({ format: () => "2026-10-14" }) });
    const local = new LocalScheduler(plugin);
    plugin.scheduler = {
        enabled: true,
        isLocal: () => true,
        canSuspendCard: true,
        local,
        noteKey: (x) => local.noteKey(x),
        inspectItem: (x, opts) => local.inspectItem(x, opts),
        answer: (c, ease, dur) => local.answer(c, ease, dur),
        ghostOf: () => null,
    };
    const view = {
        plugin,
        app: plugin.app,
        contentEl: makeFakeEl("div"),
        walkBox: parent,
        flow: { count: 0, lastAt: 0 },
        recap: createSessionRecap(),
        focus: { focused: false },
        walkQueue: [],
        history: [],
        backEls: [],
        backBtn: { disabled: true },
        advanceFlow() { this.flow = { count: this.flow.count + 1, lastAt: Date.now(), tier: 0, tieredUp: false }; return this.flow; },
        select() {},
        updateLeft() {},
        updateGoal() {},
        bumpGoal() {},
        dismissWalk() {},
        restoreUndoneCard(item) { restoredItems.push(item); },
    };
    plugin.views = () => [view];

    try {
        const cardEl = renderWalkCard(view, parent, it, 0);
        await new Promise((r) => setTimeout(r, 0));
        assert.ok(cardEl.querySelector(".cw-reveal"), "unrevealed card renders reveal button");
        assert.ok(cardEl.querySelector(".cw-edit-btn"), "inline edit button rendered");
        assert.ok(cardEl.querySelector(".cw-more-btn"), "more actions menu button rendered");

        // Revealing a reviewable card must NOT tick goalDone prematurely
        await cardEl.querySelector(".cw-reveal").onclick({ stopPropagation() {} });
        assert.equal(plugin.tracker.goalDone(), 0, "reveal on reviewable card must not tick goal before rating");

        const goodBtn = cardEl.querySelector(".cw-ease.is-3");
        assert.ok(goodBtn, "2-tier ease button rendered after reveal");
        await goodBtn.onclick({ stopPropagation() {} });

        assert.equal(plugin.tracker.goalDone(), 1);
        assert.equal(local.state.revlog.length, 1);
        assert.equal(view.flow.count, 1);
        assert.equal(view.recap.answered, 1);

        assert.equal(await triggerLastUndo(), true);
        assert.equal(plugin.tracker.goalDone(), 0);
        assert.equal(local.state.revlog.length, 0);
        assert.equal(view.flow.count, 0);
        assert.equal(view.recap.answered, 0);
        assert.equal(restoredItems.length, 1);
        assert.equal(mapEvents.some((e) => e.type === "answer" && e.undone === true), true);
    } finally {
        clearLastUndo();
        clearTimeout(plugin.tracker.reviewTimer);
    }
});

test("renderSync hides local mode status banner when no ankiOffer and shows when offered", () => {
    const syncEl = makeFakeEl("div");
    const view = {
        syncEl,
        plugin: { scheduler: { isLocal: () => true }, ankiOffer: null },
    };
    renderSync(view);
    assert.equal(syncEl.hidden, true);

    view.plugin.ankiOffer = "live";
    renderSync(view);
    assert.equal(syncEl.hidden, false);
    assert.ok(syncEl.querySelector(".cw-anki-offer"));
});

test("handleViewKey supports j/k navigation, f focus toggle, e edit, and o open source in walk mode", () => {
    class FakeView {}
    const stepCalls = [];
    let focusToggled = 0;
    let editClicked = 0;
    const cardEl = makeFakeEl("div");
    cardEl.addClass("cw-walk");
    cardEl.cwState = { st: { it: { file: { path: "Notes/A.md" }, line: 3 } } };
    const eb = cardEl.createEl("button", { cls: "cw-edit-btn" });
    eb.onclick = () => { editClicked++; };

    const view = Object.assign(new FakeView(), {
        activeMode: "main",
        selected: cardEl,
        contentEl: makeFakeEl("div"),
        focusBtn: { disabled: false },
        focus: { focused: false, enter() { focusToggled++; }, exit() {} },
        app: { workspace: { getActiveViewOfType: () => view, getLeaf: () => ({ openFile: async () => {} }) } },
        stepCard(d) { stepCalls.push(d); },
    });
    view.contentEl.children.push(cardEl);
    cardEl.parentElement = view.contentEl;

    const mkEvt = (key) => ({ key, metaKey: false, ctrlKey: false, altKey: false, isComposing: false, target: cardEl, preventDefault() {} });
    handleViewKey(view, mkEvt("j"), FakeView);
    handleViewKey(view, mkEvt("k"), FakeView);
    handleViewKey(view, mkEvt("f"), FakeView);
    handleViewKey(view, mkEvt("e"), FakeView);

    assert.deepEqual(stepCalls, [1, -1]);
    assert.equal(focusToggled, 1);
    assert.equal(editClicked, 1);
});

test("PoolMapView.onWalkEvent handles answer undone rollback", () => {
    const fakeCard = {
        uid: "Notes/A.md#0",
        it: { kind: "card", file: { path: "Notes/A.md" }, line: 0, text: "- Q #card\n  - A", links: [] },
        height: 40,
        solid: 40,
        links: [],
        districtObj: null,
        courtObj: null,
    };
    const open = new Set();
    const trail = [fakeCard];
    let invalidated = false;
    const mv = Object.assign(Object.create(PoolMapView.prototype), {
        plugin: {
            isPlayMode: () => false,
            settings: { fxAnim: false },
            scheduler: {
                isLocal: () => true,
                noteKey: () => "h:Notes/A.md#1",
                local: { subCardsOf: () => [{ cardId: "h:Notes/A.md#1:0" }], state: { cards: {} } },
            },
        },
        map: { cards: [fakeCard], districts: [], linkIndex: new Map() },
        notes: { open, due: new Set() },
        canvas: { trail, invalidate() { invalidated = true; } },
        resolveCard: () => fakeCard,
        syncCard() {},
        updateLegend() {},
        updateStats() {},
        apply() {},
        updateHud() {},
    });
    mv.onWalkEvent({ type: "answer", it: fakeCard.it, undone: true, flow: { count: 0 } });
    assert.equal(open.has("h:Notes/A.md#1"), true);
    assert.equal(trail.length, 0);
    assert.equal(fakeCard.height, PILLAR_BASE_HEIGHT, "undone brand-new card height must reset to PILLAR_BASE_HEIGHT");
    assert.equal(invalidated, true);
});

test("renderWalkEmptyState renders contextual 1-click recovery buttons and zero-card starter guide", () => {
    const container = makeFakeEl("div");
    let renders = 0, savedLocal = 0;
    const view = {
        _mapScope: { label: "Scope", keys: new Set(["u1"]) },
        plugin: {
            local: { walkRange: "7d", walkType: "Check", walkMode: "s:Math" },
            saveLocal() { savedLocal++; },
        },
        render() { renders++; },
    };
    const box = renderWalkEmptyState(view, container, { held: false, lang: false, typeFilter: "Check", subj: "Math", days: 7 });
    const btns = box.querySelectorAll("button");
    assert.equal(btns.length, 4, "renders clear-scope, show-all-dates, clear-type, and show-all-subjects buttons");
    for (const b of btns) b.onclick();
    assert.equal(view._mapScope, null);
    assert.equal(view.plugin.local.walkRange, "all");
    assert.equal(view.plugin.local.walkType, "");
    assert.equal(view.plugin.local.walkMode, "main");
    assert.equal(savedLocal, 3);
    assert.equal(renders, 4);

    const zeroBox = renderWalkEmptyState({ _mapScope: null, plugin: view.plugin }, makeFakeEl("div"), { held: false, lang: false, typeFilter: "", subj: "", days: 0 });
    assert.equal(zeroBox.querySelectorAll(".cw-hint").length, 1, "zero-card state shows starter guide");
    assert.equal(zeroBox.querySelectorAll("button").length, 0);
});

test("handleViewKey Space during answered card exit delay calls st.flushDone immediately", () => {
    class FakeView {}
    let flushed = 0;
    const cardEl = makeFakeEl("div");
    cardEl.addClass("cw-walk");
    cardEl.cwState = { st: { answered: true, flushDone() { flushed++; } } };
    const view = Object.assign(new FakeView(), {
        activeMode: "main",
        selected: cardEl,
        contentEl: makeFakeEl("div"),
        app: { workspace: { getActiveViewOfType: () => view } },
    });
    let prevented = false;
    handleViewKey(view, { key: " ", metaKey: false, ctrlKey: false, altKey: false, isComposing: false, target: cardEl, preventDefault() { prevented = true; } }, FakeView);
    assert.equal(prevented, true);
    assert.equal(flushed, 1);
});

test("attachMapMatchNav and bindMapKeys support match stepping, shortcuts, and layered Escape", () => {
    const c1 = { uid: "u1", x: 10, y: 20, height: 15 };
    const c2 = { uid: "u2", x: 50, y: -10, height: 25 };
    const bar = makeFakeEl("div");
    const animCalls = [];
    const inspected = [];
    let resetCalls = 0, clearCalls = 0, timeClosed = 0, guideClosed = 0, searchFocused = 0, applyCalls = 0;
    const domHandlers = [];
    const searchEl = Object.assign(makeFakeEl("input"), {
        value: "abc",
        focus() { searchFocused++; },
        select() {},
        blur() {},
        closest: () => searchEl,
    });
    const view = {
        matches: [c1, c2],
        map: { cards: [c1, c2, { uid: "u3" }] },
        inspected: null,
        guideEl: { hidden: false },
        sceneEl: makeFakeEl("div"),
        search: searchEl,
        clearBtn: { disabled: false, click() { clearCalls++; this.disabled = true; } },
        timeCtrl: { _open: true, isOpen() { return this._open; }, close() { this._open = false; timeClosed++; } },
        canvas: {
            zoom: 2,
            focusedDistrict: { name: "D1" },
            animateTo(x, y, z, zoom) { animCalls.push({ x, y, z, zoom }); },
            reset() { resetCalls++; this.zoom = 1; this.focusedDistrict = null; },
        },
        app: { workspace: { getActiveViewOfType: () => view } },
        contentEl: { ownerDocument: {} },
        registerDomEvent(_doc, type, fn) { if (type === "keydown") domHandlers.push(fn); },
        toggleGuide(v) { if (v === false) { this.guideEl.hidden = true; guideClosed++; } },
        inspect(c) { this.inspected = c; inspected.push(c); this.matchNav?.sync(); },
        apply() { applyCalls++; },
    };
    const nav = view.matchNav = attachMapMatchNav(view, bar);
    nav.sync();
    assert.equal(nav.pos.textContent, "2 / 3");
    nav.step(1);
    assert.equal(view.inspected, c1);
    assert.equal(nav.pos.textContent, "1 / 2");
    assert.equal(animCalls.length, 1);
    nav.step(-1);
    assert.equal(view.inspected, c2);
    assert.equal(nav.pos.textContent, "2 / 2");

    bindMapKeys(view);
    const fire = (key, target = makeFakeEl("div")) => {
        const evt = { key, metaKey: false, ctrlKey: false, altKey: false, isComposing: false, target, preventDefault() {} };
        for (const fn of domHandlers) fn(evt);
    };
    fire("/");
    assert.equal(searchFocused, 1);
    fire("Escape", searchEl);
    assert.equal(searchEl.value, "");
    assert.equal(applyCalls, 1);

    // Layered Escape: guide -> inspector -> timeCtrl -> clearBtn -> canvas.reset
    fire("Escape"); assert.equal(guideClosed, 1);
    fire("Escape"); assert.equal(view.inspected, null);
    fire("Escape"); assert.equal(timeClosed, 1);
    fire("Escape"); assert.equal(clearCalls, 1);
    fire("Escape"); assert.equal(resetCalls, 1);

    fire("ArrowRight");
    assert.equal(view.inspected, c1);
    fire("0");
    assert.equal(resetCalls, 2);
});

test("attachMapHud hover peek masks cloze, legend spotlights & locks filter, compass orbits, and Escape closes legend first", () => {
    const clozeCard = {
        uid: "c1", district: "AI", court: "Attention", x: 20, y: 10, height: 22, solid: 22,
        stage: 2, recall: 0.82, tutorCount: 2, helped: 1, braced: false, shortTerm: false,
        category: "active_fsrs", links: ["transformer"], record: { s: 18 },
        it: { kind: "cloze", file: { path: "AI/Attn.md" }, line: 0, text: "- Query matches ==Key== inside [[Transformer]] #card", links: ["transformer"] },
    };
    const neighborCard = {
        uid: "c2", district: "Sys", court: "Transformer", x: -40, y: 30, height: 14, solid: 14,
        stage: 1, recall: 1, tutorCount: 0, helped: 0, category: "active_fsrs", links: ["transformer"], record: { s: 4 },
        it: { kind: "card", file: { path: "Sys/T.md" }, line: 0, text: "- [[Transformer]] base #card", links: ["transformer"] },
    };
    const d1 = { name: "AI", x: 0, y: 0, w: 60, h: 60 };
    const r1 = { name: "Attention", x: 10, y: 10, w: 30, h: 25 };
    const peek = formatHoverPeek(clozeCard, clozeCard, { zoom: 1.1, bridgeCount: 2 });
    assert.equal(peek.title, "AI › Attention");
    assert.ok(!peek.stem.includes("Key"), "hover peek must mask cloze answers");
    assert.ok(peek.tags.includes(t("mapTutorDepth", { n: 2 })));

    const legendItems = buildLegendItems({ cards: [clozeCard, neighborCard] });
    assert.ok(legendItems.some((x) => x.id === "pilings" && x.count === 1));
    assert.ok(legendItems.some((x) => x.id === "solid" && x.count === 2));

    const angleCalls = [], resetCalls = [];
    let applyCount = 0;
    const cv = {
        hovered: clozeCard, drag: false, zoom: 1.2, angle: -0.48, scale: 1, width: 800, height: 600,
        focusedDistrict: d1, focusedCourt: r1,
        map: {
            cards: [clozeCard, neighborCard], districts: [d1],
            linkIndex: new Map([["transformer", [clozeCard, neighborCard]]]),
            linkNames: new Map([["transformer", "Transformer"]]),
        },
        project: () => ({ x: 300, y: 200, k: 1 }),
        animateAngle(a) { angleCalls.push(a); },
        reset(anim) { resetCalls.push(anim); },
        invalidate() {},
    };
    const scene = makeFakeEl("div");
    scene.clientWidth = 800; scene.clientHeight = 600;
    const hudStack = scene.createDiv("cw-map-hud-stack");
    const legendEl = hudStack.createDiv("cw-map-legend");
    const view = { canvas: cv, map: cv.map, plugin: { mobile: false }, area: { value: "AI" }, inspected: null, apply() { applyCount++; } };

    const hud = attachMapHud(view, scene, legendEl, hudStack);
    hud.syncHover();
    const hoverCard = scene.querySelector(".cw-map-hover-card");
    assert.equal(hoverCard.hidden, false);
    assert.equal(cv.hoverCardActive, true);

    view.inspected = clozeCard;
    hud.syncHover();
    assert.equal(hoverCard.hidden, true, "hover card hides when hovering inspected card");
    view.inspected = null;

    // Compass actions
    scene.querySelector(".cw-compass-dial").onclick();
    scene.querySelector(".cw-compass-turn").onclick();
    assert.equal(angleCalls[0], -0.48);
    assert.ok(Math.abs(angleCalls[1] - (-0.48 + Math.PI / 2)) < 1e-6);

    // Legend toggle, hover spotlight, and lock filter
    legendEl.querySelector(".cw-map-legend-btn").onclick();
    assert.equal(hud.isLegendOpen(), true);
    const pilingsBtn = hudStack.querySelector(".cw-map-leg-item");
    const allLegBtns = hudStack.querySelectorAll(".cw-map-leg-item");
    assert.ok(allLegBtns.length >= 2);
    const pilings = allLegBtns.find((b) => b.querySelector(".is-pilings")) || pilingsBtn;
    pilings.onpointerenter();
    assert.equal(cv._legendXray, true);
    assert.equal(cv.legendHighlight.has(clozeCard), true);
    pilings.onpointerleave();
    assert.equal(cv._legendXray, false);
    pilings.onclick();
    assert.equal(view.legendFilter.id, "pilings");
    assert.equal(applyCount, 1);

    // Breadcrumb reset
    const rootBtn = hudStack.querySelector(".cw-map-crumb").querySelector("button");
    rootBtn.onclick();
    assert.equal(view.area.value, "");
    assert.equal(resetCalls[0], true);

    // Escape closes legend before guide
    const domHandlers = [];
    view.guideEl = { hidden: false };
    view.sceneEl = scene;
    view.mapHud = hud;
    view.app = { workspace: { getActiveViewOfType: () => view } };
    view.contentEl = { ownerDocument: {} };
    view.registerDomEvent = (_doc, type, fn) => { if (type === "keydown") domHandlers.push(fn); };
    bindMapKeys(view);
    domHandlers[0]({ key: "Escape", metaKey: false, ctrlKey: false, altKey: false, isComposing: false, target: makeFakeEl("div"), preventDefault() {} });
    assert.equal(hud.isLegendOpen(), false);
    assert.equal(view.guideEl.hidden, false);
    hud.dispose();
});

test("renderMapInspector shows clickable bridge neighbor chips and attachMapTimeControls toggles timelapse cleanly", () => {
    const c1 = {
        uid: "u1", district: "D1", court: "Alpha", x: 0, y: 0, height: 15, solid: 15,
        stage: 2, recall: 1, category: "active_fsrs", links: ["beta"], helped: 0, tutorCount: 0,
        it: { kind: "card", file: { path: "D1/A.md", basename: "A" }, line: 0, text: "- Q [[Beta]] #card\n  - A", links: ["beta"] },
    };
    const c2 = {
        uid: "u2", district: "D2", court: "Beta", x: 40, y: 20, height: 24, solid: 24,
        stage: 3, recall: 1, category: "active_fsrs", links: ["beta"], helped: 0, tutorCount: 0, noteKey: "k2",
        it: { kind: "card", file: { path: "D2/B.md", basename: "B" }, line: 0, text: "- Neighbor #card\n  - B", links: ["beta"] },
    };
    const anims = [];
    let inspectedTarget = null;
    const cv = {
        zoom: 1, map: { cards: [c1, c2], districts: [], linkIndex: new Map([["beta", [c1, c2]]]), linkNames: new Map([["beta", "Beta"]]) },
        animateTo(x, y, z, zoom) { anims.push({ x, y, z, zoom }); },
        invalidate() {},
    };
    const host = makeFakeEl("div");
    const view = {
        plugin: {
            mobile: false,
            scheduler: { isLocal: () => false },
            subjects: { list: () => [] },
            tracker: { businessDay: () => "2026-12-14" },
        },
        map: cv.map,
        canvas: cv,
        inspect(t) { inspectedTarget = t; },
        addChild: (x) => x,
        removeChild() {},
    };
    renderMapInspector(view, host, c1);
    const chip = host.querySelector(".cw-map-bridge-chip");
    assert.ok(chip, "inspector renders bridge neighbor chip");
    chip.onpointerenter();
    assert.equal(cv.bridgeFocus, c2);
    chip.onpointerleave();
    assert.equal(cv.bridgeFocus, null);
    chip.onclick();
    assert.equal(inspectedTarget, c2);
    assert.equal(anims.length, 1);

    const scene = makeFakeEl("div"), tools = makeFakeEl("div");
    const ctrl = attachMapTimeControls({ ...view, inspectorEl: host }, scene, tools);
    const playBtn = scene.querySelector(".cw-map-time-play");
    assert.ok(playBtn, "timebar includes play button");
    playBtn.onclick();
    assert.equal(ctrl.isPlaying(), true);
    playBtn.onclick();
    assert.equal(ctrl.isPlaying(), false);
    playBtn.onclick();
    ctrl.dispose();
    assert.equal(ctrl.isPlaying(), false);
});

test("Round 4 territory peek, interactive ruler, minimap radar, inspector forgetting curve/siblings, and spatial map keys", () => {
    const now = Date.now();
    const activeCard = {
        uid: "u1", district: "Tech", court: "FSRS", x: 10, y: 20, height: 22, solid: 20, size: 10,
        stage: 2, recall: 0.91, category: "active_fsrs", links: [], helped: 1, tutorCount: 1,
        record: { s: 18, last: now - 3 * 86400000 },
        it: { kind: "card", file: { path: "Tech/F.md", basename: "F" }, line: 0, text: "- Active Q #card\n  - Ans", links: [] },
    };
    const warnCard = {
        uid: "u2", district: "Tech", court: "FSRS", x: 25, y: 25, height: 3.4, solid: 3.4, size: 10,
        stage: 0, recall: 1, category: "empty_shell", links: [], helped: 0, tutorCount: 0,
        it: { kind: "card", file: { path: "Tech/F.md", basename: "F" }, line: 4, text: "- [[FSRS]] #card", links: ["fsrs"] },
    };
    const courtObj = { name: "FSRS", x: 0, y: 0, w: 60, h: 60, cards: [activeCard, warnCard] };
    const distObj = { name: "Tech", x: 0, y: 0, w: 60, h: 60, courts: [courtObj], cards: [activeCard, warnCard], active: 1 };
    activeCard.courtObj = warnCard.courtObj = courtObj;

    // 1. formatTerritoryPeek buckets & segments
    const tPeek = formatTerritoryPeek(distObj, null);
    assert.equal(tPeek.title, "Tech");
    assert.equal(tPeek.segments.length, 2);
    assert.ok(tPeek.tags.includes(t("mapAssetsHelped", { n: 1 })));

    // 2. Inspector FSRS SVG sparkline + same-court sibling stepper
    const svgEls = [];
    const host = makeFakeEl("div");
    host.ownerDocument = {
        createElementNS(_ns, tag) {
            const el = { tag, tagName: tag.toUpperCase(), className: "", attrs: {}, children: [], setAttribute(k, v) { this.attrs[k] = v; if (k === "class") this.className = v; }, appendChild(ch) { this.children.push(ch); } };
            svgEls.push(el);
            return el;
        },
    };
    const inspectedCalls = [];
    const animCalls = [];
    const cv = {
        zoom: 2.5, panX: 0, panY: 0, angle: -0.48, tx: 0, ty: 0, width: 800, height: 600, scale: 1.5,
        map: { w: 400, h: 280, districts: [distObj], cards: [activeCard, warnCard], empty: [] },
        project: (x, y) => ({ x: 400 + x, y: 300 + y, k: 1 }),
        ground: () => ({ x: 0, y: 0 }),
        animateTo(x, y, z, zoom) { animCalls.push({ x, y, z, zoom }); },
        animateAngle(a) { animCalls.push({ angle: a }); },
        magnify(f) { animCalls.push({ magnify: f }); },
        invalidate() {},
    };
    const view = {
        plugin: {
            mobile: false,
            scheduler: { isLocal: () => false },
            subjects: { list: () => [] },
            tracker: { businessDay: () => "2026-12-14" },
            walkFromMap() { animCalls.push({ walked: true }); },
        },
        map: cv.map,
        canvas: cv,
        area: { value: "" },
        inspected: activeCard,
        addChild: (x) => x,
        removeChild() {},
        inspect(c) { this.inspected = c; inspectedCalls.push(c); },
        apply() {},
    };
    renderMapInspector(view, host, activeCard);
    assert.ok(svgEls.some((e) => e.tag === "svg"), "inspector creates SVG forgetting curve without innerHTML");
    assert.ok(svgEls.some((e) => e.tag === "circle"), "inspector renders retention position marker on curve");
    const sibNav = host.querySelector(".cw-map-sib-nav");
    assert.ok(sibNav, "inspector renders sibling stepper for multi-card court");
    sibNav.querySelectorAll("button")[1].onclick();
    assert.equal(inspectedCalls.at(-1), warnCard);

    // 3. HUD ruler spotlight & territory hover peek
    const scene = makeFakeEl("div");
    scene.clientWidth = 800; scene.clientHeight = 600;
    const hudStack = scene.createDiv("cw-map-hud-stack");
    const legendEl = hudStack.createDiv("cw-map-legend");
    const hud = attachMapHud(view, scene, legendEl, hudStack);
    cv.hoveredDistrict = distObj;
    hud.syncHover();
    assert.equal(scene.querySelector(".cw-map-hover-card").hidden, false);
    assert.ok(scene.querySelector(".cw-mh-bar"), "district hover renders composition health bar");
    cv.hoveredDistrict = null;
    cv.onRulerHover(7);
    assert.equal(cv.legendHighlight.has(activeCard), true);
    assert.equal(cv.legendHighlight.has(warnCard), false);
    cv.onRulerHover(null);
    cv.onRulerClick(7);
    assert.equal(view.legendFilter.rulerDays, 7);

    // 4. Minimap auto-show on zoom > 1.2 + click pan + contextmenu handler
    const nav = attachMapNav(view, scene);
    const minimapWrap = scene.querySelector(".cw-map-minimap");
    assert.equal(minimapWrap.hidden, false, "minimap appears automatically when zoomed in");
    cv.zoom = 1; cv.panX = 0; cv.panY = 0;
    nav.sync();
    assert.equal(minimapWrap.hidden, true, "minimap hides cleanly at overview zoom");
    assert.doesNotThrow(() => openMapContextMenu(view, { preventDefault() {} }, { card: activeCard }));

    // 5. Spatial shortcuts (+, -, q, e, l, t, Space, Enter)
    let timeToggled = 0, timePlayToggled = 0;
    const domHandlers = [];
    view.mapHud = hud;
    view.inspected = activeCard;
    view.timeCtrl = { _open: false, isOpen() { return this._open; }, toggle() { this._open = !this._open; timeToggled++; }, togglePlay() { timePlayToggled++; } };
    view.app = { workspace: { getActiveViewOfType: () => view } };
    view.contentEl = { ownerDocument: {} };
    view.registerDomEvent = (_doc, type, fn) => { if (type === "keydown") domHandlers.push(fn); };
    bindMapKeys(view);
    const press = (key) => { for (const fn of domHandlers) fn({ key, metaKey: false, ctrlKey: false, altKey: false, isComposing: false, target: makeFakeEl("div"), preventDefault() {} }); };
    press("+"); press("-"); press("q"); press("e"); press("l"); press("t"); press(" "); press("Enter");
    assert.ok(animCalls.some((a) => a.magnify === 1.25));
    assert.ok(animCalls.some((a) => a.magnify === 0.8));
    assert.equal(hud.isLegendOpen(), true);
    assert.equal(timeToggled, 1);
    assert.equal(timePlayToggled, 1);
    assert.ok(animCalls.some((a) => a.walked));
    nav.dispose();
    hud.dispose();
});

test("Round 5 Think-with-AI: sovereign policy toggle, context pack export, depth readout, and Red-Team transfer toggle", async () => {
    const c1 = { uid: "u1", it: { typeTag: "#ct/check", text: "- 验收红线：检查边界条件 #card\n  - 写单测" }, record: { s: 25 }, helped: 1, height: 22 };
    const c2 = { uid: "u2", it: { text: "- 原以为缓存永不过期，实际要设 TTL #card" }, record: { s: 10 }, height: 15 };
    const c3 = { uid: "u3", it: { text: "- 名词定义 #card" }, record: { s: 0 }, height: 3.4 };
    const d1 = { name: "Tech", x: 0, y: 0, w: 60, h: 60, aiDensity: 4, watchtowers: 0, mature: 0, active: 2, boundaryZone: "neutral", courts: [], cards: [c1, c2, c3] };

    const tPeek = formatTerritoryPeek(d1, null);
    assert.ok(tPeek.depthLine.includes("%"), "territory peek includes Bloom depth proportions");

    let saved = 0, ensured = 0, synced = 0, invalidated = 0;
    const view = {
        plugin: {
            settings: { ...DEFAULTS, sovereignZones: {} },
            async saveSettings() { saved++; },
        },
        map: { districts: [d1], cliffDistricts: [], aiDebtTopics: [], cards: [c1, c2, c3], aiTotal: 10 },
        canvas: { invalidate() { invalidated++; } },
        mapHud: { syncHover() {} },
        _ensureBoundaryMode() { ensured++; },
        _syncBoundaryBar() { synced++; },
    };
    await setDistrictSovereignPolicy(view, d1, "redline");
    assert.equal(saved, 1);
    assert.equal(view.plugin.settings.sovereignZones.Tech, "redline");
    assert.equal(d1.boundaryZone, "novice_cliff");
    assert.equal(ensured + synced + invalidated, 3);
    assert.ok(formatTerritoryPeek(d1, null).tags.includes(t("mapPolicyRedlineShort")));

    const prevClip = globalThis.navigator?.clipboard;
    if (globalThis.navigator) globalThis.navigator.clipboard = { writeText: async () => {} };
    try {
        assert.equal(await copyAiContextPack(view, "Tech", d1.cards), true);
    } finally {
        if (globalThis.navigator) globalThis.navigator.clipboard = prevClip;
    }

    // openRedTeamAudit mode switch to Transfer Check (no-key fallback path) & direct initialMode: "transfer"
    const anchor = makeFakeEl("div");
    await openRedTeamAudit({ plugin: { settings: { ...DEFAULTS, tutorApiKey: "" }, scheduler: { isLocal: () => false }, app: {} } }, anchor, [
        { file: { path: "A.md" }, line: 0, text: "- Principle A #card" },
        { file: { path: "B.md" }, line: 0, text: "- Principle B #card" },
    ], { initialMode: "transfer" });
    assert.ok(anchor.querySelector(".cw-tutor-head-btns"), "drawer header buttons match CSS class cw-tutor-head-btns");
    const modeBtn = anchor.querySelector(".cw-redteam-mode");
    assert.ok(modeBtn, "redteam drawer includes Transfer toggle button");
    assert.equal(modeBtn.attrs["aria-pressed"], "true", "initialMode: transfer starts active");
    await modeBtn.onclick();
    assert.equal(modeBtn.attrs["aria-pressed"], "false", "toggles cleanly back to redteam");

    // currentScopeLabel resolves __subjects__ cleanly without leaking internal token
    assert.equal(currentScopeLabel({ area: { value: "__subjects__" } }), t("mapCurated"));

    // attachMapBoundaryControls stays hidden when aiTotal === 0 and auto-reveals on first redline, then hides back on reset
    const bScene = makeFakeEl("div");
    bScene.createDiv("cw-map-hud-stack");
    const bTools = makeFakeEl("div");
    const bView = {
        plugin: { settings: { ...DEFAULTS, sovereignZones: {} }, async saveSettings() {}, tracker: { businessDay: () => "2026-12-14" } },
        map: { districts: [{ name: "ZeroAi", aiDensity: 0, watchtowers: 0, mature: 0, active: 1, boundaryZone: "neutral", courts: [], cards: [c1] }], cliffDistricts: [], aiDebtTopics: [], cards: [c1], aiTotal: 0 },
        canvas: { boundaryMode: false, invalidate() {}, focusDistrict() {} },
    };
    attachMapBoundaryControls(bView, bScene, bTools);
    const bBtn = bTools.querySelector(".cw-map-mode");
    assert.ok(bBtn && bBtn.hidden === true, "boundary toggle stays hidden before any AI task or policy exists");
    await setDistrictSovereignPolicy(bView, bView.map.districts[0], "redline");
    assert.equal(bBtn.hidden, false, "boundary toggle reveals immediately on first redline");
    assert.equal(bView.canvas.boundaryMode, true);
    assert.equal(bScene.querySelector(".cw-map-cliff-bar").hidden, false);
    await setDistrictSovereignPolicy(bView, bView.map.districts[0], "");
    assert.equal(bBtn.hidden, true, "resetting last policy on 0-AI map hides boundary bar and toggle");
    assert.equal(bView.canvas.boundaryMode, false);

    // Breadcrumb exposes 1-click Copy Rubric & Redline Toggle when zoomed into a district
    const cScene = makeFakeEl("div");
    cScene.clientWidth = 800; cScene.clientHeight = 600;
    const cStack = cScene.createDiv("cw-map-hud-stack");
    const cLeg = cStack.createDiv("cw-map-legend");
    const cHud = attachMapHud({
        canvas: { zoom: 2, angle: -0.48, focusedDistrict: d1, invalidate() {} },
        map: { districts: [d1], cards: d1.cards, linkIndex: new Map(), linkNames: new Map() },
        plugin: { mobile: false, settings: { ...DEFAULTS, sovereignZones: {} }, async saveSettings() {} },
        area: { value: "Tech" },
    }, cScene, cLeg, cStack);
    const crumbActs = cStack.querySelector(".cw-map-crumb-acts");
    assert.ok(crumbActs && crumbActs.querySelectorAll("button").length === 2, "breadcrumb adds copy-rubric and redline toggle");
    cHud.dispose();

    // openCardTutor probeBreak dispatches Probe-Until-Break prompt cleanly on Agent Deck without silent swallow
    const delegated = [];
    const probePlugin = {
        mobile: false,
        settings: { ...DEFAULTS, tutorEngine: "auto", tutorApiKey: "" },
        local: { tutorDepth: {} },
        scheduler: { noteKey: (x) => `${x.file.path}#${x.line}`, isLocal: () => false },
        tracker: { businessDay: () => "2026-12-14" },
        isPlayMode: () => false,
        recordDayPlay() {},
        saveLocal() {},
        emitMap() {},
        views: () => [],
        app: {
            plugins: {
                plugins: {
                    "agent-deck": {
                        api: { delegate: async (payload) => { delegated.push(payload); return true; } },
                    },
                },
            },
        },
    };
    await openCardTutor({ plugin: probePlugin, app: probePlugin.app }, makeFakeEl("div"), {
        it: { file: { path: "Tech/A.md" }, line: 0, text: "- Test Card #card\n  - Ans" },
        revealed: true,
    }, null, { probeBreak: true });
    assert.equal(delegated.length, 1);
    assert.ok(delegated[0].promptSuffix.includes("探底追问") || delegated[0].promptSuffix.includes("Probe-Until-Break"));

    // CSS guards: <=920px only hides .cw-map-tools-hint (never .cw-map-lenses), and <=719px compass override trails base rule
    const css = fs.readFileSync(path.resolve("styles.css"), "utf8");
    assert.ok(!css.includes(".cw-map-tools > span { display: none"), "narrow container must hide .cw-map-tools-hint only");
    assert.ok(css.includes(".cw-map-tools-hint { display: none; }"), "hides shortcut hint cleanly at <=920px");
    const baseCompassIdx = css.indexOf(".cw-map-compass {");
    const narrowCompassIdx = css.lastIndexOf(".cw-map-compass { top: 6px; right: 6px; left: auto; bottom: auto; }");
    assert.ok(baseCompassIdx > 0 && narrowCompassIdx > baseCompassIdx, "compact compass override must follow base rule in cascade");

    // openCliffWatchtowerPopover on auto cliff with noviceCliff dismisses inspector & shows Novice Probe button
    const popScene = makeFakeEl("div");
    const walkedCalls = [];
    const inspectedLog = [];
    const noviceCard = { draft: false, category: "outline_ready", it: { file: { path: "Tech/B.md" }, line: 2, text: "- Core Q #card" } };
    openCliffWatchtowerPopover({
        inspected: { uid: "Tech/B.md#2" },
        inspect(v) { inspectedLog.push(v); this.inspected = v; },
        plugin: {
            settings: { ...DEFAULTS, inboxFolder: "" },
            tracker: { businessDay: () => "2026-12-14" },
            walkFromMap(opts) { walkedCalls.push(opts); },
        },
        canvas: {},
    }, popScene, { name: "Tech", boundaryZone: "cliff", noviceCliff: true, aiDensity: 5, active: 0, cards: [noviceCard] });
    assert.deepEqual(inspectedLog, [null], "cliff popover dismisses open inspector to prevent overlap");
    const noviceProbeBtn = popScene.findByText(t("mapNoviceProbeBtn"));
    assert.ok(noviceProbeBtn, "auto noviceCliff popover renders 1-click Probe CTA");
    noviceProbeBtn.onclick();
    assert.equal(walkedCalls.length, 1);
    assert.equal(walkedCalls[0].openProbe, true);
    assert.equal(walkedCalls[0].item, noviceCard.it);

    // openRedTeamAudit external agent-deck renders settlement rows synchronously before slow delegate resolves
    let releaseDel;
    const pendingDel = new Promise((res) => { releaseDel = res; });
    const extAnchor = makeFakeEl("div");
    const extDone = openRedTeamAudit({
        plugin: {
            mobile: false,
            settings: { ...DEFAULTS, tutorEngine: "agent-deck", tutorApiKey: "" },
            scheduler: { isLocal: () => false, noteKey: (x) => x.file.path },
            local: { tutorDepth: {} },
            saveLocal() {},
            emitMap() {},
            views: () => [],
            app: { plugins: { plugins: { "agent-deck": { api: { delegate: () => pendingDel } } } } },
        },
    }, extAnchor, [
        { file: { path: "A.md" }, line: 0, text: "- Principle A #card" },
        { file: { path: "B.md" }, line: 0, text: "- Principle B #card" },
    ], { initialMode: "transfer" });
    assert.equal(extAnchor.querySelectorAll(".cw-redteam-row").length, 2, "external drawer renders settlement rows immediately before dispatch settles");
    releaseDel(true);
    await extDone;

    // renderMapInspector exposes direct Probe & Transfer buttons when redBundle >= 2
    const inspWalkCalls = [];
    const rCourt = { name: "Sec", x: 0, y: 0, w: 40, h: 40, cards: [] };
    const i1 = { uid: "u1", district: "D1", court: "Sec", courtObj: rCourt, category: "active_fsrs", links: ["sec"], record: { s: 12 }, height: 20, it: { kind: "card", file: { path: "D1/1.md", basename: "1" }, line: 0, text: "- Principle one long enough #card\n  - Ans 1", links: ["sec"] } };
    const i2 = { uid: "u2", district: "D1", court: "Sec", courtObj: rCourt, category: "active_fsrs", links: ["sec"], record: { s: 12 }, height: 20, it: { kind: "card", file: { path: "D1/2.md", basename: "2" }, line: 0, text: "- Principle two long enough #card\n  - Ans 2", links: ["sec"] } };
    rCourt.cards.push(i1, i2);
    const inspHost = makeFakeEl("div");
    renderMapInspector({
        plugin: {
            mobile: false,
            settings: { ...DEFAULTS, inboxFolder: "" },
            scheduler: { isLocal: () => false },
            subjects: { list: () => [] },
            walkFromMap(opts) { inspWalkCalls.push(opts); },
        },
        map: { cards: [i1, i2], districts: [], linkIndex: new Map([["sec", [i1, i2]]]) },
        canvas: {},
        addChild: (x) => x,
        removeChild() {},
        inspect() {},
    }, inspHost, i1);
    const findByCls = (n, cls) => String(n.className || "").split(/\s+/).includes(cls) ? n : (n.children || []).map((c) => findByCls(c, cls)).find(Boolean);
    const primaryRow = findByCls(inspHost, "cw-map-actions-primary");
    const moreDrawer = findByCls(inspHost, "cw-map-more");
    assert.ok(primaryRow?.findByText(t("mapWalkHere")), "primary row keeps Review button");
    assert.ok(moreDrawer, "secondary actions live inside collapsed cw-map-more");
    assert.ok(moreDrawer.findByText(t("mapInspMoreBtn", { n: 3 })), "summary shows secondary action count");
    const inspProbeBtn = moreDrawer.findByText(t("tutorProbeBtn"));
    const inspTransBtn = moreDrawer.findByText(t("transferShortBtn"));
    assert.ok(inspProbeBtn && inspTransBtn, "inspector shows Probe and Transfer inside More drawer");
    inspProbeBtn.onclick();
    inspTransBtn.onclick();
    assert.equal(inspWalkCalls[0].openProbe, true);
    assert.equal(inspWalkCalls[1].redTeamMode, "transfer");
    assert.equal(inspWalkCalls[1].redTeamItems.length, 2);
});

test("Round 6 UX, Gamification & AI Gym: bridge mega-link filter, disambiguation, depth filter, missions, no-key setup reminder, and CSS guards", async () => {
    // 1. Mega-link filter skips container links (> max(35, 0.025*N)) and Inspector disambiguates duplicate bridge labels
    const cards = [];
    const megaBucket = [];
    for (let i = 0; i < 40; i++) {
        const c = {
            uid: `Other/N${i}.md#0`, district: i < 20 ? "D1" : "D2", court: "SharedCourt",
            x: i * 2, y: 0, height: 10, links: ["megalink", "real"], record: { s: 10 },
            it: { kind: "card", file: { path: `Other/N${i}.md`, basename: `N${i}` }, line: 0, text: `- Distinct snippet #${i} #card\n  - A`, links: ["megalink", "real"] },
        };
        cards.push(c);
        megaBucket.push(c);
    }
    const target = {
        uid: "Sys/T.md#0", district: "Sys", court: "Target", x: 0, y: 10, height: 20, links: ["megalink", "real"],
        record: { s: 15 }, it: { kind: "card", file: { path: "Sys/T.md", basename: "T" }, line: 0, text: "- Target #card\n  - Ans", links: ["megalink", "real"] },
    };
    const nbA = {
        uid: "D1/A.md#0", district: "D1", court: "SharedCourt", x: 5, y: 5, height: 12, links: ["real"],
        record: { s: 12 }, it: { kind: "card", file: { path: "D1/A.md", basename: "A" }, line: 0, text: "- First concrete principle #card\n  - A", links: ["real"] },
    };
    const nbB = {
        uid: "D1/B.md#0", district: "D1", court: "SharedCourt", x: 8, y: 5, height: 12, links: ["real"],
        record: { s: 11 }, it: { kind: "card", file: { path: "D1/B.md", basename: "B" }, line: 0, text: "- Second concrete principle #card\n  - B", links: ["real"] },
    };
    const map = {
        cards: [target, nbA, nbB, ...cards],
        districts: [{ name: "AI", boundaryZone: "cliff", aiDensity: 7, courts: [], cards: [] }],
        cliffDistricts: [{ name: "AI", boundaryZone: "cliff", aiDensity: 7 }],
        empty: ["Rust"],
        linkIndex: new Map([["megalink", megaBucket], ["real", [target, nbA, nbB]]]),
        linkNames: new Map([["megalink", "MegaLog"], ["real", "RealLink"]]),
    };
    const bHost = makeFakeEl("div");
    renderMapInspector({
        plugin: { mobile: false, settings: { ...DEFAULTS, inboxFolder: "" }, scheduler: { isLocal: () => false }, subjects: { list: () => [] } },
        map, canvas: {}, addChild: (x) => x, removeChild() {}, inspect() {},
    }, bHost, target);
    const chipTexts = bHost.querySelectorAll(".cw-map-bridge-chip").map((el) => el.textContent);
    assert.ok(chipTexts.every((tx) => !tx.includes("MegaLog")), "skips mega-container link > 35 cards");
    assert.equal(new Set(chipTexts).size, chipTexts.length, "disambiguates identical court+link bridge chips");

    // 2. renderTypeChips skips single-chip [All] row when no cards have #ct/* tags
    const chipSec = makeFakeEl("div");
    renderTypeChips({ plugin: { subjects: { of: () => "" } } }, chipSec, {
        typeRules: [{ name: "Check", tag: "#ct/check" }],
        typeFilter: "",
        pool: { card: [{ text: "- Plain #card", at: 1 }], cloze: [] },
        since: 0, subj: null, canDraw: () => true,
    });
    assert.equal(chipSec.children.length, 0, "omits redundant single-chip type row when no typed cards match");

    // 3. attachMapHud renders Cognitive Depth Spectrum filter + Cognitive Mission Compass chips
    const mScene = makeFakeEl("div");
    mScene.clientWidth = 800; mScene.clientHeight = 600;
    const mStack = mScene.createDiv("cw-map-hud-stack");
    const mLeg = mStack.createDiv("cw-map-legend");
    const cEval = { uid: "e1", district: "AI", court: "C", x: 0, y: 0, height: 20, record: { s: 20 }, it: { typeTag: "#ct/check", text: "- Redline #card" } };
    const mCv = { zoom: 1, angle: -0.48, scale: 1, width: 800, height: 600, map: { ...map, cards: [cEval] }, project: () => ({ x: 100, y: 100, k: 1 }), focusBounds() {}, invalidate() {} };
    const mView = { canvas: mCv, map: mCv.map, plugin: { mobile: false }, area: { value: "" }, inspected: null, matches: [cEval], apply() {} };
    const mHud = attachMapHud(mView, mScene, mLeg, mStack);
    mLeg.querySelector(".cw-map-legend-btn").onclick();
    assert.ok(mStack.querySelector(".cw-depth-bar"), "legend includes Cognitive Depth Spectrum bar");
    const evalPill = mStack.querySelector(".cw-depth-pill.is-evaluate");
    assert.ok(evalPill, "legend includes clickable Evaluate tier filter");
    evalPill.onclick();
    assert.equal(mView.legendFilter.id, "tier:evaluate");
    assert.ok(mStack.querySelectorAll(".cw-map-mission-chip").length >= 2, "renders Cognitive Mission Compass chips");
    mHud.dispose();

    // 4. openCardTutor without BYOK key renders clean Settings reminder + Open Settings CTA (no offline studio)
    const noKeyEl = makeFakeEl("div");
    const noKeyPlugin = {
        mobile: false,
        settings: { ...DEFAULTS, tutorApiKey: "", inboxFolder: "Card Inbox" },
        local: { tutorDepth: {} },
        tracker: { businessDay: () => "2026-12-14" },
        scheduler: { noteKey: (x) => `${x.file.path}#${x.line}`, isLocal: () => false },
        isPlayMode: () => false, recordDayPlay() {}, saveLocal() {}, emitMap() {}, views: () => [],
        app: { plugins: { plugins: {} } },
    };
    await openCardTutor({ plugin: noKeyPlugin, app: noKeyPlugin.app, renderOwner: { addChild: (x) => x, removeChild() {} } }, noKeyEl, {
        it: { file: { path: "Tech/A.md", basename: "A" }, line: 0, text: "- Rule #ct/check #card\n  - Ans" },
        revealed: false,
    });
    const setupBox = noKeyEl.querySelector(".cw-tutor-setup");
    assert.ok(setupBox && setupBox.findByText(t("tutorNoKey")), "renders clean API key setup reminder");
    const openSetBtn = noKeyEl.findByText(t("tutorOpenSettings"));
    assert.ok(openSetBtn && openSetBtn.hasClass("mod-cta"), "renders primary Open Settings CTA");
    assert.equal(noKeyEl.querySelector(".cw-tutor-prompts"), null, "omits offline self-check prompt list");
    assert.equal(noKeyEl.querySelector(".cw-tutor-self-ta"), null, "omits offline self-check scratchpad");
    assert.equal(noKeyEl.querySelector(".cw-tutor-modes"), null, "omits mode bar when no API key is set");

    // 5. CSS guards: status-bar safe offset at <=719px and hover card kept down to 500px
    const css = fs.readFileSync(path.resolve("styles.css"), "utf8");
    assert.ok(css.includes("bottom: 30px; right: 8px;"), "keeps map bottom tools cleanly above Obsidian status bar at <=719px");
    assert.ok(css.includes("@container (max-width: 500px)"), "delays hiding hover card / minimap until <=500px");
});

test("Anki-style walk card interaction: face click/tap never reveals, Enter reveals then rates Good, Cmd+Z/Ctrl+Z undoes outside inputs", async () => {
    const prevCreateFragment = globalThis.createFragment;
    globalThis.createFragment = (fn) => { const f = makeFakeEl("fragment"); fn(f); return f; };
    clearLastUndo();
    try {
        const parent = makeFakeEl("div");
        const it = {
            kind: "card",
            file: { path: "Notes/Anki.md", basename: "Anki", stat: { ctime: 1 } },
            line: 0, end: 1, text: "- Front #card\n  - Back", links: [], at: Date.UTC(2026, 11, 8),
        };
        const plugin = {
            mobile: false,
            settings: { ...DEFAULTS, schedulerMode: "local", fxSound: false, fxAnim: false, swipeGesture: "always" },
            local: { dev: "pc", name: "Mac", goalHist: {}, dayPlay: {} },
            app: { metadataCache: { getFileCache: () => null }, plugins: { plugins: {} } },
            subjects: { list: () => [], of: () => "" },
            poolService: { journalDate: () => null },
            isPlayMode: () => false,
            scheduler: { enabled: false, noteKey: () => "k", ghostOf: () => null },
            tracker: { spend() {}, tick() {} },
            emitMap() {},
        };
        const view = {
            plugin, app: plugin.app, contentEl: makeFakeEl("div"), flow: { count: 0 },
            focus: { focused: false }, select() {}, dismissWalk() {},
        };
        const cardEl = renderWalkCard(view, parent, it, 0);
        assert.equal(cardEl.cwState.st.revealed, false);
        assert.ok(cardEl.querySelector(".cw-reveal"));

        // Clicking card face itself must NOT reveal
        cardEl.onclick({ metaKey: false, ctrlKey: false, target: cardEl });
        assert.equal(cardEl.cwState.st.revealed, false, "clicking card face must not reveal");
        assert.ok(cardEl.querySelector(".cw-reveal"), "reveal button stays present after face click");

        // Unmoved tap in focus swipe mode must NOT reveal
        const handlers = new Map();
        let revealClicks = 0;
        const fakeFocusCard = Object.assign(makeFakeEl("div"), {
            addEventListener(type, fn) { if (!handlers.has(type)) handlers.set(type, []); handlers.get(type).push(fn); },
        });
        fakeFocusCard.addClass("is-focus");
        const revBtn = fakeFocusCard.createEl("button", { cls: "cw-reveal" });
        revBtn.onclick = () => { revealClicks++; };
        attachFocusSwipe(view, fakeFocusCard, { revealed: false, answered: false, reviewable: true });
        for (const fn of handlers.get("pointerdown") || []) fn({ pointerId: 1, pointerType: "touch", clientX: 50, clientY: 50, target: fakeFocusCard });
        for (const fn of handlers.get("pointerup") || []) fn({ pointerId: 1, pointerType: "touch", clientX: 50, clientY: 50, target: fakeFocusCard });
        assert.equal(revealClicks, 0, "focus-mode tap without swipe must not trigger reveal");

        // handleViewKey Enter reveals first, then rates Good after reveal (Anki Desktop parity)
        class FakeView {}
        let revPressed = 0, goodPressed = 0;
        const keyCard = makeFakeEl("div");
        keyCard.addClass("cw-walk");
        const keyRev = keyCard.createEl("button", { cls: "cw-reveal" });
        keyRev.onclick = () => { revPressed++; keyRev.remove(); const gb = keyCard.createEl("button", { cls: "cw-ease is-3" }); gb.onclick = () => { goodPressed++; }; };
        const keyView = Object.assign(new FakeView(), {
            activeMode: "main", selected: keyCard, contentEl: makeFakeEl("div"),
            app: { workspace: { getActiveViewOfType: () => keyView } },
        });
        keyView.contentEl.appendChild(keyCard);
        const mkKey = (key, extra = {}) => ({ key, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, isComposing: false, defaultPrevented: false, target: keyCard, preventDefault() {}, ...extra });
        handleViewKey(keyView, mkKey("Enter"), FakeView);
        assert.equal(revPressed, 1, "Enter on unrevealed card triggers reveal");
        assert.equal(goodPressed, 0);
        handleViewKey(keyView, mkKey("Enter"), FakeView);
        assert.equal(goodPressed, 1, "Enter on revealed card triggers Good");

        // Cmd+Z / Ctrl+Z triggers undo outside text inputs, ignored inside textarea
        const undone = [];
        undoNotice("op", async () => { undone.push("u1"); return true; }, { scope: "walk" });
        undoNotice("op", async () => { undone.push("u2"); return true; }, { scope: "walk" });
        const taTarget = { closest: (sel) => (sel.includes("textarea") ? {} : null) };
        handleViewKey(keyView, mkKey("z", { metaKey: true, target: taTarget }), FakeView);
        await new Promise((r) => setTimeout(r, 5));
        assert.deepEqual(undone, [], "Cmd+Z inside textarea must not hijack native text undo");
        handleViewKey(keyView, mkKey("z", { metaKey: true }), FakeView);
        await new Promise((r) => setTimeout(r, 5));
        assert.deepEqual(undone, ["u2"], "Cmd+Z triggers walk undo");
        handleViewKey(keyView, mkKey("z", { ctrlKey: true }), FakeView);
        await new Promise((r) => setTimeout(r, 5));
        assert.deepEqual(undone, ["u2", "u1"], "Ctrl+Z triggers walk undo");
    } finally {
        clearLastUndo();
        globalThis.createFragment = prevCreateFragment;
    }
});

test("Triage undo supports wildHitIgnore restore, scope isolation, undo button state, and serialized LIFO execution", async () => {
    const prevCreateFragment = globalThis.createFragment;
    globalThis.createFragment = (fn) => { const f = makeFakeEl("fragment"); fn(f); return f; };
    clearLastUndo();
    try {
        const hit = { muteKey: "mk1", evidence: "Used HTTP PUT properly", evidenceSrc: "日记/2026-12-20.md#L1", cardText: "PUT replaces resource", cardRef: "Notes/HTTP.md#L1", card: { text: "PUT" } };
        let savedLocal = 0, rendered = 0;
        const p = {
            local: { wildHitMuted: {} },
            settings: { ...DEFAULTS, inboxFolder: "Card Inbox" },
            saveLocal() { savedLocal++; },
            emitMap() {},
        };
        const view = {
            plugin: p, app: {}, activeMode: "inbox", contentEl: makeFakeEl("div"),
            harvestDays: 1, harvestOpen: true, harvestState: { candidates: [], wildHits: [hit] },
            backBtn: Object.assign(makeFakeEl("button"), { disabled: true }),
            render() { rendered++; },
        };
        const nav = makeFakeEl("div");
        const undoBtn = renderTriageUndoBtn(view, nav);
        const unsub = subscribeUndo(() => syncUndoButtons(view));
        assert.equal(undoBtn.disabled, true);
        assert.equal(view.backBtn.disabled, true);

        // Walk-scoped undo must NOT enable triage undo button or fire in inbox mode
        let walkUndone = false;
        undoNotice("walk", async () => { walkUndone = true; return true; }, { scope: "walk" });
        syncUndoButtons(view);
        assert.equal(getUndoCount("triage"), 0);
        assert.equal(undoBtn.disabled, true);
        assert.equal(view.backBtn.disabled, true);

        // Ignoring a wildHit mutes it, removes it, and enables triage undo
        const sec = makeFakeEl("div");
        sec.ownerDocument = { defaultView: { requestAnimationFrame: (fn) => fn() } };
        renderHarvestPanel(view, sec, "2026-12-21");

        // Click-to-expand matched card preview toggles inline without triggering source jump
        const toggleBtn = sec.querySelector(".cw-wildhit-card-btn");
        const previewEl = sec.querySelector(".cw-wildhit-card-preview");
        assert.ok(toggleBtn && previewEl, "renders clickable wildHit card toggle and preview box");
        assert.equal(toggleBtn.attrs["aria-expanded"], "false");
        assert.equal(previewEl.hidden, true);
        toggleBtn.onclick({ stopPropagation() {} });
        assert.equal(toggleBtn.attrs["aria-expanded"], "true");
        assert.equal(toggleBtn.hasClass("is-open"), true);
        assert.equal(previewEl.hidden, false);
        assert.ok(previewEl.querySelector(".cw-md"), "lazily renders markdown preview inside box");
        const mdCount = previewEl.querySelectorAll(".cw-md").length;
        toggleBtn.onclick({ stopPropagation() {} });
        assert.equal(toggleBtn.attrs["aria-expanded"], "false");
        assert.equal(previewEl.hidden, true);
        toggleBtn.onclick({ stopPropagation() {} });
        assert.equal(previewEl.querySelectorAll(".cw-md").length, mdCount, "does not duplicate rendered markdown on re-open");

        const ignoreBtn = sec.findByText(t("wildHitIgnore"));
        assert.ok(ignoreBtn, "wildHitIgnore button rendered");
        ignoreBtn.onclick();
        assert.equal(p.local.wildHitMuted.mk1, "2026-12-21");
        assert.equal(view.harvestState.wildHits.length, 0);
        assert.equal(getUndoCount("triage"), 1);
        assert.equal(undoBtn.disabled, false);
        assert.equal(view.backBtn.disabled, false);
        assert.equal(savedLocal, 1);

        // Pushing another triage undo shows count > 1
        undoNotice("extra", async () => true, { scope: "triage" });
        assert.equal(undoBtn.textContent, t("undoTriageCount", { n: 2 }));
        assert.equal(await triggerLastUndo("triage"), true);
        assert.equal(undoBtn.textContent, t("undoTriageBtn"));

        // Undoing wildHitIgnore restores muteKey and hit with harvestOpen = true
        view.harvestOpen = false;
        await undoBtn.onclick();
        assert.equal("mk1" in p.local.wildHitMuted, false, "wildHitMuted entry restored");
        assert.equal(view.harvestState.wildHits.length, 1, "wildHit restored to list");
        assert.equal(view.harvestOpen, true, "harvest panel reopened on undo");
        assert.equal(walkUndone, false, "walk-scoped undo untouched by triage undo");
        assert.ok(rendered >= 1);

        // Rapid concurrent triggerLastUndo calls execute strictly sequentially in LIFO order
        const order = [];
        let releaseFirst;
        undoNotice("a", async () => { order.push("start-a"); return true; }, { scope: "triage" });
        undoNotice("b", async () => {
            order.push("start-b");
            await new Promise((r) => { releaseFirst = r; });
            order.push("end-b");
            return true;
        }, { scope: "triage" });
        const p1 = triggerLastUndo("triage");
        const p2 = triggerLastUndo("triage");
        await new Promise((r) => setTimeout(r, 5));
        assert.deepEqual(order, ["start-b"], "second undo must wait for first async undo to settle");
        releaseFirst();
        await Promise.all([p1, p2]);
        assert.deepEqual(order, ["start-b", "end-b", "start-a"]);
        unsub();
    } finally {
        clearLastUndo();
        globalThis.createFragment = prevCreateFragment;
    }
});

test("attachMapSelection floating bar, Actions #1/#2/#3, journal guard, undo, and Esc/Z/Enter key layering", async () => {
    const prevCreateFragment = globalThis.createFragment;
    globalThis.createFragment = (fn) => { const f = makeFakeEl("fragment"); fn(f); return f; };
    clearLastUndo();
    try {
        const files = new Map([
            ["Notes/Redis.md", { file: { path: "Notes/Redis.md", basename: "Redis", stat: { ctime: 1 } }, content: "- [[Redis]] caches hot data #card\n  - In-memory KV\n" }],
            ["Notes/Kafka.md", { file: { path: "Notes/Kafka.md", basename: "Kafka", stat: { ctime: 1 } }, content: "- [[Kafka]] streams events #card\n  - Append log\n" }],
            ["Daily/2026-12-28.md", { file: { path: "Daily/2026-12-28.md", basename: "2026-12-28", stat: { ctime: 1 } }, content: "- Journal A note #card\n  - A\n" }],
            ["Daily/2026-12-29.md", { file: { path: "Daily/2026-12-29.md", basename: "2026-12-29", stat: { ctime: 1 } }, content: "- Journal B note #card\n  - B\n" }],
        ]);
        const folders = new Set(["Notes", "Daily", "Card Inbox"]);
        const walkCalls = [];
        let loadCalls = 0;
        const plugin = {
            settings: { ...DEFAULTS, schedulerMode: "local", inboxFolder: "Card Inbox", fxSound: false, fxAnim: false },
            tracker: { businessDay: () => "2026-12-29", businessMoment: () => ({ valueOf: () => Date.UTC(2026, 11, 29) }) },
            poolService: { cache: {} },
            local: {},
            recordDayPlay() {},
            notify() {},
            emitMap() {},
            walkFromMap(intent) { walkCalls.push(intent); },
            app: {
                vault: {
                    getAbstractFileByPath: (p) => files.get(p)?.file || (folders.has(p) ? { path: p } : null),
                    createFolder: async (p) => { folders.add(p); },
                    create: async (p, content) => {
                        const entry = { file: { path: p, basename: p.split("/").pop().replace(/\.md$/, ""), stat: { ctime: 1 } }, content };
                        files.set(p, entry);
                        return entry.file;
                    },
                    cachedRead: async (f) => files.get(f.path).content,
                    process: async (f, fn) => { files.get(f.path).content = fn(files.get(f.path).content); },
                    trash: async (f) => { files.delete(f.path); },
                },
            },
        };
        const local = new LocalScheduler(plugin);
        local.loaded = true;
        local.scheduleSave = () => {};
        plugin.scheduler = { local, isLocal: () => true, noteKey: (it) => local.noteKey(it) };

        const mk = (path, district, court, links, journal = false) => {
            const entry = files.get(path);
            const text = entry.content.trimEnd();
            const it = { kind: "card", file: entry.file, line: 0, end: 1, text, links };
            return { uid: `${path}#0`, it, journal, district, court, links, noteKey: local.noteKey(it), draft: null };
        };
        const c1 = mk("Notes/Redis.md", "Cache", "Redis", ["redis"], false);
        const c2 = mk("Notes/Kafka.md", "Stream", "Kafka", ["kafka"], false);
        const c3 = mk("Daily/2026-12-28.md", "Daily", "J1", [], true);
        const c4 = mk("Daily/2026-12-29.md", "Daily", "J2", [], true);
        const map = {
            cards: [c1, c2, c3, c4],
            byUid: new Map([[c1.uid, c1], [c2.uid, c2], [c3.uid, c3], [c4.uid, c4]]),
            linkIndex: new Map([["redis", [c1]], ["kafka", [c2]]]),
            linkNames: new Map([["redis", "Redis"], ["kafka", "Kafka"]]),
        };

        let keyHandler = null;
        class FakeMapView {}
        const scene = makeFakeEl("div");
        const contentEl = makeFakeEl("div");
        contentEl.ownerDocument = {};
        const view = Object.assign(new FakeMapView(), {
            plugin,
            app: { workspace: { getActiveViewOfType: () => view } },
            map,
            byUid: map.byUid,
            sceneEl: scene,
            contentEl,
            inspected: null,
            canvas: { invalidate() {}, addPulse() {}, metricOf: (c) => c, win: { performance: { now: () => 0 } } },
            inspect(c) { this.inspected = c; },
            async loadMap() { loadCalls++; },
            registerDomEvent(_doc, type, fn) { if (type === "keydown") keyHandler = fn; },
        });
        view.selectCtrl = attachMapSelection(view, scene);
        bindMapKeys(view);

        // 1 pillar -> hint state, no walk button; clear button stays on outer non-wrapping rail
        view.selectCtrl.onPick(c1, { shift: true, mod: false });
        assert.equal(view.selectCtrl.el.hidden, false);
        assert.deepEqual(view.selectCtrl.el.children.map((ch) => ch.className), ["cw-map-sel-main", "cw-map-btn cw-map-sel-clear"]);
        assert.ok(scene.querySelector(".cw-map-sel-main").querySelector(".cw-map-sel-hint"));
        assert.equal(scene.querySelector(".cw-map-sel-walk"), null);

        // Shift+click on empty ground must NOT clear selection
        view.selectCtrl.onPick(null, { shift: true, mod: false });
        assert.equal(view.multiSelected.length, 1);

        // 2 pillars -> full bar, swap works, Action #1 launches audit_all walk without item
        view.selectCtrl.onPick(c2, { shift: false, mod: true });
        assert.equal(view.multiSelected.length, 2);
        assert.deepEqual(view.selectCtrl.el.children.map((ch) => ch.className), ["cw-map-sel-main", "cw-map-btn cw-map-sel-clear"]);
        const swapBtn = scene.querySelector(".cw-map-sel-swap");
        assert.ok(swapBtn);
        swapBtn.click();
        assert.deepEqual(view.multiSelected.map((c) => c.uid), [c2.uid, c1.uid]);
        swapBtn.click(); // back to [c1, c2]

        // Enter launches ordered walk when >= 2 selected
        keyHandler({ key: "Enter", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, isComposing: false, target: contentEl, preventDefault() {} });
        assert.equal(walkCalls.length, 1);
        assert.equal(walkCalls[0].item, undefined);
        assert.equal(walkCalls[0].scope.mode, "audit_all");
        assert.deepEqual(walkCalls[0].scope.orderedKeys, [c1.uid, c2.uid]);

        // 3 pillars -> 2-pillar-only actions disabled, Walk & Contrast Tutor stay enabled; clear button never orphans
        view.selectCtrl.toggle(c3);
        assert.equal(view.multiSelected.length, 3);
        const selMain3 = view.selectCtrl.el.children[0];
        const selClear3 = view.selectCtrl.el.children[1];
        assert.equal(view.selectCtrl.el.children.length, 2);
        assert.equal(selMain3.className, "cw-map-sel-main");
        assert.equal(selClear3.className, "cw-map-btn cw-map-sel-clear");
        assert.ok(selMain3.querySelector(".cw-map-sel-chips") && selMain3.querySelector(".cw-map-sel-acts"));
        assert.equal(scene.querySelector(".cw-map-sel-contrast").disabled, true);
        assert.equal(scene.querySelector(".cw-map-sel-bridge").disabled, true);
        assert.equal(scene.querySelector(".cw-map-sel-tutor").disabled, false);
        scene.querySelector(".cw-map-sel-tutor").click();
        assert.equal(walkCalls.length, 2);
        assert.equal(walkCalls[1].redTeamItems.length, 3);
        assert.equal(walkCalls[1].redTeamMode, "transfer");

        // Back to 2 pillars -> Action #2 Contrast draft popover resets scroll/caret to top after focus & saves to Inbox
        view.selectCtrl.toggle(c3);
        const origCreateEl = scene.createEl.bind(scene);
        scene.createEl = function(tag, opts) {
            const el = origCreateEl(tag, opts);
            const origChildCreate = el.createEl.bind(el);
            el.createEl = function(childTag, childOpts) {
                const child = origChildCreate(childTag, childOpts);
                if (childTag === "textarea") {
                    child.focus = function() {
                        // Simulate Chromium scrolling to end of textarea on focus
                        this.scrollTop = 120;
                        this.selectionStart = this.selectionEnd = String(this.value || "").length;
                    };
                }
                return child;
            };
            return el;
        };
        try {
            scene.querySelector(".cw-map-sel-contrast").click();
        } finally {
            scene.createEl = origCreateEl;
        }
        const pop2 = scene.querySelector(".cw-map-select-pop");
        assert.ok(pop2, "Action #2 contrast draft popover opens");
        const draftTa = pop2.querySelector(".cw-map-draft-ta");
        assert.equal(draftTa.scrollTop, 0, "contrast draft preview textarea must start scrolled to line 1");
        assert.equal(draftTa.selectionStart, 0, "contrast draft preview caret must start at offset 0");
        assert.equal(draftTa.selectionEnd, 0, "contrast draft preview selection must stay collapsed at offset 0");
        const saveBtn = pop2.findByText(t("mapContrastSaveBtn"));
        await saveBtn.onclick();
        assert.ok(files.has("Card Inbox/2026-12-29.md"), "contrast draft written to Card Inbox");
        assert.ok(files.get("Card Inbox/2026-12-29.md").content.includes("#ct/contrast #card"));

        // Press Z in map view triggers real undo
        keyHandler({ key: "z", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, isComposing: false, target: contentEl, preventDefault() {} });
        await new Promise((r) => setTimeout(r, 15));
        assert.equal(files.has("Card Inbox/2026-12-29.md"), false, "Z key undoes saved contrast draft");

        // Action #3 Skybridge on non-journal pair previews diff, writes [[Redis]] into Kafka.md, and undoes cleanly
        scene.querySelector(".cw-map-sel-bridge").click();
        const pop3 = scene.querySelector(".cw-map-select-pop");
        assert.ok(pop3 && pop3.querySelector(".cw-map-diff-after"));
        const applyBtn = pop3.findByText(t("mapBridgeApplyBtn"));
        assert.equal(applyBtn.disabled, false);
        await applyBtn.onclick();
        assert.ok(files.get("Notes/Kafka.md").content.includes("[[Redis]]"));
        assert.ok(loadCalls >= 2);
        assert.equal(await triggerLastUndo(), true);
        assert.equal(files.get("Notes/Kafka.md").content.includes("[[Redis]]"), false);

        // Action #3 on double-journal pair locks Apply until confirmed AND shows zero-edit alternatives
        view.selectCtrl.clear();
        view.selectCtrl.toggle(c3);
        view.selectCtrl.toggle(c4);
        scene.querySelector(".cw-map-sel-bridge").click();
        const jPop = scene.querySelector(".cw-map-select-pop");
        assert.ok(jPop.findByText(t("mapBridgeAltContrast")), "double-journal shows Inbox contrast alternative");
        assert.ok(jPop.findByText(t("mapBridgeAltVerify")), "double-journal shows local verified bridge alternative");
        const jInput = jPop.querySelector(".cw-map-bridge-input");
        jInput.value = "SharedIdea";
        jInput.oninput();
        const jApply = jPop.findByText(t("mapBridgeApplyBtn"));
        assert.equal(jApply.disabled, true, "Apply stays disabled until journal confirm checkbox checked");
        const jChk = jPop.querySelector(".cw-map-bridge-confirm").querySelector("input");
        jChk.checked = true;
        jChk.onchange();
        assert.equal(jApply.disabled, false, "Apply enables after explicit journal confirmation");

        // Esc closes popover first, second Esc clears multi-selection
        let escPrevented = 0;
        const fireEsc = () => keyHandler({ key: "Escape", metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, isComposing: false, target: contentEl, preventDefault() { escPrevented++; } });
        fireEsc();
        assert.equal(scene.querySelector(".cw-map-slot-pop"), null, "first Esc closes popover");
        assert.equal(view.multiSelected.length, 2, "selection survives first Esc");
        fireEsc();
        assert.equal(view.multiSelected.length, 0, "second Esc clears multi-selection");
        assert.equal(escPrevented, 2);

        view.selectCtrl.dispose();
    } finally {
        clearLastUndo();
        globalThis.createFragment = prevCreateFragment;
    }
});
