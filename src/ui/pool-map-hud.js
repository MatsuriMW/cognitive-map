import { setIcon } from "obsidian";
import { plain } from "../core/card-text.js";
import { clamp } from "../core/fsrs.js";
import { stageLabel } from "./gamify-ui.js";
import { t } from "../i18n/i18n.js";
import { PILLAR_BASE_HEIGHT, categories, mapFace } from "../core/pool-audit.js";
import { collectBridgeNeighbors } from "./pool-map-shapes.js";
import { copyAiContextPack, openCliffWatchtowerPopover, setDistrictSovereignPolicy } from "./pool-map-nav.js";
import { openEmptySlotPopover } from "./pool-map-time-ui.js";
import { normalizeTheme } from "../core/theme.js";
import { classifyCognitiveTier, pickCognitiveMissions, summarizeCognitiveDepth } from "../core/think-loop.js";

export function applyMapTheme(view) {
    const th = normalizeTheme(view.plugin?.settings?.uiTheme);
    view.contentEl?.setAttr?.("data-cw-theme", th);
    if (view.themeBtn) {
        view.themeBtn.setAttribute("aria-pressed", String(th === "cyber"));
        view.themeBtn.setAttribute("aria-label", t("themeTip", { name: t(th === "cyber" ? "themeCyber" : "themeDefault") }));
    }
    view.canvas?.setTheme?.(th);
    view.mapNav?.sync?.();
}

export const LEGEND_DEFS = Object.freeze([
    { id: "solid", labelKey: "mapLegendSolid", test: (c, m) => !c.draft && !m.burned && m.height > PILLAR_BASE_HEIGHT && !m.shortTerm },
    { id: "short", labelKey: "mapLegendShort", test: (c, m) => !c.draft && !m.burned && !!m.shortTerm },
    { id: "weather", labelKey: "mapLegendWeather", test: (c, m) => !c.draft && m.height > PILLAR_BASE_HEIGHT && m.recall < 0.9 },
    { id: "braced", labelKey: "mapLegendBraced", test: (c, m) => !c.draft && !!m.braced },
    { id: "burned", labelKey: "mapLegendBurned", test: (c, m) => !c.draft && !!m.burned },
    { id: "pilings", labelKey: "mapLegendPilings", xray: true, test: (c) => !c.draft && (c.tutorCount || 0) > 0 },
    { id: "shallow", labelKey: "mapShallowTower", shallow: true, test: (c) => !c.draft && (c.topology?.shallowTower || 0) > 0 },
    { id: "helped", labelKey: "mapLegendHelped", test: (c, m) => !c.draft && (m.helped || 0) > 0 },
    { id: "hub", labelKey: "mapHub", test: (c) => !c.draft && !!c.topology?.isHub },
    { id: "ready", labelKey: "mapLegendReady", test: (c, m) => !c.draft && m.height <= PILLAR_BASE_HEIGHT && !m.burned },
]);

export function buildLegendItems(map, metricOf = null) {
    const cards = map?.cards || [];
    const out = [];
    for (const def of LEGEND_DEFS) {
        let count = 0;
        for (const c of cards) {
            const m = metricOf ? metricOf(c) : c;
            if (m?.hidden) continue;
            if (def.test(c, m)) count++;
        }
        if (count > 0 || (cards.length > 0 && (def.id === "solid" || def.id === "ready"))) {
            out.push({ ...def, count });
        }
    }
    return out;
}

