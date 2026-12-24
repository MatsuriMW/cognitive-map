import { Component, MarkdownRenderer, Notice } from "obsidian";
import { splitLines } from "../core/utils.js";
import { bumpTutorDepth } from "../host/alpha-log.js";
import { stripCognitiveMarks } from "../core/card-meta.js";
import { openAt } from "./dom.js";
import { recordDayCount, recordSessionBridge, recordSessionTutor } from "../core/gamify.js";
import { playTriageFx } from "./gamify-ui.js";
import { toggleWalkCardEdit, triggerMarkHelped } from "./inbox-tools.js";
import { lang, t } from "../i18n/i18n.js";
import { getInboxDir, itemSrcRef, itemUid } from "../core/item-ref.js";
import { allCards } from "../host/pool.js";
import { canonicalBridgeId, pickRedTeamBundle } from "../core/pool-topology.js";
import {
    buildRedTeamClipboardPrompt,
    buildRedTeamSystemPrompt,
    buildTransferClipboardPrompt,
    buildTransferSystemPrompt,
    callTutorLlm,
    hasTutorCredentials,
    resolveTutorEngine,
} from "../host/tutor-llm.js";
import { bindInternalLinks, commitWithUndo, copyTutorPrompt, dispatchToTutor, getTutorDelegator, undoNotice } from "./ui-shared.js";

function cardShortTitle(it) {
    const first = splitLines(it?.text)[0]
        .replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/#[\w/-]+/g, "")
        .replace(/\^[\w-]+/g, "")
        .trim();
    return first.length > 36 ? first.slice(0, 35) + "…" : first || it?.file?.basename || "Card";
}

export function pickWalkRedTeamCards(plugin, it, maxCards = 3) {
    if (!it) return [];
    const mv = plugin?.mapViews?.()?.[0];
    const target = mv?.resolveCard?.(it);
    if (target && mv?.map) {
        const bundle = pickRedTeamBundle(target, mv.map, maxCards);
        if (bundle.length >= 2) return bundle.map((x) => x.it);
    }
    const cards = allCards(plugin?.poolService?.cache);
    if (cards.length < 2) return [];
    const myUid = itemUid(it);
    const linkFreq = new Map();
    for (const c of cards) {
        for (const l of c.links || []) {
            const k = String(l || "").toLowerCase();
            if (k) linkFreq.set(k, (linkFreq.get(k) || 0) + 1);
        }
    }
    const megaLimit = Math.max(35, Math.round(cards.length * 0.025));
    const myLinks = new Set((it.links || []).map((l) => String(l || "").toLowerCase()).filter((l) => l.length >= 2 && (linkFreq.get(l) || 0) <= megaLimit));
    if (!myLinks.size) return [];
    const tagScore = (tag) => (tag === "#ct/check" ? 40 : tag === "#ct/correction" ? 34 : tag === "#ct/contrast" ? 22 : 5);
    const cands = cards.filter((x) => {
        if (itemUid(x) === myUid || x.lang) return false;
        if (!(x.links || []).some((l) => myLinks.has(String(l || "").toLowerCase()))) return false;
        return stripCognitiveMarks(x.text || "").trim().length >= 16;
    }).sort((a, b) => tagScore(String(b.typeTag || "").toLowerCase()) - tagScore(String(a.typeTag || "").toLowerCase()));
    return cands.length ? [it, ...cands.slice(0, Math.max(1, maxCards - 1))] : [];
}

