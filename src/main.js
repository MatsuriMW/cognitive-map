import * as obsidian from "obsidian";
import { Notice, Platform, Plugin, moment } from "obsidian";
import { invalidateAlphaCache } from "./alpha-log.js";
import { DAY_PLAY_DAYS, DEFAULTS, VIEW } from "./constants.js";
import { deltaKey } from "./delta.js";
import { initI18n, lang, t } from "./i18n.js";
import { AnkiClient, hasAnkiVaultHint, shouldProbeAnki } from "./anki.js";
import { SubjectIndex } from "./subjects.js";
import { CardPool } from "./pool.js";
import { ReviewTracker, todayKey } from "./tracker.js";
import { SchedulerRouter } from "./scheduler.js";
import { SyncManager } from "./relay.js";
import { FX, fxVol } from "./fx.js";
import { ensureDayPlay, normalizeFxPack, resolvePlayMode } from "./gamify.js";
import { buildManualInboxDraft, classifyDeltaVaultEvent, enableDefaultInbox, invalidateDeltaPulse, peekDeltaPulse, saveInboxDraft } from "./harvest.js";
import { queueTutorItem } from "./inbox.js";
import { MAP_VIEW, PoolMapView } from "./pool-map-view.js";
import { CardView } from "./view.js";
import { runHarvestNow } from "./harvest-view.js";
import { renderSync } from "./sync-panel.js";
import { CWSettings } from "./settings.js";
import { clearLastUndo, commitWithUndo } from "./ui-shared.js";