export function formatHoverPeek(card, m, { zoom = 1, bridgeCount = 0 } = {}) {
    if (!card) return null;
    const metric = m || card;
    const title = zoom < 1.5 && card.district && card.district !== card.court
        ? `${card.district} › ${card.court}`
        : (card.court || card.district || "");
    const stemRaw = card._peek ??= plain(mapFace(card.it, {}, false)).replace(/\s+/g, " ").trim();
    const stem = stemRaw.length > 88 ? stemRaw.slice(0, 86) + "…" : stemRaw;
    const statusParts = [];
    if (card.draft) statusParts.push(t("mapDraftCat"));
    else if (metric.burned) statusParts.push(t("mapBurned"));
    else if (metric.height > PILLAR_BASE_HEIGHT) {
        statusParts.push(stageLabel(metric.stage));
        if (metric.record?.s) statusParts.push(t("mapDays", { n: +metric.record.s.toFixed(1) }));
    } else {
        statusParts.push(t(categories[card.category] || "mapReady"));
    }
    const tags = [];
    const tagType = String(card.it?.typeTag || "").toLowerCase();
    if (!card.draft) {
        if (metric.shortTerm) tags.push(t("mapLegendShort"));
        if (metric.height > PILLAR_BASE_HEIGHT && metric.recall < 0.9) tags.push(t("mapPeekWeather", { n: Math.round(metric.recall * 100) }));
        if (metric.braced) tags.push(t("mapLegendBraced"));
        if (card.tutorCount > 0) tags.push(t("mapTutorDepth", { n: card.tutorCount }));
        else if (card.topology?.shallowTower > 0) tags.push(t("mapShallowTower"));
        if (metric.helped > 0) tags.push(t("mapAssetsHelped", { n: metric.helped }));
        if (card.topology?.isHub) tags.push(t("mapHubTag", { n: card.topology.hubDistricts }));
        if (tagType === "#ct/contrast") tags.push(t("mapPeekContrast"));
        else if (tagType === "#ct/correction") tags.push(t("mapPeekCorrection"));
        else if (tagType === "#ct/check") tags.push(t("mapPeekCheck"));
    }
    if (bridgeCount > 0) tags.push(t("mapPeekBridges", { n: bridgeCount }));
    return { title, status: statusParts.join(" · "), stem, tags: tags.slice(0, 4) };
}

export function formatTerritoryPeek(district, court = null, metricOf = null) {
    const scope = court || district;
    if (!scope?.cards?.length) return null;
    let active = 0, ready = 0, warn = 0, legacy = 0, weathering = 0, helped = 0, tutored = 0, formal = 0;
    for (const c of scope.cards) {
        const m = metricOf ? metricOf(c) : c;
        if (c.draft || m?.hidden) continue;
        formal++;
        if (m.helped > 0) helped += m.helped;
        if (c.tutorCount > 0) tutored++;
        if (m.height > PILLAR_BASE_HEIGHT || m.burned) {
            active++;
            if (m.height > PILLAR_BASE_HEIGHT && m.recall < 0.85) weathering++;
        } else if (c.category === "outline_ready") ready++;
        else if (c.category === "anki_legacy") legacy++;
        else warn++;
    }
    if (!formal) return null;
    const pct = n => Math.round((n / formal) * 1000) / 10;
    const segments = [
        { cls: "is-active", w: pct(active) },
        { cls: "is-ready", w: pct(ready) },
        { cls: "is-warn", w: pct(warn) },
        { cls: "is-legacy", w: pct(legacy) },
    ].filter(s => s.w > 0);
    const title = court && district && court.name !== district.name ? `${district.name} › ${court.name}` : (scope.name || "");
    const status = court ? `${active}/${formal}` : t("mapTerrCourts", { n: formal, c: district.courts?.length || 1 });
    const topCourts = !court && district?.courts?.length >= 2
        ? district.courts.slice().sort((a, b) => b.count - a.count).slice(0, 3).map(r => r.name).join(" · ") : "";
    const tags = [];
    if (district?.sovereignPolicy === "redline") tags.push(t("mapPolicyRedlineShort"));
    else if (district?.sovereignPolicy === "delegate") tags.push(t("mapPolicyDelegateShort"));
    if (warn > 0) tags.push(t("mapTerrWarn", { n: warn }));
    if (weathering > 0) tags.push(t("mapTimeDeltaFuture", { n: weathering }));
    if (helped > 0) tags.push(t("mapAssetsHelped", { n: helped }));
    if (tutored > 0) tags.push(t("mapAssetsTutored", { n: tutored }));
    const depth = summarizeCognitiveDepth(scope.cards, metricOf);
    const depthLine = depth.total >= 3 ? t("mapTerrDepth", { r: depth.pctRemember, a: depth.pctAnalyze, e: depth.pctEvaluate }) : "";
    return { title, status, segments, depthLine, topCourts, tags: tags.slice(0, 3), anchor: { x: scope.x + scope.w / 2, y: scope.y + scope.h / 2 } };
}

