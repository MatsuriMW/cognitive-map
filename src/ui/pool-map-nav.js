import { Menu, Notice, setIcon } from "obsidian";
import { buildTemplateDraft, deltaKey } from "../core/delta.js";
import { openAt } from "./dom.js";
import { clamp } from "../core/fsrs.js";
import { saveInboxDraft } from "../host/harvest.js";
import { lang, t } from "../i18n/i18n.js";
import { queueTutorItem } from "../host/inbox.js";
import { getInboxDir } from "../core/item-ref.js";
import { categories } from "../core/pool-audit.js";
import { closeMapPopovers, renderEmptySlotBar } from "./pool-map-time-ui.js";
import { activeSpotlights } from "../core/pool-topology.js";
import { applySovereignPolicies, buildAiContextPack } from "../core/think-loop.js";
import { commitWithUndo, copyTutorPrompt } from "./ui-shared.js";

export function seedMapTrail(view) {
    const p = view.plugin, cv = view.canvas;
    if (!cv || !p.scheduler.isLocal()) return;
    const log = p.scheduler.local.state.revlog || [];
    if (!log.length) return;
    const today = p.tracker.businessDay(), minTs = p.tracker.businessMoment().valueOf();
    let start = log.length;
    while (start > 0 && Number(log[start - 1]?.[0]) >= minTs) start--;
    for (let i = start; i < log.length; i++) {
        const row = log[i];
        if (!Array.isArray(row) || row.length < 2 || p.tracker.businessDay(row[0]) !== today) continue;
        const cid = String(row[1] || ""), idx = cid.lastIndexOf(":");
        const c = view.byNoteKey?.get(idx > 0 ? cid.slice(0, idx) : cid);
        if (c && cv.trail.at(-1) !== c) cv.trail.push(c);
    }
}

export function exportMapPng(view) {
    const el = view.canvas?.el;
    if (!el?.toDataURL) return false;
    try {
        const url = el.toDataURL("image/png");
        const doc = el.ownerDocument;
        const a = doc.createElement("a");
        const day = view.plugin?.tracker?.businessDay?.() || "snapshot";
        a.href = url;
        a.download = `cognitive-map-${day}.png`;
        doc.body?.appendChild?.(a);
        a.click();
        a.remove?.();
        new Notice(t("mapExportedPng"));
        return true;
    } catch { return false; }
}

export function currentScopeLabel(view) {
    const areaVal = view?.area?.value || "";
    const typeVal = view?.type?.value || "";
    const parts = [
        areaVal === "__subjects__" ? t("mapCurated") : areaVal,
        typeVal ? t(categories[typeVal] || typeVal) : "",
        view?.legendFilter?.label,
        view?.search?.value?.trim?.(),
    ].filter(Boolean);
    return parts.join(" · ") || t("mapTitle");
}

export async function copyAiContextPack(view, scopeLabel, cards) {
    const res = buildAiContextPack(scopeLabel, cards, { langCode: lang() });
    if (!res.count) { new Notice(t("mapPackEmpty")); return false; }
    await copyTutorPrompt(res.markdown);
    new Notice(t("mapPackCopied", { n: res.count, topic: scopeLabel || t("mapTitle") }));
    return true;
}

export async function setDistrictSovereignPolicy(view, district, policy) {
    const p = view.plugin;
    if (!p || !district?.name) return;
    const next = { ...p.settings?.sovereignZones };
    if (policy === "redline" || policy === "delegate") next[district.name] = policy;
    else delete next[district.name];
    p.settings.sovereignZones = next;
    await p.saveSettings?.();
    if (view.map) applySovereignPolicies(view.map, next);
    view._ensureBoundaryMode?.();
    view._syncBoundaryBar?.();
    view.mapHud?.syncHover?.();
    view.mapHud?.syncLocation?.();
    view.canvas?.invalidate?.();
    new Notice(t("mapPolicySaved", { name: district.name }));
}