export default class CardWalk extends Plugin {
    async onload() {
        this.mobile = !!Platform?.isMobile;
        initI18n(() => obsidian.getLanguage?.() || moment.locale() || "en");
        this.settings = Object.assign({}, DEFAULTS, await this.loadData());
        this.local = this.loadLocal();
        this.ankiClient = new AnkiClient(this);
        this.subjects = new SubjectIndex(this);
        this.poolService = new CardPool(this);
        this.tracker = new ReviewTracker(this);
        this.sync = new SyncManager(this);
        this.scheduler = new SchedulerRouter(this);
        this._syncCleanups = [];
        this.ankiOffer = null;
        this.ankiProbed = false;
        this._unloaded = false;
        this._inboxWatchTimer = null;
        this._pulseWatchTimer = null;
        await this.scheduler.init();
        if (this.mobile && !this.scheduler.isLocal()) this.sync.initMobileSnap();

        this.registerView(MAP_VIEW, (leaf) => new PoolMapView(leaf, this));
        this.addCommand({ id: "open-map", name: t("mapOpen"), callback: () => this.openMap() });
        this.registerView(VIEW, (leaf) => new CardView(leaf, this));
        this.registerHoverLinkSource(VIEW, { display: t("viewTitle"), defaultMod: true });
        this.addSettingTab(new CWSettings(this.app, this));
        this.addRibbonIcon("layers", t("open"), () => this.openView(true));
        this.addCommand({ id: "open", name: t("open"), callback: () => this.openView(true) });
        this.addCommand({
            id: "sync-now", name: t("syncNow"),
            callback: async () => {
                if (this.scheduler.isLocal()) { await this.scheduler.flush({ force: true }); new Notice(t("localSaved")); }
                else this.sync.poll(true);
            },
        });
        this.addCommand({
            id: "toggle-play-mode", name: t("togglePlayMode"),
            callback: () => {
                if (!this.settings.gamifyEnabled) { new Notice(t("playModeDisabled")); return; }
                this.setPlayMode(!this.isPlayMode());
            },
        });
        this.addCommand({
            id: "harvest-delta", name: t("harvestCmd"),
            callback: async () => {
                this.local.walkMode = "inbox";
                this.saveLocal();
                await this.openView(true);
                const vw = this.views()[0];
                if (!vw) return;
                if (!String(this.settings.inboxFolder || "").trim()) { vw.showInboxSetup = true; await vw.render(); return; }
                await runHarvestNow(vw);
            },
        });
        const captureEditor = (editor, ctx) => {
            const raw = (editor.getSelection() || "").trim() || editor.getLine(editor.getCursor().line).trim();
            if (!raw) { new Notice(t("cmdEmptyLine")); return null; }
            const lineNo = editor.getCursor().line + 1, file = ctx?.file || this.app.workspace.getActiveFile();
            return { raw, src: file ? `${file.path}#L${lineNo}` : "" };
        };
        this.addCommand({
            id: "send-to-tutor", name: t("cmdSendTutor"),
            editorCallback: async (editor, ctx) => {
                const cap = captureEditor(editor, ctx);
                if (!cap) return;
                await this.ensureInboxReady();
                const res = await queueTutorItem(this, { text: cap.raw, src: cap.src, reason: t("tutorManualAdd"), todayIso: this.tracker.businessDay() });
                if (res.ok) {
                    this._pendingTutorSummary = res.summary;
                    commitWithUndo(this, {
                        field: "inboxActed", msg: t("queuedTutorMsg"), undo: res.undo,
                        onUndo: () => this.views().forEach((vw) => vw.render()),
                    });
                } else if ((res.reason === "dupTarget" || res.reason === "harvestDupKey") && res.summary) {
                    new Notice(t(res.reason, { p: res.targetPath || "" }));
                    this._pendingTutorSummary = res.summary;
                } else {
                    new Notice(t(res.reason, { p: res.targetPath || "" }));
                    return;
                }
                this.local.walkMode = "tutor";
                this.saveLocal();
                await this.openView(true);
            },
        });
        this.addCommand({
            id: "send-to-inbox", name: t("cmdSendInbox"),
            editorCallback: async (editor, ctx) => {
                const cap = captureEditor(editor, ctx);
                if (!cap) return;
                await this.ensureInboxReady();
                const today = this.tracker.businessDay(), key = deltaKey(`manual\n${cap.src}\n${cap.raw}`);
                const draft = buildManualInboxDraft(cap.raw, { src: cap.src, todayIso: today, key, reasonLabel: t("manualCapture"), settings: this.settings, langCode: lang() });
                const res = await saveInboxDraft(this, draft, { dateIso: today, key });
                if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
                commitWithUndo(this, {
                    field: "inboxActed", msg: t("harvestSaved", { p: res.path }), undo: res.undo,
                    mapEvent: { type: "inboxChanged" }, onUndo: () => this.views().forEach((vw) => vw.render()),
                });
                this.local.walkMode = "inbox";
                this.saveLocal();
                await this.openView(true);
            },
        });

        this.app.workspace.onLayoutReady(async () => {
            if (this._unloaded) return;
            this.registerEvent(this.app.vault.on("modify", (f) => this.onVaultDeltaFile(f)));
            this.registerEvent(this.app.vault.on("create", (f) => this.onVaultDeltaFile(f)));
            this.registerEvent(this.app.vault.on("delete", (f) => this.onVaultDeltaFile(f)));
            this.registerEvent(this.app.vault.on("rename", (f, oldPath) => this.onVaultDeltaFile(f, oldPath)));
            const today = todayKey();
            if (this.settings.autoOpen && this.local.lastAutoOpen !== today) {
                this.local.lastAutoOpen = today;
                this.saveLocal();
                await this.openView(false);
            }
            this.startSync();
            this.checkAnkiOffer().catch((e) => console.warn("[card-walk] Anki 探测", e));
            if (!this.mobile) {
                this.classifyTimer = setTimeout(() => this.subjects.classify().catch((e) => console.warn("[card-walk] 归学科", e)), 30000);
                this.registerInterval(window.setInterval(() => this.subjects.classify().catch((e) => console.warn("[card-walk] 归学科", e)), 30 * 60 * 1000));
            }
        });
    }