export function attachMapHud(view, scene, legendEl, hudStack) {
    const cv = view.canvas, host = scene;
    const hoverEl = host.createDiv("cw-map-hover-card");
    hoverEl.hidden = true;

    const legendBtn = legendEl.createEl("button", {
        cls: "cw-map-btn cw-map-legend-btn",
        attr: { "aria-label": t("mapLegendTip"), "aria-pressed": "false" },
    });
    setIcon(legendBtn, "layout-grid");
    legendBtn.createSpan({ text: t("mapLegendBtn") });

    const legendPop = hudStack.createDiv("cw-map-legend-pop");
    legendPop.hidden = true;

    const crumbEl = hudStack.createDiv("cw-map-crumb");
    crumbEl.hidden = true;

    const missionEl = hudStack.createDiv("cw-map-missions");
    missionEl.hidden = true;

    const compass = host.createDiv("cw-map-compass");
    const dialBtn = compass.createEl("button", { cls: "cw-map-btn cw-compass-dial", attr: { "aria-label": t("mapCompassReset") } });
    const needle = dialBtn.createSpan({ cls: "cw-compass-needle" });
    needle.createSpan({ cls: "cw-compass-n", text: "N" });
    const turnBtn = compass.createEl("button", { cls: "cw-map-btn cw-compass-turn", attr: { "aria-label": t("mapCompassTurn") } });
    setIcon(turnBtn, "rotate-cw");

    dialBtn.onclick = () => cv.animateAngle?.(-0.48);
    turnBtn.onclick = () => cv.animateAngle?.((cv.angle ?? -0.48) + Math.PI / 2);

    let hoverAnchor = null;
    const positionHover = () => {
        if (hoverEl.hidden || !hoverAnchor || !cv.scale) return;
        const p = cv.project(hoverAnchor.x, hoverAnchor.y, hoverAnchor.z || 0);
        const w = host.clientWidth || cv.width || 600, h = host.clientHeight || cv.height || 400;
        const inspW = view.inspectorEl && !view.inspectorEl.hidden ? (view.inspectorEl.offsetWidth || 320) + 18 : 0;
        const cardW = hoverEl.offsetWidth || 248, cardH = hoverEl.offsetHeight || 96;
        const maxRight = Math.max(20, w - inspW - cardW - 10);
        let x = p.x + 16;
        if (x > maxRight) x = p.x - cardW - 16;
        x = clamp(x, 10, Math.max(10, w - cardW - 10));
        let y = p.y - cardH - 12;
        if (y < 54) y = p.y + 18;
        y = clamp(y, 10, Math.max(10, h - cardH - 46));
        hoverEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    };

    const syncHover = () => {
        const c = cv.hovered, hc = !c ? cv.hoveredCourt : null, hd = !c && !hc ? cv.hoveredDistrict : null;
        if (cv.drag || view.plugin?.mobile || (c && c === view.inspected) || (!c && !hc && !hd)) {
            hoverEl.hidden = true;
            hoverAnchor = null;
            if (cv) cv.hoverCardActive = false;
            return;
        }
        const mFn = cv.metricOf ? a => cv.metricOf(a) : null;
        if (c) {
            const m = mFn ? mFn(c) : c;
            const bridgeCount = collectBridgeNeighbors(c, view.map, {
                verifiedBridges: cv.verifiedBridges, metricOf: mFn, limit: 12,
            }).length;
            const info = formatHoverPeek(c, m, { zoom: cv.zoom || 1, bridgeCount });
            if (!info) { hoverEl.hidden = true; hoverAnchor = null; cv.hoverCardActive = false; return; }
            hoverEl.empty();
            const head = hoverEl.createDiv("cw-mh-head");
            head.createSpan({ cls: "cw-mh-title", text: info.title });
            head.createSpan({ cls: "cw-mh-stat", text: info.status });
            if (info.stem) hoverEl.createDiv({ cls: "cw-mh-stem", text: info.stem });
            if (info.tags.length) {
                const row = hoverEl.createDiv("cw-mh-tags");
                for (const tag of info.tags) row.createSpan({ cls: "cw-mh-tag", text: tag });
            }
            hoverAnchor = { x: c.x, y: c.y, z: m.height || 0 };
            cv.hoverCardActive = true;
        } else {
            const distObj = hc ? (view.map?.districts || []).find(d => d.courts?.includes(hc)) : hd;
            const info = formatTerritoryPeek(distObj, hc, mFn);
            if (!info) { hoverEl.hidden = true; hoverAnchor = null; cv.hoverCardActive = false; return; }
            hoverEl.empty();
            const head = hoverEl.createDiv("cw-mh-head");
            head.createSpan({ cls: "cw-mh-title", text: info.title });
            head.createSpan({ cls: "cw-mh-stat", text: info.status });
            const bar = hoverEl.createDiv("cw-mh-bar");
            for (const seg of info.segments) bar.createSpan({ cls: `cw-mh-seg ${seg.cls}`, attr: { style: `width:${seg.w}%` } });
            if (info.depthLine) hoverEl.createDiv({ cls: "cw-mh-depth", text: info.depthLine });
            if (info.topCourts) hoverEl.createDiv({ cls: "cw-mh-stem", text: info.topCourts });
            if (info.tags.length) {
                const row = hoverEl.createDiv("cw-mh-tags");
                for (const tag of info.tags) row.createSpan({ cls: "cw-mh-tag", text: tag });
            }
            hoverEl.createDiv({ cls: "cw-mh-hint", text: t("mapTerrClickHint") });
            hoverAnchor = { x: info.anchor.x, y: info.anchor.y, z: 10 };
            cv.hoverCardActive = false;
        }
        hoverEl.hidden = false;
        positionHover();
    };

    const applyHighlightFor = (item) => {
        if (!item) {
            const locked = view.legendFilter;
            if (locked) {
                const set = new Set();
                for (const c of view.map?.cards || []) {
                    const m = cv.metricOf ? cv.metricOf(c) : c;
                    if (!m?.hidden && locked.test(c, m)) set.add(c);
                }
                cv.legendHighlight = set;
                cv._legendXray = !!locked.xray;
                cv._legendShallow = !!locked.shallow;
            } else {
                cv.legendHighlight = null;
                cv._legendXray = false;
                cv._legendShallow = false;
            }
        } else {
            const set = new Set();
            for (const c of view.map?.cards || []) {
                const m = cv.metricOf ? cv.metricOf(c) : c;
                if (!m?.hidden && item.test(c, m)) set.add(c);
            }
            cv.legendHighlight = set;
            cv._legendXray = !!item.xray;
            cv._legendShallow = !!item.shallow;
        }
        cv.invalidate?.();
    };

    const frameLockMatches = () => {
        const m = view.matches || [];
        if (m.length === 1) cv.focusCardClose?.(m[0]);
        else if (m.length > 1 && m.length <= 25) cv.focusBounds?.(m);
    };

    const makeRulerFilter = (days) => ({
        id: `ruler:${days}`,
        rulerDays: days,
        label: days === 0 ? t("mapRulerDormant") : t("mapRulerBand", { d: days }),
        xray: false, shallow: false,
        test: (c, m) => !c.draft && (days === 0 ? (m.height <= PILLAR_BASE_HEIGHT && !m.burned) : (!m.burned && (m.record?.s || 0) >= days)),
    });
    cv.onRulerHover = days => applyHighlightFor(days == null ? null : makeRulerFilter(days));
    cv.onRulerClick = days => {
        const id = `ruler:${days}`;
        view.legendFilter = view.legendFilter?.id === id ? null : makeRulerFilter(days);
        applyHighlightFor(null);
        view.apply?.({ keepView: true });
        if (view.legendFilter) frameLockMatches();
        syncLegend();
    };
    const syncLegendBtn = () => {
        const open = !legendPop.hidden, locked = !!view.legendFilter;
        legendBtn.setAttribute("aria-pressed", String(open || locked));
        legendBtn.toggleClass?.("has-lock", locked);
    };

    const syncLegend = () => {
        legendPop.empty();
        const metricFn = cv.metricOf ? c => cv.metricOf(c) : null;
        const depth = summarizeCognitiveDepth(view.map?.cards || [], metricFn);
        if (depth.total >= 1) {
            const dBox = legendPop.createDiv("cw-map-depth-box");
            const dBar = dBox.createDiv("cw-depth-bar");
            for (const [tier, w] of [["remember", depth.pctRemember], ["analyze", depth.pctAnalyze], ["evaluate", depth.pctEvaluate]]) {
                if (w > 0) dBar.createSpan({ cls: `cw-depth-seg is-${tier}`, attr: { style: `width:${w}%` } });
            }
            const dPills = dBox.createDiv("cw-depth-pills");
            for (const [tier, key, pct] of [
                ["remember", "mapDepthRemember", depth.pctRemember],
                ["analyze", "mapDepthAnalyze", depth.pctAnalyze],
                ["evaluate", "mapDepthEvaluate", depth.pctEvaluate],
            ]) {
                const id = `tier:${tier}`;
                const active = view.legendFilter?.id === id;
                const item = {
                    id, label: t(key, { p: pct }), xray: false, shallow: false,
                    test: (c, m) => !c.draft && !m?.hidden && classifyCognitiveTier(c) === tier,
                };
                const pb = dPills.createEl("button", {
                    cls: `cw-map-btn cw-depth-pill is-${tier}`,
                    text: item.label,
                    attr: { "aria-pressed": String(active) },
                });
                pb.onpointerenter = pb.onfocus = () => applyHighlightFor(item);
                pb.onpointerleave = pb.onblur = () => applyHighlightFor(null);
                pb.onclick = () => {
                    view.legendFilter = view.legendFilter?.id === id ? null : item;
                    applyHighlightFor(null);
                    view.apply?.({ keepView: true });
                    if (view.legendFilter) frameLockMatches();
                    syncLegend();
                };
            }
        }
        legendPop.createDiv({ cls: "cw-hint cw-map-legend-hint", text: t("mapLegendHint") });
        const grid = legendPop.createDiv("cw-map-legend-grid");
        const items = buildLegendItems(view.map, metricFn);
        for (const item of items) {
            const active = view.legendFilter?.id === item.id;
            const b = grid.createEl("button", {
                cls: "cw-map-btn cw-map-leg-item",
                attr: { "aria-pressed": String(active) },
            });
            b.createSpan({ cls: `cw-leg-sw is-${item.id}` });
            b.createSpan({ cls: "cw-leg-lbl", text: t(item.labelKey) });
            b.createSpan({ cls: "cw-leg-cnt", text: String(item.count) });
            b.onpointerenter = b.onfocus = () => applyHighlightFor(item);
            b.onpointerleave = b.onblur = () => applyHighlightFor(null);
            b.onclick = () => {
                view.legendFilter = view.legendFilter?.id === item.id ? null : {
                    id: item.id, label: t(item.labelKey), xray: !!item.xray, shallow: !!item.shallow, test: item.test,
                };
                applyHighlightFor(null);
                view.apply?.({ keepView: true });
                if (view.legendFilter) frameLockMatches();
                syncLegend();
            };
        }
        syncLegendBtn();
    };

    const closeLegend = () => {
        if (legendPop.hidden) return false;
        legendPop.hidden = true;
        applyHighlightFor(null);
        syncLegendBtn();
        return true;
    };

    const toggleLegend = () => { legendBtn.click(); };
    legendBtn.onclick = () => {
        if (legendPop.hidden) { syncLegend(); legendPop.hidden = false; }
        else legendPop.hidden = true;
        syncLegendBtn();
    };

    const syncLocation = () => {
        const areaVal = view.area?.value || "";
        const d = cv.focusedDistrict || (areaVal && areaVal !== "__subjects__" ? view.map?.districts?.find(x => x.name === areaVal) : null);
        const r = cv.focusedCourt;
        if (!d && !r && areaVal !== "__subjects__") { crumbEl.hidden = true; return; }
        crumbEl.hidden = false;
        crumbEl.empty();
        const root = crumbEl.createEl("button", { cls: "cw-map-btn", text: t("mapOverview") });
        root.onclick = () => {
            if (view.area) view.area.value = "";
            cv.focusedDistrict = cv.focusedCourt = null;
            view.apply?.({ keepView: true });
            cv.reset?.(true);
            syncLocation();
        };
        if (areaVal === "__subjects__" && !d) {
            crumbEl.createSpan({ cls: "cw-map-crumb-sep", text: "›" });
            crumbEl.createSpan({ cls: "cw-map-crumb-cur", text: t("mapCurated") });
        }
        if (d) {
            crumbEl.createSpan({ cls: "cw-map-crumb-sep", text: "›" });
            if (r) {
                const db = crumbEl.createEl("button", { cls: "cw-map-btn", text: d.name });
                db.onclick = () => { cv.focusDistrict?.(d, false); syncLocation(); };
            } else crumbEl.createSpan({ cls: "cw-map-crumb-cur", text: d.name });
        }
        if (r) {
            crumbEl.createSpan({ cls: "cw-map-crumb-sep", text: "›" });
            crumbEl.createSpan({ cls: "cw-map-crumb-cur", text: r.name });
        }
        const packCards = r ? r.cards : d ? d.cards : (view.map?.cards || []).filter(c => c.subject);
        const packLabel = r ? r.name : d ? d.name : t("mapCurated");
        const hasFormal = (packCards || []).some(c => !c.draft);
        if (hasFormal || d) {
            const acts = crumbEl.createSpan({ cls: "cw-map-crumb-acts" });
            if (hasFormal) {
                const cb = acts.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapCtxCopyPack"), title: t("mapCtxCopyPack") } });
                setIcon(cb, "clipboard-copy");
                cb.onclick = () => copyAiContextPack(view, packLabel, packCards);
            }
            if (d) {
                const isRed = d.sovereignPolicy === "redline";
                const tip = t(isRed ? "mapPolicyAuto" : "mapPolicyRedline");
                const rb = acts.createEl("button", {
                    cls: "cw-map-btn cw-map-crumb-redline",
                    attr: { "aria-label": tip, title: tip, "aria-pressed": String(isRed) },
                });
                setIcon(rb, "shield");
                rb.onclick = () => setDistrictSovereignPolicy(view, d, isRed ? "" : "redline");
            }
        }
    };

    let lastAngle = null;
    const syncCamera = () => {
        const a = cv.angle ?? -0.48;
        if (lastAngle === null || Math.abs(a - lastAngle) > 0.001) {
            lastAngle = a;
            const deg = Math.atan2(Math.sin(a), Math.cos(a) * Math.sin(33 * Math.PI / 180)) * 180 / Math.PI;
            needle.style.transform = `rotate(${deg.toFixed(1)}deg)`;
            const rot = Math.abs(Math.atan2(Math.sin(a + 0.48), Math.cos(a + 0.48))) > 0.04;
            dialBtn.toggleClass?.("is-rotated", rot);
        }
        positionHover();
    };

    const runMission = (m) => {
        const p = view.plugin;
        if (m.kind === "cliff" && m.district) {
            cv.focusDistrict?.(m.district, false);
            view._ensureBoundaryMode?.();
            openCliffWatchtowerPopover(view, scene, m.district);
        } else if (m.kind === "weather" && m.cards?.length) {
            const ids = m.cards.map(c => c.uid);
            p?.walkFromMap?.({ scope: { label: t("mapMissionWeatherScope"), keys: new Set(ids), orderedKeys: ids } });
        } else if (m.kind === "shallow" && m.card) {
            cv.focusCardClose?.(m.card);
            p?.walkFromMap?.({ item: m.card.it, openProbe: true });
        } else if (m.kind === "crystallize" && m.sug?.cards?.length) {
            p?.walkFromMap?.({ mergeCards: m.sug.cards.map(x => x.it), mergeRetireTag: "crystallized" });
        } else if (m.kind === "hub" && m.card && m.bundle?.length >= 2) {
            cv.focusCardClose?.(m.card);
            p?.walkFromMap?.({ item: m.card.it, redTeamItems: m.bundle.map(x => x.it), redTeamMode: "redteam" });
        } else if (m.kind === "frontier" && m.topic) {
            openEmptySlotPopover(view, scene, m.topic);
        }
    };

    const syncMissions = () => {
        missionEl.empty();
        const missions = view._missionsDismissed ? [] : pickCognitiveMissions(view.map, { verifiedBridges: cv.verifiedBridges, maxMissions: 3 });
        if (!missions.length) { missionEl.hidden = true; return; }
        missionEl.hidden = false;
        missionEl.createSpan({ cls: "cw-map-missions-h", text: t("mapMissionsHead") });
        for (const m of missions) {
            const b = missionEl.createEl("button", { cls: `cw-map-btn cw-map-mission-chip is-${m.kind}`, text: t(m.labelKey, m.params) });
            b.onclick = () => runMission(m);
        }
        const hideBtn = missionEl.createEl("button", { cls: "cw-map-btn cw-map-mission-hide", text: "×", attr: { "aria-label": t("mapClose") } });
        hideBtn.onclick = () => { view._missionsDismissed = true; syncMissions(); };
    };

    syncLegend();
    syncLocation();
    syncMissions();
    syncCamera();
    return {
        syncHover,
        syncLegend,
        syncLocation,
        syncMissions,
        syncCamera,
        isLegendOpen: () => !legendPop.hidden,
        toggleLegend,
        closeLegend,
        dispose: () => {
            if (cv) { cv.hoverCardActive = false; cv.onRulerHover = cv.onRulerClick = null; }
            hoverEl.remove?.(); legendPop.remove?.(); crumbEl.remove?.(); missionEl.remove?.(); compass.remove?.();
        },
    };
}
