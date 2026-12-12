import { ItemView, Notice, setIcon } from "obsidian";
import { readHelpedEntries, readRetiredCount } from "./alpha-log.js";
import { reducedMotion } from "./dom.js";
import { DAY_MS, reviewCard } from "./fsrs.js";
import { flowTier, stageOf } from "./gamify.js";
import { stageLabel } from "./gamify-ui.js";
import { t } from "./i18n.js";
import { PILLAR_BASE_HEIGHT, applyCardMetrics, auditPool, categories, pillarHeight, recomputeMapStats, tutorFoundationDepth } from "./pool-audit.js";
import { PoolMapCanvas } from "./pool-map-canvas.js";
import { renderMapGuide, renderMapInspector, runImportAnki, summarizeMapPool } from "./pool-map-inspector.js";
import { shortErr, split } from "./utils.js";

export const MAP_VIEW = "card-walk-map";

function button(parent, icon, key, action, cls = "cw-map-btn") {
    const b = parent.createEl("button", { cls, attr: { "aria-label": t(key) } });
    if (icon) setIcon(b, icon);
    else b.setText(t(key));
    b.onclick = action;
    return b;
}

function modeButton(parent, icon, tipKey, labelKey, onToggle) {
    const b = parent.createEl("button", { cls: "cw-map-btn cw-map-mode", attr: { "aria-label": t(tipKey) } });
    setIcon(b, icon);
    b.createSpan({ text: t(labelKey) });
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
        this.registerDomEvent(this.contentEl.ownerDocument, "keydown", e => {
            if (e.key !== "Escape" || this.app.workspace.getActiveViewOfType(PoolMapView) !== this) return;
            if (this.guideEl && !this.guideEl.hidden) { e.preventDefault(); this.toggleGuide(false); }
            else if (this.inspected) { e.preventDefault(); this.inspect(null); }
        });
        this.registerEvent(this.app.workspace.on("css-change", () => this.canvas?.invalidate()));
        this.registerEvent(this.app.workspace.on("active-leaf-change", leaf => {
            if (leaf === this.leaf && this.map && this.version !== this.revision()) this.loadMap(false, { keepCamera: true });
        }));
        await this.loadMap();
    }

    revision() {
        const p = this.plugin;
        return [p.settings.schedulerMode, p.scheduler.local.state.updatedAt || 0, p.poolService?.cache?.at || 0, p.settings.subjects, p.settings.boostLinks, p.settings.inboxFolder].join("|");
    }

    cleanup() {
        this.seq++; this.canvas?.dispose();
        if (this.inspectMd) this.removeChild(this.inspectMd);
        this.canvas = this.map = this.inspected = this.inspectMd = this.guideEl = this.guideBtn = this.assetsEl = this.byUid = this.byNoteKey = null;
        this.contentEl.empty();
    }

    async onClose() {
        this.cleanup();
        this.plugin.viewClosed();
    }

    async loadMap(force = false, { keepCamera = false, solidifyText = "" } = {}) {
        const cam = keepCamera ? this.canvas?.saveCamera() : null;
        const xray = keepCamera ? !!this.canvas?.xray : false, alphaMode = keepCamera ? !!this.canvas?.alphaMode : false;
        const follow = keepCamera ? !!this.canvas?.follow : false;
        const prevUid = keepCamera ? this.inspected?.uid : null;
        this.cleanup();
        const p = this.plugin, el = this.contentEl, seq = this.seq;
        el.addClass("cw-map");
        const status = el.createDiv({ cls: "cw-map-message", text: t("mapScan") });
        try {
            if (force) p.poolService.cache = null;
            const [pool, helpedEntries, retiredCount] = await Promise.all([p.poolService.walk(), readHelpedEntries(p), readRetiredCount(p)]);
            if (seq !== this.seq) return;
            const notes = p.scheduler.enabled ? await p.scheduler.openNotes(pool).catch(() => null) : null;
            if (seq !== this.seq) return;
            this.notes = notes && { ...notes, open: new Set(notes.open), due: new Set(notes.due) };
            this.retiredCount = retiredCount;
            const map = auditPool(summarizeMapPool(p, pool, helpedEntries), split(p.settings.boostLinks), Date.now(), p.subjects.list().map(s => s.name));
            this.version = this.revision();
            if (!map.cards.length) {
                status.setText(t("emptyAll"));
                button(status, "refresh-cw", "mapRefresh", () => this.loadMap(true));
                return;
            }
            this.map = map;
            status.remove();
            this.build(cam, prevUid, xray, alphaMode, follow, solidifyText);
        } catch (e) {
            if (!el.isConnected || seq !== this.seq) return;
            this.cleanup();
            const msg = el.createDiv({ cls: "cw-map-message", text: t("mapFail", { e: shortErr(e) }) });
            button(msg, null, "retry", () => this.loadMap(true));
        }
    }

    build(cam = null, prevUid = null, xray = false, alphaMode = false, follow = false, solidifyText = "") {
        const el = this.contentEl, p = this.plugin;
        this.byUid = new Map();
        this.byNoteKey = new Map();
        for (const c of this.map.cards) {
            this.byUid.set(c.uid, c);
            if (c.noteKey && !this.byNoteKey.has(c.noteKey)) this.byNoteKey.set(c.noteKey, c);
            if (c.schedKey && !this.byNoteKey.has(c.schedKey)) this.byNoteKey.set(c.schedKey, c);
        }

        const head = el.createDiv("cw-map-head");
        setIcon(head.createSpan(), "map");
        head.createEl("strong", { text: t("mapTitle") });
        head.createSpan({ text: t("mapCount", { n: this.map.cards.length - this.map.draftCount }) });
        this.hud = head.createEl("button", { cls: "cw-map-hud", attr: { "aria-label": t("open") } });
        this.hud.onclick = () => p.openView(true);
        this.stats = head.createDiv("cw-map-stats");
        button(head, "refresh-cw", "mapRefresh", () => this.loadMap(true, { keepCamera: true }));

        const bar = el.createDiv("cw-map-toolbar");
        this.search = bar.createEl("input", { type: "search", placeholder: t("mapFind"), attr: { "aria-label": t("mapFind") } });
        this.search.oninput = () => this.apply();
        this.area = bar.createEl("select", { attr: { "aria-label": t("mapAreas") } });
        this.area.createEl("option", { text: t("mapAreas"), value: "" });
        const curatedCount = this.map.cards.filter(c => c.subject).length;
        if (curatedCount > 0 && curatedCount < this.map.cards.length) {
            this.area.createEl("option", { text: t("mapCurated") + " · " + curatedCount, value: "__subjects__" });
        }
        for (const d of this.map.districts) this.area.createEl("option", { text: d.name + " · " + d.count, value: d.name });
        this.type = bar.createEl("select", { attr: { "aria-label": t("mapTypes") } });
        this.type.onchange = () => this.apply();
        this.area.onchange = () => {
            this.apply({ keepView: true });
            const val = this.area.value, d = val && val !== "__subjects__" ? this.map.districts.find(x => x.name === val) : null;
            if (val === "__subjects__") this.canvas?.focusBounds(this.map.districts.filter(x => x.cards.some(c => c.subject)));
            else if (d) this.canvas?.focusDistrict(d, false);
            else this.canvas?.reset();
        };
        this.position = bar.createSpan({ cls: "cw-map-pos" });
        this.walkBtn = button(bar, null, "mapWalkScope", () => this.walkCurrentScope(), "cw-map-btn cw-map-walk-btn");
        this.clearBtn = button(bar, "x", "mapClear", () => {
            this.search.value = this.area.value = this.type.value = "";
            this.apply({ keepView: true });
            if (this.canvas) { this.canvas.focusedDistrict = null; this.canvas.reset(); }
        });

        const body = el.createDiv("cw-map-body"), scene = body.createDiv("cw-map-scene");
        const cv = this.canvas = new PoolMapCanvas(scene, c => this.inspect(c), null, d => this.onDistrictFocus(d));
        cv.map = this.map;
        cv.playMode = p.isPlayMode();
        cv.xray = xray;
        cv.alphaMode = alphaMode;
        cv.follow = follow;
        cv.onFollowChange = on => this.followBtn?.setAttribute("aria-pressed", String(!!on));
        cv.onEmptyClick = name => { this.empty.hidden = false; new Notice(t("mapEmptySlot") + " · " + name); };
        if (cam) cv.restoreCamera(cam);
        this.seedTrail();

        const legend = scene.createDiv("cw-map-legend");
        legend.createSpan({ text: t(p.scheduler.isLocal() ? "mapHeight" : "mapLocal") });
        this.assetsEl = legend.createSpan();
        this.updateLegend();
        if (this.map.draftCount) {
            const dBtn = legend.createEl("button", { cls: "cw-map-btn", text: t("mapDraft", { n: this.map.draftCount }) });
            dBtn.onclick = () => {
                this.type.value = this.type.value === "inbox_draft" ? "" : "inbox_draft";
                this.apply();
            };
        }
        if (!p.mobile && p.scheduler.isLocal() && this.map.legacyCount > 0) {
            const imp = legend.createEl("button", {
                cls: "cw-map-btn cw-map-anki-btn",
                text: t("mapImportAnki") + ` (${this.map.legacyCount})`,
            });
            imp.onclick = () => runImportAnki(this);
        }

        this.empty = scene.createDiv("cw-map-empty");
        this.empty.hidden = true;
        const tools = scene.createDiv("cw-map-tools");
        tools.createSpan({ text: t(p.mobile ? "mapTouch" : "mapHelp") });
        this.alphaBtn = modeButton(tools, "sparkles", "mapAlphaView", "mapAlphaShort", () => (cv.invalidate(), cv.alphaMode = !cv.alphaMode));
        this.alphaBtn.setAttribute("aria-pressed", String(cv.alphaMode));
        this.xrayBtn = modeButton(tools, "layers", "mapXray", "mapXrayShort", () => {
            cv.xray = !cv.xray;
            if (cv.xray && !this.map.tutoredCount) new Notice(t("mapXrayEmpty"));
            cv.invalidate();
            return cv.xray;
        });
        this.xrayBtn.setAttribute("aria-pressed", String(cv.xray));
        this.followBtn = modeButton(tools, "navigation", "mapFollow", "mapFollowShort", () => {
            cv.follow = !cv.follow;
            if (cv.follow) cv.focusCardClose(this.inspected || cv.activeWalk);
            return cv.follow;
        });
        this.followBtn.setAttribute("aria-pressed", String(cv.follow));
        button(tools, "minus", "mapZoomOut", () => cv.magnify(0.8));
        button(tools, "plus", "mapZoomIn", () => cv.magnify(1.25));
        button(tools, "scan", "mapReset", () => cv.reset());
        button(tools, "locate-fixed", "mapCenter", () => {
            const target = this.inspected || cv.activeWalk;
            if (!target) return;
            if (cv.zoom < 2.2) cv.focusCardClose(target); else cv.focus(target);
        });
        this.guideBtn = button(tools, "help-circle", "mapGuide", () => this.toggleGuide());
        this.guideBtn.setAttribute("aria-pressed", "false");
        this.inspectorEl = scene.createDiv("cw-map-inspector");
        this.inspectorEl.hidden = true;
        this.guideEl = scene.createDiv("cw-map-guide");
        this.guideEl.hidden = true;

        this.updateStats();
        this.apply({ keepView: true });

        const walkView = p.views()[0], st = walkView?.selected?.cwState?.st;
        if (st?.it) this.onWalkEvent({ type: "select", it: st.it, st, flow: walkView.flow }, { initial: true });
        if (solidifyText) {
            const headLine = solidifyText.split("\n")[0].trim();
            const hit = this.map.cards.find(x => !x.draft && x.it.text.trim().startsWith(headLine));
            if (hit) {
                if (p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: hit, kind: "solidify", from: 0, label: t("promoteFloat") });
                cv.focus(hit, false);
            }
        }
        if (prevUid && this.byUid.has(prevUid)) this.inspect(this.byUid.get(prevUid));
        this.updateHud();
    }

    seedTrail() {
        const p = this.plugin, cv = this.canvas;
        if (!cv || !p.scheduler.isLocal()) return;
        const today = p.tracker.businessDay();
        for (const row of p.scheduler.local.state.revlog || []) {
            if (!Array.isArray(row) || row.length < 2 || p.tracker.businessDay(row[0]) !== today) continue;
            const cid = String(row[1] || ""), idx = cid.lastIndexOf(":");
            const c = this.byNoteKey?.get(idx > 0 ? cid.slice(0, idx) : cid);
            if (c && cv.trail.at(-1) !== c) cv.trail.push(c);
        }
    }

    resolveCard(it) {
        if (!it) return null;
        return this.byUid?.get(`${it.file.path}#${it.line}`) || this.byNoteKey?.get(this.plugin.scheduler.noteKey(it)) || null;
    }

    toggleGuide(force = this.guideEl?.hidden) {
        if (!this.guideEl) return;
        const open = Boolean(force);
        this.guideEl.hidden = !open;
        this.guideBtn?.setAttribute("aria-pressed", String(open));
        if (open) { if (this.inspected) this.inspect(null); renderMapGuide(this.guideEl, () => this.toggleGuide(false)); }
    }

    inspect(c) {
        if (c && this.guideEl && !this.guideEl.hidden) this.toggleGuide(false);
        this.inspected = c || null;
        this.inspectFull = false;
        if (this.canvas) {
            this.canvas.selected = c || this.canvas.activeWalk || null;
            this.canvas.invalidate();
        }
        renderMapInspector(this, this.inspectorEl, this.inspected);
    }

    walkCurrentScope() {
        if (!this.matches?.length) return;
        const formal = this.matches.filter(c => !c.draft);
        if (!formal.length && this.matches[0]?.draft) {
            this.plugin.walkFromMap({ inboxDraft: this.matches[0].draft });
            return;
        }
        const parts = [this.area.value === "__subjects__" ? t("mapCurated") : this.area.value,
            this.type.value ? t(categories[this.type.value] || this.type.value) : "", this.search.value.trim()].filter(Boolean);
        this.plugin.walkFromMap({ scope: { label: parts.join(" · ") || t("mapTitle"), keys: new Set(formal.map(c => c.uid)) } });
    }

    onDistrictFocus(d) {
        if (this.area) this.area.value = d ? d.name : "";
        this.apply({ keepView: true });
    }

    updateHud() {
        if (!this.hud) return;
        const p = this.plugin, done = p.tracker.goalDone(), goal = p.tracker.goalTarget();
        const parts = [t(done >= goal ? "goalMet" : "goal", { done, goal })];
        if (p.isPlayMode() && this.flowCount >= 2) parts.push(`✦ ${this.flowCount}`);
        if (this.canvas?.trail?.length) parts.push(t("mapTrailCount", { n: this.canvas.trail.length }));
        this.hud.setText(parts.join(" · "));
        this.hud.toggleClass("is-met", done >= goal);
    }

    updateLegend() {
        if (!this.assetsEl?.isConnected || !this.map) return;
        const assets = [this.map.helpedTotal ? `★ ${this.map.helpedTotal}` : "", this.map.tutoredCount ? `↓ ${this.map.tutoredCount}` : "",
            this.retiredCount ? t("mapRenewed", { n: this.retiredCount }) : ""].filter(Boolean);
        this.assetsEl.setText(assets.join(" · "));
        this.assetsEl.hidden = !assets.length;
    }

    updateStats() {
        const { cards, active, missing, empty, uncategorized } = this.map;
        this.stats.empty();
        const tests = {
            ...Object.fromEntries(Object.keys(categories).map(id => [id, c => c.category === id])),
            mapMissing: c => !c.draft && !c.links.length, mapUnsorted: c => !c.draft && c.links.length && !c.subject,
            "mapDuplicates": c => !c.draft && !!c.duplicate,
            "mapDue": c => !c.draft && this.notes?.open.has(this.plugin.scheduler.noteKey(c.it)),
        };
        this.tests = tests;
        const counts = Object.fromEntries(Object.keys(tests).map(id => [id, 0]));
        for (const c of cards) {
            for (const [id, fn] of Object.entries(tests)) if (fn(c)) counts[id]++;
        }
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
        this.empty.setText(t("mapEmpty") + " · " + (empty.join("、") || "0"));
    }

    apply({ keepView = false } = {}) {
        const q = this.search.value.trim().toLowerCase(), area = this.area.value, test = this.tests[this.type.value];
        this.matches = this.map.cards.filter(c => (!area || (area === "__subjects__" ? !!c.subject : c.district === area)) && (!test || test(c)) &&
            (!q || (c._search ??= [c.it.text, c.it.file.path, ...c.links].join(" ").toLowerCase()).includes(q)));
        for (const b of this.stats.querySelectorAll("[data-filter]")) b.setAttribute("aria-pressed", String(b.dataset.filter === this.type.value));
        const cv = this.canvas, hasFilter = !!(q || area || this.type.value);
        cv.filter = this.matches.length === this.map.cards.length ? null : new Set(this.matches);
        cv.filteredDistricts = cv.filter ? new Set(this.matches.map(c => c.districtObj).filter(Boolean)) : null;
        this.position.setText(this.matches.length + " / " + this.map.cards.length);
        this.clearBtn.disabled = !hasFilter;
        this.walkBtn.disabled = this.matches.length === 0;
        if (!keepView && hasFilter && this.matches.length) cv.focus(this.matches[0], false);
        cv.invalidate();
    }

    onWalkEvent(evt, opts = {}) {
        if (!this.map || !this.canvas || !evt) return;
        const p = this.plugin, cv = this.canvas;
        if (evt.type === "playMode") { cv.playMode = !!evt.on; this.updateHud(); cv.invalidate(); return; }
        if (evt.type === "goalMet") {
            if (p.isPlayMode() && p.settings.fxAnim && !reducedMotion()) { cv.goalCelebrate = { start: cv.win.performance.now() }; cv.invalidate(); }
            this.updateHud(); return;
        }
        if (evt.type === "uncard" || evt.type === "inboxChanged") { this.loadMap(true, { keepCamera: true }); return; }
        if (evt.type === "hint") { cv.hint = evt.ease ?? null; cv.invalidate(); return; }

        if (evt.type === "select") {
            const passive = opts.initial || evt.reason === "refill" || evt.reason === "reveal";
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
            const oldHeight = c.solid;
            if (p.scheduler.isLocal() && evt.card?.cardId) {
                const rawRecs = p.scheduler.local.subCardsOf(c.it).map(sc => p.scheduler.local.state.cards[sc.cardId]);
                if (rawRecs.some(r => r?.reps)) { applyCardMetrics(c, rawRecs, Date.now()); recomputeMapStats(this.map); this.version = this.revision(); }
            }
            const key = p.scheduler.noteKey(c.it);
            this.notes?.open.delete(key); this.notes?.due.delete(key);
            cv.predictions = cv.hint = null;
            if (cv.trail.at(-1) !== c) cv.trail.push(c);
            if (p.settings.fxAnim && !reducedMotion()) {
                if (p.isPlayMode() && evt.stageHit?.major) cv.addPulse({ card: c, kind: "milestone", from: oldHeight, label: `${stageLabel(evt.stageHit.from.id)} → ${stageLabel(evt.stageHit.to.id)}` });
                else if (p.isPlayMode() && (evt.rescued || evt.ghostCleared)) cv.addPulse({ card: c, kind: "rescue", from: oldHeight, label: t(evt.ghostCleared ? "ghostClearedFloat" : "rescuedFloat") });
                else cv.addPulse({ card: c, kind: evt.ease >= 3 ? "grow" : "checkin", from: oldHeight });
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
            recomputeMapStats(this.map); this.version = this.revision(); this.updateStats(); this.apply({ keepView: true }); this.updateHud();
        } else if (evt.type === "helped") {
            c.helped = Math.max(0, (c.helped || 0) + (evt.delta || 1));
            recomputeMapStats(this.map); this.version = this.revision(); this.updateLegend?.(); this.updateStats(); this.apply({ keepView: true });
            if ((evt.delta || 1) > 0 && p.settings.fxAnim && !reducedMotion()) cv.addPulse({ card: c, kind: "star", label: "★" });
        } else if (evt.type === "tutor") {
            const oldDepth = c.depth || 0;
            c.tutorCount = Math.max(0, Number(evt.count) || 0);
            c.depth = tutorFoundationDepth(c.tutorCount);
            recomputeMapStats(this.map); this.version = this.revision(); this.updateLegend?.(); this.updateStats();
            if ((evt.delta ?? 1) > 0 && p.settings.fxAnim && !reducedMotion()) {
                cv.addPulse({ card: c, kind: "dig", fromDepth: oldDepth, label: t("mapTutorDepth", { n: c.tutorCount }) });
                if (cv.follow) cv.focusCardClose(c); else cv.focus(c, false);
            }
        }
        if (this.inspected === c) renderMapInspector(this, this.inspectorEl, c);
        cv.invalidate();
    }
}