export function openCliffWatchtowerPopover(view, scene, district) {
    if (!scene || !district) return;
    scene.querySelector(".cw-map-slot-pop")?.remove();
    if (view.inspected) view.inspect?.(null);
    const p = view.plugin, cv = view.canvas, todayIso = p.tracker.businessDay();
    const isNoviceRed = district.boundaryZone === "novice_cliff";
    const pop = scene.createDiv("cw-map-slot-pop");
    const head = pop.createDiv("cw-map-bar");
    head.createEl("strong", { text: (isNoviceRed ? "⚑⚠ " : "⚠ ") + district.name });
    const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = () => pop.remove();

    pop.createDiv({
        cls: "cw-hint",
        text: isNoviceRed
            ? t("mapNoviceRedlineDesc", { name: district.name, ai: district.aiDensity || 0, act: district.active || 0 })
            : t("mapCliffDesc", { ai: district.aiDensity || 0, wt: district.watchtowers || 0 }),
    });
    const acts = pop.createDiv("cw-actions cw-map-actions");
    const probeCard = isNoviceRed || district.noviceCliff
        ? (district.cards || []).find((c) => !c.draft && c.category !== "empty_shell" && c.category !== "fleeting_pseudo")
        : null;
    if (probeCard) {
        acts.createEl("button", { cls: isNoviceRed ? "mod-cta" : "", text: t("mapNoviceProbeBtn") }).onclick = () => {
            p.walkFromMap?.({ item: probeCard.it, openProbe: true });
            pop.remove();
        };
    }

    if (getInboxDir(p)) {
        const buildBtn = acts.createEl("button", { cls: isNoviceRed ? "" : "mod-cta", text: t("mapBuildWatchtower") });
        buildBtn.onclick = async () => {
            buildBtn.disabled = true;
            try {
                const key = String(district.name || "").trim().toLowerCase();
                const prevSpot = p.local.spotlights?.[key];
                const cur = { ...p.local.spotlights };
                cur[key] = todayIso;
                p.local.spotlights = cur;
                p.saveLocal();
                cv.spotlights = activeSpotlights(cur, todayIso);
                if (view.empty) renderEmptySlotBar(view, view.empty, view.map?.empty || []);
                cv.invalidate();

                const draftKey = deltaKey(`watchtower\n${district.name}\n${todayIso}`);
                const block = buildTemplateDraft({
                    text: `[[${district.name}]] ${t("mapWatchtowerSeed")}`,
                    answer: t("mapWatchtowerAns"),
                    key: draftKey,
                    suggestedType: "#ct/check",
                }, { coolIso: todayIso, style: "card", typeTag: "#ct/check", reasonLabel: t("mapCliffLabel") });
                const res = await saveInboxDraft(p, block, { dateIso: todayIso, key: draftKey });
                if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
                commitWithUndo(p, {
                    field: "inboxActed",
                    msg: t("mapWatchtowerDraftSaved", { p: res.path }),
                    undo: async () => {
                        const ok = await res.undo();
                        if (ok) {
                            const nextSpot = { ...p.local.spotlights };
                            if (prevSpot) nextSpot[key] = prevSpot;
                            else delete nextSpot[key];
                            p.local.spotlights = nextSpot;
                            p.saveLocal();
                            const curCv = view.canvas;
                            if (curCv) { curCv.spotlights = activeSpotlights(nextSpot, todayIso); curCv.invalidate(); }
                        }
                        return ok;
                    },
                    onUndo: (ok) => { if (ok) p.notify("inbox", { renderViews: true }); },
                });
                p.notify("inbox", { renderViews: true });
                pop.remove();
            } finally { if (buildBtn.isConnected) buildBtn.disabled = false; }
        };

        const tutBtn = acts.createEl("button", { cls: isNoviceRed && !probeCard ? "mod-cta" : "", text: t("mapQueueTutor") });
        tutBtn.onclick = async () => {
            const res = await queueTutorItem(p, {
                text: `[[${district.name}]] ${t("mapWatchtowerSeed")}`,
                reason: t("mapCliffLabel"),
                todayIso,
            });
            if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
            commitWithUndo(p, {
                field: "inboxActed",
                msg: t("queuedTutorMsg"),
                undo: res.undo,
                onUndo: (ok) => { if (ok) p.notify("inbox", { renderViews: true }); },
            });
            p.notify("inbox", { renderViews: true });
            pop.remove();
        };
    }
    if ((district.cards || []).some((x) => !x.draft)) {
        acts.createEl("button", { text: t("mapCtxCopyPack") }).onclick = () => {
            copyAiContextPack(view, district.name, district.cards);
            pop.remove();
        };
    }
    acts.createEl("button", { text: t("mapCopyExplore") }).onclick = () => {
        copyTutorPrompt(t("mapExplorePrompt", { topic: district.name }));
        pop.remove();
    };
}

