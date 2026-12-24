import { Component, Keymap, MarkdownRenderer, Notice } from "obsidian";
import { splitLines } from "../core/utils.js";
import { logRetiredCard, readHelpedCount } from "../host/alpha-log.js";
import { BURN_MIN_DAYS, MATURE_SCENARIO_MIN_DAYS } from "../core/constants.js";
import { SELF_MARK, cardMd, clozeMask, clozeReveal, ctxMd, listEnds, plain } from "../core/card-text.js";
import { openAt } from "./dom.js";
import { FX } from "./fx.js";
import { playSoundCue } from "./sound-controller.js";
import {
    canBurnCard,
    crossedStage,
    flowTier,
    recordDayAnswer,
    recordDayCount,
    recordSessionAnswer,
    recordSessionBurn,
    revertDayAnswer,
    revertSessionAnswer,
    stageOf,
} from "../core/gamify.js";
import { applyCardFrames, flashCardSweep, playWalkAnswerFx, stageLabel, tryResolveLeech } from "./gamify-ui.js";
import { t } from "../i18n/i18n.js";
import { getInboxDir, itemUid } from "../core/item-ref.js";
import { renderLeechBar, toggleWalkCardEdit, triggerMarkHelped } from "./inbox-tools.js";
import { clearInterlude, maybeShowInterlude } from "./interlude.js";
import { attachFocusSwipe } from "./swipe.js";
import { showWalkCardMenu } from "./triage-view.js";
import { openRedTeamAudit } from "./redteam-tutor.js";
import { openCardTutor } from "./tutor-chat.js";
import { resolveTutorEngine } from "../host/tutor-llm.js";
import { bindInternalLinks, commitWithUndo, getTutorDelegator, pushQuietUndo } from "./ui-shared.js";
import { renderAuditPassActions } from "./walk-session.js";

function createCardState(it, prev, full, hidden, done, startRevealed = false) {
    return { revealed: !!prev || !!startRevealed || hidden === full, answered: !!prev, inspected: false, level: null, card: null, reviewable: false, reverse: false, it, goal: !!it.again, done };
}

