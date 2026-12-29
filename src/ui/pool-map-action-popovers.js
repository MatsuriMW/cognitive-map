import { Notice, setIcon } from "obsidian";
import { reducedMotion } from "./dom.js";
import { buildContrastDraftBlock } from "../core/pool-contrast-draft.js";
import { buildOrderedSelectionWalkIntent } from "../core/pool-map-selection-state.js";
import { planSkybridgeLink } from "../core/pool-skybridge-planner.js";
import { canonicalBridgeId } from "../core/pool-topology.js";
import { getInboxDir, itemSrcRef } from "../core/item-ref.js";
import { shortErr } from "../core/utils.js";
import { saveInboxDraft } from "../host/harvest.js";
import { applySkybridgeLinkEdits, synthesizeContrastWithLlm } from "../host/pool-skybridge-vault-writer.js";
import { hasTutorCredentials } from "../host/tutor-llm.js";
import { lang, t } from "../i18n/i18n.js";
import { playSoundCue } from "./sound-controller.js";
import { bindDraftKeys, commitWithUndo, copyTutorPrompt } from "./ui-shared.js";

function closeExistingPop(scene) {
    const old = scene?.querySelector?.(".cw-map-slot-pop");
    if (!old) return;
    old._cwOnClose?.();
    old.remove();
}

export function launchContrastTutor(view, cards) {
    const list = (Array.isArray(cards) ? cards : []).filter((c) => c && !c.draft && c.it);
    if (list.length < 2) return false;
    const intent = buildOrderedSelectionWalkIntent(list, {
        label: t("mapSelectWalkLabel", { first: list[0].court || list[0].district || t("mapTitle"), n: list.length }),
    });
    if (!intent) return false;
    view.plugin?.walkFromMap?.({
        ...intent,
        item: list[0].it,
        redTeamItems: list.map((c) => c.it),
        redTeamMode: "transfer",
    });
    return true;
}

function recordLocalVerifiedBridge(view, cardA, cardB, closePop) {
    const p = view.plugin;
    const local = p?.scheduler?.local;
    if (!p?.scheduler?.isLocal?.() || !local?.recordVerifiedBridges) return false;
    const kA = cardA.noteKey || local.noteKey?.(cardA.it);
    const kB = cardB.noteKey || local.noteKey?.(cardB.it);
    const bid = canonicalBridgeId(kA, kB);
    if (!bid) return false;
    const res = local.recordVerifiedBridges([bid]);
    playSoundCue(p, "stamp");
    commitWithUndo(p, {
        field: "tutorActed",
        msg: t("redTeamBridgeSaved"),
        undo: res.undo,
        mapEvent: { type: "bridgesUpdated", cards: [cardA.it, cardB.it] },
        onUndo: (ok) => {
            if (!ok) return;
            const cv = view.canvas;
            if (cv) {
                cv.verifiedBridges = new Set(local.state?.bridges || []);
                cv.invalidate?.();
            }
            p.notify?.("goal");
        },
    });
    closePop?.();
    return true;
}

