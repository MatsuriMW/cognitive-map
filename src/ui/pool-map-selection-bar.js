import { Notice, setIcon } from "obsidian";
import {
    MAP_MULTI_SELECT_MAX,
    buildOrderedSelectionWalkIntent,
    reconcileMultiSelection,
    removeMultiSelectionByUid,
    swapMultiSelectionOrder,
    toggleMultiSelection,
} from "../core/pool-map-selection-state.js";
import { sharedBridgeLinks } from "../core/pool-skybridge-planner.js";
import { canonicalBridgeId } from "../core/pool-topology.js";
import { t } from "../i18n/i18n.js";
import { launchContrastTutor, openContrastDraftPopover, openSkybridgePopover } from "./pool-map-action-popovers.js";
import { closeMapPopovers } from "./pool-map-time-ui.js";

const shortChip = (s) => {
    const str = String(s || "");
    return str.length > 12 ? `${str.slice(0, 11)}…` : str;
};

export function drawMultiSelectArcs(cv, roof) {
    const raw = cv?.multiSelected;
    if (!Array.isArray(raw) || raw.length < 2) {
        if (cv) cv._multiArcLabels = null;
        return;
    }
    const vis = raw.filter((c) => c && !(cv.metricOf?.(c)?.hidden));
    if (vis.length < 2) {
        cv._multiArcLabels = null;
        return;
    }
    const ctx = cv.ctx;
    const labels = [];
    ctx.save();
    for (let i = 0; i < vis.length - 1; i++) {
        const a = vis[i], b = vis[i + 1];
        const p = roof(a), q = roof(b);
        const lift = Math.min(95, Math.abs(p.x - q.x) / 3 + 22);
        const cx = (p.x + q.x) / 2, cy = Math.min(p.y, q.y) - lift;
        const mx = (p.x + q.x) / 2, my = 0.25 * p.y + 0.5 * cy + 0.25 * q.y;
        const sameCourt = a.district === b.district && a.court === b.court;
        const shared = sameCourt ? [] : sharedBridgeLinks(a, b, cv.map);
        const isBridged = shared.length > 0;
        const bid = a.noteKey && b.noteKey ? canonicalBridgeId(a.noteKey, b.noteKey) : "";
        const verified = Boolean(bid && cv.verifiedBridges?.has(bid));
        const previewHot = Boolean(!isBridged && cv.bridgePreviewHover && vis.length === 2);

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(cx, cy, q.x, q.y);
        if (isBridged) {
            ctx.setLineDash([]);
            ctx.lineWidth = verified ? 2.1 : 1.75;
            ctx.strokeStyle = cv.hot[0];
            ctx.stroke();
            if (verified) {
                ctx.fillStyle = cv.hot[0];
                ctx.beginPath();
                ctx.moveTo(mx, my - 3.5); ctx.lineTo(mx + 3.5, my);
                ctx.lineTo(mx, my + 3.5); ctx.lineTo(mx - 3.5, my);
                ctx.closePath(); ctx.fill();
            }
            if (!cv.drag) labels.push({ x: mx, y: my - 11, text: `✓ [[${shared[0]}]]`, hot: true });
        } else {
            ctx.setLineDash(previewHot ? [6, 3] : [5, 4]);
            ctx.lineWidth = previewHot ? 2.1 : 1.3;
            ctx.strokeStyle = previewHot ? cv.hot[0] : cv.accent + "99";
            ctx.stroke();
        }
    }
    ctx.restore();
    cv._multiArcLabels = labels;
}