export function attachMapBoundaryControls(view, scene, tools) {
    const map = view.map, cv = view.canvas;
    if (!map || !cv) return;
    const hasBoundaryData = () => (map.aiTotal || 0) > 0 || Object.keys(view.plugin?.settings?.sovereignZones || {}).length > 0;
    const hudHost = scene.querySelector?.(".cw-map-hud-stack") || scene;
    const cliffBar = hudHost.createDiv("cw-map-cliff-bar");
    cliffBar.hidden = true;
    const btn = tools.createEl("button", {
        cls: "cw-map-btn cw-map-mode",
        attr: { "aria-label": t("mapBoundaryTip"), "aria-pressed": String(!!cv.boundaryMode) },
    });
    setIcon(btn, "shield");
    btn.createSpan({ text: t("mapBoundaryShort") });
    btn.hidden = !hasBoundaryData();

    const syncCliffBar = () => {
        const hasData = hasBoundaryData();
        btn.hidden = !hasData;
        if (!hasData && cv.boundaryMode) {
            cv.boundaryMode = false;
            btn.setAttribute("aria-pressed", "false");
        }
        cliffBar.empty();
        if (!cv.boundaryMode || !hasData) { cliffBar.hidden = true; return; }
        cliffBar.hidden = false;
        let sovereign = 0, watchtower = 0, cliff = 0;
        for (const d of map.districts || []) {
            if (d.boundaryZone === "sovereign") sovereign++;
            else if (d.boundaryZone === "watchtower") watchtower++;
            else if (d.boundaryZone === "cliff" || d.boundaryZone === "novice_cliff") cliff++;
        }
        const attrNote = map.aiTotal > 0 ? " · " + t("mapBoundaryAttr", { a: map.aiAttributed || 0, tot: map.aiTotal }) : "";
        cliffBar.createSpan({ text: t("mapBoundarySummary", { s: sovereign, w: watchtower, c: cliff }) + attrNote });
        if (map.cliffDistricts?.length) {
            cliffBar.createSpan({ text: " · " + t("mapCliffBarHead", { n: map.cliffDistricts.length }) });
            for (const d of map.cliffDistricts.slice(0, 4)) {
                const pref = d.boundaryZone === "novice_cliff" ? "⚑ " : "";
                const b = cliffBar.createEl("button", { cls: "cw-map-btn", text: `${pref}${d.name} (${d.aiDensity || 0})` });
                b.onclick = () => { cv.focusDistrict(d, false); openCliffWatchtowerPopover(view, scene, d); };
            }
        }
    };

    btn.onclick = () => {
        if (btn.hidden) return;
        cv.boundaryMode = !cv.boundaryMode;
        btn.setAttribute("aria-pressed", String(!!cv.boundaryMode));
        if (!cv.boundaryMode) closeMapPopovers(scene);
        syncCliffBar();
        cv.invalidate();
    };
    view._syncBoundaryBar = syncCliffBar;
    view._ensureBoundaryMode = () => {
        btn.hidden = !hasBoundaryData();
        if (!btn.hidden && !cv.boundaryMode) btn.click();
    };
    syncCliffBar();
}

