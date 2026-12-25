import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, VIEW } from "../src/core/constants.js";
import { DAY_MS } from "../src/core/fsrs.js";
import { adoptDiskState, migrateFsrsNoteKey, reconcileFirstSeen } from "../src/core/fsrs-state.js";
import { itemUid } from "../src/core/item-ref.js";
import { createCreatedReviewScope, createdWindowRange, matchCreatedWindow } from "../src/core/review-scope.js";
import { splitLines } from "../src/core/utils.js";
import { cardBornDay, syncPoolFirstSeen } from "../src/host/card-ledger.js";
import { replaceCardBlock } from "../src/host/inbox.js";
import { LocalScheduler, mergeState } from "../src/host/local-scheduler.js";
import { allCards } from "../src/host/pool.js";
import { initI18n } from "../src/i18n/i18n.js";
import { clearLastUndo, commitWithUndo, getUndoCount, pushQuietUndo, triggerLastUndo } from "../src/ui/undo-stack.js";
import { applyWalkSessionScope, openWalkSession, renderAuditPassActions, renderQuickReviewBar, renderScopeBanner } from "../src/ui/walk-session.js";
import { clearNotices, moment } from "./helpers/obsidian-stub.mjs";

initI18n(() => "zh");

const DEFAULT_SEEDS = 48;
const STEPS_PER_SEED = 80;
const clone = (v) => JSON.parse(JSON.stringify(v));
const utcDayIso = (ms) => new Date(ms).toISOString().slice(0, 10);
const utcDayStart = (ms) => {
    const d = new Date(ms);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

function makeRng(seed) {
    let s = (Number(seed) >>> 0) || 1;
    const next = () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
        next,
        int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
        pick: (arr) => arr[Math.floor(next() * arr.length)],
        chance: (p) => next() < p,
    };
}