    onVaultDeltaFile(file, oldPath = "") {
        if (this._unloaded) return;
        const kind = classifyDeltaVaultEvent(this, file?.path) || classifyDeltaVaultEvent(this, oldPath);
        if (!kind) return;
        const external = Date.now() - (this._internalWriteAt || 0) > 800;
        if (kind === "inbox") {
            this.poolService.cache = null;
            invalidateAlphaCache(this.app.vault);
            invalidateDeltaPulse(this);
            if (!external) return;
            clearTimeout(this._inboxWatchTimer);
            this._inboxWatchTimer = setTimeout(() => {
                this._inboxWatchTimer = null;
                if (this._unloaded) return;
                this.emitMap({ type: "inboxChanged" });
                for (const vw of this.views()) {
                    if (vw.activeMode === "inbox" || vw.activeMode === "tutor") {
                        if (!vw.isEditingInline()) vw.render();
                    } else {
                        vw.refreshTabBadges();
                    }
                }
            }, 450);
            return;
        }
        invalidateDeltaPulse(this);
        if (!external || !this.views().length) return;
        clearTimeout(this._pulseWatchTimer);
        this._pulseWatchTimer = setTimeout(async () => {
            this._pulseWatchTimer = null;
            if (this._unloaded || !this.views().length) return;
            const pl = await peekDeltaPulse(this, { force: true });
            if (this._unloaded) return;
            for (const vw of this.views()) {
                if (vw.activeMode === "inbox") {
                    if (!vw.isEditingInline() && !vw.harvestBusy && (vw.harvestDays || 1) === 1 && pl?.result) {
                        vw.harvestState = pl.result;
                        vw.render();
                    }
                } else {
                    vw.refreshTabBadges();
                }
            }
        }, 1200);
    }

    async ensureInboxReady() {
        if (String(this.settings.inboxFolder || "").trim()) return;
        await enableDefaultInbox(this, lang());
        new Notice(t("inboxSetupDone"));
    }

    onunload() {
        this._unloaded = true;
        clearTimeout(this.classifyTimer);
        clearTimeout(this._inboxWatchTimer);
        clearTimeout(this._pulseWatchTimer);
        this.classifyTimer = null;
        this._inboxWatchTimer = null;
        this._pulseWatchTimer = null;
        this.stopSync();
        this.sync?.stop();
        clearLastUndo();
        FX.dispose();
        this.flushPending();
    }

    flushPending() {
        this.ankiClient?.flushPending();
        this.scheduler?.flush().catch((e) => console.warn("[card-walk] flush scheduler", e));
        this.tracker?.flush();
    }

    viewClosed() {
        this.flushPending();
        if (!this.scheduler?.isLocal()) this.sync?.poll();
    }

