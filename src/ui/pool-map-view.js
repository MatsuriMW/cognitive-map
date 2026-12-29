import { ItemView, Notice, setIcon } from "obsidian";
import { scanAiBoundary } from "../host/ai-boundary.js";
import { readCrystallizedMap, readHelpedEntries, readRetiredCount } from "../host/alpha-log.js";
import { reducedMotion } from "./dom.js";
import { DAY_MS, reviewCard } from "../core/fsrs.js";
import { flowTier, stageOf } from "../core/gamify.js";
import { stageLabel } from "./gamify-ui.js";
import { t } from "../i18n/i18n.js";
import { itemUid } from "../core/item-ref.js";
import { renderMapEmptyState } from "./onboarding.js";
import { PILLAR_BASE_HEIGHT, applyCardMetrics, auditPool, categories, pillarHeight, recomputeMapStats, tutorFoundationDepth } from "../core/pool-audit.js";
import { PoolMapCanvas } from "./pool-map-canvas.js";
import { applyMapTheme, attachMapHud } from "./pool-map-hud.js";
import { renderMapGuide, renderMapInspector, runImportAnki, summarizeMapPool } from "./pool-map-inspector.js";
import { attachMapNav, attachMapBoundaryControls, openCliffWatchtowerPopover, seedMapTrail } from "./pool-map-nav.js";
import { attachMapSelection } from "./pool-map-selection-bar.js";
import { attachMapCreatedFilters, attachMapMatchNav, attachMapTimeControls, bindMapKeys, buildMapCreatedTests, buildMapFilterTests, buildMapWalkIntent, closeMapPopovers, openEmptySlotPopover, renderDraftPreviewBanner, renderEmptySlotBar } from "./pool-map-time-ui.js";
import { activeSpotlights, annotateMapTopology, classifyBoundaryZones, detectCrystallizeCourts, detectSilentMastery, resolveDraftPlacement, updateCardTopology } from "../core/pool-topology.js";
import { applySovereignPolicies } from "../core/think-loop.js";
import { shortErr, split, splitLines } from "../core/utils.js";

export const MAP_VIEW = "card-walk-map";

function button(parent, icon, key, action, cls = "cw-map-btn") {
    const b = parent.createEl("button", { cls, attr: { "aria-label": t(key) } });
    if (icon) setIcon(b, icon); else b.setText(t(key));
    b.onclick = action;
    return b;
}

function modeButton(parent, icon, tipKey, labelKey, onToggle) {
    const b = parent.createEl("button", { cls: "cw-map-btn cw-map-mode", attr: { "aria-label": t(tipKey) } });
    setIcon(b, icon); b.createSpan({ text: t(labelKey) });
    b.onclick = () => b.setAttribute("aria-pressed", String(!!onToggle()));
    return b;
}