function makeFakeEl(tag = "div") {
    return {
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
}

function buildCacheFromContent(content) {
    const blocks = {};
    const lines = splitLines(content);
    for (let i = 0; i < lines.length; i++) {
        const m = lines[i].match(/\s+\^([\w-]+)\s*$/);
        if (m) blocks[m[1].toLowerCase()] = { position: { start: { line: i } } };
    }
    return { blocks };
}

function createHarness(seed, rng) {
    const baseDayMs = Date.UTC(2026, 11, 14 + rng.int(0, 6), 12, 0, 0);
    let clockMs = baseDayMs;
    const disk = new Map();
    const files = new Map();
    const caches = new Map();
    let poolSeq = 1;

    const specs = [
        { path: "Notes/Alpha.md", kind: "card", text: "- 什么是 FSRS 稳定性？ #card ^c1\n  - 记忆降到 90% 的天数", atOffset: -10, journal: "" },
        { path: "Notes/Beta.md", kind: "cloze", text: "- ==遗忘曲线== 遵循 ==幂律衰减== ^c2", atOffset: -3, journal: "" },
        { path: "Notes/Gamma.md", kind: "card", text: "- 正向提问 #card-reverse ^c3\n  - 反向提示", atOffset: 0, journal: "" },
        { path: "Journal/2026-12-14.md", kind: "card", text: "- 今日反思卡 #card ^c4\n  - 先定义不变量再写 Fuzz", atOffset: 0, journal: "2026-12-14" },
        { path: "Notes/HashOnly.md", kind: "card", text: "- 无块号卡片 #card\n  - 内容改写哈希会变", atOffset: -1, journal: "" },
    ];
    if (rng.chance(0.5)) specs.push({ path: "Notes/Delta.md", kind: "cloze", text: "- ==幂等== 与 ==单调== ^c5", atOffset: -2, journal: "" });

    const poolItems = specs.map((sp) => {
        const file = { path: sp.path, basename: sp.path.split("/").pop().replace(/\.md$/i, "") };
        const content = sp.text + "\n";
        files.set(sp.path, { file, content, journal: sp.journal });
        caches.set(sp.path, buildCacheFromContent(content));
        return { kind: sp.kind, file, line: 0, end: splitLines(sp.text).length - 1, text: sp.text, at: baseDayMs + sp.atOffset * DAY_MS, lang: false };
    });

    const vault = {
        getAbstractFileByPath: (p) => files.get(p)?.file || null,
        cachedRead: async (f) => files.get(f.path)?.content ?? "",
        process: async (f, fn) => {
            const rec = files.get(f.path);
            if (!rec) return "";
            const next = fn(rec.content);
            rec.content = next;
            caches.set(f.path, buildCacheFromContent(next));
            return next;
        },
        adapter: { exists: async (p) => disk.has(p), read: async (p) => disk.get(p), mkdir: async () => {}, write: async (p, content) => { disk.set(p, content); } },
    };

    const view = {
        getViewType: () => VIEW, plugin: null, target: 0, targetDay: "", wrappedUp: false,
        _mapScope: null, _scopePassed: null, _pinItem: null,
        isAuditScope() { return this._mapScope?.mode === "audit_all"; },
        clearScope() { this._mapScope = null; this._scopePassed = null; },
        async render() {}, updateGoal() {},
    };
    const leaf = { view, async loadIfDeferred() {} };

    const plugin = {
        mobile: false,
        manifest: { dir: "cfg/plugins/card-walk" },
        settings: { ...DEFAULTS, schedulerMode: "local", fsrsFuzz: rng.chance(0.5), fsrsBurySiblings: rng.chance(0.5), inboxFolder: "Card Inbox" },
        local: { dev: "dev-a", walkMode: "main", walkRange: "all", goalHist: {}, dayPlay: {} },
        saveLocal() {},
        recordDayPlay(fn) { fn((plugin.local.dayPlay[utcDayIso(clockMs)] ||= {})); },
        views: () => [view], pruneDuplicateViews() {}, pickViewLeaf: () => leaf,
        poolService: { langOn: () => false, cache: null, journalDate: (file) => { const j = files.get(file?.path)?.journal; return j ? moment(j, "YYYY-MM-DD", true) : null; } },
        tracker: {
            businessDay: (ts) => utcDayIso(ts == null ? clockMs : ts),
            businessMoment: (ts) => ({ valueOf: () => utcDayStart(ts == null ? clockMs : ts) }),
            goalDone: (ts) => plugin.local.goalHist[utcDayIso(ts == null ? clockMs : ts)] || 0,
            goalTarget: () => 20,
            tick(st, kind, ease) {
                if (!st.goal) {
                    st.goal = true;
                    const day = utcDayIso(clockMs);
                    st._goalDay = day;
                    plugin.local.goalHist[day] = (plugin.local.goalHist[day] || 0) + 1;
                }
                if (kind === "answer") st._lastEase = ease;
            },
            untick(st) {
                if (!st?._goalDay) return;
                const d = st._goalDay, n = (plugin.local.goalHist[d] || 0) - 1;
                if (n > 0) plugin.local.goalHist[d] = n; else delete plugin.local.goalHist[d];
                st._goalDay = ""; st.goal = false;
            },
        },
        scheduler: null,
        app: { metadataCache: { getFileCache: (f) => caches.get(f?.path) || null }, vault, workspace: { getLeavesOfType: () => [leaf], revealLeaf() {}, setActiveLeaf() {} } },
    };
    view.plugin = plugin;
    const sched = new LocalScheduler(plugin);
    plugin.scheduler = {
        local: sched, isLocal: () => true, enabled: true,
        noteKey: (it) => sched.noteKey(it),
        bornDayOf: (it) => cardBornDay(plugin, it),
        nudgeNoteDue: (it) => sched.nudgeNoteDue(it),
        answer: (card, ease, dur) => sched.answer(card, ease, dur),
        inspectItem: (it, opts) => sched.inspectItem(it, opts),
        openNotes: (pool) => sched.openNotes(pool),
    };
    const currentPool = () => ({ at: ++poolSeq, card: poolItems.filter((it) => it.kind === "card"), cloze: poolItems.filter((it) => it.kind === "cloze"), inbox: [{ dateIso: utcDayIso(clockMs), meta: {} }], tutor: [] });
    return { seed, plugin, sched, view, files, disk, poolItems, currentPool, getClock: () => clockMs, advanceClock: (ms) => { clockMs += ms; }, bumpPoolAt: () => ++poolSeq, rebuildFreshScheduler: () => new LocalScheduler(plugin) };
}

function assertFsrsFiniteAndValid(state, label) {
    for (const [cid, rec] of Object.entries(state.cards || {})) {
        assert.equal(Number.isFinite(rec.s), true, `${label}: non-finite s on ${cid}`);
        assert.equal(Number.isFinite(rec.d), true, `${label}: non-finite d on ${cid}`);
        assert.equal(Number.isFinite(rec.due), true, `${label}: non-finite due on ${cid}`);
        assert.ok(rec.s >= 0, `${label}: negative s on ${cid}`);
        if ((rec.reps || 0) > 0) {
            assert.ok(rec.s > 0, `${label}: reviewed card has s <= 0 on ${cid}`);
            assert.ok(rec.d >= 1 && rec.d <= 10, `${label}: reviewed card d=${rec.d} out of [1,10] on ${cid}`);
        }
    }
}

function assertMergeInvariants(a, b, label) {
    const ab = mergeState(a, b);
    const ba = mergeState(b, a);
    assert.deepEqual(mergeState(ab, ab), ab, `${label}: mergeState must be idempotent`);
    assert.equal(Boolean(ab.seenInit), !!(a.seenInit || b.seenInit), `${label}: seenInit monotonicity`);
    assert.ok(ab.updatedAt >= Math.max(a.updatedAt || 0, b.updatedAt || 0), `${label}: updatedAt monotonicity`);
    for (const d of new Set([...Object.keys(a.byDay || {}), ...Object.keys(b.byDay || {})])) {
        assert.ok((ab.byDay[d] || 0) >= Math.max(Number(a.byDay?.[d] || 0), Number(b.byDay?.[d] || 0)), `${label}: byDay monotonic at ${d}`);
    }
    for (const k of new Set([...Object.keys(a.seen || {}), ...Object.keys(b.seen || {})])) {
        assert.equal(ab.seen[k], [a.seen?.[k], b.seen?.[k]].filter(Boolean).sort()[0], `${label}: seen min monotonic at ${k}`);
    }
    for (const cid of new Set([...Object.keys(a.cards || {}), ...Object.keys(b.cards || {})])) {
        assert.ok(ab.cards[cid], `${label}: card ${cid} dropped by mergeState`);
        assert.ok((ab.cards[cid].last || 0) >= Math.max(a.cards?.[cid]?.last || 0, b.cards?.[cid]?.last || 0), `${label}: card ${cid} regressed last`);
    }
    assert.deepEqual(ab, ba, `${label}: mergeState(a, b) and mergeState(b, a) must converge identically`);
    return ab;
}

function makeRemoteFork(baseState, rng, nowMs, noteKeys) {
    const fork = clone(baseState);
    const day = utcDayIso(nowMs);
    fork.updatedAt = nowMs + rng.int(1, 5000);
    if (rng.chance(0.55)) {
        const nk = rng.pick(noteKeys), cid = `${nk}:0`;
        const prev = fork.cards[cid] || { s: 0, d: 0, q: 0, due: nowMs, ivl: 0, step: 0, reps: 0, lapses: 0, last: 0, added: day };
        const ts = Math.max(nowMs, prev.last || 0) + rng.int(1, 3000);
        fork.cards[cid] = { ...prev, s: Math.max(0.5, (prev.s || 1) + 1.2), d: Math.min(10, Math.max(1, prev.d || 5)), q: 2, due: ts + DAY_MS * rng.int(1, 14), ivl: rng.int(1, 14), reps: (prev.reps || 0) + 1, last: ts };
        fork.revlog = [...(fork.revlog || []), [ts, cid, rng.int(1, 4), 2000, 3, 2]];
        fork.byDay[day] = (fork.byDay[day] || 0) + 1;
    }
    if (rng.chance(0.4)) {
        const nk = rng.pick(noteKeys);
        fork.seen = { ...fork.seen, [nk]: utcDayIso(nowMs - rng.int(0, 7) * DAY_MS) };
    }
    return fork;
}

async function runSeed(seed) {
    const rng = makeRng(seed);
    const h = createHarness(seed, rng);
    const origNow = Date.now, origFrag = globalThis.createFragment;
    Date.now = () => h.getClock();
    globalThis.createFragment = (cb) => { const f = makeFakeEl("fragment"); cb(f); return f; };
    clearLastUndo();
    clearNotices();
    const stats = { answers: 0, auditPasses: 0, edits: 0, undos: 0, scopes: 0, emptyScans: 0, merges: 0 };
    const undoRecords = [];

    try {
        await h.sched.init();
        syncPoolFirstSeen(h.plugin, h.currentPool());

        for (let step = 0; step < STEPS_PER_SEED; step++) {
            const label = `seed=${seed} step=${step}`;
            h.advanceClock(rng.int(1000, 45000));
            if (rng.chance(0.08)) h.advanceClock(DAY_MS);
            const roll = rng.next(), allKeys = h.poolItems.map((it) => h.sched.noteKey(it));

            if (roll < 0.30) {
                const it = rng.pick(h.poolItems), ins = await h.sched.inspectItem(it), ease = rng.int(1, 4);
                const snapBefore = { cards: clone(h.sched.state.cards), byDay: clone(h.sched.state.byDay), revlog: clone(h.sched.state.revlog), goalHist: clone(h.plugin.local.goalHist) };
                const st = { it, card: ins.card, goal: false, _goalDay: "" };
                const res = await h.sched.answer(ins.card, ease, rng.int(1, 12));
                h.plugin.tracker.tick(st, "answer", ease);
                const touchedIds = new Set([ins.card.cardId, ...(ins.card._siblings || [])]);
                pushQuietUndo(async () => { const ok = await res.undo(); if (ok) h.plugin.tracker.untick(st); return ok; }, "undone", { scope: "walk" });
                undoRecords.push({ kind: "answer", touchedIds, snapBefore, exactValid: true });
                stats.answers++;
            } else if (roll < 0.46) {
                if (!h.view.isAuditScope()) await openWalkSession(h.plugin, { preset: rng.pick(["today", "week", "7d"]) });
                const it = rng.pick(h.poolItems);
                const beforeRevlog = clone(h.sched.state.revlog), beforeCards = clone(h.sched.state.cards), beforeByDay = clone(h.sched.state.byDay), beforeGoal = h.plugin.tracker.goalDone();
                const row = makeFakeEl("div"), st = { it, card: (await h.sched.inspectItem(it)).card, done() {} };
                renderAuditPassActions(h.view, row, makeFakeEl("div"), st, { cwState: { async refill() {} } });
                const passBtn = row.querySelector(".cw-audit-pass");
                assert.ok(passBtn, `${label}: .cw-audit-pass button missing`);
                passBtn.click();
                assert.equal(st.audited, true);
                assert.equal(h.view._scopePassed.has(itemUid(it)), true);
                assert.deepEqual(h.sched.state.revlog, beforeRevlog, `${label}: audit_all wrote revlog`);
                assert.equal(h.plugin.tracker.goalDone(), beforeGoal, `${label}: audit_all incremented goalDone`);
                assert.deepEqual(h.sched.state.cards, beforeCards, `${label}: audit_all mutated FSRS cards`);
                assert.deepEqual(h.sched.state.byDay, beforeByDay, `${label}: audit_all mutated byDay`);
                stats.auditPasses++;
            } else if (roll < 0.60) {
                const it = rng.pick(h.poolItems), nkBefore = h.sched.noteKey(it);
                const prevSubs = Object.entries(h.sched.state.cards).filter(([k]) => k.startsWith(`${nkBefore}:`)).map(([k, v]) => [k.slice(nkBefore.length + 1), clone(v)]);
                const prevSeenDay = h.sched.state.seen?.[nkBefore] || "";
                const prevText = it.text, prevEnd = it.end, filePath = it.file.path, prevContent = h.files.get(filePath).content;
                const nextRaw = it.kind === "cloze"
                    ? `- ==修订${step}A== 与 ==修订${step}B==`
                    : `- 修订题干 ${step} ${it.text.includes("#card-reverse") ? "#card-reverse" : "#card"}\n  - 修订答案 ${step}`;
                const res = await replaceCardBlock(h.plugin, it, nextRaw);
                assert.equal(res.ok, true, `${label}: replaceCardBlock failed (${res.reason})`);
                if (!res.unchanged) {
                    it.text = res.text;
                    it.end = it.line + splitLines(res.text).length - 1;
                    const nkAfter = h.sched.noteKey(it);
                    assert.equal(h.rebuildFreshScheduler().noteKey(it), nkAfter, `${label}: live vs reload noteKey diverged (${filePath})`);
                    if (nkBefore.startsWith("b:")) assert.equal(nkAfter, nkBefore, `${label}: block-id card changed noteKey (${filePath})`);
                    for (const [suffix, rec] of prevSubs) assert.deepEqual(h.sched.state.cards[`${nkAfter}:${suffix}`], rec, `${label}: edit lost FSRS progress (${filePath})`);
                    if (prevSeenDay) assert.equal(h.sched.state.seen?.[nkAfter], prevSeenDay, `${label}: edit lost firstSeen (${filePath})`);
                    if (nkAfter !== nkBefore) {
                        assert.equal(h.sched.state.seen?.[nkBefore], undefined, `${label}: stale seen key left behind`);
                        for (const [suffix] of prevSubs) assert.equal(h.sched.state.cards[`${nkBefore}:${suffix}`], undefined, `${label}: stale card key left behind`);
                    }
                    commitWithUndo(h.plugin, { field: "", delta: 0, scope: "walk", msg: "edited", undo: async () => { const ok = await res.undo(); if (ok) { it.text = prevText; it.end = prevEnd; } return ok; } });
                    undoRecords.push({ kind: "edit", touchedIds: new Set(), item: it, prevText, filePath, prevContent, nkBefore, nkAfter, prevSubs, prevSeenDay, exactValid: true });
                    stats.edits++;
                }
            } else if (roll < 0.74) {
                if (getUndoCount("walk") > 0 && undoRecords.length > 0) {
                    const rec = undoRecords.pop(), cardsBeforeUndo = clone(h.sched.state.cards);
                    assert.equal(await triggerLastUndo("walk"), true, `${label}: triggerLastUndo failed`);
                    if (rec.kind === "answer" && rec.exactValid) {
                        assert.deepEqual(h.sched.state.cards, rec.snapBefore.cards, `${label}: answer undo did not restore cards`);
                        assert.deepEqual(h.sched.state.byDay, rec.snapBefore.byDay, `${label}: answer undo did not restore byDay`);
                        assert.deepEqual(h.sched.state.revlog, rec.snapBefore.revlog, `${label}: answer undo did not restore revlog`);
                        assert.deepEqual(h.plugin.local.goalHist, rec.snapBefore.goalHist, `${label}: answer undo did not restore goalHist`);
                        for (const [cid, val] of Object.entries(cardsBeforeUndo)) {
                            if (!rec.touchedIds.has(cid)) assert.deepEqual(h.sched.state.cards[cid], val, `${label}: undo polluted neighbor ${cid}`);
                        }
                    } else if (rec.kind === "edit" && rec.exactValid) {
                        assert.equal(rec.item.text, rec.prevText, `${label}: edit undo did not restore item.text`);
                        assert.equal(h.files.get(rec.filePath).content, rec.prevContent, `${label}: edit undo did not restore file content`);
                        assert.equal(h.sched.noteKey(rec.item), rec.nkBefore, `${label}: edit undo did not restore noteKey`);
                        for (const [suffix, val] of rec.prevSubs) assert.deepEqual(h.sched.state.cards[`${rec.nkBefore}:${suffix}`], val, `${label}: edit undo lost FSRS record`);
                        if (rec.prevSeenDay) assert.equal(h.sched.state.seen?.[rec.nkBefore], rec.prevSeenDay, `${label}: edit undo lost firstSeen`);
                        for (const [cid, val] of Object.entries(cardsBeforeUndo)) {
                            if (!cid.startsWith(`${rec.nkBefore}:`) && !cid.startsWith(`${rec.nkAfter}:`)) {
                                assert.deepEqual(h.sched.state.cards[cid], val, `${label}: edit undo polluted neighbor ${cid}`);
                            }
                        }
                    }
                    stats.undos++;
                } else assert.equal(await triggerLastUndo("walk"), false, `${label}: empty undo must return false`);
            } else if (roll < 0.85) {
                const mode = rng.pick(["due", "today", "week", "audit_all"]), prevTarget = h.view.target;
                if (mode === "due") { h.view.clearScope(); await openWalkSession(h.plugin, {}); assert.equal(h.view._mapScope, null); }
                else if (mode === "audit_all") {
                    await openWalkSession(h.plugin, { scope: { label: "fuzz-audit", keys: new Set([itemUid(rng.pick(h.poolItems))]), mode: "audit_all" } });
                    assert.equal(h.view._mapScope.mode, "audit_all"); assert.equal(h.view.target, prevTarget);
                } else {
                    await openWalkSession(h.plugin, { preset: mode });
                    assert.equal(h.view._mapScope.preset, mode); assert.equal(h.view.target, prevTarget);
                }
                const pool = h.currentPool(), todayBiz = utcDayIso(h.getClock()), order = [...h.poolItems];
                const { plan } = applyWalkSessionScope(h.view, makeFakeEl("div"), { order, pool, notes: await h.sched.openNotes(pool), todayBiz });
                if (plan) {
                    assert.equal(plan.totalCount, plan.items.length);
                    assert.equal(plan.totalCount, plan.reviewableCount + plan.inspectOnlyCount);
                }
                const bar = renderQuickReviewBar(h.view, makeFakeEl("div"), { pool, todayBiz });
                const tRange = createdWindowRange("today", todayBiz);
                const expToday = allCards(pool).filter((it) => matchCreatedWindow(cardBornDay(h.plugin, it), tRange)).length;
                assert.equal(bar.querySelectorAll(".cw-quick-n")[0].textContent, String(expToday));
                if (h.view._mapScope) renderScopeBanner(h.view, makeFakeEl("div"), { plan, pool, todayBiz });
                stats.scopes++;
            } else if (roll < 0.92) {
                const beforeSeen = clone(h.sched.state.seen || {}), beforeInit = !!h.sched.state.seenInit;
                assert.equal(syncPoolFirstSeen(h.plugin, { at: h.bumpPoolAt(), card: [], cloze: [], inbox: [], tutor: [] }), false);
                assert.deepEqual(h.sched.state.seen || {}, beforeSeen);
                assert.equal(!!h.sched.state.seenInit, beforeInit);
                const direct = reconcileFirstSeen(h.sched.state, [], utcDayIso(h.getClock()));
                assert.equal(direct.changed, false); assert.deepEqual(direct.seen, beforeSeen);
                stats.emptyScans++;
            } else {
                const localSnap = clone(h.sched.state), diskSnap = makeRemoteFork(localSnap, rng, h.getClock(), allKeys);
                h.sched.state = assertMergeInvariants(diskSnap, localSnap, label);
                for (const rec of undoRecords) rec.exactValid = false;
                stats.merges++;
            }

            assertFsrsFiniteAndValid(h.sched.state, label);
            if (h.sched.state.seen) assert.ok(Object.keys(h.sched.state.seen).length > 0, `${label}: seen emptied`);
        }
    } finally {
        clearLastUndo();
        clearNotices();
        Date.now = origNow;
        globalThis.createFragment = origFrag;
    }
    return stats;
}

function parsePositiveIntEnv(name) {
    const raw = process.env[name];
    if (raw == null || raw === "") return null;
    if (!/^[1-9]\d*$/.test(raw)) {
        throw new Error(`Invalid ${name}=${JSON.stringify(raw)}: expected a positive integer`);
    }
    const value = Number(raw);
    if (!Number.isSafeInteger(value) || value <= 0) {
        throw new Error(`Invalid ${name}=${JSON.stringify(raw)}: expected a positive safe integer`);
    }
    return value;
}

test("walk session UI state machine fuzz preserves FSRS, audit_all, undo, empty-scan, and mergeState invariants", async () => {
    const envSeed = parsePositiveIntEnv("FUZZ_SEED");
    const envSeeds = parsePositiveIntEnv("FUZZ_SEEDS");
    const count = envSeeds ?? (envSeed !== null ? 1 : DEFAULT_SEEDS);
    const startSeed = envSeed ?? 1;
    const seeds = Array.from({ length: count }, (_, i) => startSeed + i);
    const total = { answers: 0, auditPasses: 0, edits: 0, undos: 0, scopes: 0, emptyScans: 0, merges: 0 };
    for (const seed of seeds) {
        const s = await runSeed(seed);
        for (const k of Object.keys(total)) total[k] += s[k];
    }
    assert.ok(seeds.length >= (envSeed !== null || envSeeds !== null ? 1 : 40));
    assert.ok(total.answers > 0 && total.auditPasses > 0 && total.edits > 0 && total.undos > 0 && total.scopes > 0 && total.emptyScans > 0 && total.merges > 0);
});

test("parsePositiveIntEnv rejects invalid FUZZ_SEED and FUZZ_SEEDS values", () => {
    const prevSeed = process.env.FUZZ_SEED;
    const prevSeeds = process.env.FUZZ_SEEDS;
    try {
        for (const name of ["FUZZ_SEED", "FUZZ_SEEDS"]) {
            delete process.env[name];
            assert.equal(parsePositiveIntEnv(name), null);
            process.env[name] = "";
            assert.equal(parsePositiveIntEnv(name), null);
            process.env[name] = "7";
            assert.equal(parsePositiveIntEnv(name), 7);
            for (const bad of ["abc", "0", "-1", "1.5", "01"]) {
                process.env[name] = bad;
                assert.throws(() => parsePositiveIntEnv(name), /expected a positive/);
            }
        }
    } finally {
        if (prevSeed === undefined) delete process.env.FUZZ_SEED; else process.env.FUZZ_SEED = prevSeed;
        if (prevSeeds === undefined) delete process.env.FUZZ_SEEDS; else process.env.FUZZ_SEEDS = prevSeeds;
    }
});

test("migrateFsrsNoteKey keeps same-ms revlog entries sorted, deduped, and adoptDiskState-compatible", () => {
    const t0 = Date.UTC(2026, 11, 14, 12, 0, 0);
    const state = {
        v: 1,
        updatedAt: t0,
        cards: {},
        byDay: {},
        revlog: [
            [t0, "a:0", 2, 1000, 1, 2],
            [t0, "m:1", 3, 1200, 2, 2],
            [t0, "z:0", 4, 1500, 3, 2],
            [t0, "a:0", 3, 1100, 1, 2],
        ],
    };
    const changed = migrateFsrsNoteKey(state, "z", "a");
    assert.equal(changed, true);
    assert.deepEqual(state.revlog, [
        [t0, "a:0", 4, 1500, 3, 2],
        [t0, "m:1", 3, 1200, 2, 2],
    ]);
    const adopted = adoptDiskState(state, 1000);
    assert.ok(adopted, "adoptDiskState should accept migrated revlog on fast path");
    assert.deepEqual(adopted.revlog, state.revlog);
});

test("mergeState converges identically on same-ms suspend vs nudge and same-ts revlog ties", async () => {
    const t0 = Date.UTC(2026, 11, 14, 12, 0, 0);
    const origNow = Date.now;
    Date.now = () => t0;
    try {
        const h1 = createHarness(1, makeRng(1)), h2 = createHarness(1, makeRng(1));
        const it1 = h1.poolItems[0], cid = `${h1.sched.noteKey(it1)}:0`;
        const baseRec = { s: 10, d: 5, q: 2, due: t0 + 10 * DAY_MS, ivl: 10, step: 0, reps: 3, lapses: 0, last: t0 - DAY_MS, added: "2026-12-01" };
        h1.sched.state.cards[cid] = { ...baseRec };
        h2.sched.state.cards[cid] = { ...baseRec };
        await h1.sched.suspendCard(cid);
        await h2.sched.nudgeNoteDue(it1);
        assertMergeInvariants(h1.sched.state, h2.sched.state, "same-ms suspend vs nudge");
        assertMergeInvariants(
            { v: 1, updatedAt: t0, cards: {}, byDay: {}, revlog: [[t0, "c:1", 3, 1000, 1, 2]] },
            { v: 1, updatedAt: t0, cards: {}, byDay: {}, revlog: [[t0, "c:2", 4, 1000, 2, 2]] },
            "same-ts revlog diff cid",
        );
    } finally {
        Date.now = origNow;
    }
});

test("walk session audit scope helper contract matches created window presets", () => {
    const today = createCreatedReviewScope("today", "2026-12-14", "今日");
    assert.equal(today.mode, "audit_all");
    assert.equal(today.bypassGoal, true);
    assert.equal(today.bypassFilters, true);
});