function renderRedTeamSettlement(view, container, anchorEl, cards, sess, onRefresh) {
    const p = view.plugin;
    const settle = container.createDiv({ cls: "cw-redteam-settle" });
    settle.createDiv({ cls: "cw-hint", text: t("redTeamSettleHint") });
    for (const it of cards) {
        const row = settle.createDiv({ cls: "cw-redteam-row" });
        const lbl = row.createEl("button", { cls: "cw-src-link cw-redteam-card-lbl", text: cardShortTitle(it), attr: { title: itemSrcRef(it) } });
        lbl.onclick = (evt) => { evt.stopPropagation(); if (it.file) openAt(view.app, it.file, it.line || 0, evt); };
        const acts = row.createSpan({ cls: "cw-redteam-acts" });
        if (it === cards[0] && anchorEl?.cwState?.st) {
            const edB = acts.createEl("button", { text: "✎", cls: "cw-btn-quiet", attr: { "aria-label": t("editCardTip") } });
            edB.onclick = (evt) => { evt.stopPropagation(); toggleWalkCardEdit(view, anchorEl, anchorEl.cwState.st); };
        }
        if (getInboxDir(p)) {
            const starB = acts.createEl("button", { text: "★", cls: "cw-btn-quiet", attr: { "aria-label": t("markHelped") } });
            starB.onclick = async () => {
                starB.disabled = true;
                await triggerMarkHelped(view, it, anchorEl, starB);
            };
        }
        const digB = acts.createEl("button", { text: "↓ +1", cls: "cw-btn-quiet", attr: { "aria-label": t("redTeamDigTip") } });
        digB.onclick = () => {
            bumpTutorDepth(p, it, 1);
            digB.disabled = true;
            playTriageFx(view, digB, "draft");
        };
        if (p.scheduler.isLocal()) {
            const dueB = acts.createEl("button", { text: t("nudgeDueBtn"), cls: "cw-btn-quiet" });
            dueB.onclick = async () => {
                const res = await p.scheduler.nudgeNoteDue(it);
                if (!res.ok) { new Notice(t("nudgeAlreadyDue")); return; }
                undoNotice(t("nudgedDueMsg"), async () => res.undo());
                dueB.disabled = true;
            };
        }
    }
    if (p.scheduler.isLocal() && !sess.bridgesCommitted) {
        const bridgeBtn = settle.createEl("button", { text: t("redTeamCommitBridge"), cls: "mod-cta" });
        bridgeBtn.onclick = () => {
            const k0 = p.scheduler.local.noteKey(cards[0]);
            const pairs = cards.slice(1).map((x) => canonicalBridgeId(k0, p.scheduler.local.noteKey(x))).filter(Boolean);
            const res = p.scheduler.local.recordVerifiedBridges(pairs);
            sess.bridgesCommitted = true;
            const bridgeDelta = Math.max(1, pairs.length);
            recordSessionBridge(view.recap, bridgeDelta);
            p.recordDayPlay?.((dp) => recordDayCount(dp, "bridgesVerified", bridgeDelta));
            playTriageFx(view, bridgeBtn, "promote");
            commitWithUndo(p, {
                field: "tutorActed",
                msg: t("redTeamBridgeSaved"),
                undo: res.undo,
                mapEvent: { type: "bridgesUpdated", cards },
                onUndo: (ok) => {
                    if (!ok) return;
                    sess.bridgesCommitted = false;
                    recordSessionBridge(view.recap, -bridgeDelta);
                    p.recordDayPlay?.((dp) => recordDayCount(dp, "bridgesVerified", -bridgeDelta));
                    p.notify?.("goal");
                    onRefresh();
                },
            });
            onRefresh();
        };
    }
}

