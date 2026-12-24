import { Component, ItemView, Notice, Scope, moment } from "obsidian";
import { GLIDE_EASE, LIVE_SEL, REST_PASS_EVERY, REST_PASS_MAX, SESSION_IDLE_MS, VIEW, WALK_RANGES } from "../core/constants.js";
import { t } from "../i18n/i18n.js";
import { getInboxDir, itemUid, partitionInboxDrafts } from "../core/item-ref.js";
import { parseCardTypes, shiftIsoDay } from "../core/card-meta.js";
import { cardMd, plain } from "../core/card-text.js";
import {
    advanceFlow as stepFlow,
    computeStreak,
    createSessionRecap,
    flowTier,
    isSwipeEnabled,
    normalizeWalkStyle,
    planWrapUp,
    sortByWalkStyle,
} from "../core/gamify.js";
import {
    checkQuestFx,
    getDailyQuests,
    openWalkStyleMenu,
    renderFinishCard,
    renderFlowPill,
    renderGoalExtras,
    renderTrailBar,
    walkStyleLabel,
} from "./gamify-ui.js";
import { FX } from "./fx.js";
import { peekDeltaPulse } from "../host/harvest.js";
import { allCards } from "../host/pool.js";
import { buildSpatialWalkOrder } from "../core/pool-topology.js";
import { rng, weightedShuffle } from "../core/utils.js";
import { collapseCard, glide, reducedMotion } from "./dom.js";
import { FocusController } from "./focus.js";
import { GamepadController } from "./gamepad.js";
import { renderSync } from "./sync-panel.js";
import { renderInboxSetupCard, runHarvestNow } from "./harvest-view.js";
import { renderInboxTab, renderTriageUndoBtn, renderTutorTab, renderWalkTabs } from "./triage-view.js";
import { handleViewKey, registerUndoHotkey, renderPacingSlot, renderSubjectChips, renderTypeChips, renderWalkEmptyState, subscribeUndo, syncUndoButtons } from "./ui-shared.js";
import { applyWalkSessionScope, renderAuditEmptyState, renderQuickReviewBar } from "./walk-session.js";
import { normalizeTheme } from "../core/theme.js";
import { renderViewHeader, syncPauseButton, syncSoundButton, syncThemeButton } from "./view-header.js";
import { renderWalkCard } from "./walk-card.js";

