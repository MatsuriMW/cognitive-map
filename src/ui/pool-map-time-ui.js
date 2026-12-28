import { Notice, setIcon } from "obsidian";
import { reducedMotion } from "./dom.js";
import { t } from "../i18n/i18n.js";
import { queueTutorItem } from "../host/inbox.js";
import { getInboxDir } from "../core/item-ref.js";
import { categories } from "../core/pool-audit.js";
import { TIME_ANCHORS, buildRevlogIndex, projectMapAtOffset } from "../core/pool-map-time.js";
import { activeSpotlights } from "../core/pool-topology.js";
import { createdWindowRange, matchCreatedWindow } from "../core/review-scope.js";
import { commitWithUndo, copyTutorPrompt, getUndoCount, triggerLastUndo } from "./ui-shared.js";

const COMPACT_ANCHORS = new Set([-90, -30, -7, 0, 7, 30]);
const CREATED_FILTER_IDS = ["mapCreatedToday", "mapCreatedWeek"];

export function buildMapCreatedTests(todayBiz) {
    const todayRange = createdWindowRange("today", todayBiz);
    const weekRange = createdWindowRange("week", todayBiz);
    return {
        mapCreatedToday: c => !c.draft && matchCreatedWindow(c.bornDay, todayRange),
        mapCreatedWeek: c => !c.draft && matchCreatedWindow(c.bornDay, weekRange),
    };
}

export function buildMapFilterTests(view) {
    return {
        ...Object.fromEntries(Object.keys(categories).map(id => [id, c => c.category === id])),
        "mapShallowTower": c => !c.draft && (c.topology?.shallowTower || 0) > 0,
        "mapDeepSeed": c => !c.draft && !!c.topology?.deepSeed,
        "mapHub": c => !c.draft && !!c.topology?.isHub,
        "mapCrystallize": c => !c.draft && !!c.courtObj?.crystallizeSuggest,
        mapMissing: c => !c.draft && !c.links.length,
        mapUnsorted: c => !c.draft && c.links.length && !c.subject,
        "mapDuplicates": c => !c.draft && !!c.duplicate,
        "mapDue": c => !c.draft && view.notes?.open.has(c.schedKey || view.plugin.scheduler.noteKey(c.it)),
    };
}

export function buildMapWalkIntent(view) {
    if (!view.matches?.length) return null;
    const formal = view.matches.filter(c => !c.draft);
    if (!formal.length && view.matches[0]?.draft) {
        return { inboxDraft: view.matches[0].draft };
    }
    const createdVal = view.createdFilter || "";
    const typeVal = view.type?.value || "";
    const areaVal = view.area?.value || "";
    const query = view.search?.value?.trim() || "";
    const parts = [areaVal === "__subjects__" ? t("mapCurated") : areaVal,
        createdVal ? t(createdVal) : "",
        typeVal ? t(categories[typeVal] || typeVal) : "", view.legendFilter?.label, query].filter(Boolean);
    if (createdVal === "mapCreatedToday" || createdVal === "mapCreatedWeek") {
        if (!areaVal && !typeVal && !query && !view.legendFilter) {
            return { preset: createdVal === "mapCreatedToday" ? "today" : "week" };
        }
        return {
            scope: {
                label: parts.join(" · ") || t(createdVal),
                keys: new Set(formal.map(c => c.uid)),
                mode: "audit_all",
                bypassGoal: true,
                bypassFilters: true,
            },
        };
    }
    return { scope: { label: parts.join(" · ") || t("mapTitle"), keys: new Set(formal.map(c => c.uid)) } };
}

export function attachMapCreatedFilters(view, bar) {
    const wrap = bar.createSpan({ cls: "cw-map-created-pills" });
    const btns = CREATED_FILTER_IDS.map((id) => {
        const b = wrap.createEl("button", {
            cls: "cw-map-btn cw-map-created-btn",
            text: t(id),
            attr: { "aria-pressed": "false" },
        });
        b.onclick = () => {
            view.createdFilter = view.createdFilter === id ? "" : id;
            view.apply();
        };
        return [id, b];
    });
    const lastCounts = {};
    const sync = (counts = null) => {
        const cur = view.createdFilter || "";
        for (const [id, b] of btns) {
            if (counts && typeof counts[id] === "number") lastCounts[id] = counts[id];
            const n = lastCounts[id];
            b.setText(typeof n === "number" ? `${t(id)} · ${n}` : t(id));
            b.setAttribute("aria-pressed", String(cur === id));
        }
    };
    return { sync };
}

