import test from "node:test";
import assert from "node:assert/strict";
import { VIEW } from "../src/core/constants.js";
import { createCreatedReviewScope } from "../src/core/review-scope.js";
import { initI18n, t } from "../src/i18n/i18n.js";
import { clearLastUndo, handleViewKey } from "../src/ui/ui-shared.js";
import {
    applyWalkSessionScope,
    openWalkSession,
    renderAuditEmptyState,
    renderAuditPassActions,
    renderQuickReviewBar,
    renderScopeBanner,
} from "../src/ui/walk-session.js";

initI18n(() => "zh");

function makeFakeEl(tag = "div") {
    const el = {
        tagName: tag.toUpperCase(),
        children: [],
        parentElement: null,
        className: "",
        textContent: "",
        disabled: false,
        isConnected: true,
        attrs: {},
        createDiv(opts) { return this.createEl("div", opts); },
        createSpan(opts) { return this.createEl("span", opts); },
        createEl(childTag, opts) {
            const spec = typeof opts === "string" ? { cls: opts } : (opts || {});
            const child = makeFakeEl(childTag);
            child.parentElement = this;
            if (spec.cls) child.className = spec.cls;
            if (spec.text != null) child.textContent = String(spec.text);
            if (spec.attr) child.attrs = { ...spec.attr };
            this.children.push(child);
            return child;
        },
        empty() { this.children = []; this.textContent = ""; },
        appendText(tx) { this.textContent += String(tx); },
        addClass(...cs) {
            const set = new Set(this.className.split(/\s+/).filter(Boolean));
            for (const c of cs) if (c) set.add(c);
            this.className = [...set].join(" ");
        },
        removeClass(...cs) {
            const rm = new Set(cs);
            this.className = this.className.split(/\s+/).filter((c) => c && !rm.has(c)).join(" ");
        },
        setText(tx) { this.textContent = String(tx); },
        hasClass(c) { return this.className.split(/\s+/).includes(c); },
        matches(sel) {
            return sel.split(",").map((s) => s.trim()).filter(Boolean).some((part) => {
                if (part.includes(":not(")) {
                    const [base, ...nots] = part.split(":not(");
                    if (base && !this.matches(base)) return false;
                    return nots.every((n) => !this.matches(n.replace(/\)$/, "")));
                }
                const dotParts = part.split(".").filter(Boolean);
                if (!part.startsWith(".") && dotParts[0] && this.tagName !== dotParts[0].toUpperCase()) return false;
                const classes = part.startsWith(".") ? dotParts : dotParts.slice(1);
                return classes.every((cls) => this.hasClass(cls));
            });
        },
        querySelector(sel) {
            for (const ch of this.children) {
                if (ch.matches(sel)) return ch;
                const hit = ch.querySelector(sel);
                if (hit) return hit;
            }
            return null;
        },
        querySelectorAll(sel) {
            const out = [];
            for (const ch of this.children) {
                if (ch.matches(sel)) out.push(ch);
                out.push(...ch.querySelectorAll(sel));
            }
            return out;
        },
        click() { this.onclick?.({ stopPropagation() {}, preventDefault() {} }); },
    };
    return el;
}

function makeFakePlugin(overrides = {}) {
    let rendered = 0, revealed = 0, savedLocal = 0;
    const vw = {
        getViewType: () => VIEW,
        target: 0,
        targetDay: "",
        wrappedUp: true,
        _mapScope: null,
        _scopePassed: null,
        async render() { rendered++; },
        ...overrides.view,
    };
    const leaf = { view: vw, async loadIfDeferred() {} };
    const plugin = {
        mobile: false,
        settings: { inboxFolder: "Card Inbox" },
        local: { walkMode: "s:Math", walkRange: "30d" },
        saveLocal() { savedLocal++; },
        poolService: { langOn: () => true },
        tracker: {
            businessDay: () => "2026-12-24",
            goalDone: () => 25,
            goalTarget: () => 20,
        },
        scheduler: {
            isLocal: () => true,
            bornDayOf: (it) => it.born || "",
            nudgeNoteDue: async () => ({ ok: true, count: 1, undo: async () => true }),
        },
        recordDayPlay() {},
        views: () => [],
        pruneDuplicateViews() {},
        pickViewLeaf: () => leaf,
        app: {
            workspace: {
                getLeavesOfType: () => [leaf],
                revealLeaf() { revealed++; },
                setActiveLeaf() {},
            },
        },
        ...overrides.plugin,
    };
    return { plugin, vw, getCounts: () => ({ rendered, revealed, savedLocal }) };
}