export async function openRedTeamAudit(view, anchorEl, cards, { btn = null, initialMode = "redteam" } = {}) {
    if (!anchorEl || !Array.isArray(cards) || cards.length < 2) return;
    const wantMode = initialMode === "transfer" ? "transfer" : "redteam";
    const old = anchorEl.querySelector(".cw-redteam-drawer");
    if (old) {
        if (old._cwMode !== wantMode && old._switchMode) {
            old.removeClass("is-hidden");
            await old._switchMode(wantMode);
            return;
        }
        old.toggleClass("is-hidden", !old.hasClass("is-hidden"));
        return;
    }

    const p = view.plugin, lc = lang(), hasDeck = !!getTutorDelegator(p);
    const engine = p.settings.tutorEngine === "agent-deck" && hasDeck
        ? "agent-deck"
        : hasTutorCredentials(p.settings) ? "builtin" : resolveTutorEngine(p.settings.tutorEngine, hasDeck);

    const drawer = anchorEl.createDiv({ cls: "cw-tutor-drawer cw-redteam-drawer" });
    const closeDrawer = () => {
        drawer.addClass("is-hidden");
        if (anchorEl.cwState?.st?.deferredDone) {
            anchorEl.cwState.st.deferredDone = false;
            anchorEl.cwState.st.done?.();
        }
    };
    drawer.addEventListener("click", (evt) => evt.stopPropagation());
    drawer.addEventListener("mousedown", (evt) => evt.stopPropagation());
    drawer.addEventListener("keydown", (evt) => {
        if (evt.key === "Escape") {
            evt.preventDefault(); evt.stopPropagation();
            closeDrawer();
        }
    });
    const sess = { mode: wantMode, messages: [], busy: false, error: "", userReplied: false, depthBumped: false, bridgesCommitted: false };
    const head = drawer.createDiv({ cls: "cw-tutor-head" });
    const titleEl = head.createSpan({ cls: "cw-tutor-title", text: t(wantMode === "transfer" ? "transferTitle" : "redTeamTitle", { n: cards.length }) });
    const hBtns = head.createSpan({ cls: "cw-tutor-head-btns" });
    const getClip = () => (sess.mode === "transfer" ? buildTransferClipboardPrompt : buildRedTeamClipboardPrompt)({ langCode: lc, cards });
    const modeBtn = hBtns.createEl("button", {
        text: t("transferModeBtn"),
        cls: "cw-btn-quiet cw-redteam-mode",
        attr: { "aria-pressed": String(wantMode === "transfer") },
    });
    hBtns.createEl("button", { text: t("tutorCopyShort"), cls: "cw-btn-quiet" }).onclick = () => copyTutorPrompt(getClip());
    hBtns.createEl("button", { text: "×", cls: "cw-btn-quiet", attr: { "aria-label": t("tutorCloseTip") } }).onclick = closeDrawer;

    const body = drawer.createDiv({ cls: "cw-tutor-body" });
    const syncHead = () => {
        const isTr = sess.mode === "transfer";
        drawer._cwMode = sess.mode;
        titleEl.setText(t(isTr ? "transferTitle" : "redTeamTitle", { n: cards.length }));
        modeBtn.setAttribute("aria-pressed", String(isTr));
        modeBtn.toggleClass?.("is-active", isTr);
    };

    if (engine === "agent-deck" || !hasTutorCredentials(p.settings)) {
        const runExternal = async () => {
            if (sess.busy) return;
            sess.busy = true;
            const prompt = getClip();
            try {
                if (engine === "agent-deck") {
                    if (btn) btn.disabled = true;
                    try {
                        if (await dispatchToTutor(view, cards[0], prompt)) {
                            for (const it of cards) bumpTutorDepth(p, it, 1);
                            recordSessionTutor(view.recap, 1);
                            p.recordDayPlay?.((dp) => recordDayCount(dp, "tutorActed", 1));
                            p.notify?.("goal");
                        }
                    } finally {
                        if (btn?.isConnected) btn.disabled = false;
                    }
                } else {
                    await copyTutorPrompt(prompt);
                }
            } finally {
                sess.busy = false;
            }
        };
        const renderExternal = () => {
            if (!body.isConnected) return;
            syncHead();
            body.empty();
            if (engine !== "agent-deck" && !hasTutorCredentials(p.settings)) {
                const setup = body.createDiv({ cls: "cw-tutor-setup" });
                setup.createSpan({ cls: "cw-hint", text: t("tutorNoKey") + " " });
                setup.createEl("button", { text: t("tutorOpenSettings"), cls: "cw-btn-quiet" }).onclick = () => {
                    if (p.openSettings) p.openSettings("tutor");
                    else { view.app.setting?.open?.(); view.app.setting?.openTabById?.(p.manifest?.id); }
                };
            }
            body.createDiv({ cls: "cw-hint", text: t(sess.mode === "transfer" ? "transferExternalHint" : "redTeamExternalHint") });
            renderRedTeamSettlement(view, body, anchorEl, cards, sess, renderExternal);
        };
        drawer._switchMode = async (m) => {
            if (sess.busy) return;
            sess.mode = m === "transfer" ? "transfer" : "redteam";
            renderExternal();
            await runExternal();
        };
        modeBtn.onclick = () => drawer._switchMode(sess.mode === "transfer" ? "redteam" : "transfer");
        renderExternal();
        await runExternal();
        return;
    }

    let renderOwner = null;
    const disposeOwner = () => {
        if (!renderOwner) return;
        (view.renderOwner || view).removeChild?.(renderOwner);
        renderOwner = null;
    };
    if (anchorEl.cwState) {
        const prevDispose = anchorEl.cwState.dispose;
        anchorEl.cwState.dispose = () => { disposeOwner(); prevDispose?.(); };
    }

    const renderBody = () => {
        if (!body.isConnected) return;
        disposeOwner();
        renderOwner = (view.renderOwner || view).addChild?.(new Component()) || view;
        body.empty();
        const msgsEl = body.createDiv({ cls: "cw-tutor-msgs" });
        for (const m of sess.messages) {
            if (m.hidden) continue;
            const bubble = msgsEl.createDiv({ cls: `cw-tutor-msg is-${m.role}` });
            if (m.role === "assistant") {
                const mdEl = bubble.createDiv({ cls: "cw-md markdown-rendered" });
                bindInternalLinks(view.app, mdEl, cards[0].file?.path || "");
                MarkdownRenderer.render(view.app, m.content, mdEl, cards[0].file?.path || "", renderOwner);
            } else {
                bubble.setText(m.content);
            }
        }
        if (sess.busy) msgsEl.createDiv({ cls: "cw-tutor-msg is-status", text: t("tutorThinking") });
        if (sess.error) {
            const errEl = msgsEl.createDiv({ cls: "cw-tutor-msg is-err" });
            errEl.createSpan({ text: t("tutorErr", { e: sess.error }) });
            errEl.createEl("button", { text: t("retry") }).onclick = () => runTurn();
        }
        msgsEl.scrollTop = msgsEl.scrollHeight;

        const form = body.createDiv({ cls: "cw-tutor-form" });
        const ta = form.createEl("textarea", { attr: { rows: 2, placeholder: t(sess.mode === "transfer" ? "transferPh" : "redTeamPh") } });
        ta.disabled = sess.busy;
        const sendBtn = form.createEl("button", { text: t("tutorSend"), cls: "mod-cta" });
        sendBtn.disabled = sess.busy;
        const submit = () => {
            const text = ta.value.trim();
            if (!text || sess.busy) return;
            ta.value = "";
            sess.userReplied = true;
            sess.messages.push({ role: "user", content: text });
            runTurn();
        };
        ta.addEventListener("keydown", (evt) => {
            if (evt.key === "Enter" && !evt.shiftKey && !evt.isComposing) { evt.preventDefault(); submit(); }
        });
        sendBtn.onclick = submit;

        if (sess.userReplied && !sess.busy) {
            renderRedTeamSettlement(view, body, anchorEl, cards, sess, renderBody);
        }
    };

    const runTurn = async () => {
        if (sess.busy) return;
        sess.busy = true;
        sess.error = "";
        renderBody();
        try {
            const sys = (sess.mode === "transfer" ? buildTransferSystemPrompt : buildRedTeamSystemPrompt)({ langCode: lc, cards });
            const apiMsgs = sess.messages.map((m) => ({ role: m.role, content: m.content }));
            const reply = await callTutorLlm(p.settings, sys, apiMsgs);
            sess.messages.push({ role: "assistant", content: reply });
            if (sess.userReplied && !sess.depthBumped) {
                sess.depthBumped = true;
                for (const it of cards) bumpTutorDepth(p, it, 1);
                recordSessionTutor(view.recap, 1);
                p.recordDayPlay?.((dp) => recordDayCount(dp, "tutorActed", 1));
                p.notify?.("goal");
            }
        } catch (e) {
            sess.error = e?.message || String(e);
            if (drawer.isConnected) new Notice(t("tutorErr", { e: sess.error }));
        } finally {
            sess.busy = false;
            if (drawer.isConnected) renderBody();
        }
    };

    const startMode = () => {
        syncHead();
        sess.messages = [{ role: "user", content: t(sess.mode === "transfer" ? "transferKickoff" : "redTeamKickoff"), hidden: true }];
        sess.userReplied = false;
        sess.error = "";
        runTurn();
    };
    drawer._switchMode = (m) => {
        if (sess.busy) return;
        sess.mode = m === "transfer" ? "transfer" : "redteam";
        startMode();
    };
    modeBtn.onclick = () => drawer._switchMode(sess.mode === "transfer" ? "redteam" : "transfer");

    startMode();
}