export function openMapContextMenu(view, evt, hit = {}) {
    evt?.preventDefault?.();
    const p = view.plugin, cv = view.canvas;
    if (!cv) return null;
    const menu = new Menu();
    if (hit.card) {
        const c = hit.card;
        if (!c.draft) {
            menu.addItem(i => i.setTitle(t("mapWalkHere")).setIcon("play").onClick(() => p.walkFromMap?.({ item: c.it })));
            menu.addItem(i => i.setTitle(t("tutorProbeMenu")).setIcon("crosshair").onClick(() => p.walkFromMap?.({ item: c.it, openProbe: true })));
            if (view.selectCtrl) {
                const inSel = view.selectCtrl.has(c);
                menu.addItem(i => i.setTitle(t(inSel ? "mapSelectCtxRemove" : "mapSelectCtxAdd"))
                    .setIcon(inSel ? "minus-circle" : "plus-circle")
                    .onClick(() => view.selectCtrl.toggle(c)));
            }
        }
        menu.addItem(i => i.setTitle(t("mapCtxFocus")).setIcon("zoom-in").onClick(() => { cv.focusCardClose?.(c); view.inspect?.(c); }));
        menu.addItem(i => i.setTitle(t("mapCtxPivot")).setIcon("crosshair").onClick(() => { cv.pivot = { x: c.x, y: c.y }; cv.invalidate?.(); }));
        menu.addItem(i => i.setTitle(t("openSrc")).setIcon("file-text").onClick(() => openAt(view.app, c.it.file, c.it.line, evt)));
        if (c.topology?.bridgeUids?.length) {
            const ids = [c.uid, ...c.topology.bridgeUids];
            menu.addItem(i => i.setTitle(t("mapBridgeWalk")).setIcon("git-branch").onClick(() => p.walkFromMap?.({
                item: c.it,
                scope: { label: t("mapBridgeWalkLabel", { topic: c.court }), keys: new Set(ids), orderedKeys: ids },
            })));
        }
    } else if (hit.court) {
        const r = hit.court;
        menu.addItem(i => i.setTitle(t("mapCtxFocusCourt")).setIcon("focus").onClick(() => { cv.focusCourt?.(hit.courtDist, r, false); view.onDistrictFocus?.(hit.courtDist); }));
        menu.addItem(i => i.setTitle(t("mapCtxCopyPack")).setIcon("clipboard-copy").onClick(() => copyAiContextPack(view, r.name, r.cards)));
    } else if (hit.dist) {
        const d = hit.dist;
        const formal = (d.cards || []).filter(x => !x.draft);
        const curPol = d.sovereignPolicy || "";
        menu.addItem(i => i.setTitle(t("mapCtxFocusDist")).setIcon("focus").onClick(() => { cv.focusDistrict?.(d, false); view.onDistrictFocus?.(d); }));
        if (formal.length) {
            menu.addItem(i => i.setTitle(t("mapCtxWalkDist", { n: formal.length })).setIcon("play").onClick(() => p.walkFromMap?.({
                scope: { label: d.name, keys: new Set(formal.map(x => x.uid)) },
            })));
            menu.addItem(i => i.setTitle(t("mapCtxCopyPack")).setIcon("clipboard-copy").onClick(() => copyAiContextPack(view, d.name, d.cards)));
        }
        menu.addSeparator?.();
        menu.addItem(i => i.setTitle((curPol === "redline" ? "✓ " : "") + t("mapPolicyRedline")).setIcon("shield").onClick(() => setDistrictSovereignPolicy(view, d, "redline")));
        menu.addItem(i => i.setTitle((curPol === "delegate" ? "✓ " : "") + t("mapPolicyDelegate")).setIcon("bot").onClick(() => setDistrictSovereignPolicy(view, d, "delegate")));
        menu.addItem(i => i.setTitle((!curPol ? "✓ " : "") + t("mapPolicyAuto")).setIcon("sliders").onClick(() => setDistrictSovereignPolicy(view, d, "")));
        menu.addSeparator?.();
        menu.addItem(i => i.setTitle(t("mapCtxPivot")).setIcon("crosshair").onClick(() => {
            cv.pivot = { x: d.x + d.w / 2, y: d.y + d.h / 2 }; cv.invalidate?.();
        }));
    } else {
        menu.addItem(i => i.setTitle(t("mapCompassReset")).setIcon("compass").onClick(() => cv.animateAngle?.(-0.48)));
        menu.addItem(i => i.setTitle(t("mapCompassTurn")).setIcon("rotate-cw").onClick(() => cv.animateAngle?.((cv.angle ?? -0.48) + Math.PI / 2)));
        menu.addItem(i => i.setTitle(t("mapReset")).setIcon("scan").onClick(() => cv.reset?.(true)));
        menu.addSeparator?.();
        menu.addItem(i => i.setTitle(t("mapCtxCopyScopePack")).setIcon("clipboard-copy").onClick(() => copyAiContextPack(view, currentScopeLabel(view), view.matches || view.map?.cards || [])));
        menu.addItem(i => i.setTitle(t("mapExportPng")).setIcon("image").onClick(() => exportMapPng(view)));
    }
    menu.showAtMouseEvent?.(evt);
    return menu;
}

const MINI_W = 144, MINI_H = 98, MINI_PAD = 6;