export class PoolMapView extends ItemView {
    constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.seq = 0;
        this.flowCount = 0;
    }
    getViewType() { return MAP_VIEW; }
    getDisplayText() { return t("mapTitle"); }
    getIcon() { return "map"; }

    async onOpen() {
        bindMapKeys(this);
        this.registerEvent(this.app.workspace.on("css-change", () => (this.canvas?.refreshTheme ? this.canvas.refreshTheme() : this.canvas?.invalidate())));
        this.registerEvent(this.app.workspace.on("active-leaf-change", leaf => {
            if (leaf !== this.leaf || !this.map) return;
            if (this._staleReload || this.version !== this.revision()) {
                const force = !!this._staleReload; this._staleReload = this._staleDirty = false;
                this.loadMap(force, { keepCamera: true });
            } else if (this._staleDirty) { this._staleDirty = false; this.updateLegend?.(); this.updateStats(); this.apply({ keepView: true }); this.updateHud(); }
        }));
        await this.loadMap();
    }

    revision() {
        const p = this.plugin;
        return [p.settings.schedulerMode, p.scheduler.local.state.updatedAt || 0, p.poolService?.cache?.at || 0, p.settings.subjects, p.settings.boostLinks, p.settings.inboxFolder, JSON.stringify(p.settings.sovereignZones || {})].join("|");
    }

    cleanup(bumpSeq = true) {
        if (bumpSeq) this.seq++;
        clearTimeout(this._searchTimer); this._searchTimer = null;
        this.timeCtrl?.dispose(); this.selectCtrl?.dispose(); this.mapHud?.dispose(); this.mapNav?.dispose(); this.canvas?.dispose();
        if (this.inspectMd) this.removeChild(this.inspectMd);
        this.canvas = this.map = this.inspected = this.inspectMd = this.guideEl = this.guideBtn = this.themeBtn = this.assetsEl = this.byUid = this.byNoteKey = this.timeCtrl = this.selectCtrl = this.multiSelected = this.createdCtrl = this.createdTests = this.mapHud = this.mapNav = this.matchNav = this.helpedEntries = this.sceneEl = this.hudStackEl = this.matches = this.notes = this.tests = this.legendFilter = this._syncBoundaryBar = this._ensureBoundaryMode = this.alphaBtn = this.xrayBtn = this.followBtn = this.healthBtn = this.inspectorEl = this.stats = this.empty = this.search = this.area = this.type = this.hud = this.position = this.walkBtn = this.clearBtn = null;
        this.createdFilter = "";
        this.contentEl.empty();
    }

    async onClose() {
        this.cleanup();
        this.plugin.viewClosed();
    }

    async loadMap(force = false, { keepCamera = false, solidifyText = "" } = {}) {
        const hadMap = keepCamera && !!this.map, cam = keepCamera ? this.canvas?.saveCamera() : null;
        const xray = keepCamera ? !!this.canvas?.xray : false, alphaMode = keepCamera ? !!this.canvas?.alphaMode : false;
        const follow = keepCamera ? !!this.canvas?.follow : false, boundaryMode = keepCamera ? !!this.canvas?.boundaryMode : false, healthMode = keepCamera ? !!this.canvas?.healthMode : false;
        const prevUid = keepCamera ? this.inspected?.uid : null, prevMulti = keepCamera ? (this.multiSelected || []).map(c => c.uid) : null;
        const prevFilters = hadMap ? { q: this.search?.value || "", area: this.area?.value || "", type: this.type?.value || "", created: this.createdFilter || "" } : null;
        const p = this.plugin, el = this.contentEl, seq = ++this.seq;
        let status = null;
        if (!hadMap) { this.cleanup(false); el.addClass("cw-map"); status = el.createDiv({ cls: "cw-map-message", text: t("mapScan") }); }
        try {
            if (force) p.notify?.("pool");
            const [pool, helpedEntries, retiredCount, crystallizedByTopic, aiBoundary] = await Promise.all([
                p.poolService.walk(), readHelpedEntries(p), readRetiredCount(p), readCrystallizedMap(p), scanAiBoundary(p),
            ]);
            if (seq !== this.seq) return;
            const notes = p.scheduler.enabled ? await p.scheduler.openNotes(pool).catch(() => null) : null;
            if (seq !== this.seq) return;
            const nextNotes = notes && { ...notes, open: new Set(notes.open), due: new Set(notes.due) };
            const map = annotateMapTopology(auditPool(summarizeMapPool(p, pool, helpedEntries), split(p.settings.boostLinks), Date.now(), p.subjects.list().map(s => s.name)));
            map.crystallizedByTopic = crystallizedByTopic;
            detectCrystallizeCourts(map);
            classifyBoundaryZones(map, aiBoundary);
            applySovereignPolicies(map, p.settings.sovereignZones);
            detectSilentMastery(map, aiBoundary?.activeTopicHits, aiBoundary?.lapseTopics);
            const rev = this.revision();
            if (hadMap) this.cleanup(false);
            this.notes = nextNotes; this.retiredCount = retiredCount; this.helpedEntries = helpedEntries; this.version = rev;
            if (!map.cards.length) {
                renderMapEmptyState(this, el, status);
                return;
            }
            this.map = map; status?.remove();
            this.build(cam, prevUid, xray, alphaMode, follow, solidifyText, boundaryMode, prevFilters, healthMode, prevMulti);
        } catch (e) {
            if (!el.isConnected || seq !== this.seq) return;
            if (hadMap) { new Notice(t("mapFail", { e: shortErr(e) })); return; }
            this.cleanup(false);
            const msg = el.createDiv({ cls: "cw-map-message", text: t("mapFail", { e: shortErr(e) }) });
            button(msg, null, "retry", () => this.loadMap(true));
        }
    }

    build(cam = null, prevUid = null, xray = false, alphaMode = false, follow = false, solidifyText = "", boundaryMode = false, prevFilters = null, healthMode = false, prevMulti = null) {
        const el = this.contentEl, p = this.plugin;
        this.legendFilter = null;
        this.byUid = new Map(); this.byNoteKey = new Map();
        for (const c of this.map.cards) {
            this.byUid.set(c.uid, c);
            if (c.noteKey && !this.byNoteKey.has(c.noteKey)) this.byNoteKey.set(c.noteKey, c);
            if (c.schedKey && !this.byNoteKey.has(c.schedKey)) this.byNoteKey.set(c.schedKey, c);
        }
        this.map.byUid = this.byUid;

        const head = el.createDiv("cw-map-head");
        setIcon(head.createSpan(), "map");
        head.createEl("strong", { text: t("mapTitle") });
        head.createSpan({ text: t("mapCount", { n: this.map.cards.length - this.map.draftCount }) });
        this.hud = head.createEl("button", { cls: "cw-map-hud", attr: { "aria-label": t("open") } });
        this.hud.onclick = () => p.openView(true);
        this.stats = head.createDiv("cw-map-stats");
        this.themeBtn = button(head, "palette", "mapThemeTip", () => p.toggleUiTheme?.());
        button(head, "refresh-cw", "mapRefresh", () => this.loadMap(true, { keepCamera: true }));

        const bar = el.createDiv("cw-map-toolbar");
        this.search = bar.createEl("input", { type: "search", placeholder: t("mapFind"), attr: { "aria-label": t("mapFind") } });
        this.search.oninput = () => { clearTimeout(this._searchTimer); this._searchTimer = setTimeout(() => this.apply(), 150); };
        this.area = bar.createEl("select", { attr: { "aria-label": t("mapAreas") } });
        this.area.createEl("option", { text: t("mapAreas"), value: "" });
        const curatedCount = this.map.cards.filter(c => c.subject).length;
        if (curatedCount > 0 && curatedCount < this.map.cards.length) this.area.createEl("option", { text: t("mapCurated") + " · " + curatedCount, value: "__subjects__" });
        for (const d of this.map.districts) this.area.createEl("option", { text: d.name + " · " + d.count, value: d.name });
        this.type = bar.createEl("select", { attr: { "aria-label": t("mapTypes") } });
        this.type.onchange = () => this.apply();
        this.createdCtrl = attachMapCreatedFilters(this, bar);
        this.area.onchange = () => {
            this.apply({ keepView: true });
            const val = this.area.value, d = val && val !== "__subjects__" ? this.map.districts.find(x => x.name === val) : null;
            if (val === "__subjects__") this.canvas?.focusBounds(this.map.districts.filter(x => x.cards.some(c => c.subject)));
            else if (d) this.canvas?.focusDistrict(d, false);
            else this.canvas?.reset(true);
            this.mapHud?.syncLocation();
        };
        this.matchNav = attachMapMatchNav(this, bar);
        this.position = this.matchNav.pos;
        this.walkBtn = button(bar, null, "mapWalkScope", () => this.walkCurrentScope(), "cw-map-btn cw-map-walk-btn");
        this.clearBtn = button(bar, "x", "mapClear", () => {
            this.search.value = this.area.value = this.type.value = ""; this.createdFilter = ""; this.legendFilter = null;
            closeMapPopovers(this.sceneEl); renderDraftPreviewBanner(this.sceneEl, null);
            if (this.canvas) { this.canvas.ghostPreview = this.canvas.legendHighlight = this.canvas.activeRulerDays = null; this.canvas._legendXray = this.canvas._legendShallow = false; this.canvas.reset(true); }
            this.apply({ keepView: true }); this.mapHud?.syncLegend();
        });

        const body = el.createDiv("cw-map-body"), scene = this.sceneEl = body.createDiv("cw-map-scene");
        const cv = this.canvas = new PoolMapCanvas(scene, (c, mod) => (this.selectCtrl ? this.selectCtrl.onPick(c, mod) : this.inspect(c)), () => this.mapHud?.syncHover(), d => this.onDistrictFocus(d));
        cv.map = this.map; cv.playMode = p.isPlayMode(); cv.xray = xray; cv.alphaMode = alphaMode;
        cv.follow = follow; cv.boundaryMode = boundaryMode; cv.healthMode = healthMode;
        cv.verifiedBridges = new Set(p.scheduler.local?.state?.bridges || []);
        cv.spotlights = activeSpotlights(p.local?.spotlights, p.tracker.businessDay());
        cv.onFollowChange = on => this.followBtn?.setAttribute("aria-pressed", String(!!on));
        cv.onEmptyClick = name => openEmptySlotPopover(this, scene, name);
        cv.onCourt = (d, _r) => this.onDistrictFocus(d);
        cv.onCameraChange = () => { this.mapHud?.syncCamera(); this.mapNav?.sync(); };
        this.applyTheme();
        if (cam) cv.restoreCamera(cam);
        this.seedTrail();

        const hudStack = this.hudStackEl = scene.createDiv("cw-map-hud-stack");
        const legend = hudStack.createDiv("cw-map-legend");
        legend.createSpan({ text: t(p.scheduler.isLocal() ? "mapHeight" : "mapLocal") });
        this.assetsEl = legend.createSpan();
        this.updateLegend();
        if (this.map.draftCount) {
            legend.createEl("button", { cls: "cw-map-btn", text: t("mapDraft", { n: this.map.draftCount }) }).onclick = () => {
                this.type.value = this.type.value === "inbox_draft" ? "" : "inbox_draft"; this.apply();
            };
        }
        if (!p.mobile && p.scheduler.isLocal() && this.map.legacyCount > 0) {
            legend.createEl("button", { cls: "cw-map-btn cw-map-anki-btn", text: t("mapImportAnki") + ` (${this.map.legacyCount})` }).onclick = () => runImportAnki(this);
        }
        this.mapHud = attachMapHud(this, scene, legend, hudStack);
        this.mapNav = attachMapNav(this, scene);

        this.empty = hudStack.createDiv("cw-map-empty");
        this.empty.hidden = true;
        const tools = scene.createDiv("cw-map-tools");
        tools.createSpan({ cls: "cw-map-tools-hint", text: t(p.mobile ? "mapTouch" : "mapHelp") });
        const lenses = tools.createSpan({ cls: "cw-map-lenses" });
        this.alphaBtn = modeButton(lenses, "sparkles", "mapAlphaView", "mapAlphaShort", () => (cv.invalidate(), cv.alphaMode = !cv.alphaMode));
        this.alphaBtn.setAttribute("aria-pressed", String(cv.alphaMode));
        this.healthBtn = modeButton(lenses, "activity", "mapHealthTip", "mapHealthShort", () => (cv.invalidate(), cv.healthMode = !cv.healthMode));
        this.healthBtn.setAttribute("aria-pressed", String(cv.healthMode));
        this.xrayBtn = modeButton(lenses, "layers", "mapXray", "mapXrayShort", () => {
            cv.xray = !cv.xray; if (cv.xray && !this.map.tutoredCount) new Notice(t("mapXrayEmpty")); cv.invalidate(); return cv.xray;
        });
        this.xrayBtn.setAttribute("aria-pressed", String(cv.xray));
        this.followBtn = modeButton(lenses, "navigation", "mapFollow", "mapFollowShort", () => {
            cv.follow = !cv.follow; if (cv.follow) cv.focusCardClose(this.inspected || cv.activeWalk); return cv.follow;
        });
        this.followBtn.setAttribute("aria-pressed", String(cv.follow));
        this.timeCtrl = attachMapTimeControls(this, scene, lenses);
        attachMapBoundaryControls(this, scene, lenses);
        tools.createSpan({ cls: "cw-map-sep" });
        button(tools, "minus", "mapZoomOut", () => cv.magnify(0.8));
        button(tools, "plus", "mapZoomIn", () => cv.magnify(1.25));
        button(tools, "scan", "mapReset", () => cv.reset(true));
        button(tools, "locate-fixed", "mapCenter", () => {
            const target = this.inspected || cv.activeWalk;
            if (!target) return;
            if (cv.zoom < 2.2) cv.focusCardClose(target); else cv.focus(target);
        });
        this.guideBtn = button(tools, "help-circle", "mapGuide", () => this.toggleGuide());
        this.guideBtn.setAttribute("aria-pressed", "false");
        this.inspectorEl = scene.createDiv("cw-map-inspector"); this.inspectorEl.hidden = true;
        this.guideEl = scene.createDiv("cw-map-guide"); this.guideEl.hidden = true;
        this.selectCtrl = attachMapSelection(this, scene);

        this.updateStats();
        if (prevFilters) {
            if (this.search) this.search.value = prevFilters.q;
            if (this.area && [...this.area.options].some((o) => o.value === prevFilters.area)) this.area.value = prevFilters.area;
            if (this.type && [...this.type.options].some((o) => o.value === prevFilters.type)) this.type.value = prevFilters.type;
            this.createdFilter = prevFilters.created || "";
        }
        this.apply({ keepView: true });

        const walkView = p.views()[0], st = walkView?.selected?.cwState?.st;
        if (st?.it) this.onWalkEvent({ type: "select", it: st.it, st, flow: walkView.flow }, { initial: true });
        if (solidifyText) {
            const headLine = splitLines(solidifyText)[0].trim();
            const hit = this.map.cards.find(x => !x.draft && x.it.text.trim().startsWith(headLine));
            if (hit) {
                if (p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: hit, kind: "solidify", from: 0, label: t("promoteFloat") });
                cv.focus(hit, false);
            }
        }
        if (prevMulti?.length) this.selectCtrl?.restore(prevMulti);
        else if (prevUid && this.byUid.has(prevUid)) this.inspect(this.byUid.get(prevUid));
        this.updateHud();
    }

    applyTheme() { applyMapTheme(this); }

    seedTrail() { seedMapTrail(this); }

    resolveCard(it) {
        if (!it) return null;
        return this.byUid?.get(itemUid(it)) || this.byNoteKey?.get(this.plugin.scheduler.noteKey(it)) || null;
    }

    toggleGuide(force = this.guideEl?.hidden) {
        if (!this.guideEl) return;
        const open = Boolean(force);
        this.guideEl.hidden = !open;
        this.guideBtn?.setAttribute("aria-pressed", String(open));
        if (open) { closeMapPopovers(this.sceneEl); this.mapHud?.closeLegend(); if (this.inspected) this.inspect(null); renderMapGuide(this.guideEl, () => this.toggleGuide(false)); }
    }

    refreshInspector() {
        if (this.inspected && this.inspectorEl) renderMapInspector(this, this.inspectorEl, this.inspected);
    }

    inspect(c) {
        closeMapPopovers(this.sceneEl);
        if (c && this.multiSelected?.length) this.selectCtrl?.clear(false);
        if (c && this.guideEl && !this.guideEl.hidden) this.toggleGuide(false);
        this.inspected = c || null;
        this.inspectFull = false;
        if (this.canvas) {
            this.canvas.ghostPreview = this.canvas.bridgeFocus = null;
            this.canvas.selected = c || this.canvas.activeWalk || null;
            this.canvas.invalidate();
        }
        this.mapHud?.syncHover();
        renderDraftPreviewBanner(this.sceneEl, null);
        renderMapInspector(this, this.inspectorEl, this.inspected);
        this.createdCtrl?.sync();
        this.matchNav?.sync();
    }

    walkCurrentScope() {
        const intent = buildMapWalkIntent(this);
        if (intent) this.plugin.walkFromMap(intent);
    }

    onDistrictFocus(d) {
        if (this.area) this.area.value = d ? d.name : "";
        this.apply({ keepView: true });
        this.mapHud?.syncLocation();
        if (d && this.canvas?.boundaryMode && (d.boundaryZone === "cliff" || d.boundaryZone === "novice_cliff") && this.sceneEl) {
            openCliffWatchtowerPopover(this, this.sceneEl, d);
        }
    }

    updateHud() {
        if (!this.hud) return;
        const p = this.plugin, done = p.tracker.goalDone(), goal = p.tracker.goalTarget();
        const parts = [t(done >= goal ? "goalMet" : "goal", { done, goal })];
        if (p.isPlayMode() && this.flowCount >= 2) parts.push(`✦ ${this.flowCount}`);
        if (this.canvas?.trail?.length) parts.push(t("mapTrailCount", { n: this.canvas.trail.length }));
        this.hud.setText(parts.join(" · "));
        this.hud.toggleClass("is-met", done >= goal);
        this.hud.setAttr?.("data-flow", p.isPlayMode() ? String(flowTier(this.flowCount)) : "0");
    }

    updateLegend() {
        if (!this.assetsEl?.isConnected || !this.map) return;
        const assets = [this.map.helpedTotal ? t("mapAssetsHelped", { n: this.map.helpedTotal }) : "", this.map.tutoredCount ? t("mapAssetsTutored", { n: this.map.tutoredCount }) : "",
            this.retiredCount ? t("mapRenewed", { n: this.retiredCount }) : ""].filter(Boolean);
        this.assetsEl.setText(assets.join(" · "));
        this.assetsEl.hidden = !assets.length;
    }

    updateStats() {
        const { cards, active, missing, empty, uncategorized } = this.map;
        this.stats.empty();
        const tests = buildMapFilterTests(this);
        this.tests = tests;
        this.createdTests = buildMapCreatedTests(this.plugin?.tracker?.businessDay?.() || "");
        const testEntries = Object.entries(tests), createdEntries = Object.entries(this.createdTests);
        const counts = Object.fromEntries(testEntries.map(([id]) => [id, 0]));
        const createdCounts = Object.fromEntries(createdEntries.map(([id]) => [id, 0]));
        for (const c of cards) {
            for (const [id, fn] of testEntries) if (fn(c)) counts[id]++;
            for (const [id, fn] of createdEntries) if (fn(c)) createdCounts[id]++;
        }
        this.createdCtrl?.sync(createdCounts);
        const prev = this.type.value;
        this.type.empty();
        this.type.createEl("option", { text: t("mapTypes"), value: "" });
        for (const id of Object.keys(tests)) {
            this.type.createEl("option", { value: id, text: t(categories[id] || id) + " · " + counts[id] });
        }
        this.type.value = prev;
        const rate = (p0 => p0 > 0 && p0 < 0.1 ? "<0.1%" : p0.toFixed(1) + "%")(100 * active / Math.max(1, cards.length - (this.map.draftCount || 0)));
        for (const [key, n, id] of [["mapRate", active, "active_fsrs"], ["mapMissing", missing, "mapMissing"],
            ["mapUnsorted", uncategorized, "mapUnsorted"], ["mapEmpty", empty.length]]) {
            const b = this.stats.createEl("button", { cls: "cw-map-stat" });
            b.createEl("b", { text: String(n) + (id === "active_fsrs" ? " · " + rate : "") });
            b.createSpan({ text: t(key) });
            if (id) b.dataset.filter = id;
            b.onclick = () => {
                if (id) { this.type.value = this.type.value === id ? "" : id; this.apply(); }
                else this.empty.hidden = !this.empty.hidden;
            };
        }
        renderEmptySlotBar(this, this.empty, empty);
        this.mapHud?.syncLegend?.();
        this.mapHud?.syncMissions?.();
    }

    apply({ keepView = false } = {}) {
        const q = this.search.value.trim().toLowerCase(), area = this.area.value, test = this.tests[this.type.value], createdTest = this.createdTests?.[this.createdFilter], lf = this.legendFilter;
        const cv = this.canvas;
        this.matches = this.map.cards.filter(c => (!area || (area === "__subjects__" ? !!c.subject : c.district === area)) && (!test || test(c)) && (!createdTest || createdTest(c)) &&
            (!lf || lf.test(c, cv?.metricOf ? cv.metricOf(c) : c)) &&
            (!q || (c._search ??= [c.it.text, c.it.file.path, ...c.links].join(" ").toLowerCase()).includes(q)));
        for (const b of this.stats.querySelectorAll("[data-filter]")) b.setAttribute("aria-pressed", String(b.dataset.filter === this.type.value));
        const hasFilter = !!(q || area || this.type.value || this.createdFilter || lf);
        cv.filter = this.matches.length === this.map.cards.length ? null : new Set(this.matches);
        cv.filteredDistricts = cv.filter ? new Set(this.matches.map(c => c.districtObj).filter(Boolean)) : null;
        cv.shallowHighlight = this.type.value === "mapShallowTower" || !!lf?.shallow;
        cv.activeRulerDays = lf?.rulerDays ?? null;
        cv._legendXray = !!lf?.xray;
        cv._legendShallow = !!lf?.shallow;
        this.createdCtrl?.sync();
        this.matchNav?.sync();
        this.mapHud?.syncLocation?.();
        this.mapNav?.sync?.();
        this.clearBtn.disabled = !hasFilter;
        this.walkBtn.disabled = this.matches.length === 0;
        if (!keepView && hasFilter && this.matches.length) cv.focus(this.matches[0], false);
        cv.invalidate();
    }

    syncCard(c) { recomputeMapStats(this.map); updateCardTopology(this.map, c); this.version = this.revision(); }

    onWalkEvent(evt, opts = {}) {
        if (!this.map || !this.canvas || !evt) return;
        const p = this.plugin, cv = this.canvas;
        const hidden = typeof this.containerEl?.isShown === "function" && !this.containerEl.isShown();
        if (hidden) {
            if (evt.type === "uncard" || evt.type === "inboxChanged" || evt.type === "answer" || evt.type === "burn" || evt.type === "helped" || evt.type === "tutor") this._staleReload = true;
            return;
        }
        if (evt.type === "playMode") { cv.playMode = !!evt.on; this.updateHud(); cv.invalidate(); return; }
        if (evt.type === "goalMet") {
            if (p.isPlayMode() && p.settings.fxAnim && !reducedMotion()) { cv.goalCelebrate = { start: cv.win.performance.now() }; cv.invalidate(); }
            this.updateHud(); return;
        }
        if (evt.type === "bridgesUpdated") {
            cv.verifiedBridges = new Set(p.scheduler.local?.state?.bridges || []);
            const c0 = evt.cards?.[0] ? this.resolveCard(evt.cards[0]) : null;
            if (c0 && p.settings.fxAnim && !reducedMotion()) { cv.addPulse({ card: c0, kind: "bridge", label: t("mapBridgeVerifiedPulse") }); cv.focus(c0, false); }
            this.mapHud?.syncMissions?.(); cv.invalidate(); return;
        }
        if (evt.type === "uncard" || evt.type === "inboxChanged") { this.loadMap(true, { keepCamera: true }); return; }
        if (evt.type === "previewDraft") {
            const pl = evt.preview ? resolveDraftPlacement(evt.preview, this.map, p.subjects?.list?.() || []) : null;
            const exactCard = (pl?.mode === "draft" || pl?.mode === "lapse") ? pl.card : null;
            cv.ghostPreview = pl && !exactCard ? pl : null;
            if (exactCard) cv.selected = exactCard;
            if (pl) { const t0 = exactCard || pl; if (cv.follow) cv.focusCardClose(t0); else cv.focus(t0, false); }
            if (pl?.mode === "lapse" && exactCard && p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: exactCard, kind: "checkin" });
            if (this.sceneEl) renderDraftPreviewBanner(this.sceneEl, pl);
            cv.invalidate(); return;
        }
        if (evt.type === "hint") { const nh = evt.ease ?? null; if (cv.hint !== nh) { cv.hint = nh; cv.invalidate(); } return; }

        if (evt.type === "select") {
            const passive = opts.initial || evt.reason === "refill" || evt.reason === "reveal";
            cv.ghostPreview = null;
            if (this.sceneEl) renderDraftPreviewBanner(this.sceneEl, null);
            this.flowCount = evt.flow?.count || 0;
            cv.flowTier = p.isPlayMode() ? flowTier(this.flowCount) : 0;
            const c = evt.it ? this.resolveCard(evt.it) : null;
            cv.activeWalk = c;
            if (!passive && this.inspected) this.inspect(null);
            else if (!this.inspected) cv.selected = c;
            if (c && p.scheduler.isLocal() && evt.st?.revealed && !evt.st?.answered && evt.st?.reviewable && evt.st?.card) {
                const card = evt.st.card, now = Date.now();
                const grades = p.settings.simpleRating ? [1, 3] : [1, 2, 3, 4];
                const fsrsOpts = p.scheduler.local.fsrsOpts(now, card.cardId, card.reps, false, card._subject);
                cv.predictions = Object.fromEntries(grades.map(g => {
                    const next = reviewCard(card, g, now, fsrsOpts).card;
                    const labelKey = p.settings.simpleRating ? (g === 1 ? "simpleAgain" : "simpleGood") : "ease" + g;
                    const ivl = next.q === 2 ? (next.ivl || next.s) : Math.max(0.01, (next.due - now) / DAY_MS);
                    return [g, { h: pillarHeight(next), ivl, label: t(labelKey) }];
                }));
            } else cv.predictions = null;
            cv.hint = null;
            if (c && !passive) { if (cv.follow) cv.focusCardClose(c); else cv.focus(c, false); }
            this.updateHud();
            cv.invalidate();
            return;
        }

        const c = evt.it ? this.resolveCard(evt.it) : null;
        if (!c) return;
        if (evt.type === "answer") {
            this.flowCount = evt.flow?.count || 0;
            cv.flowTier = p.isPlayMode() ? flowTier(this.flowCount) : 0;
            const oldHeight = c.solid, key = p.scheduler.noteKey(c.it);
            if (p.scheduler.isLocal() && (evt.undone || evt.card?.cardId)) {
                const rawRecs = p.scheduler.local.subCardsOf(c.it).map(sc => p.scheduler.local.state.cards[sc.cardId]);
                if (evt.undone || rawRecs.some(r => r?.reps)) { applyCardMetrics(c, rawRecs, Date.now()); this.syncCard(c); }
            }
            cv.predictions = cv.hint = null;
            if (evt.undone) {
                if (key) this.notes?.open.add(key);
                if (cv.trail.at(-1) === c) cv.trail.pop();
            } else {
                this.notes?.open.delete(key); this.notes?.due.delete(key);
                if (cv.trail.at(-1) !== c) cv.trail.push(c);
                if (p.settings.fxAnim && !reducedMotion()) {
                    if (p.isPlayMode() && evt.stageHit?.major) cv.addPulse({ card: c, kind: "milestone", from: oldHeight, label: `${stageLabel(evt.stageHit.from.id)} → ${stageLabel(evt.stageHit.to.id)}` });
                    else if (p.isPlayMode() && (evt.rescued || evt.ghostCleared)) cv.addPulse({ card: c, kind: "rescue", from: oldHeight, label: t(evt.ghostCleared ? "ghostClearedFloat" : "rescuedFloat") });
                    else cv.addPulse({ card: c, kind: evt.ease >= 3 ? "grow" : "checkin", from: oldHeight });
                }
            }
            this.updateLegend?.(); this.updateStats(); this.apply({ keepView: true }); this.updateHud();
        } else if (evt.type === "burn") {
            const key = p.scheduler.noteKey(c.it);
            if (evt.undone) {
                if (p.scheduler.isLocal()) applyCardMetrics(c, p.scheduler.local.subCardsOf(c.it).map(sc => p.scheduler.local.state.cards[sc.cardId]), Date.now());
                else {
                    c.burned = false;
                    c.stage = c.record?.reps > 0 ? stageOf(c.record.ivl || c.record.s, 2).id : 0;
                    c.shortTerm = c.height > PILLAR_BASE_HEIGHT && ((c.record?.s || 0) < 7 || (c.record?.reps || 0) <= 2);
                }
                this.notes?.open.add(key);
            } else {
                c.burned = true; c.shortTerm = false; c.stage = 4;
                this.notes?.open.delete(key); this.notes?.due.delete(key);
                if (p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: c, kind: "burn", label: t("burnFloat") });
            }
            this.syncCard(c); this.updateStats(); this.apply({ keepView: true }); this.updateHud();
        } else if (evt.type === "helped") {
            c.helped = Math.max(0, (c.helped || 0) + (evt.delta || 1));
            this.syncCard(c); this.updateLegend?.(); this.updateStats(); this.apply({ keepView: true });
            if ((evt.delta || 1) > 0 && p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: c, kind: "star", label: "★" });
        } else if (evt.type === "tutor") {
            const oldDepth = c.depth || 0;
            c.tutorCount = Math.max(0, Number(evt.count) || 0);
            c.depth = tutorFoundationDepth(c.tutorCount);
            this.syncCard(c); this.updateLegend?.(); this.updateStats();
            if ((evt.delta ?? 1) > 0 && p.settings.fxAnim && !reducedMotion()) {
                cv.addPulse({ card: c, kind: "dig", fromDepth: oldDepth, label: t("mapTutorDepth", { n: c.tutorCount }) });
                if (cv.follow) cv.focusCardClose(c); else cv.focus(c, false);
            }
        }
        if (this.inspected === c) renderMapInspector(this, this.inspectorEl, c);
        cv.invalidate();
    }
}