export function drawMultiSelectBadges(cv, roof, label) {
    const raw = cv?.multiSelected;
    if (!Array.isArray(raw) || !raw.length) return;
    const ctx = cv.ctx;
    if (Array.isArray(cv._multiArcLabels) && typeof label === "function") {
        for (const item of cv._multiArcLabels) {
            label({ x: item.x, y: item.y }, item.text, false, item.hot ? cv.hot[0] : cv.accent);
        }
    }
    ctx.save();
    ctx.font = "700 10px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < raw.length; i++) {
        const c = raw[i];
        if (!c || cv.metricOf?.(c)?.hidden) continue;
        const p = roof(c);
        if (p.x < -12 || p.x > cv.width + 12 || p.y < -12 || p.y > cv.height + 12) continue;
        const bx = p.x, by = p.y - 14;
        ctx.fillStyle = cv.hot[0];
        ctx.strokeStyle = cv.paper;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = cv.paper;
        ctx.fillText(String(i + 1), bx, by + 0.5);
    }
    ctx.restore();
}

export function attachMapSelection(view, scene) {
    view.multiSelected = [];
    const bar = scene.createDiv("cw-map-select-bar");
    bar.hidden = true;

    const syncCanvas = (invalidate = true) => {
        const cv = view.canvas;
        if (!cv) return;
        const list = view.multiSelected || [];
        cv.multiSelected = list.length ? list : null;
        cv.multiSelectedSet = list.length ? new Set(list) : null;
        if (!list.length) cv.bridgePreviewHover = false;
        if (invalidate) cv.invalidate?.();
    };

    const walkSelected = () => {
        const list = view.multiSelected || [];
        if (list.length < 2) return false;
        const intent = buildOrderedSelectionWalkIntent(list, {
            label: t("mapSelectWalkLabel", { first: list[0].court || list[0].district || t("mapTitle"), n: list.length }),
        });
        if (!intent) return false;
        view.plugin?.walkFromMap?.(intent);
        return true;
    };

    const setSelection = (next, { invalidate = true, closePops = true } = {}) => {
        view.multiSelected = next;
        if (closePops) closeMapPopovers(scene);
        syncCanvas(invalidate);
        renderBar();
    };

    const renderBar = () => {
        const list = view.multiSelected || [];
        bar.empty();
        if (!list.length) {
            bar.hidden = true;
            return;
        }
        bar.hidden = false;

        const main = bar.createDiv("cw-map-sel-main");
        const chips = main.createDiv("cw-map-sel-chips");
        list.forEach((c, idx) => {
            const name = c.court || c.district || c.it?.file?.basename || `#${idx + 1}`;
            const chip = chips.createEl("button", {
                cls: "cw-map-sel-chip",
                attr: { "aria-label": t("mapSelectRemoveTip", { name }) },
            });
            chip.createSpan({ cls: "cw-map-sel-num", text: String(idx + 1) });
            chip.createSpan({ cls: "cw-map-sel-name", text: shortChip(name) });
            chip.createSpan({ cls: "cw-map-sel-x", text: "×" });
            chip.onclick = () => {
                const { next } = removeMultiSelectionByUid(view.multiSelected, c.uid);
                setSelection(next);
            };
        });

        if (list.length === 2) {
            const swapBtn = chips.createEl("button", {
                cls: "cw-map-btn cw-map-sel-swap",
                text: "⇄",
                attr: { "aria-label": t("mapSelectSwap"), title: t("mapSelectSwap") },
            });
            swapBtn.onclick = () => setSelection(swapMultiSelectionOrder(view.multiSelected, 0, 1));
        }

        if (list.length === 1) {
            main.createSpan({ cls: "cw-map-sel-hint", text: t("mapSelectNeedMore") });
        } else {
            const acts = main.createDiv("cw-map-sel-acts");
            const walkBtn = acts.createEl("button", {
                cls: "cw-map-btn mod-cta cw-map-sel-walk",
                text: t("mapSelectWalkBtn", { n: list.length }),
            });
            walkBtn.onclick = () => walkSelected();

            const twoOnly = list.length !== 2;
            const contrastBtn = acts.createEl("button", {
                cls: "cw-map-btn cw-map-sel-contrast",
                text: t("mapSelectContrastBtn"),
                attr: twoOnly ? { title: t("mapSelectTwoOnly") } : {},
            });
            contrastBtn.disabled = twoOnly;
            contrastBtn.onclick = () => {
                if (view.multiSelected.length === 2) {
                    openContrastDraftPopover(view, scene, view.multiSelected[0], view.multiSelected[1]);
                }
            };

            const tutorBtn = acts.createEl("button", {
                cls: "cw-map-btn cw-map-sel-tutor",
                text: t("mapSelectTutorBtn"),
            });
            tutorBtn.onclick = () => launchContrastTutor(view, view.multiSelected);

            const bridgeBtn = acts.createEl("button", {
                cls: "cw-map-btn cw-map-sel-bridge",
                text: t("mapSelectBridgeBtn"),
                attr: twoOnly ? { title: t("mapSelectTwoOnly") } : {},
            });
            bridgeBtn.disabled = twoOnly;
            bridgeBtn.onmouseenter = () => {
                if (view.multiSelected.length === 2 && view.canvas) {
                    view.canvas.bridgePreviewHover = true;
                    view.canvas.invalidate?.();
                }
            };
            bridgeBtn.onmouseleave = () => {
                if (view.canvas && !scene.querySelector?.(".cw-map-select-pop")) {
                    view.canvas.bridgePreviewHover = false;
                    view.canvas.invalidate?.();
                }
            };
            bridgeBtn.onclick = () => {
                if (view.multiSelected.length === 2) {
                    const [a, b] = view.multiSelected;
                    openSkybridgePopover(view, scene, a, b, {
                        onOpenContrast: () => openContrastDraftPopover(view, scene, a, b),
                    });
                }
            };
        }

        const clearBtn = bar.createEl("button", {
            cls: "cw-map-btn cw-map-sel-clear",
            attr: { "aria-label": t("mapSelectClear"), title: t("mapSelectClear") },
        });
        setIcon(clearBtn, "x");
        clearBtn.onclick = () => clear();
    };

    const toggle = (card) => {
        const res = toggleMultiSelection(view.multiSelected, card, {
            max: MAP_MULTI_SELECT_MAX,
            seedCard: view.inspected,
        });
        if (res.reason === "draft") {
            new Notice(t("mapSelectNoDraft"));
            return false;
        }
        if (res.reason === "max") {
            new Notice(t("mapSelectMax", { max: MAP_MULTI_SELECT_MAX }));
            return false;
        }
        if (!res.changed) return false;
        if (view.inspected) view.inspect?.(null);
        setSelection(res.next);
        return true;
    };

    const clear = (invalidate = true) => {
        if (!view.multiSelected?.length) return false;
        setSelection([], { invalidate, closePops: true });
        return true;
    };

    const onPick = (card, mod = null) => {
        if (mod?.shift || mod?.mod) {
            if (card) toggle(card);
            return;
        }
        if (view.multiSelected?.length) clear(false);
        view.inspect?.(card);
    };

    const reconcile = () => {
        const prev = view.multiSelected || [];
        if (!prev.length) return;
        const next = reconcileMultiSelection(prev, view.map, {
            metricOf: view.canvas?.metricOf ? (c) => view.canvas.metricOf(c) : null,
        });
        if (next.length !== prev.length || next.some((c, i) => c !== prev[i])) {
            setSelection(next, { closePops: next.length < 2 });
        }
    };

    const restore = (uids) => {
        const next = reconcileMultiSelection(uids, view.map, {
            metricOf: view.canvas?.metricOf ? (c) => view.canvas.metricOf(c) : null,
        });
        if (next.length) setSelection(next, { closePops: false });
    };

    return {
        el: bar,
        toggle,
        onPick,
        clear,
        reconcile,
        restore,
        walkSelected,
        has: (card) => Boolean(card && (view.multiSelected || []).some((c) => c === card || c.uid === card.uid)),
        hasSelection: () => Boolean(view.multiSelected?.length),
        dispose: () => {
            view.multiSelected = [];
            if (view.canvas) {
                view.canvas.multiSelected = null;
                view.canvas.multiSelectedSet = null;
                view.canvas.bridgePreviewHover = false;
            }
            bar.remove?.();
        },
    };
}