export function closeMapPopovers(scene) {
    const pop = scene?.querySelector?.(".cw-map-slot-pop");
    if (!pop) return false;
    pop._cwOnClose?.();
    pop.remove();
    return true;
}

export function attachMapTimeControls(view, scene, tools) {
    const p = view.plugin, cv = view.canvas;
    const isLocal = p.scheduler.isLocal();
    const minDays = isLocal ? -90 : 0, maxDays = 30;
    const anchors = TIME_ANCHORS.filter((d) => d >= minDays && d <= maxDays && COMPACT_ANCHORS.has(d));
    const hudHost = scene.querySelector?.(".cw-map-hud-stack") || scene;

    const simBanner = hudHost.createEl("button", { cls: "cw-map-sim-banner" });
    simBanner.hidden = true;

    const bar = scene.createDiv("cw-map-timebar");
    bar.hidden = true;

    let open = false;
    let offsetDays = 0;
    let revlogIndex = null;
    const cache = new Map();
    let rafTimer = null;
    let playing = false, playTimer = null, lastPlayAtZero = false;

    const toggleBtn = tools.createEl("button", {
        cls: "cw-map-btn cw-map-mode",
        attr: { "aria-label": t("mapTimeTip"), "aria-pressed": "false" },
    });
    setIcon(toggleBtn, "clock");
    toggleBtn.createSpan({ text: t("mapTimeShort") });

    const labelEl = bar.createSpan({ cls: "cw-map-time-lbl" });
    const slider = bar.createEl("input", {
        cls: "cw-map-time-slider",
        attr: { type: "range", min: String(minDays), max: String(maxDays), step: "1", value: "0", "aria-label": t("mapTimeTip") },
    });
    const anchorWrap = bar.createDiv({ cls: "cw-map-time-anchors" });
    const anchorBtns = new Map();
    for (const d of anchors) {
        const txt = d === 0 ? t("mapTimeToday") : (d > 0 ? `+${d}d` : `${d}d`);
        const b = anchorWrap.createEl("button", { cls: "cw-map-btn", text: txt });
        b.onclick = () => { stopPlay(); applyOffset(d); };
        anchorBtns.set(d, b);
    }
    const reinforceBtn = bar.createEl("button", { cls: "cw-map-btn cw-map-reinforce" });
    reinforceBtn.hidden = true;
    const playBtn = bar.createEl("button", {
        cls: "cw-map-btn cw-map-time-play",
        attr: { "aria-label": t("mapTimePlay"), "aria-pressed": "false" },
    });
    setIcon(playBtn, "play");

    const TIME_CACHE_CAP = 12;
    const getSnapshot = (d) => {
        if (!d) return null;
        if (cache.has(d)) {
            const hit = cache.get(d);
            cache.delete(d);
            cache.set(d, hit);
            return hit;
        }
        if (d < 0 && !revlogIndex && isLocal) revlogIndex = buildRevlogIndex(p.scheduler.local.state.revlog);
        const snap = projectMapAtOffset(view.map, d, {
            nowMs: Date.now(),
            todayIso: p.tracker.businessDay(),
            revlogIndex,
            helpedEntries: view.helpedEntries || [],
            isLocal,
        });
        if (cache.size >= TIME_CACHE_CAP) cache.delete(cache.keys().next().value);
        cache.set(d, snap);
        return snap;
    };

    const syncUi = (snap) => {
        const tag = offsetDays === 0 ? t("mapTimeToday") : (offsetDays > 0 ? `+${offsetDays}d` : `${offsetDays}d`);
        labelEl.setText(tag);
        slider.value = String(offsetDays);
        for (const [d, b] of anchorBtns.entries()) b.setAttribute("aria-pressed", String(d === offsetDays));
        if (offsetDays === 0 || !snap) {
            simBanner.hidden = true;
            reinforceBtn.hidden = true;
            return;
        }
        simBanner.hidden = false;
        const sum = snap.summary;
        const delta = !sum ? "" : offsetDays < 0
            ? ` · ${t("mapTimeDeltaPast", { a: sum.activeCount, b: view.map?.active || 0, v: sum.visibleCount })}`
            : ` · ${t("mapTimeDeltaFuture", { n: sum.weatheringCount })}`;
        const approxNote = snap.approximateCount > 0 ? ` · ${t("mapTimeApprox", { n: snap.approximateCount })}` : "";
        const ankiNote = !isLocal ? ` · ${t("mapTimeAnkiOnly")}` : "";
        simBanner.setText(t("mapTimeSimBanner", { d: tag }) + delta + approxNote + ankiNote);

        if (offsetDays > 0 && snap.weatheringUids.length) {
            reinforceBtn.hidden = false;
            reinforceBtn.setText(t("mapTimeReinforce", { n: snap.weatheringUids.length }));
            reinforceBtn.onclick = () => {
                p.walkFromMap({
                    scope: {
                        label: t("mapTimeReinforceScope", { d: tag }),
                        keys: new Set(snap.weatheringUids),
                        orderedKeys: snap.weatheringUids,
                    },
                });
            };
        } else {
            reinforceBtn.hidden = true;
        }
    };

    function applyOffset(next) {
        offsetDays = Math.max(minDays, Math.min(maxDays, Math.round(Number(next) || 0)));
        const snap = getSnapshot(offsetDays);
        cv.timeState = snap;
        syncUi(snap);
        if (view.inspected) {
            if (cv.metricOf?.(view.inspected)?.hidden) view.inspect(null);
            else view.refreshInspector?.();
        }
        view.selectCtrl?.reconcile?.();
        view.mapHud?.syncLegend?.();
        view.mapHud?.syncHover?.();
        cv.invalidate();
    }

    function stopPlay() {
        clearTimeout(playTimer);
        playTimer = null;
        if (!playing) return;
        playing = false;
        setIcon(playBtn, "play");
        playBtn.setAttribute("aria-pressed", "false");
        playBtn.setAttribute("aria-label", t("mapTimePlay"));
    }

    function startPlay() {
        playing = true;
        setIcon(playBtn, "pause");
        playBtn.setAttribute("aria-pressed", "true");
        playBtn.setAttribute("aria-label", t("mapTimePause"));
        let end = maxDays;
        if (offsetDays < 0) end = 0;
        else if (offsetDays === 0 && minDays < 0 && !lastPlayAtZero) { end = 0; applyOffset(Math.max(minDays, -60)); }
        else if (offsetDays >= maxDays) applyOffset(1);
        const step = () => {
            if (!playing) return;
            if (offsetDays >= end) { lastPlayAtZero = end === 0; stopPlay(); return; }
            if (reducedMotion()) {
                const nx = TIME_ANCHORS.find(a => a > offsetDays && a <= end);
                applyOffset(nx ?? end);
                playTimer = setTimeout(step, 650);
            } else {
                const inc = offsetDays < -30 ? 2 : 1;
                applyOffset(Math.min(end, offsetDays + inc));
                playTimer = setTimeout(step, 130);
            }
        };
        playTimer = setTimeout(step, reducedMotion() ? 650 : 140);
    }

    playBtn.onclick = () => { if (playing) stopPlay(); else startPlay(); };

    slider.oninput = () => {
        stopPlay();
        const val = Number(slider.value) || 0;
        clearTimeout(rafTimer);
        offsetDays = val;
        if (cache.has(val) || val === 0) applyOffset(val);
        else {
            labelEl.setText(val > 0 ? `+${val}d` : `${val}d`);
            rafTimer = setTimeout(() => applyOffset(val), 48);
        }
    };

    simBanner.onclick = () => { stopPlay(); applyOffset(0); };
    toggleBtn.onclick = () => {
        stopPlay();
        open = !open;
        bar.hidden = !open;
        scene.toggleClass?.("has-timebar", open);
        toggleBtn.setAttribute("aria-pressed", String(open));
        if (!open) {
            if (offsetDays !== 0) applyOffset(0);
            cache.clear();
            revlogIndex = null;
        }
    };

    syncUi(null);
    return {
        isOpen: () => open,
        isPlaying: () => playing,
        toggle: () => toggleBtn.click(),
        togglePlay: () => { if (open) { if (playing) stopPlay(); else startPlay(); } },
        close: () => { if (open) toggleBtn.click(); },
        reset: () => { stopPlay(); clearTimeout(rafTimer); cache.clear(); revlogIndex = null; applyOffset(0); },
        dispose: () => { stopPlay(); scene.toggleClass?.("has-timebar", false); clearTimeout(rafTimer); cache.clear(); revlogIndex = null; },
    };
}