    startSync() {
        if (this.scheduler?.isLocal() || this._syncCleanups.length) return;
        const tick = () => this.sync.loopTick();
        try {
            const url = URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 2500)"], { type: "text/javascript" }));
            const w = new Worker(url);
            w.onmessage = tick;
            this._syncCleanups.push(() => { w.terminate(); URL.revokeObjectURL(url); });
        } catch (e) { console.warn("[card-walk] Worker 定时器起不来，只用普通定时器", e); }
        const iv = window.setInterval(tick, 5000);
        this._syncCleanups.push(() => window.clearInterval(iv));
        const onVis = () => { if (!document.hidden) this.sync.poll(); };
        document.addEventListener("visibilitychange", onVis);
        this._syncCleanups.push(() => document.removeEventListener("visibilitychange", onVis));
        this.sync.poll();
    }

    stopSync() {
        for (const fn of this._syncCleanups.splice(0)) fn();
    }

    async setSchedulerMode(mode) {
        const next = mode === "anki" ? "anki" : "local";
        if (next === "anki") {
            if (this.scheduler.local.saveTimer) await this.scheduler.flush();
            this.settings.schedulerMode = "anki";
            this.settings.ankiPrompt = "accepted";
            this.ankiOffer = null;
            await this.saveData(this.settings);
            if (this.mobile) this.sync.initMobileSnap();
            this.startSync();
        } else {
            this.stopSync();
            this.sync.stop();
            this.settings.schedulerMode = "local";
            if (!this.settings.ankiPrompt) this.settings.ankiPrompt = "dismissed";
            this.ankiOffer = null;
            await this.scheduler.init();
            await this.saveData(this.settings);
        }
        this.views().forEach((vw) => vw.render());
    }

    async dismissAnkiOffer() {
        this.ankiOffer = null;
        this.settings.ankiPrompt = "dismissed";
        await this.saveData(this.settings);
        this.views().forEach((vw) => vw.syncEl && renderSync(vw));
    }

    async checkAnkiOffer() {
        if (this.ankiProbed || !shouldProbeAnki({ mobile: this.mobile, schedulerMode: this.settings.schedulerMode, ankiPrompt: this.settings.ankiPrompt })) return;
        this.ankiProbed = true;
        const live = await this.ankiClient.probeVersion();
        if (this._unloaded || this.settings.schedulerMode === "anki" || this.settings.ankiPrompt) return;
        if (live) {
            this.ankiOffer = "live";
            this.views().forEach((vw) => vw.syncEl && renderSync(vw));
            return;
        }
        const vaultHit = hasAnkiVaultHint({
            manifests: this.app.plugins?.manifests,
            files: this.app.vault.getMarkdownFiles(),
            getCache: (f) => this.app.metadataCache.getFileCache(f),
            relayUrl: this.settings.relayUrl,
        });
        if (vaultHit) {
            this.ankiOffer = "vault";
            this.views().forEach((vw) => vw.syncEl && renderSync(vw));
            return;
        }
        this.settings.ankiPrompt = "dismissed";
        await this.saveData(this.settings);
    }

    onGoalMet(goal, views) {
        const now = Date.now();
        for (const v of views) v.lastGoalFxAt = now;
        this.emitMap({ type: "goalMet", goal });
        const bar = views.map((v) => v.goalEl).find((g) => g?.isConnected);
        const pack = this.isPlayMode() ? normalizeFxPack(this.settings.fxPack) : "classic";
        if (this.settings.fxAnim && bar) {
            const lamp = bar.querySelector(".cw-trail-lamp");
            const anchor = lamp || bar;
            setTimeout(() => {
                if (this._unloaded || !anchor.isConnected) return;
                FX.confetti(anchor.getBoundingClientRect());
                lamp?.animate?.([{ transform: "translate(-50%, -50%) scale(1)" }, { transform: "translate(-50%, -50%) scale(1.85)", offset: 0.35 }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 420 });
            }, 250);
        }
        if (this.settings.fxSound) setTimeout(() => FX.goal(fxVol(this.settings), pack), 250);
        new Notice(t("goalDone", { goal }));
    }

    isPlayMode() { return resolvePlayMode(this.settings.gamifyEnabled, this.local.playMode); }

    setPlayMode(on) {
        this.local.playMode = !!on;
        this.saveLocal();
        for (const v of this.views()) v.applyPlayMode();
        this.emitMap({ type: "playMode", on: this.isPlayMode() });
    }

    recordDayPlay(fn) {
        if (!this.settings.gamifyEnabled) return null;
        const day = this.tracker.businessDay();
        const map = (this.local.dayPlay ||= {});
        const entry = ensureDayPlay(map, day, DAY_PLAY_DAYS);
        const res = fn(entry, day);
        this.saveLocal();
        return res;
    }

    async saveSettings() { await this.saveData(this.settings); }

    lsGet(k) {
        try {
            return this.app.loadLocalStorage ? this.app.loadLocalStorage("card-walk-" + k) : JSON.parse(window.localStorage.getItem("card-walk-" + k) || "null");
        } catch { return null; }
    }

    lsSet(k, v) {
        try {
            if (this.app.saveLocalStorage) this.app.saveLocalStorage("card-walk-" + k, v);
            else window.localStorage.setItem("card-walk-" + k, JSON.stringify(v));
        } catch (e) { console.warn("[card-walk] 本机存储", e); }
    }

    loadLocal() {
        const m = this.mobile;
        const l = Object.assign({ goalHist: {}, walkMode: "main", walkRange: "all", walkStyle: "standard", lastAutoOpen: "", mine: [], playMode: null }, this.lsGet("local") || {});
        if (!l.dev) l.dev = (m ? "m-" : "d-") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        if (!l.name) l.name = m ? (Platform.isIosApp ? (Platform.isTablet ? "iPad" : "iPhone") : "Android") : Platform.isMacOS ? "Mac" : Platform.isWin ? "Windows" : "Linux";
        this.lsSet("local", l);
        return l;
    }

    saveLocal() { this.lsSet("local", this.local); }

    async openMap() {
        const ws = this.app.workspace;
        let leaf = ws.getLeavesOfType(MAP_VIEW)[0];
        if (!leaf) {
            leaf = ws.getLeaf("tab");
            await leaf.setViewState({ type: MAP_VIEW, active: true });
        } else await leaf.loadIfDeferred?.();
        await ws.revealLeaf(leaf);
        ws.setActiveLeaf(leaf, { focus: true });
    }

    async openView(reveal) {
        let leaf = this.app.workspace.getLeavesOfType(VIEW)[0];
        if (!leaf) {
            leaf = this.mobile ? this.app.workspace.getLeaf("tab") : this.app.workspace.getRightLeaf(false);
            await leaf.setViewState({ type: VIEW, active: reveal });
        } else {
            await leaf.loadIfDeferred?.();
            if (leaf.view?.render) await leaf.view.render();
        }
        if (reveal) this.app.workspace.revealLeaf(leaf);
    }

    mapViews() { return this.app.workspace.getLeavesOfType(MAP_VIEW).map((l) => l.view).filter((v) => v instanceof PoolMapView); }
    emitMap(evt) { for (const mv of this.mapViews()) mv.onWalkEvent?.(evt); }

    async walkFromMap({ item = null, scope = null, inboxDraft = null } = {}) {
        const ws = this.app.workspace;
        if (inboxDraft) {
            this.local.walkMode = "inbox";
            this.saveLocal();
        } else if (item) {
            const wantLang = !!item.lang;
            if (wantLang && this.poolService.langOn()) this.local.walkMode = "lang";
            else if (this.local.walkMode === "inbox" || this.local.walkMode === "tutor" || (this.local.walkMode === "lang") !== wantLang) {
                this.local.walkMode = "main";
            }
            this.saveLocal();
        } else if (scope && (this.local.walkMode === "inbox" || this.local.walkMode === "tutor")) {
            this.local.walkMode = "main";
            this.saveLocal();
        }
        let leaf = ws.getLeavesOfType(VIEW)[0];
        if (!leaf) {
            leaf = this.mobile ? ws.getLeaf("tab") : ws.getRightLeaf(false);
            await leaf.setViewState({ type: VIEW, active: true });
        } else await leaf.loadIfDeferred?.();
        const vw = leaf.view;
        if (vw instanceof CardView) {
            if (inboxDraft) { vw._mapScope = null; vw._pinItem = null; vw._focusDraftUid = `${inboxDraft.file.path}#L${inboxDraft.line}`; }
            else {
                vw._mapScope = scope || null;
                vw._pinItem = item || null;
            }
            const done = this.tracker.goalDone(), wantTarget = vw.target > 0 ? vw.target : this.tracker.goalTarget();
            if (!inboxDraft && done >= wantTarget) {
                vw.target = done + Math.max(1, scope ? Math.min(10, scope.keys?.size || 1) : 1);
                vw.targetDay = this.tracker.businessDay();
            }
            vw.wrappedUp = false;
            await vw.render();
        }
        ws.revealLeaf(leaf);
        ws.setActiveLeaf(leaf, { focus: true });
    }

    views() { return this.app.workspace.getLeavesOfType(VIEW).map((l) => l.view).filter((v) => v instanceof CardView); }

    // 外部插件兼容门面：nautilus-notify 调 anki()，vault-flashcard/verify.sh 读/清 pool 并调 walkPool()
    anki(action, params) { return this.ankiClient.anki(action, params); }
    get pool() { return this.poolService.cache; }
    set pool(v) { this.poolService.cache = v; }
    walkPool() { return this.poolService.walk(); }
}