export function openContrastDraftPopover(view, scene, cardA, cardB) {
    if (!scene || !cardA || !cardB) return null;
    closeExistingPop(scene);
    const p = view.plugin;
    const todayIso = p.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const built = buildContrastDraftBlock(cardA, cardB, {
        map: view.map,
        coolIso: todayIso,
        langCode: lang(),
    });
    let draftKey = built.key;

    const pop = scene.createDiv("cw-map-slot-pop cw-map-select-pop");
    const close = () => { pop._cwOnClose?.(); pop.remove(); };
    const head = pop.createDiv("cw-map-bar");
    head.createEl("strong", { text: t("mapContrastTitle") });
    const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = close;

    pop.createDiv({ cls: "cw-hint", text: t("mapContrastSub") });
    const hasInbox = !!getInboxDir(p);
    if (!hasInbox) {
        const warn = pop.createDiv({ cls: "cw-map-callout" });
        warn.createSpan({ text: t("mapContrastNoInbox") });
        const setupBtn = warn.createEl("button", { text: t("inboxSetupBtn") });
        setupBtn.onclick = async () => {
            setupBtn.disabled = true;
            try {
                await p.ensureInboxReady?.();
                if (scene.isConnected) openContrastDraftPopover(view, scene, cardA, cardB);
            } finally {
                if (setupBtn.isConnected) setupBtn.disabled = false;
            }
        };
    }

    const ta = pop.createEl("textarea", {
        cls: "cw-map-draft-ta",
        attr: { rows: "5", "aria-label": t("mapContrastTitle") },
    });
    const scrollDraftTop = () => {
        ta.setSelectionRange?.(0, 0);
        ta.scrollTop = 0;
    };
    ta.value = built.text;
    scrollDraftTop();

    const acts = pop.createDiv("cw-actions cw-map-actions");
    const saveDraft = async () => {
        if (!getInboxDir(p)) {
            await copyTutorPrompt(ta.value);
            close();
            return;
        }
        saveBtn.disabled = true;
        try {
            const res = await saveInboxDraft(p, ta.value, { dateIso: todayIso, key: draftKey });
            if (!res.ok) {
                new Notice(t(res.reason, { p: res.targetPath || "" }));
                return;
            }
            playSoundCue(p, "stamp");
            const refreshInbox = async (ok) => {
                if (!ok) return;
                p.notify?.("inbox", { pool: false, onlyInbox: true, mapEvent: null, renderViews: true });
                if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true });
            };
            commitWithUndo(p, {
                field: "inboxActed",
                msg: t("harvestSaved", { p: res.path }),
                undo: res.undo,
                onUndo: refreshInbox,
            });
            close();
            await refreshInbox(true);
        } finally {
            if (saveBtn.isConnected) saveBtn.disabled = false;
        }
    };

    const saveBtn = acts.createEl("button", {
        cls: hasInbox ? "mod-cta" : "",
        text: t(hasInbox ? "mapContrastSaveBtn" : "mapContrastCopyBtn"),
    });
    saveBtn.onclick = saveDraft;

    if (hasTutorCredentials(p.settings)) {
        const aiBtn = acts.createEl("button", { text: t("mapContrastAiBtn") });
        aiBtn.onclick = async () => {
            aiBtn.disabled = true;
            aiBtn.setText(t("harvestAiBusy"));
            try {
                const res = await synthesizeContrastWithLlm(p, cardA, cardB, {
                    map: view.map,
                    coolIso: todayIso,
                    langCode: lang(),
                });
                if (ta.isConnected && res?.text) {
                    ta.value = res.text;
                    scrollDraftTop();
                    draftKey = res.key || draftKey;
                }
            } catch (e) {
                new Notice(t("mapFail", { e: shortErr(e) }));
            } finally {
                if (aiBtn.isConnected) {
                    aiBtn.disabled = false;
                    aiBtn.setText(t("mapContrastAiBtn"));
                }
            }
        };
    }

    const tutorBtn = acts.createEl("button", { text: t("mapSelectTutorBtn") });
    tutorBtn.onclick = () => { close(); launchContrastTutor(view, [cardA, cardB]); };

    bindDraftKeys(ta, { onSubmit: saveDraft, onCancel: close });
    ta.focus?.({ preventScroll: true });
    scrollDraftTop();
    return pop;
}