test("openWalkSession routes today/week presets without mutating daily goal target and handles legacy intents", async () => {
    const { plugin, vw, getCounts } = makeFakePlugin();
    await openWalkSession(plugin, { preset: "today" });
    assert.equal(plugin.local.walkMode, "main");
    assert.equal(vw._mapScope.kind, "created");
    assert.equal(vw._mapScope.preset, "today");
    assert.equal(vw._mapScope.mode, "audit_all");
    assert.equal(vw._mapScope.bypassGoal, true);
    assert.equal(vw._mapScope.bypassFilters, true);
    assert.equal(vw._scopePassed instanceof Set, true);
    assert.equal(vw.target, 0, "audit_all must not bump vw.target");
    assert.equal(vw.wrappedUp, false);
    assert.equal(getCounts().rendered, 1);
    assert.equal(getCounts().revealed, 1);

    const draft = { file: { path: "Card Inbox/2026-12-24.md" }, line: 3 };
    await openWalkSession(plugin, { inboxDraft: draft });
    assert.equal(plugin.local.walkMode, "inbox");
    assert.equal(vw._mapScope, null);
    assert.equal(vw._focusDraftUid, "Card Inbox/2026-12-24.md#3");

    const item = { file: { path: "Notes/A.md" }, line: 1, lang: true };
    await openWalkSession(plugin, { item, scope: { keys: new Set(["Notes/A.md#1"]) } });
    assert.equal(plugin.local.walkMode, "lang");
    assert.equal(vw._pinItem, item);
    assert.equal(vw.target, 26, "strict_due scope keeps goal bump when goal already met");
});

test("renderQuickReviewBar counts today/week cards and toggles active preset off", () => {
    const { plugin } = makeFakePlugin();
    let cleared = 0;
    const view = {
        plugin,
        _mapScope: createCreatedReviewScope("today", "2026-12-24", "今日新卡审阅"),
        clearScope() { cleared++; },
    };
    const pool = {
        card: [
            { born: "2026-12-24" },
            { born: "2026-12-22" },
            { born: "2026-12-20" },
        ],
        cloze: [{ born: "2026-12-21" }],
    };
    const host = makeFakeEl("div");
    const bar = renderQuickReviewBar(view, host, { pool, todayBiz: "2026-12-24" });
    const btns = bar.querySelectorAll("button");
    assert.equal(btns.length, 2);
    assert.equal(btns[0].hasClass("is-active"), true);
    assert.equal(btns[0].querySelector(".cw-quick-n").textContent, "1");
    assert.equal(btns[1].querySelector(".cw-quick-n").textContent, "3");
    btns[0].click();
    assert.equal(cleared, 1);
});

test("renderScopeBanner shows split counts and inbox draft bridge hint", () => {
    const { plugin } = makeFakePlugin();
    let rendered = 0;
    const view = {
        plugin,
        _mapScope: createCreatedReviewScope("week", "2026-12-24", "本周新卡审阅"),
        _scopePassed: new Set(),
        clearScope() { this._mapScope = null; rendered++; },
        render() { rendered++; },
    };
    const host = makeFakeEl("div");
    const plan = { totalCount: 5, reviewableCount: 3, inspectOnlyCount: 2 };
    const pool = {
        inbox: [
            { dateIso: "2026-12-24", meta: {} },
            { dateIso: "2026-12-22", meta: {} },
            { dateIso: "2026-12-10", meta: {} },
        ],
    };
    const bar = renderScopeBanner(view, host, { plan, pool, todayBiz: "2026-12-24" });
    assert.equal(bar.children[0].textContent, t("auditBannerSplit", { label: "本周新卡审阅", n: 5, rev: 3, chk: 2 }));
    const hint = host.querySelector(".cw-scope-draft-hint");
    assert.ok(hint, "renders draft bridge button for matching inbox drafts");
    assert.equal(hint.textContent, t("auditDraftHint", { n: 2 }));
    hint.click();
    assert.equal(plugin.local.walkMode, "inbox");
    assert.equal(view._mapScope, null);
    assert.equal(rendered, 1);
});

test("renderAuditPassActions passes without FSRS answer and supports nudgeDue + refill", async () => {
    let nudged = 0, refilled = 0, doneCalled = 0;
    const { plugin } = makeFakePlugin({
        plugin: {
            scheduler: {
                isLocal: () => true,
                nudgeNoteDue: async () => { nudged++; return { ok: true, count: 1, undo: async () => true }; },
            },
        },
    });
    const view = { plugin, _scopePassed: new Set() };
    const cardEl = { cwState: { async refill() { refilled++; } } };
    const st = {
        it: { file: { path: "Notes/X.md" }, line: 2 },
        card: { queue: 2, cardId: "k:0" },
        done() { doneCalled++; },
    };
    const row = makeFakeEl("div");
    const statusEl = makeFakeEl("div");
    statusEl.addClass("is-off");

    const prevCreateFrag = globalThis.createFragment;
    globalThis.createFragment = (cb) => {
        const f = makeFakeEl("fragment");
        cb(f);
        return f;
    };
    try {
        renderAuditPassActions(view, row, statusEl, st, cardEl);
        const nudgeBtn = row.querySelector(".cw-audit-nudge");
        assert.ok(nudgeBtn);
        await nudgeBtn.onclick({ stopPropagation() {} });
        assert.equal(nudged, 1);
        assert.equal(refilled, 1);

        const passBtn = row.querySelector(".cw-audit-pass");
        assert.ok(passBtn);
        passBtn.click();
        assert.equal(st.audited, true);
        assert.equal(view._scopePassed.has("Notes/X.md#2"), true);
        assert.equal(doneCalled, 1);
        assert.equal(statusEl.textContent, t("auditPassedStatus"));
    } finally {
        clearLastUndo();
        globalThis.createFragment = prevCreateFrag;
    }
});