export function renderWalkCard(view, parent, it, depth, opts = {}) {
    const prev = depth ? it : null;
    if (prev) it = prev.it;
    const p = view.plugin, c = parent.createDiv({ cls: `cw-card cw-walk is-${it.kind}` + (prev ? " is-prev" : "") });
    const jd = p.poolService.journalDate(it.file), where = jd ? jd.format("YYYY-MM-DD") : it.file.basename;
    const subj = !it.lang && p.subjects.list().length ? ` · ${p.subjects.of(it)}` : "";
    const metaEl = c.createDiv({ cls: "cw-meta" });
    metaEl.createSpan({ text: `${it.kind === "card" ? t("kCard") : t("kCloze")} · ` });
    const metaSrc = metaEl.createEl("button", {
        cls: "cw-meta-src", text: where,
        attr: { "aria-label": `${t("openSrc")} · ${it.file.path}`, title: it.file.path },
    });
    metaSrc.onclick = (evt) => { evt.stopPropagation(); openAt(view.app, it.file, it.line, evt); };
    const tailText = `${subj}` + (it.again ? t("again") : "") + (prev ? t("prevTag", { n: depth }) : "");
    if (tailText) metaEl.createSpan({ text: tailText });
    if (it.type) metaEl.createSpan({ cls: "cw-type-badge", text: it.type });
    const helpedBadge = metaEl.createSpan({ cls: "cw-helped-badge" });
    helpedBadge.setCssStyles({ display: "none" });
    let helpedCnt = 0;
    const paintStarBtns = () => {
        for (const sb of c.querySelectorAll(".cw-star-btn")) {
            sb.setText(helpedCnt > 0 ? `★ ${helpedCnt}` : "★");
            sb.toggleClass("is-lit", helpedCnt > 0);
        }
    };
    const refreshHelped = () => readHelpedCount(p, it).then((cnt) => {
        helpedCnt = cnt;
        if (!helpedBadge.isConnected) return;
        helpedBadge.setCssStyles({ display: cnt > 0 ? "" : "none" });
        if (cnt > 0) {
            helpedBadge.setText(`★ ${cnt}`);
            helpedBadge.setAttr("aria-label", t("helpedBadgeTip", { n: cnt }));
        }
        paintStarBtns();
    });
    refreshHelped();
    const bc = it.ctx?.length ? c.createDiv({ cls: "cw-crumbs" }) : null, body = c.createDiv({ cls: "cw-text cw-md markdown-rendered" });
    bindInternalLinks(view.app, body, it.file.path);

    let md = cardMd(it.text), lines = splitLines(md), full = clozeReveal(md);
    const hiddenOf = (target, rev) => {
        if (it.kind === "card") {
            if (rev && lines.length > 1) return cardMd(lines.slice(1).join("\n")) + "\n\n…";
            return lines[0] + (lines.length > 1 ? "\n\n…" : "");
        }
        return clozeMask(md, target);
    };
    const st = createCardState(it, prev, full, hiddenOf(null, false), (doneOpts) => view.dismissWalk(c, doneOpts), !!opts?.startRevealed);
    c.toggleClass("is-revealed", st.revealed);
    const makeTutorBtn = (target) => {
        const eng = resolveTutorEngine(p.settings.tutorEngine, !!getTutorDelegator(p));
        const tb = target.createEl("button", {
            text: t("tutorBtn"), cls: "cw-tutor-btn",
            attr: { "aria-label": t(eng === "agent-deck" ? "tutorBtnDeckTip" : "tutorBtnChatTip") },
        });
        tb.onclick = (evt) => { evt.stopPropagation(); openCardTutor(view, c, st, tb); };
    };
    const makeStarBtn = (target) => {
        if (!getInboxDir(p)) return;
        const sb = target.createEl("button", {
            text: helpedCnt > 0 ? `★ ${helpedCnt}` : "★",
            cls: "cw-star-btn cw-btn-quiet" + (helpedCnt > 0 ? " is-lit" : ""),
            attr: { "aria-label": t("starShortTip") },
        });
        sb.onclick = async (evt) => {
            evt.stopPropagation();
            if (sb.disabled) return;
            sb.disabled = true;
            try { await triggerMarkHelped(view, it, c, sb, { badgeEl: helpedBadge, onChanged: refreshHelped }); }
            finally { if (sb.isConnected) sb.disabled = false; }
        };
    };
    const makeEditBtn = (target) => {
        const eb = target.createEl("button", { text: "✎", cls: "cw-edit-btn cw-btn-quiet", attr: { "aria-label": t("editCardTip") } });
        eb.onclick = (evt) => { evt.stopPropagation(); toggleWalkCardEdit(view, c, st); };
    };
    const makeMoreBtn = (target, onUncard, extraOpts = {}) => {
        const mb = target.createEl("button", { text: "⋯", cls: "cw-more-btn cw-btn-quiet", attr: { "aria-label": t("moreActionsTip") } });
        mb.onclick = (evt) => { evt.stopPropagation(); showWalkCardMenu(view, evt, it, st, onUncard, c, extraOpts); };
    };
    const lateOf = () => view.lastLate?.get(p.scheduler.noteKey(it)) || 0;
    const leechLimit = () => Math.max(0, Number(p.settings.leechThreshold) || 0);
    const refreshFrames = () => applyCardFrames(c, st, lateOf(), p.isPlayMode(), leechLimit(), p.isPlayMode() ? p.scheduler.ghostOf(st.card) : null);

    let paintOwner = null, disposed = false, hasPainted = false;
    const disposePaintOwner = () => {
        if (!paintOwner) return;
        (view.renderOwner || view).removeChild?.(paintOwner);
        paintOwner = null;
    };
    const paint = async () => {
        if (disposed) return;
        const seq = (st.paintSeq = (st.paintSeq || 0) + 1), m = st.revealed ? full : hiddenOf(st.target ?? null, st.reverse), x = st.level != null && it.ctx[st.level];
        let out = m;
        if (x) {
            const L = splitLines(await view.app.vault.cachedRead(it.file)), items = view.app.metadataCache.getFileCache(it.file)?.listItems || [], end = listEnds(items).get(x.line);
            if (disposed || seq !== st.paintSeq || !body.isConnected) return;
            if (end == null || L.slice(it.line, it.end + 1).join("\n") !== it.text) { new Notice(t("ctxStale")); st.level = null; crumbs(); }
            else out = ctxMd(L, x.line, end, it, !st.revealed && it.kind === "card" ? lines[0] + (lines.length > 1 ? "\n\t- …" : "") : m);
        }
        if (disposed || seq !== st.paintSeq || !body.isConnected) return;
        hasPainted = true;
        disposePaintOwner();
        paintOwner = (view.renderOwner || view).addChild?.(new Component()) || view;
        body.empty();
        await MarkdownRenderer.render(view.app, out, body, it.file.path, paintOwner);
        if (disposed || seq !== st.paintSeq || out === m) return;
        const tw = (body.ownerDocument || document).createTreeWalker(body, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode()) && !n.data.includes(SELF_MARK));
        const li = n && (n.data = n.data.replace(SELF_MARK, ""), n.parentElement.closest("li"));
        if (!li) return;
        li.addClass("cw-ctx-self");
        body.scrollTop += li.getBoundingClientRect().top - body.getBoundingClientRect().top - 24;
    };
    const crumbs = () => {
        if (!bc) return;
        bc.empty();
        it.ctx.slice(0, st.level ?? it.ctx.length).forEach((x, i) => {
            if (i) bc.createSpan({ cls: "cw-crumb-sep", text: " › " });
            const tx = plain(x.text), a = bc.createSpan({ cls: "cw-crumb", text: tx.length > 40 ? tx.slice(0, 39) + "…" : tx, attr: { "aria-label": (tx.length > 40 ? tx + "\n" : "") + t("crumbTip") } });
            a.onclick = (evt) => {
                evt.stopPropagation();
                if (Keymap.isModEvent(evt)) openAt(view.app, it.file, x.line, evt);
                else { st.level = i; p.recordDayPlay((dp) => recordDayCount(dp, "ctxExpanded", 1)); crumbs(); paint(); }
            };
        });
        if (st.level == null) return;
        bc.createSpan({ cls: "cw-crumb cw-crumb-fold", text: t("fold") }).onclick = (evt) => { evt.stopPropagation(); st.level = null; crumbs(); paint(); };
    };
    const cycleCrumb = () => {
        if (!it.ctx?.length) return false;
        st.level = st.level == null ? it.ctx.length - 1 : (st.level > 0 ? st.level - 1 : null);
        if (st.level != null) p.recordDayPlay((dp) => recordDayCount(dp, "ctxExpanded", 1));
        crumbs(); paint();
        return true;
    };
    crumbs();
    const deferFirstPaint = !prev && !!p.scheduler.enabled && !!p.scheduler.isLocal?.();
    if (!deferFirstPaint) paint();
    st.onReplace = (nextText) => {
        it.text = nextText;
        it.end = it.line + splitLines(nextText).length - 1;
        md = cardMd(nextText);
        lines = splitLines(md);
        full = clozeReveal(md);
        paint();
        if (!prev && !st.answered && statusEl) refill();
    };
    const dispose = () => { disposed = true; disposePaintOwner(); st._tutorDispose?.(); };
    if (prev) {
        c.cwState = { st, refill: () => {}, refreshMode: refreshFrames, cycleCrumb, dispose };
        refreshFrames();
        const foot = c.createDiv({ cls: "cw-prev-foot" });
        foot.createDiv({ cls: "cw-anki is-done", text: `${t("ease" + prev.ease)} · ${prev.label}` });
        const fBtns = foot.createSpan({ cls: "cw-prev-btns" });
        if (depth === 1 && prev.undoEntry?.isActive?.()) {
            const ub = fBtns.createEl("button", { text: t("undoAnswerBtn"), cls: "cw-btn-quiet cw-undo-ans-btn", attr: { "aria-label": t("undoAnswerTip") } });
            ub.onclick = (evt) => { evt.stopPropagation(); prev.undoEntry.run(); };
        }
        makeStarBtn(fBtns);
        makeTutorBtn(fBtns);
        makeEditBtn(fBtns);
        makeMoreBtn(fBtns, null, { onHelped: refreshHelped, helpedBadge });
        c.addEventListener("mousedown", () => view.select(c));
        c.onclick = (evt) => { if (Keymap.isModEvent(evt)) openAt(view.app, it.file, it.line, evt); };
        c.addEventListener("contextmenu", (evt) => showWalkCardMenu(view, evt, it, st, null, c, { onHelped: refreshHelped, helpedBadge }));
        return c;
    }

    const retireCard = async (mode = "uncard") => {
        const res = await p.poolService.uncard(it);
        if (!res.ok) { new Notice(t(res.reason)); return; }
        const ret = mode === "obsolete" ? await logRetiredCard(p, it, { tag: "obsolete" }) : null;
        tryResolveLeech(view, c, st);
        commitWithUndo(p, {
            field: "pruned",
            scope: "walk",
            msg: mode === "obsolete" ? t("retiredObsoleteMsg") : t("uncarded", { f: it.file.basename }),
            mapEvent: { type: "uncard", it },
            undo: async () => {
                const ok = await res.undo();
                if (ok && ret?.undo) await ret.undo();
                return ok;
            },
        });
        playSoundCue(p, "erase");
        view.dismissWalk(c);
    };
    const doUncard = () => retireCard("uncard");
    const doRetireObsolete = () => retireCard("obsolete");
    const row = c.createDiv({ cls: "cw-actions" }), statusEl = p.scheduler.enabled ? c.createDiv({ cls: "cw-anki", text: "…" }) : null;
    const doBurn = async (bb) => {
        const rect = bb.getBoundingClientRect();
        row.querySelectorAll("button").forEach((x) => (x.disabled = true));
        p.tracker.spend(st);
        try {
            const res = await p.scheduler.suspendCard(st.card.cardId);
            if (!p.scheduler.isLocal()) p.sync.snapSoon();
            st.answered = true;
            if (!st.goal) p.tracker.tick(st, "look");
            row.empty(); c.querySelector(".cw-leech")?.remove();
            if (statusEl) { statusEl.removeClass("is-off"); statusEl.addClass("is-done"); statusEl.setText(t("burnFloat")); }
            recordSessionBurn(view.recap, 1);
            playSoundCue(p, "burn", { forcePlay: true });
            if (p.settings.fxAnim) { FX.burst(rect, true, true, "burn"); FX.float(rect, t("burnFloat"), "is-burn"); FX.cardReact(c, "big"); }
            tryResolveLeech(view, c, st, rect, 260);
            if (p.settings.fxAnim) {
                const target = view.goalEl?.querySelector(".cw-trail-walker, .cw-trail-lamp, .cw-goal-text");
                if (target?.isConnected) FX.sparkTo(rect, target.getBoundingClientRect(), { color: "#e5a93c", gold: true, onArrive: () => FX.hopWalker(view.goalEl) });
            }
            flashCardSweep(c);
            p.emitMap?.({ type: "burn", it, card: st.card });
            commitWithUndo(p, {
                field: "burned",
                scope: "walk",
                msg: t("burnedOne"),
                undo: res.undo,
                onUndo: (ok) => {
                    if (!ok) return;
                    recordSessionBurn(view.recap, -1);
                    p.emitMap?.({ type: "burn", it, card: st.card, undone: true });
                },
            });
            setTimeout(() => st.done?.(), 650);
        } catch (e) {
            row.querySelectorAll("button").forEach((x) => (x.disabled = false));
            new Notice(t("notRecorded", { e: e.message || e }));
        }
    };
    const syncScenarioBtn = () => {
        const tools = row.querySelector(".cw-card-tools");
        if (!tools || st.answered || !st.card || stageOf(st.card.interval, st.card.queue ?? 2).id < 2 || Number(st.card.interval) < MATURE_SCENARIO_MIN_DAYS || tools.querySelector(".cw-scenario-btn")) return;
        const sb = tools.createEl("button", { text: t("scenarioBtn"), cls: "cw-scenario-btn cw-btn-quiet", attr: { "aria-label": t("scenarioTip") } });
        const endEl = tools.querySelector(".cw-tools-end");
        if (endEl) tools.insertBefore(sb, endEl);
        sb.onclick = (evt) => { evt.stopPropagation(); openCardTutor(view, c, st, sb, { scenarioCheck: true }); };
    };
    const syncButtons = () => {
        if (!st.revealed || st.answered) return;
        row.empty();
        row.addClass("cw-actions-stack");
        if (st.reviewable) {
            const easeRow = row.createDiv({ cls: "cw-ease-row" + (p.settings.simpleRating ? " is-simple" : "") });
            answerButtons(view, easeRow, statusEl, st, c);
        } else if (view.isAuditScope?.() && (st.inspected || !p.scheduler.enabled)) {
            renderAuditPassActions(view, row, statusEl, st, c);
        }
        const tools = row.createDiv({ cls: "cw-card-tools" });
        if (p.isPlayMode() && canBurnCard({
            revealed: st.revealed, answered: st.answered, canSuspendCard: p.scheduler.canSuspendCard,
            cardId: st.card?.cardId, interval: st.card?.interval, minDays: BURN_MIN_DAYS,
        })) {
            const bb = tools.createEl("button", { text: t("burnBtn"), cls: "cw-burn-btn", attr: { "aria-label": t("burnTip") } });
            bb.onclick = (evt) => { evt.stopPropagation(); doBurn(bb); };
        }
        const endTools = tools.createSpan({ cls: "cw-tools-end" });
        makeTutorBtn(endTools);
        syncScenarioBtn();
        makeStarBtn(endTools);
        makeEditBtn(endTools);
        makeMoreBtn(endTools, doUncard, { onRetireObsolete: doRetireObsolete, onHelped: refreshHelped, helpedBadge });
        renderLeechBar(view, c, st, doUncard);
    };
    const reveal = () => {
        if (st.revealed) return;
        st.revealed = true; c.toggleClass("is-revealed", true); paint();
        playSoundCue(p, "reveal");
        p.tracker.spend(st);
        if ((!p.scheduler.enabled || (st.inspected && !st.reviewable)) && !(view.isAuditScope?.() && !st.reviewable)) p.tracker.tick(st, "look");
        syncButtons();
        if (view.selected === c) p.emitMap?.({ type: "select", it, st, flow: view.flow, reason: "reveal" });
        if (p.isPlayMode() && p.settings.fxAnim) FX.cardReveal(c, body, row);
    };
    if (hiddenOf(null, false) !== full && !opts?.startRevealed) {
        row.addClass("cw-actions-stack");
        const rb = row.createEl("button", { cls: "cw-reveal" });
        rb.createSpan({ text: t("reveal") });
        if (!p.mobile) rb.createEl("kbd", { cls: "cw-kbd", text: "␣" });
        rb.onclick = (evt) => { evt.stopPropagation(); reveal(); };
        const tools = row.createDiv({ cls: "cw-card-tools" });
        const endTools = tools.createSpan({ cls: "cw-tools-end" });
        makeTutorBtn(endTools);
        makeEditBtn(endTools);
        makeMoreBtn(endTools, doUncard, { onRetireObsolete: doRetireObsolete, onHelped: refreshHelped, helpedBadge });
    } else syncButtons();

    const runPendingMapAction = () => {
        const uid = itemUid(it);
        if (view._openScenarioUid === uid) {
            view._openScenarioUid = null;
            openCardTutor(view, c, st, null, { scenarioCheck: true });
        }
        if (view._openProbeUid === uid) {
            view._openProbeUid = null;
            openCardTutor(view, c, st, null, { probeBreak: true });
        }
        if (view._redTeamUid === uid && view._redTeamItems?.length >= 2) {
            const bundle = view._redTeamItems, mode = view._redTeamMode || "redteam";
            view._redTeamUid = null;
            view._redTeamItems = null;
            view._redTeamMode = null;
            openRedTeamAudit(view, c, bundle, { initialMode: mode });
        }
    };
    const refill = async () => {
        if (!statusEl || st.answered) return;
        statusEl.empty(); statusEl.removeClass("is-off");
        const res = await p.scheduler.inspectItem(it, { again: !!it.again, wasReviewable: st.reviewable });
        if (!c.isConnected) return;
        if (!res.ok) {
            if (!hasPainted) paint();
            statusEl.setText(res.statusText);
            if (res.retryable) statusEl.createEl("button", { text: t("retry") }).onclick = (evt) => { evt.stopPropagation(); refill(); };
            st.inspected = true;
            st.reviewable = false; statusEl.toggleClass("is-off", !!res.off); refreshFrames(); syncButtons(); runPendingMapAction(); return;
        }
        st.card = res.card || null;
        const needRepaint = !hasPainted || (!st.revealed && res.targetCloze && st.target !== res.targetCloze) || (!st.revealed && !!res.reverse !== st.reverse);
        if (res.targetCloze) st.target = res.targetCloze;
        st.reverse = !!res.reverse;
        if (needRepaint) paint();
        st.inspected = true;
        st.reviewable = !!res.reviewable;
        statusEl.setText(res.statusText);
        statusEl.toggleClass("is-off", !!res.off);
        refreshFrames(); syncButtons(); syncScenarioBtn(); runPendingMapAction();
        if (view.selected === c) p.emitMap?.({ type: "select", it, st, flow: view.flow, reason: "refill" });
    };
    c.cwState = { st, refill, refreshMode: () => { refreshFrames(); syncButtons(); }, cycleCrumb, dispose };
    refreshFrames();
    if (statusEl) refill();
    else runPendingMapAction();
    attachFocusSwipe(view, c, st);
    c.addEventListener("mousedown", () => view.select(c));
    c.onclick = (evt) => { if (Keymap.isModEvent(evt)) openAt(view.app, it.file, it.line, evt); };
    c.addEventListener("contextmenu", (evt) => showWalkCardMenu(view, evt, it, st, doUncard, c, { onRetireObsolete: doRetireObsolete, onHelped: refreshHelped, helpedBadge }));
    return c;
}