export function openSkybridgePopover(view, scene, cardA, cardB, { onOpenContrast } = {}) {
    if (!scene || !cardA || !cardB) return null;
    closeExistingPop(scene);
    const p = view.plugin;
    const cv = view.canvas;
    if (cv) { cv.bridgePreviewHover = true; cv.invalidate?.(); }

    const pop = scene.createDiv("cw-map-slot-pop cw-map-select-pop");
    pop._cwOnClose = () => {
        if (view.canvas) {
            view.canvas.bridgePreviewHover = false;
            view.canvas.invalidate?.();
        }
    };
    const close = () => { pop._cwOnClose?.(); pop.remove(); };

    const head = pop.createDiv("cw-map-bar");
    head.createEl("strong", { text: t("mapBridgeTitle") });
    const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = close;

    const initPlan = planSkybridgeLink(cardA, cardB, view.map);
    let customLink = initPlan.linkName || "";
    let journalConfirmed = false;

    const inputWrap = pop.createDiv("cw-map-bridge-input-wrap");
    inputWrap.createEl("label", { cls: "cw-hint", text: t("mapBridgeInputLabel") });
    const input = inputWrap.createEl("input", {
        type: "text",
        cls: "cw-map-bridge-input",
        attr: { placeholder: t("mapBridgeInputPh"), "aria-label": t("mapBridgeInputLabel") },
    });
    input.value = customLink;

    const candsWrap = pop.createDiv("cw-map-bridge-cands");
    const body = pop.createDiv("cw-map-bridge-body");

    const renderCands = (plan) => {
        candsWrap.empty();
        if (!plan.candidates.length) { candsWrap.hidden = true; return; }
        candsWrap.hidden = false;
        for (const cand of plan.candidates.slice(0, 6)) {
            const active = cand.name.toLowerCase() === (customLink || "").trim().toLowerCase();
            const label = cand.touchesJournal ? `[[${cand.name}]] · ${t("mapBridgeJournalTag")}` : `[[${cand.name}]]`;
            const chip = candsWrap.createEl("button", {
                cls: "cw-map-btn cw-map-bridge-cand" + (active ? " is-active" : ""),
                text: label,
                attr: { "aria-pressed": String(active) },
            });
            chip.onclick = () => {
                customLink = cand.name;
                input.value = cand.name;
                journalConfirmed = false;
                renderBody();
            };
        }
    };

    const renderBody = () => {
        const plan = planSkybridgeLink(cardA, cardB, view.map, { customLink });
        renderCands(plan);
        body.empty();

        if (plan.alreadyBridged) {
            const box = body.createDiv("cw-map-callout");
            box.createSpan({ text: t("mapBridgeAlready", { links: plan.existingShared.map((x) => `[[${x}]]`).join(" · ") }) });
            if (p.scheduler?.isLocal?.()) {
                const vBtn = box.createEl("button", { text: t("mapBridgeMarkVerified") });
                vBtn.onclick = () => recordLocalVerifiedBridge(view, cardA, cardB, close);
            }
        }

        if (plan.sameCourt) {
            const box = body.createDiv("cw-map-callout cw-map-callout-warn");
            box.createSpan({ text: t("mapBridgeSameCourt") });
            if (onOpenContrast) {
                const cBtn = box.createEl("button", { text: t("mapBridgeTryContrast") });
                cBtn.onclick = () => { close(); onOpenContrast(); };
            }
        }

        if (plan.oneJournal && !plan.touchesJournal && plan.edits.length > 0) {
            body.createDiv({ cls: "cw-hint", text: t("mapBridgeJournalLock") });
        }

        if (plan.linkError === "invalid") {
            body.createDiv({ cls: "cw-map-callout cw-map-callout-warn", text: t("mapBridgeInvalidLink") });
        } else if (plan.isMega) {
            body.createDiv({
                cls: "cw-map-callout cw-map-callout-warn",
                text: t("mapBridgeMegaWarn", { link: plan.linkName, n: plan.megaCount, max: plan.megaLimit }),
            });
        }

        if (plan.bothJournal || plan.touchesJournal) {
            const warn = body.createDiv("cw-map-callout cw-map-callout-warn");
            warn.createSpan({ text: t(plan.bothJournal ? "mapBridgeBothJournalWarn" : "mapBridgeOneJournalWarn") });
            const altRow = warn.createDiv("cw-actions cw-map-actions");
            if (onOpenContrast) {
                const altContrast = altRow.createEl("button", { text: t("mapBridgeAltContrast") });
                altContrast.onclick = () => { close(); onOpenContrast(); };
            }
            if (p.scheduler?.isLocal?.()) {
                const altVerify = altRow.createEl("button", { text: t("mapBridgeAltVerify") });
                altVerify.onclick = () => recordLocalVerifiedBridge(view, cardA, cardB, close);
            }
            const chkLbl = warn.createEl("label", { cls: "cw-map-bridge-confirm" });
            const chk = chkLbl.createEl("input", { type: "checkbox" });
            chk.checked = journalConfirmed;
            chk.onchange = () => {
                journalConfirmed = !!chk.checked;
                applyBtn.disabled = !canApply();
            };
            chkLbl.createSpan({ text: t("mapBridgeJournalConfirm") });
        }

        if (plan.hasDupId) {
            body.createDiv({ cls: "cw-hint cw-map-bridge-dup", text: t("mapBridgeDupWarn") });
        }

        if (plan.edits.length) {
            body.createDiv({ cls: "cw-hint", text: t("mapBridgePreviewHead", { n: plan.edits.length }) });
            const listEl = body.createDiv("cw-map-bridge-diffs");
            for (const ed of plan.edits) {
                const box = listEl.createDiv("cw-map-bridge-diff");
                const meta = box.createDiv("cw-map-bridge-diff-path");
                meta.createSpan({ text: itemSrcRef(ed.item) });
                if (ed.isJournal) meta.createSpan({ cls: "cw-map-bridge-jtag", text: t("mapBridgeJournalTag") });
                box.createDiv({ cls: "cw-map-diff-before", text: `- ${ed.beforeLine}` });
                box.createDiv({ cls: "cw-map-diff-after", text: `+ ${ed.afterLine}` });
            }
        }

        const canApply = () => Boolean(
            plan.edits.length > 0
            && !plan.linkError
            && !plan.isMega
            && !plan.sameCourt
            && (!plan.touchesJournal || journalConfirmed),
        );

        const acts = body.createDiv("cw-actions cw-map-actions");
        const applyBtn = acts.createEl("button", { cls: "mod-cta", text: t("mapBridgeApplyBtn") });
        applyBtn.disabled = !canApply();
        applyBtn.onclick = async () => {
            if (!canApply()) return;
            applyBtn.disabled = true;
            try {
                const res = await applySkybridgeLinkEdits(p, plan.edits);
                if (!res.ok) {
                    new Notice(t(res.reason || "changed"));
                    return;
                }
                playSoundCue(p, "stamp");
                const keepUids = [cardA.uid, cardB.uid];
                const appliedLink = plan.linkName;
                close();
                commitWithUndo(p, {
                    msg: t("mapBridgeApplied", { link: appliedLink, n: res.changedCount }),
                    undo: res.undo,
                    onUndo: async (ok) => {
                        if (!ok) return;
                        p.notify?.("pool", { renderViews: true });
                        if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
                    },
                });
                p.notify?.("pool", { renderViews: true });
                if (view.contentEl?.isConnected) {
                    await view.loadMap(false, { keepCamera: true });
                    const nextCv = view.canvas;
                    const nA = view.byUid?.get(keepUids[0]);
                    const nB = view.byUid?.get(keepUids[1]);
                    if (nextCv && p.settings?.fxAnim && !reducedMotion()) {
                        if (nA) nextCv.addPulse({ card: nA, kind: "bridge", label: `[[${appliedLink}]]` });
                        if (nB) nextCv.addPulse({ card: nB, kind: "bridge" });
                    }
                }
            } finally {
                if (applyBtn.isConnected) applyBtn.disabled = !canApply();
            }
        };
        acts.createEl("button", { text: t("cancel") }).onclick = close;
    };

    input.oninput = () => {
        customLink = input.value;
        journalConfirmed = false;
        renderBody();
    };
    input.addEventListener("keydown", (evt) => {
        if (evt.key === "Escape" && !evt.isComposing) {
            evt.preventDefault();
            evt.stopPropagation();
            close();
        }
    });

    renderBody();
    return pop;
}