export class CardView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.shift = 0;
        this.focus = new FocusController(this);
        this.flow = { count: 0, lastAt: 0 };
        this.recap = createSessionRecap();
        this.recapDay = ""; this.wrappedUp = false; this.lastGoalFxAt = 0; this.lastLate = null;
        this.finishBox = this.wrapBtn = this.playBtn = this.soundBtn = this.themeBtn = this.guideBtn = this.guideHost = this.styleBtn = this.tabsTitleEl = this._tabsMeta = this.renderOwner = this.triageUndoBtn = this._unsubUndo = null;
        this.questsOpen = false; this.guideOpen = false; this._seenQuestsDay = ""; this._seenQuests = new Set();
        this.gamepad = new GamepadController(this, CardView);
        this.interludeCount = 0; this.lastInterludeKey = "";
        this.harvestState = null; this.harvestDays = 1; this.showInboxSetup = false;
    }
    getViewType() { return VIEW; }
    getDisplayText() { return t("viewTitle"); }
    getIcon() { return "layers"; }
    resetRenderOwner() {
        if (this.renderOwner) this.removeChild?.(this.renderOwner);
        this.renderOwner = this.addChild?.(new Component()) || null;
    }
    async onClose() {
        this.focus.dispose();
        this.gamepad.dispose(); this._unsubUndo?.(); this._unsubUndo = null;
        if (this.renderOwner) { this.removeChild?.(this.renderOwner); this.renderOwner = null; }
        this.plugin.viewClosed();
    }

    async onOpen() {
        const doc = this.contentEl.ownerDocument || document;
        this.registerDomEvent(doc, "keydown", (evt) => this.onKey(evt));
        this.registerDomEvent(doc, "keydown", (evt) => this.focus.onEscape(evt, CardView), true);
        this.scope = new Scope(this.app.scope); registerUndoHotkey(this);
        this.register(() => this.focus.dispose());
        this.register(() => { this.gamepad.dispose(); this._unsubUndo?.(); this._unsubUndo = null; }); this._unsubUndo?.(); this._unsubUndo = subscribeUndo(() => syncUndoButtons(this));
        this.plugin.tracker.mark = Date.now();
        const skipOpenRender = !!this.plugin._skipNextViewOpenRender;
        this.plugin._skipNextViewOpenRender = false;
        if (!skipOpenRender) await this.render();
        if (!this.plugin.scheduler.isLocal()) this.plugin.sync.poll();
        this.gamepad.sync();
    }

    stepCard(dir) {
        const cards = [...this.contentEl.querySelectorAll(LIVE_SEL)], c = this.selected?.isConnected && this.selected.matches(LIVE_SEL) ? this.selected : null;
        if (!cards.length) return;
        if (dir < 0 && c && cards[0] === c && this.history?.length > this.backEls.length) { this.back(); return; }
        const i = c ? cards.indexOf(c) + (dir > 0 ? 1 : -1) : 0, to = cards[Math.max(0, Math.min(cards.length - 1, i))];
        if (this.focus.focused) { if (to !== c) { this.focus.flipOut(c, dir); this.focus.focusOn(to, null, dir); } }
        else this.select(to, true);
    }

    onKey(evt) { handleViewKey(this, evt, CardView); }

    isEditingInline() {
        const el = this.contentEl;
        if (!el?.isConnected) return false;
        if (el.querySelector(".cw-draft-ed, .cw-tutor-save, .cw-paste-box, .cw-merge-panel, .cw-tutor-drawer:not(.is-hidden), .is-leaving")) return true;
        const ae = el.ownerDocument?.activeElement;
        if (typeof ae?.matches === "function" && el.contains(ae) && ae.matches("input, textarea, select, [contenteditable='true']")) return true;
        return [...el.querySelectorAll(".cw-inbox-add input, .cw-tutor-add input")].some((i) => i.value?.trim());
    }

    async refreshTabBadges() {
        const title = this.tabsTitleEl;
        if (!title?.isConnected || !this._tabsMeta) return;
        const prevPulse = title.querySelector(".cw-mode-tabs .cw-badge-cap.is-pulse")?.textContent || "";
        const pool = await this.plugin.poolService.walk();
        if (!title.isConnected || !this._tabsMeta) return;
        title.querySelector(".cw-mode-tabs")?.remove();
        renderWalkTabs(this, title, { ...this._tabsMeta, pool, todayBiz: this.plugin.tracker.businessDay(), beforeEl: null });
        const nextBadge = title.querySelector(".cw-mode-tabs .cw-badge-cap.is-pulse");
        if (nextBadge && nextBadge.textContent !== prevPulse && this.plugin.isPlayMode() && this.plugin.settings.fxAnim) {
            FX.pulsePill(nextBadge);
        }
        if (this.finishBox?.isConnected) this.paintFinish();
    }

    select(c, scroll) {
        if (this.selected && this.selected !== c) this.selected.removeClass("is-selected");
        this.selected = c || null;
        if (c) { c.addClass("is-selected"); if (scroll) c.scrollIntoView({ block: "nearest" }); }
        if (!c?.cwState?.st?.it && c?._draftPreview) {
            this.plugin.emitMap?.({ type: "previewDraft", preview: c._draftPreview });
        } else if (!c?.cwState?.st?.it && (this.activeMode === "inbox" || !c)) {
            this.plugin.emitMap?.({ type: "previewDraft", preview: null });
        } else {
            this.plugin.emitMap?.({ type: "select", it: c?.cwState?.st?.it || null, st: c?.cwState?.st || null, flow: this.flow });
        }
    }

    async render() {
        const seq = (this.renderSeq = (this.renderSeq || 0) + 1), stale = () => seq !== this.renderSeq;
        const el = this.contentEl, p = this.plugin, today = p.tracker.businessDay();
        const prevMode = this._lastRenderMode || "", prevScroll = !this.focus.focused && prevMode ? el.scrollTop : 0;
        if (this.recapDay !== today) { this.recap = createSessionRecap(); this.recapDay = today; }
        this.finishBox = null; this.wrapBtn = null; this.styleBtn = null; this.tabsTitleEl = null; this._tabsMeta = null; this.triageUndoBtn = null;
        this.resetRenderOwner();
        el.empty(); el.addClass("cw-view"); el.toggleClass("cw-swipe-on", isSwipeEnabled(p.settings.swipeGesture, p.mobile));
        this.selected = null; this.focus.bindKeys();
        if (p.settings.gamifyEnabled) checkQuestFx(this, today, true);
        const top = el.createDiv({ cls: "cw-top" });
        renderViewHeader(this, top, today);
        this.applyTheme();
        this.applyPlayMode();
        this.syncEl = top.createDiv({ cls: "cw-sync" }); renderSync(this);
        this.goalEl = top.createDiv({ cls: "cw-goal" }); this.updateGoal();
        await this.renderWalk(el, today, stale);
        if (!stale()) {
            const sameMode = prevMode === this.activeMode;
            this._lastRenderMode = this.activeMode;
            if (this.focus.focused) {
                const f = el.querySelector(LIVE_SEL);
                if (f) this.focus.focusOn(f, null);
                else this.focus.exit();
            } else {
                if (!this.selected?.isConnected) { const f = el.querySelector(LIVE_SEL); if (f) this.select(f); }
                if (sameMode && prevScroll > 0) el.scrollTop = prevScroll;
            }
            this.gamepad.sync();
        }
    }

    applyPlayMode() {
        const on = this.plugin.isPlayMode();
        this.contentEl.toggleClass("cw-play-mode", on);
        this.contentEl.setAttr("data-flow", on ? String(flowTier(this.flow.count)) : "0");
        if (this.playBtn) this.playBtn.setAttr("aria-label", t(on ? "playTipOff" : "playTipOn"));
        for (const c of this.contentEl.querySelectorAll(".cw-walk")) c.cwState?.refreshMode?.();
        if (this.goalEl?.isConnected) this.updateGoal();
        if (this.finishBox?.isConnected) this.paintFinish();
    }

    advanceFlow() {
        this.flow = stepFlow(this.flow, Date.now(), { paused: this.plugin.tracker.paused, idleMs: SESSION_IDLE_MS });
        if (this.plugin.isPlayMode()) this.contentEl.setAttr("data-flow", String(this.flow.tier));
        return this.flow;
    }

    applyTheme() {
        const th = normalizeTheme(this.plugin.settings?.uiTheme);
        this.contentEl?.setAttr?.("data-cw-theme", th);
        syncThemeButton(this);
    }

    syncSound() { syncSoundButton(this); }

    updatePause() { syncPauseButton(this); }

    renderSync() { renderSync(this); }

    updateGoal() {
        const g = this.goalEl;
        if (!g?.isConnected) return;
        const p = this.plugin, isPlay = p.isPlayMode(), done = p.tracker.goalDone(), goal = p.tracker.goalTarget(), today = p.tracker.businessDay();
        g.empty(); g.toggleClass("is-met", done >= goal);
        if (isPlay) renderTrailBar(g, done, goal);
        else g.createDiv({ cls: "cw-goal-bar" }).createDiv({ cls: "cw-goal-fill" }).setCssStyles({ width: Math.min(100, (done / goal) * 100) + "%" });
        if (isPlay) renderFlowPill(g, this.flow.count);
        g.createSpan({ cls: "cw-goal-text", text: t(done >= goal ? "goalMet" : "goal", { done, goal }) });
        const days = p.scheduler.getReviewDaysMap(), quests = isPlay ? getDailyQuests(p, today) : null;
        if (days) {
            const row = g.createDiv({ cls: "cw-streak" });
            const n = (d) => Math.max(days[d] || 0, p.tracker.dayCount(d));
            const showRestPass = isPlay && !!p.settings.gamifyRestPass;
            const info = isPlay ? computeStreak(n, goal, today, { restPass: showRestPass, passEvery: REST_PASS_EVERY, maxPasses: REST_PASS_MAX }) : null;
            for (let i = 13; i >= 0; i--) {
                const d = shiftIsoDay(today, -i), k = n(d), isRest = !!(info && k === 0 && info.restDays.has(d));
                row.createSpan({
                    cls: "cw-day" + (k >= goal ? " is-met" : k ? " is-some" : isRest ? " is-rest" : ""),
                    attr: { "aria-label": isRest ? t("dayRestTip", { d }) : t("dayTip", { d, n: k }) },
                });
            }
            let streak = 0;
            if (info) streak = info.streak;
            else for (let i = n(today) ? 0 : 1; n(shiftIsoDay(today, -i)); i++) streak++;
            row.createSpan({ cls: "cw-streak-text", text: streak ? t("streak", { n: streak }) : t("streak0") });
            if (isPlay) renderGoalExtras(this, g, row, { streakInfo: info, showRestPass, quests });
        } else {
            if (isPlay) {
                const row = g.createDiv({ cls: "cw-streak" });
                renderGoalExtras(this, g, row, { streakInfo: { passes: 0, nextPassIn: 0 }, showRestPass: false, quests });
            }
            p.scheduler.reviewDays().then((ok) => { if (ok) this.updateGoal(); });
        }
        if (isPlay) checkQuestFx(this, today, false);
        this.updateLeft();
    }

    bumpGoal() {
        const g = this.goalEl;
        if (!g?.isConnected || reducedMotion()) return;
        g.querySelector(".cw-goal-fill")?.animate?.([{ filter: "brightness(1.35)", transform: "scaleY(1.6)" }, { filter: "none", transform: "none" }], { duration: 420, easing: GLIDE_EASE });
        g.querySelector(".cw-trail-walker")?.animate?.([{ transform: "translate(-50%, -50%) scale(1.5)" }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 420, easing: GLIDE_EASE });
        g.querySelector(".cw-goal-text")?.animate?.([{ transform: "scale(1.18)" }, { transform: "none" }], { duration: 320, easing: GLIDE_EASE });
    }

    updateLeft() {
        const el = this.leftEl;
        if (!el?.isConnected) return;
        const k = this.activeMode === "inbox" || this.activeMode === "tutor" ? 0 : this.contentEl.querySelectorAll(LIVE_SEL + ":not(.is-prev)").length + (this.walkQueue?.length || 0);
        el.setText(k ? t(this.wrappedUp ? "leftWrap" : "left", { n: k }) : "");
        if (this.wrapBtn) {
            const show = (k > 2 && !this.wrappedUp) || (k > 0 && this.wrappedUp);
            this.wrapBtn.setCssStyles({ display: show ? "" : "none" });
            this.wrapBtn.setText(t(this.wrappedUp ? "resumeGoal" : "wrapUp"));
            this.wrapBtn.setAttr("aria-label", t(this.wrappedUp ? "resumeGoal" : "wrapUpTip"));
        }
    }

    doWrapUp() {
        if (!this.walkBox?.isConnected || this.wrappedUp || this.activeMode === "inbox" || this.activeMode === "tutor") return;
        const vis = [...this.walkBox.querySelectorAll(LIVE_SEL + ":not(.is-prev)")].map((el) => ({
            id: el, again: !!el.cwState?.st?.it?.again, revealed: !!el.cwState?.st?.revealed,
            priority: el === this.selected || el.hasClass("is-focus"),
        }));
        const q = (this.walkQueue || []).map((it, idx) => ({ id: idx, again: !!it.again }));
        const plan = planWrapUp(vis, q, 2);
        this.walkQueue = (this.walkQueue || []).filter((_, idx) => plan.keepQueueIds.has(idx));
        this.wrappedUp = true;
        let droppedSelected = false;
        for (const v of vis) {
            if (!plan.dropVisibleIds.has(v.id)) continue;
            if (this.selected === v.id) { this.select(null); droppedSelected = true; }
            v.id.cwState?.dispose?.();
            collapseCard(v.id, () => { v.id.remove(); this.updateLeft(); });
        }
        if (droppedSelected) {
            const first = this.walkBox.querySelector(LIVE_SEL + ":not(.is-prev)");
            if (first) this.select(first, true);
        }
        this.updateLeft();
    }

    paintFinish() {
        if (!this.finishBox?.isConnected) return;
        const p = this.plugin, done = p.tracker.goalDone(), goal = p.tracker.goalTarget(), today = p.tracker.businessDay();
        const inboxOn = !!getInboxDir(p);
        const readyDrafts = inboxOn ? partitionInboxDrafts(p.poolService.cache?.inbox || [], today).ready.length : 0;
        const pulse = inboxOn && p._deltaPulse?.day === today ? p._deltaPulse : null;
        if (inboxOn && !pulse && !p._deltaPulsePromise) {
            peekDeltaPulse(p).then((pl) => { if (pl?.count && this.finishBox?.isConnected) this.paintFinish(); });
        }
        renderFinishCard(this, this.finishBox, {
            done, goal, wrappedUp: this.wrappedUp, isPlay: p.isPlayMode(),
            recap: this.recap, dayPlay: p.settings.gamifyEnabled ? p.local.dayPlay?.[today] : null,
            quests: p.isPlayMode() ? getDailyQuests(p, today) : null, today,
            deltaBridge: inboxOn ? {
                pulseCount: pulse?.count || 0,
                readyDrafts,
                onOpenInbox: async (scan) => {
                    this._wantSelectIdx = null;
                    p.local.walkMode = "inbox";
                    p.saveLocal();
                    if (scan && pulse?.result) { this.harvestState = pulse.result; this.harvestOpen = true; await this.render(); }
                    else if (scan) await runHarvestNow(this, 1);
                    else await this.render();
                },
            } : null,
            onMore: (n) => { this.target = this.wrappedUp && done < goal ? done + n : Math.max(goal, done) + n; this.wrappedUp = false; this.targetDay = today; this.render(); },
            onResumeGoal: () => { this.target = 0; this.wrappedUp = false; this.render(); },
        });
    }

    isAuditScope() { return this._mapScope?.mode === "audit_all"; }
    clearScope() { this._mapScope = null; this._scopePassed = null; this.render(); }

    walkFinished(box) {
        box.querySelector(".cw-walk-keys")?.remove();
        if (this.isAuditScope()) {
            renderAuditEmptyState(this, box, this._mapScope, { completed: true, passedCount: this._scopePassed?.size || 0 });
            this.updateLeft();
            return;
        }
        this.finishBox = box.createDiv({ cls: "cw-finish" });
        this.paintFinish();
        this.updateLeft();
    }

    async renderWalk(el, today, stale = () => false) {
        const p = this.plugin, n = p.settings.reviewCount, subs = p.subjects.list(), hasLang = p.poolService.langOn();
        const inboxOn = !!getInboxDir(p), want = p.local.walkMode;
        const setupInbox = !inboxOn && want === "inbox" && this.showInboxSetup;
        const typeRules = parseCardTypes(p.settings.cardTypes);
        const typeFilter = typeRules.some((r) => r.name === p.local.walkType) ? p.local.walkType : "";
        const mode = want === "main" || (want === "lang" && hasLang) || ((want === "inbox" || want === "tutor") && inboxOn) || setupInbox || (want?.startsWith("s:") && (subs.some((x) => "s:" + x.name === want) || want === "s:" + t("other"))) ? want : "main";
        this.activeMode = mode;
        const triage = mode === "inbox" || mode === "tutor";
        if (triage) { this._mapScope = null; if (this.focus.focused) this.focus.exit(); }
        if (this.focusBtn) this.focusBtn.disabled = triage;
        syncUndoButtons(this);

        const subj = mode.startsWith("s:") ? mode.slice(2) : null;
        const range = WALK_RANGES.some((r) => r[0] === p.local.walkRange) ? p.local.walkRange : "all";
        const days = WALK_RANGES.find((r) => r[0] === range)[2];
        const since = days ? moment(today, "YYYY-MM-DD").subtract(days - 1, "days").valueOf() : -Infinity;
        const pool = await p.poolService.walk();
        if (stale()) return;
        p.scheduler.syncFirstSeen?.(pool);

        const todayBiz = p.tracker.businessDay(), s = el.createDiv({ cls: "cw-sec cw-walk-sec" });
        const nav = s.createDiv({ cls: "cw-sec-h cw-nav-row" }), title = nav.createSpan({ cls: "cw-nav-left" });
        if (!hasLang && !inboxOn) title.setText(t("walk"));
        this.tabsTitleEl = title;
        this._tabsMeta = { mode, subj, hasLang, inboxOn };
        renderWalkTabs(this, title, { mode, subj, hasLang, inboxOn, pool, todayBiz });
        if (mode === "inbox") { renderTriageUndoBtn(this, nav); if (setupInbox) renderInboxSetupCard(this, s); else renderInboxTab(this, s, pool, todayBiz); return; }
        if (mode === "tutor") { renderTriageUndoBtn(this, nav); renderTutorTab(this, s, pool, todayBiz); return; }

        const lang = mode === "lang", paused = new Set(Array.isArray(p.settings.pausedSubjects) ? p.settings.pausedSubjects : []);
        let notes = null;
        if (p.scheduler.enabled) { try { notes = await p.scheduler.openNotes(pool); } catch { /* 排程不可达：照常随机 */ } }
        if (stale()) return;
        this.lastLate = notes?.late || null;
        const inScope = (it) => !!it.lang === lang && it.at >= since && (!subj || p.subjects.of(it) === subj) && (lang || subj || !paused.has(p.subjects.of(it))) && (lang || !typeFilter || it.type === typeFilter);
        const canDraw = (it) => { if (!notes) return true; const k = p.scheduler.noteKey(it); return !k || notes.open.has(k); };
        const pick = (arr) => arr.filter((it) => inScope(it) && canDraw(it));
        const src = { card: pick(pool.card), cloze: pick(pool.cloze) }, dueN = notes?.due || new Set();
        const rand = rng(today + "#" + this.shift + "#" + mode + "#" + range + "#" + typeFilter), weigh = p.poolService.drawWeigher(notes), shuffle = (arr, r) => weightedShuffle(arr, r, weigh);
        const due = dueN.size ? shuffle([...src.card, ...src.cloze].filter((it) => dueN.has(p.scheduler.noteKey(it))), rand) : [];
        const bypass = !!this._mapScope?.bypassFilters; this.leftEl = null;
        if (!bypass) {
            const rtabs = nav.createSpan({ cls: "cw-tabs cw-range" });
            for (const [r, key] of WALK_RANGES) rtabs.createEl("button", { text: t(key), cls: r === range ? "is-active" : "" }).onclick = async () => { p.local.walkRange = r; p.saveLocal(); this.render(); };
            const bar = s.createDiv({ cls: "cw-walk-bar" });
            bar.createEl("span", { cls: "cw-hint cw-walk-counts", text: t("counts", { c: src.card.length, z: src.cloze.length }) + (due.length ? t("dueN", { n: due.length }) : "") });
            this.leftEl = bar.createSpan({ cls: "cw-hint cw-left" });
            this.styleBtn = bar.createEl("button", { text: `${walkStyleLabel(normalizeWalkStyle(p.local.walkStyle))} ▾`, cls: "cw-style-btn", attr: { "aria-label": t("walkStyleTip") } });
            this.styleBtn.onclick = (evt) => openWalkStyleMenu(this, evt, today);
            this.wrapBtn = bar.createEl("button", { text: t("wrapUp"), cls: "cw-wrap-btn", attr: { "aria-label": t("wrapUpTip") } });
            this.wrapBtn.setCssStyles({ display: "none" }); this.wrapBtn.onclick = () => { if (this.wrappedUp) { this.wrappedUp = false; this.render(); } else this.doWrapUp(); };
        }
        renderQuickReviewBar(this, s, { pool, todayBiz });
        if (!bypass && p.scheduler.enabled && !lang) renderPacingSlot(this, s, pool, stale);
        if (!bypass && subs.length && (mode === "main" || subj)) renderSubjectChips(this, s, { subs, mode, paused, pool, since, canDraw });
        if (!bypass && !lang) renderTypeChips(this, s, { typeRules, typeFilter, pool, since, subj, canDraw });
        const order = [...due], taken = new Set(due);
        const lists = weightedShuffle(Object.keys(src), rand, () => 1).map((k) => shuffle(src[k], rand).filter((x) => !taken.has(x)));
        for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) order.push(l[i]);
        const walkStyle = normalizeWalkStyle(p.local.walkStyle);
        if (walkStyle === "spatial") {
            const can = (it) => !notes || notes.open.has(p.scheduler.noteKey(it));
            const openOrder = order.filter(can), heldOrder = order.filter((it) => !can(it));
            const sortedOpen = buildSpatialWalkOrder(openOrder, (it) => ({
                isDue: dueN.has(p.scheduler.noteKey(it)),
                subject: !it.lang ? p.subjects.of(it) : "",
                typeTag: it.typeTag || "",
            }), subs.map((x) => x.name));
            order.splice(0, order.length, ...sortedOpen, ...heldOrder);
        } else if (p.isPlayMode() && walkStyle !== "standard") {
            const lt = Math.max(0, Number(p.settings.leechThreshold) || 0);
            const leeches = lt > 0 && (walkStyle === "minefield" || walkStyle === "warmup") ? await p.scheduler.leechNoteKeys(lt, walkStyle === "minefield") : new Set();
            if (stale()) return;
            const can = (it) => !notes || notes.open.has(p.scheduler.noteKey(it));
            const openOrder = order.filter(can), heldOrder = order.filter((it) => !can(it));
            const needLen = walkStyle === "warmup" || walkStyle === "deep";
            const sortedOpen = sortByWalkStyle(openOrder, walkStyle, (it) => {
                const nk = p.scheduler.noteKey(it);
                return { len: needLen ? plain(cardMd(it.text)).length : 0, at: it.at || 0, isDue: dueN.has(nk), lateTier: notes?.late?.get(nk) || 0, typeTag: it.typeTag || "", isLeech: !!(nk && leeches.has(nk)) };
            });
            order.splice(0, order.length, ...sortedOpen, ...heldOrder);
        } else if (notes) {
            const can = (it) => notes.open.has(p.scheduler.noteKey(it));
            order.splice(0, order.length, ...order.filter(can), ...order.filter((it) => !can(it)));
        }
        if (applyWalkSessionScope(this, s, { order, pool, notes, todayBiz }).handledEmpty) return;
        if (!order.length) {
            const held = allCards(pool).some(inScope);
            renderWalkEmptyState(this, s, { held, lang, typeFilter, subj, days });
            return;
        }
        if (!this.leftEl) this.leftEl = s.createDiv({ cls: "cw-walk-bar" }).createSpan({ cls: "cw-hint cw-left" });
        this.walkBox = s;
        if (this.targetDay !== today) { this.target = 0; this.wrappedUp = false; this.targetDay = today; }
        let batch = order;
        if (!this._mapScope?.bypassGoal) {
            const wantTarget = this.target > 0 ? this.target : p.tracker.goalTarget();
            const left = Math.max(0, wantTarget - p.tracker.goalDone());
            if (!left) { this.walkQueue = []; this.walkFinished(s); return; }
            batch = order.slice(0, left);
        }
        this.walkQueue = batch.slice(n);
        for (const it of batch.slice(0, n)) this.walkCard(s, it);
        if (!p.mobile) s.createDiv({ cls: "cw-hint cw-walk-keys", text: t("walkKeysHint") });
        this.updateLeft();
    }

    dismissWalk(c, { skipFlipOut = false } = {}) {
        if (!c.matches(LIVE_SEL)) return;
        const st = c.cwState?.st;
        if (this.isAuditScope() && (st?.audited || (st?.answered && st.ease !== 1)) && st?.it) {
            const uid = itemUid(st.it);
            if (uid) (this._scopePassed ||= new Set()).add(uid);
        }
        if (st?.answered) {
            this.dropBack();
            (this.history ||= []).push({ it: st.it, ease: st.ease, label: st.label, undoEntry: st.undoEntry || null });
            if (this.history.length > 80) this.history.splice(0, this.history.length - 80);
            if (this.backBtn) this.backBtn.disabled = false;
        }
        const inFocus = this.focus.focused && c.hasClass("is-focus");
        const boxNow = c.parentElement, wasSelNow = this.selected === c;
        if (!inFocus && wasSelNow && boxNow) {
            const live = [...boxNow.querySelectorAll(LIVE_SEL + ":not(.is-prev)")], curIdx = live.indexOf(c);
            const restNow = live.filter((x) => x !== c);
            const imm = restNow[Math.min(Math.max(0, curIdx), restNow.length - 1)] || null;
            if (imm) this.select(imm, true);
        }
        const finish = () => {
            const box = c.parentElement, wasSel = this.selected === c, at = box ? [...box.querySelectorAll(".cw-walk:not(.is-prev)")].indexOf(c) : -1;
            c.cwState?.dispose?.();
            c.remove();
            const next = box === this.walkBox ? this.walkQueue?.shift() : null;
            if (next) {
                const nc = this.walkCard(box, next);
                const kh = box.querySelector(".cw-walk-keys");
                if (kh) box.insertBefore(nc, kh);
                if (this.plugin.isPlayMode() && this.plugin.settings.fxAnim && !inFocus) FX.cardDeal(nc);
            }
            else if (box && !box.querySelector(".cw-walk:not(.is-prev)") && box === this.walkBox) this.walkFinished(box);
            this.updateLeft();
            if (wasSel || wasSelNow || inFocus) {
                const rest = box ? [...box.querySelectorAll(LIVE_SEL + ":not(.is-prev)")] : [];
                const to = rest[Math.min(Math.max(0, at), rest.length - 1)];
                if (inFocus && this.focus.focused) {
                    if (to) this.focus.focusOn(to, null);
                    else this.focus.exit();
                } else if (!this.selected?.isConnected || !this.selected.matches(LIVE_SEL)) this.select(to, true);
            }
        };
        if (inFocus) { c.addClass("is-exiting"); if (!skipFlipOut) this.focus.flipOut(c, 1); finish(); }
        else collapseCard(c, finish);
    }

    back() {
        const box = this.walkBox, cur = this.focus.focused ? this.contentEl.querySelector(".cw-walk.is-focus:not(.is-exiting)") : this.selected;
        const depth = (this.backEls.indexOf(cur) + 1) + 1;
        let c = this.backEls[depth - 1];
        if (!c?.isConnected) {
            const h = this.history || [];
            if (depth > h.length || !box?.isConnected) { new Notice(t("noPrev")); return; }
            c = this.walkCard(box, h[h.length - depth], depth);
            const top = [...box.children].find((x) => x !== c && (x.hasClass("cw-walk") || x.hasClass("cw-finish")));
            if (top) box.insertBefore(c, top);
            this.backEls[depth - 1] = c;
            if (!this.focus.focused) glide(c, null, -28);
        }
        if (this.focus.focused) { if (c !== cur) { this.focus.flipOut(cur, -1); this.focus.focusOn(c, null, -1); } }
        else this.select(c, true);
    }

    dropBack() {
        for (const e of this.backEls || []) {
            e.cwState?.dispose?.();
            if (e.isConnected) collapseCard(e);
        }
        this.backEls = [];
    }

    restoreUndoneCard(it) {
        if (!it || !this.contentEl?.isConnected || !this.walkBox?.isConnected || this.activeMode === "inbox" || this.activeMode === "tutor") return;
        this.dropBack();
        if (this.finishBox?.isConnected) { this.finishBox.remove(); this.finishBox = null; }
        const nc = this.walkCard(this.walkBox, it, 0, { startRevealed: true });
        const firstLive = this.walkBox.querySelector(LIVE_SEL);
        if (firstLive && firstLive !== nc) this.walkBox.insertBefore(nc, firstLive);
        if (this.focus.focused) this.focus.focusOn(nc, null, -1);
        else this.select(nc, true);
        this.updateLeft();
    }

    walkCard(parent, it, depth, opts) { return renderWalkCard(this, parent, it, depth, opts); }
    recheck() { for (const c of this.contentEl.querySelectorAll(LIVE_SEL)) c.cwState?.refill(); }
}