function answerButtons(view, row, el, st, cardEl) {
    const p = view.plugin, eases = p.settings.simpleRating ? [1, 3] : [1, 2, 3, 4];
    for (const ease of eases) {
        const b = row.createEl("button", { cls: `cw-ease is-${ease}` });
        const top = b.createSpan({ cls: "cw-ease-top" });
        top.createSpan({ text: p.settings.simpleRating ? t(ease === 1 ? "simpleAgain" : "simpleGood") : t("ease" + ease) });
        if (!p.mobile) top.createEl("kbd", { cls: "cw-kbd", text: ease === 3 && p.settings.simpleRating ? "␣" : String(ease) });
        const ivlHint = st.card?._preview?.[ease];
        if (ivlHint) b.createSpan({ cls: "cw-ease-ivl", text: ivlHint });
        b.onmouseenter = b.onfocus = () => p.emitMap?.({ type: "hint", it: st.it, ease });
        b.onmouseleave = b.onblur = () => p.emitMap?.({ type: "hint", it: st.it, ease: null });
        b.onclick = async (evt) => {
            evt.stopPropagation();
            const rect = b.getBoundingClientRect();
            row.querySelectorAll("button").forEach((x) => (x.disabled = true));
            p.tracker.spend(st);
            const dur = Math.max(1, Math.round(st.ms / 1000)), prevIvl = st.card?.interval ?? null, prevQ = st.card?.queue ?? 2;
            const swiped = !!st._swipeExit;
            st._swipeExit = false;
            const prevGhost = p.isPlayMode() ? p.scheduler.ghostOf(st.card) : null;
            clearInterlude(view);
            try {
                const res = await p.scheduler.answer(st.card, ease, dur);
                st.answered = true; st.ease = ease; st.label = res.label;
                p.tracker.tick(st, "answer", ease);
                let againOffset = 0, againItem = null;
                if (ease === 1 && st.it && !st.it.again && view.walkQueue) {
                    againOffset = Math.min(3, view.walkQueue.length);
                    againItem = { ...st.it, again: true };
                    view.walkQueue.splice(againOffset, 0, againItem);
                    view.updateLeft();
                }
                const actionsBox = cardEl.querySelector(".cw-actions") || row;
                actionsBox.empty(); cardEl.querySelector(".cw-leech")?.remove();
                el.removeClass("is-off"); el.addClass("is-done");
                const isPlay = p.isPlayMode(), trackPlay = !!p.settings.gamifyEnabled, effPrev = res.prevIvl ?? prevIvl;
                const stageHit = trackPlay ? crossedStage(effPrev, res.nextIvl, ease, res.prevQueue ?? prevQ) : null;
                const rescued = !!(trackPlay && st.it.again && ease >= 3);
                const ghostCleared = !!(prevGhost && ease >= 3 && prevGhost.lit + 1 >= prevGhost.total);
                el.setText(
                    isPlay && ease === 1 && againOffset > 0
                        ? t("againTuck", { n: againOffset })
                        : res.label + (isPlay && res.nextIvl >= 3 && stageHit && !stageHit.major ? ` · ${stageLabel(stageHit.to.id)}` : ""),
                );
                const lateTier = view.lastLate?.get(p.scheduler.noteKey(st.it)) || 0;
                const prevFlow = { ...view.flow };
                let ansInfo = null, dayAnsInfo = null;
                if (trackPlay) {
                    const subj = !st.it.lang && p.subjects.list().length ? p.subjects.of(st.it) : "";
                    const title = plain(splitLines(cardMd(st.it.text))[0]);
                    ansInfo = { rescued, majorMilestone: !!stageHit?.major, subject: subj, prevIvl: effPrev, at: st.it.at || 0, lateTier, title, path: st.it.file.path, line: st.it.line };
                    dayAnsInfo = { ...ansInfo, focused: !!view.focus.focused, reunion: (effPrev != null && Number(effPrev) >= 30) || lateTier >= 2 };
                    recordSessionAnswer(view.recap, { ms: st.ms || 0, ...ansInfo });
                    p.recordDayPlay((dp) => recordDayAnswer(dp, dayAnsInfo));
                }
                const isBig = !!(isPlay && (stageHit?.major || rescued || ghostCleared));
                playWalkAnswerFx(view, cardEl, st, rect, { ease, swiped, isPlay, trackPlay, stageHit, rescued, ghostCleared, isBig });
                p.emitMap?.({ type: "answer", it: st.it, ease, card: st.card, res, stageHit, rescued, ghostCleared, flow: view.flow });
                maybeShowInterlude(view);
                const delay = swiped ? 100 : !isPlay ? 450 : isBig ? 720 : ease === 1 ? 480 : 380;
                let doneFired = false;
                const runDone = () => {
                    if (doneFired) return;
                    doneFired = true;
                    st.flushDone = null;
                    if ((st.tutorEl?.isConnected && !st.tutorEl.hasClass("is-hidden")) || cardEl.querySelector(".cw-tutor-drawer:not(.is-hidden), .cw-draft-ed")) { st.deferredDone = true; return; }
                    st.done?.(swiped ? { skipFlipOut: true } : undefined);
                };
                const dismissTimer = setTimeout(runDone, delay);
                st.flushDone = () => { clearTimeout(dismissTimer); runDone(); };
                if (typeof res.undo === "function") {
                    st.undoEntry = pushQuietUndo(async () => {
                        clearTimeout(dismissTimer);
                        doneFired = true;
                        st.flushDone = null;
                        if (!(await res.undo())) return false;
                        p.tracker.untick(st);
                        if (trackPlay && ansInfo) {
                            revertSessionAnswer(view.recap, { ms: st.ms || 0, ...ansInfo });
                            p.recordDayPlay((dp) => revertDayAnswer(dp, dayAnsInfo));
                        }
                        if (isPlay) {
                            view.flow = prevFlow;
                            view.contentEl?.setAttr("data-flow", String(flowTier(view.flow.count)));
                        }
                        if (againItem && view.walkQueue) {
                            const qi = view.walkQueue.indexOf(againItem);
                            if (qi >= 0) view.walkQueue.splice(qi, 1);
                        }
                        const hi = view.history?.findIndex((x) => x.undoEntry === st.undoEntry) ?? -1;
                        if (hi >= 0) view.history.splice(hi, 1);
                        if (view.backBtn) view.backBtn.disabled = !view.history?.length;
                        if (cardEl.isConnected) { cardEl.cwState?.dispose?.(); cardEl.remove(); }
                        p.emitMap?.({ type: "answer", it: st.it, undone: true, flow: view.flow });
                        if (p.notify) p.notify("goal");
                        else for (const v of p.views()) v.updateGoal();
                        view.restoreUndoneCard?.(st.it);
                        return true;
                    }, t("answerUndone"), { scope: "walk" });
                }
                if (res.checkDuration && (await res.checkDuration())) el.setText(el.getText() + t("durWarn"));
            } catch (e) {
                if (swiped) {
                    cardEl.removeClass("is-swiping", "is-swipe-fly");
                    cardEl.setCssStyles({ transform: "", opacity: "", transition: "" });
                }
                row.querySelectorAll("button").forEach((x) => (x.disabled = false));
                new Notice(t("notRecorded", { e: e.message || e }));
            }
        };
    }
}