export function attachMapNav(view, scene) {
    const cv = view.canvas;
    cv.onContextMenu = (e, hit) => openMapContextMenu(view, e, hit);

    const wrap = scene.createDiv("cw-map-minimap");
    wrap.hidden = true;
    const mCanvas = wrap.createEl("canvas", { attr: { width: String(MINI_W), height: String(MINI_H), "aria-label": t("mapMinimapLabel") } });
    const ctx = mCanvas.getContext?.("2d");

    const toMini = (wx, wy, mw, mh) => ({
        x: MINI_PAD + ((wx + mw / 2) / Math.max(1, mw)) * (MINI_W - MINI_PAD * 2),
        y: MINI_PAD + ((wy + mh / 2) / Math.max(1, mh)) * (MINI_H - MINI_PAD * 2),
    });
    const toWorld = (mx, my, mw, mh) => ({
        x: (clamp((mx - MINI_PAD) / Math.max(1, MINI_W - MINI_PAD * 2), 0, 1) - 0.5) * mw,
        y: (clamp((my - MINI_PAD) / Math.max(1, MINI_H - MINI_PAD * 2), 0, 1) - 0.5) * mh,
    });

    const sync = () => {
        const map = view.map;
        const show = !view.plugin?.mobile && map?.w && map?.h && ((cv.zoom || 1) > 1.2 || Math.hypot(cv.panX || 0, cv.panY || 0) > 40);
        if (!show) { wrap.hidden = true; return; }
        wrap.hidden = false;
        if (!ctx) return;
        const mw = map.w, mh = map.h;
        ctx.clearRect(0, 0, MINI_W, MINI_H);
        ctx.fillStyle = cv.paper || "#111";
        ctx.fillRect(0, 0, MINI_W, MINI_H);

        for (const d of map.districts || []) {
            const p0 = toMini(d.x, d.y, mw, mh), p1 = toMini(d.x + d.w, d.y + d.h, mw, mh);
            const act = d === cv.focusedDistrict || (d.active || 0) > 0;
            ctx.fillStyle = act ? (cv.litSlab || cv.slab || "#38f") : (cv.base || "#222");
            ctx.fillRect(p0.x, p0.y, Math.max(1, p1.x - p0.x), Math.max(1, p1.y - p0.y));
            ctx.strokeStyle = d === cv.focusedDistrict ? (cv.accent || "#38f") : (cv.edge || "#555");
            ctx.lineWidth = d === cv.focusedDistrict ? 1.2 : 0.6;
            ctx.strokeRect(p0.x, p0.y, Math.max(1, p1.x - p0.x), Math.max(1, p1.y - p0.y));
        }
        const hl = cv.legendHighlight || cv.filter;
        ctx.fillStyle = cv.accent || "#38f";
        for (const c of map.cards || []) {
            if (c.draft || (!c.record?.s && !hl?.has(c) && c !== cv.selected)) continue;
            if (hl && !hl.has(c) && c !== cv.selected) continue;
            const pt = toMini(c.x, c.y, mw, mh);
            ctx.fillRect(pt.x - 1, pt.y - 1, c === cv.selected ? 3 : 2, c === cv.selected ? 3 : 2);
        }
        if (cv.width && cv.height && cv.scale) {
            const pts = [cv.ground(0, 0), cv.ground(cv.width, 0), cv.ground(cv.width, cv.height), cv.ground(0, cv.height)]
                .map(g => toMini(g.x, g.y, mw, mh));
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
            ctx.closePath();
            ctx.fillStyle = (cv.accent || "#38f") + "24";
            ctx.fill();
            ctx.strokeStyle = cv.accent || "#38f";
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
        }
    };

    let scrubbing = false;
    const jump = (e, animate) => {
        const map = view.map;
        if (!map?.w || !map?.h) return;
        const r = mCanvas.getBoundingClientRect();
        const scaleX = MINI_W / Math.max(1, r.width || MINI_W), scaleY = MINI_H / Math.max(1, r.height || MINI_H);
        const w = toWorld((e.clientX - r.left) * scaleX, (e.clientY - r.top) * scaleY, map.w, map.h);
        cv.focusedDistrict = cv.focusedCourt = null;
        if (animate) cv.animateTo?.(w.x, w.y, 0, cv.zoom || 1);
        else {
            const ca = Math.cos(cv.angle), sa = Math.sin(cv.angle), p = cv.project?.(w.x, w.y, 0);
            if (p && cv.width && cv.height && cv.scale) {
                const k = cv.scale * 1120 / Math.max(120, 1120 - (sa * w.x + ca * w.y + cv.ty) * Math.cos(33 * Math.PI / 180));
                cv.panX = cv.width * (0.5 - 0.51) - (ca * w.x - sa * w.y + cv.tx) * k;
                cv.panY = cv.height * (0.5 - 0.435) - ((sa * w.x + ca * w.y + cv.ty) * Math.sin(33 * Math.PI / 180)) * k;
                cv.invalidate?.();
            } else cv.animateTo?.(w.x, w.y, 0, cv.zoom || 1);
        }
    };
    mCanvas.onpointerdown = e => {
        if (e.button !== 0) return;
        scrubbing = true;
        try { mCanvas.setPointerCapture?.(e.pointerId); } catch {}
        jump(e, true);
    };
    mCanvas.onpointermove = e => { if (scrubbing) jump(e, false); };
    mCanvas.onpointerup = mCanvas.onpointercancel = () => { scrubbing = false; };

    sync();
    return {
        sync,
        dispose: () => {
            if (cv) cv.onContextMenu = null;
            mCanvas.onpointerdown = mCanvas.onpointermove = mCanvas.onpointerup = mCanvas.onpointercancel = null;
            wrap.remove?.();
        },
    };
}