test("handleViewKey triggers .cw-audit-pass on Space and Enter", () => {
    class FakeView {}
    const card = makeFakeEl("div");
    card.addClass("cw-walk");
    let passed = 0;
    const passBtn = card.createEl("button", { cls: "cw-audit-pass" });
    passBtn.onclick = () => { passed++; };
    const view = {
        activeMode: "main",
        selected: card,
        plugin: { settings: { simpleRating: false } },
        app: { workspace: { getActiveViewOfType: () => view } },
        contentEl: makeFakeEl("div"),
    };
    const mkEvt = (key) => ({ key, altKey: false, metaKey: false, ctrlKey: false, isComposing: false, defaultPrevented: false, target: null, preventDefault() {} });
    handleViewKey(view, mkEvt(" "), FakeView);
    handleViewKey(view, mkEvt("Enter"), FakeView);
    assert.equal(passed, 2);
});

test("renderAuditEmptyState avoids duplicate exit button when empty and keeps replay/exit when completed", () => {
    const { plugin } = makeFakePlugin();
    let cleared = 0, rendered = 0;
    const view = {
        plugin,
        _scopePassed: new Set(["a#1"]),
        clearScope() { cleared++; },
        render() { rendered++; },
    };
    const emptyHost = makeFakeEl("div");
    const emptyBox = renderAuditEmptyState(view, emptyHost, createCreatedReviewScope("today", "2026-12-24", "今日新卡审阅"));
    assert.equal(emptyBox.children[0].textContent, t("auditEmptyToday"));
    const todayBtns = emptyBox.querySelectorAll("button");
    assert.equal(todayBtns.length, 1);
    assert.equal(todayBtns[0].textContent, t("auditTryWeek"));

    const empty7d = renderAuditEmptyState(view, makeFakeEl("div"), createCreatedReviewScope("7d", "2026-12-24", "近 7 天新卡审阅"));
    assert.equal(empty7d.children[0].textContent, t("auditEmpty7d"));
    assert.equal(empty7d.querySelectorAll("button").length, 0);

    const narrowedBox = renderAuditEmptyState(view, makeFakeEl("div"), { label: "本周新造 · 某学科", mode: "audit_all" });
    assert.equal(narrowedBox.children[0].textContent, t("auditEmptyFiltered"));
    assert.equal(narrowedBox.querySelectorAll("button").length, 0);

    const doneHost = makeFakeEl("div");
    const doneBox = renderAuditEmptyState(view, doneHost, createCreatedReviewScope("today", "2026-12-24", "今日新卡审阅"), { completed: true, passedCount: 1 });
    assert.equal(doneBox.children[0].textContent, t("auditDoneTitle", { label: "今日新卡审阅" }));
    const [replayBtn, exitBtn] = doneBox.querySelectorAll("button");
    replayBtn.click();
    assert.equal(view._scopePassed.size, 0);
    assert.equal(rendered, 1);
    exitBtn.click();
    assert.equal(cleared, 1);
});

test("applyWalkSessionScope renders audit empty state for narrowed audit_all scopes without kind=created", () => {
    const { plugin } = makeFakePlugin();
    const view = {
        plugin,
        _mapScope: { label: "本周新造 · 空筛选", keys: new Set(["missing#1"]), mode: "audit_all", bypassGoal: true, bypassFilters: true },
        _scopePassed: new Set(),
        isAuditScope: () => true,
        clearScope() {},
        render() {},
    };
    const host = makeFakeEl("div");
    const order = [];
    const res = applyWalkSessionScope(view, host, { order, pool: { card: [], cloze: [], inbox: [] }, notes: null, todayBiz: "2026-12-24" });
    assert.equal(res.handledEmpty, true);
    const emptyBox = host.querySelector(".cw-audit-empty");
    assert.ok(emptyBox, "narrowed audit_all empty scope should render cw-audit-empty");
    assert.equal(emptyBox.children[0].textContent, t("auditEmptyFiltered"));
    assert.equal(emptyBox.querySelectorAll("button").length, 0);
});