export function renderDraftPreviewBanner(scene, placement) {
    if (!scene) return;
    const host = scene.querySelector?.(".cw-map-hud-stack") || scene;
    let el = host.querySelector(".cw-map-preview-tip");
    if (!placement) {
        if (el) el.hidden = true;
        return;
    }
    if (!el) el = host.createDiv("cw-map-preview-tip");
    el.hidden = false;
    el.empty();
    el.toggleClass?.("is-lapse", placement.mode === "lapse");
    const loc = !placement.court || placement.district === placement.court ? placement.district : `${placement.district} › ${placement.court}`;
    el.createSpan({
        text: placement.mode === "lapse"
            ? t("mapLapsePreviewTip", { loc, s: placement.stabilityDays || 0, bridges: placement.bridgeCount || 0 })
            : t("mapDraftPreviewTip", {
                loc,
                count: placement.courtCount || 0,
                bridges: placement.bridgeCount || 0,
            }),
    });
    if (placement.denseWarning) {
        el.createSpan({ cls: "cw-map-preview-warn", text: " · " + t("mapDraftDenseHint") });
    }
}

export function openEmptySlotPopover(view, scene, slotName) {
    if (!scene || !slotName) return;
    scene.querySelector(".cw-map-slot-pop")?.remove();
    if (view.inspected) view.inspect?.(null);
    const p = view.plugin, cv = view.canvas, key = String(slotName).trim().toLowerCase();
    const todayIso = p.tracker.businessDay();
    const spots = activeSpotlights(p.local?.spotlights, todayIso);
    const lit = spots.has(key);

    const pop = scene.createDiv("cw-map-slot-pop");
    const head = pop.createDiv("cw-map-bar");
    head.createEl("strong", { text: (lit ? "🔦 " : "□ ") + slotName });
    const closeBtn = head.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = () => pop.remove();

    pop.createDiv({ cls: "cw-hint", text: t("mapEmptySlotSub") });
    const acts = pop.createDiv("cw-actions cw-map-actions");

    const spotBtn = acts.createEl("button", {
        cls: lit ? "" : "mod-cta",
        text: t(lit ? "mapSpotlightOff" : "mapSpotlightOn"),
    });
    spotBtn.onclick = () => {
        const cur = { ...p.local.spotlights };
        if (lit) delete cur[key];
        else cur[key] = todayIso;
        p.local.spotlights = cur;
        p.saveLocal();
        cv.spotlights = activeSpotlights(cur, todayIso);
        if (view.empty) renderEmptySlotBar(view, view.empty, view.map?.empty || []);
        cv.invalidate();
        new Notice(t(lit ? "mapSpotlightCleared" : "mapSpotlightSet", { topic: slotName }));
        pop.remove();
    };

    if (getInboxDir(p)) {
        const tutBtn = acts.createEl("button", { text: t("mapQueueTutor") });
        tutBtn.onclick = async () => {
            const res = await queueTutorItem(p, {
                text: `[[${slotName}]] ${t("mapExploreSeed")}`,
                reason: t("mapEmptySlot"),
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

    acts.createEl("button", { text: t("mapCopyExplore") }).onclick = () => {
        copyTutorPrompt(t("mapExplorePrompt", { topic: slotName }));
        pop.remove();
    };
}

export function renderEmptySlotBar(view, host, emptyList = []) {
    if (!host) return;
    host.empty();
    if (!emptyList.length) { host.setText(t("mapEmpty") + " · 0"); return; }
    host.createSpan({ cls: "cw-hint", text: t("mapEmptySlotsBar") });
    const spots = activeSpotlights(view.plugin?.local?.spotlights, view.plugin?.tracker?.businessDay?.());
    for (const name of emptyList) {
        const lit = spots.has(String(name || "").trim().toLowerCase());
        const b = host.createEl("button", { cls: "cw-map-btn" + (lit ? " is-lit" : ""), text: (lit ? "🔦 " : "□ ") + name });
        b.onclick = () => openEmptySlotPopover(view, view.sceneEl, name);
    }
}

export function attachMapMatchNav(view, bar) {
    const wrap = bar.createSpan({ cls: "cw-map-nav" });
    const prevBtn = wrap.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapPrevMatch") } });
    setIcon(prevBtn, "chevron-left");
    const pos = wrap.createSpan({ cls: "cw-map-pos" });
    const nextBtn = wrap.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapNextMatch") } });
    setIcon(nextBtn, "chevron-right");
    const sync = () => {
        const m = view.matches || [], total = view.map?.cards?.length || 0;
        const idx = view.inspected ? m.indexOf(view.inspected) : -1;
        pos.setText(idx >= 0 ? `${idx + 1} / ${m.length}` : `${m.length} / ${total}`);
        prevBtn.disabled = nextBtn.disabled = m.length === 0;
    };
    const step = (dir) => {
        const m = view.matches || [];
        if (!m.length) return;
        const cur = view.inspected ? m.indexOf(view.inspected) : -1;
        const nextIdx = cur < 0 ? (dir > 0 ? 0 : m.length - 1) : (cur + dir + m.length) % m.length;
        const target = m[nextIdx];
        view.inspect(target);
        const cv = view.canvas;
        if (cv) cv.animateTo(target.x, target.y, (target.height || 0) * 0.35, Math.max(cv.zoom || 1, 1.8));
    };
    prevBtn.onclick = () => step(-1);
    nextBtn.onclick = () => step(1);
    return { pos, step, sync };
}

export function bindMapKeys(view) {
    view.registerDomEvent(view.contentEl.ownerDocument, "keydown", (e) => {
        if (view.app.workspace.getActiveViewOfType(view.constructor) !== view || e.isComposing) return;
        const inField = typeof e.target?.closest === "function" && e.target.closest("input, textarea, select, [contenteditable='true']");
        if (inField) {
            if (e.key === "Escape") {
                if (e.target === view.search && view.search.value) { view.search.value = ""; view.apply(); }
                e.target.blur?.();
                e.preventDefault();
            }
            return;
        }
        if (!e.shiftKey && !e.altKey && (e.key === "z" || e.key === "Z") && getUndoCount()) {
            e.preventDefault();
            triggerLastUndo();
            return;
        }
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "Escape") {
            if (closeMapPopovers(view.sceneEl)) e.preventDefault();
            else if (view.selectCtrl?.hasSelection?.()) { e.preventDefault(); view.selectCtrl.clear(); }
            else if (view.mapHud?.isLegendOpen?.()) { e.preventDefault(); view.mapHud.closeLegend(); }
            else if (view.guideEl && !view.guideEl.hidden) { e.preventDefault(); view.toggleGuide(false); }
            else if (view.inspected) { e.preventDefault(); view.inspect(null); }
            else if (view.timeCtrl?.isOpen?.()) { e.preventDefault(); view.timeCtrl.close(); }
            else if (view.clearBtn && !view.clearBtn.disabled) { e.preventDefault(); view.clearBtn.click(); }
            else if (view.canvas && (view.canvas.focusedDistrict || view.canvas.focusedCourt || Math.abs((view.canvas.zoom || 1) - 1) > 0.02 || Math.abs((view.canvas.angle ?? -0.48) + 0.48) > 0.02)) {
                e.preventDefault(); view.canvas.reset(true);
            }
        } else if (e.key === "/") {
            e.preventDefault();
            view.search?.focus?.();
            view.search?.select?.();
        } else if (e.key === "0") {
            e.preventDefault(); view.canvas?.reset?.(true);
        } else if (e.key === "+" || e.key === "=") {
            e.preventDefault(); view.canvas?.magnify?.(1.25);
        } else if (e.key === "-") {
            e.preventDefault(); view.canvas?.magnify?.(0.8);
        } else if (e.key === "q" || e.key === "Q") {
            e.preventDefault(); view.canvas?.animateAngle?.((view.canvas.angle ?? -0.48) - Math.PI / 4);
        } else if (e.key === "e" || e.key === "E") {
            e.preventDefault(); view.canvas?.animateAngle?.((view.canvas.angle ?? -0.48) + Math.PI / 4);
        } else if (e.key === "l" || e.key === "L") {
            e.preventDefault(); view.mapHud?.toggleLegend?.();
        } else if (e.key === "t" || e.key === "T") {
            e.preventDefault(); view.timeCtrl?.toggle?.();
        } else if (e.key === " " && view.timeCtrl?.isOpen?.()) {
            e.preventDefault(); view.timeCtrl.togglePlay?.();
        } else if (e.key === "Enter" && view.multiSelected?.length >= 2) {
            e.preventDefault(); view.selectCtrl?.walkSelected?.();
        } else if (e.key === "Enter" && view.inspected && !view.inspected.draft) {
            e.preventDefault(); view.plugin?.walkFromMap?.({ item: view.inspected.it });
        } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            view.matchNav?.step(e.key === "ArrowRight" ? 1 : -1);
        }
    });
}
