import * as obsidian from "obsidian";
import { Notice, Platform, Plugin, moment } from "obsidian";
import { DAY_PLAY_DAYS, DEFAULTS, MERGE_BASKET_MAX, VIEW } from "./core/constants.js";
import { deltaKey } from "./core/delta.js";
import { initI18n, lang, t } from "./i18n/i18n.js";
import { getInboxDir, itemSrcRef, itemUid } from "./core/item-ref.js";
import { AnkiClient, hasAnkiVaultHint, shouldProbeAnki } from "./host/anki.js";
import { SubjectIndex } from "./host/subjects.js";
import { CardPool } from "./host/pool.js";
import { ReviewTracker, todayKey } from "./host/tracker.js";
import { SchedulerRouter } from "./host/scheduler.js";
import { SyncManager } from "./host/relay.js";
import { normalizeVolume, setVolumeState, toggleSoundState } from "./core/audio-policy.js";
import { FX } from "./ui/fx.js";
import { ensureDayPlay, resolvePlayMode } from "./core/gamify.js";
import { buildManualInboxDraft, enableDefaultInbox, saveInboxDraft } from "./host/harvest.js";
import { queueTutorItem } from "./host/inbox.js";
import { createStarterNote } from "./ui/onboarding.js";
import { playSoundCue, stopPendingSounds } from "./ui/sound-controller.js";
import { nextTheme, normalizeTheme } from "./core/theme.js";
import { createVaultDeltaWatcher, notifyStateChange } from "./host/state-sync.js";
import { MAP_VIEW, PoolMapView } from "./ui/pool-map-view.js";
import { CardView } from "./ui/view.js";
import { runHarvestNow } from "./ui/harvest-view.js";
import { renderSync } from "./ui/sync-panel.js";
import { CWSettings } from "./ui/settings.js";
import { clearLastUndo, commitWithUndo } from "./ui/ui-shared.js";

export default class CardWalk extends Plugin {
    async onload() {
        this.mobile = !!Platform?.isMobile;
        initI18n(() => obsidian.getLanguage?.() || moment.locale() || "en");
        const rawData = await this.loadData();
        const hadAnkiSeconds = !!rawData && Object.prototype.hasOwnProperty.call(rawData, "ankiSeconds");
        this.settings = Object.assign({}, DEFAULTS, rawData);
        if ("ankiSeconds" in this.settings) delete this.settings.ankiSeconds;
        if (hadAnkiSeconds) await this.saveData(this.settings);
        FX.setTheme(this.settings.uiTheme);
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
        this._vaultEditRev = 0;
        this.deltaWatcher = createVaultDeltaWatcher(this);
        await this.scheduler.init();
        if (this.mobile && !this.scheduler.isLocal()) this.sync.initMobileSnap();

        this.registerView(MAP_VIEW, (leaf) => new PoolMapView(leaf, this));
        this.addCommand({ id: "open-map", name: t("mapOpen"), callback: () => this.openMap() });
        this.registerView(VIEW, (leaf) => new CardView(leaf, this));
        this.registerHoverLinkSource(VIEW, { display: t("viewTitle"), defaultMod: true });
        this.settingTab = new CWSettings(this.app, this);
        this.addSettingTab(this.settingTab);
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
            id: "toggle-sound", name: t("toggleSound"),
            callback: () => this.toggleSound({ notice: true }),
        });
        this.addCommand({
            id: "toggle-theme", name: t("toggleTheme"),
            callback: () => this.toggleUiTheme({ notice: true }),
        });
        this.addCommand({
            id: "create-starter-note", name: t("cmdCreateStarter"),
            callback: () => createStarterNote(this),
        });
        this.addCommand({
            id: "harvest-delta", name: t("harvestCmd"),
            callback: async () => {
                this.local.walkMode = "inbox";
                this.saveLocal();
                await this.openView(true);
                const vw = this.views()[0];
                if (!vw) return;
                if (!getInboxDir(this)) { vw.showInboxSetup = true; await vw.render(); return; }
                await runHarvestNow(vw);
            },
        });
        const captureEditor = (editor, ctx) => {
            const raw = (editor.getSelection() || "").trim() || editor.getLine(editor.getCursor().line).trim();
            if (!raw) { new Notice(t("cmdEmptyLine")); return null; }
            const file = ctx?.file || this.app.workspace.getActiveFile();
            return { raw, src: file ? itemSrcRef({ file, line: editor.getCursor().line }) : "" };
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
            this.pruneDuplicateViews();
            if (this.settings.autoOpen && this.local.lastAutoOpen !== today) {
                this.local.lastAutoOpen = today;
                this.saveLocal();
                await this.openView(false);
            }
            this.startSync();
            this.checkAnkiOffer().catch((e) => console.warn("[card-walk] Anki 探测", e));
            if (!this.mobile) {
                this.classifyTimer = setTimeout(() => this.subjects.classify({ scheduled: true }).catch((e) => console.warn("[card-walk] 归学科", e)), 30000);
                this.registerInterval(window.setInterval(() => this.subjects.classify({ scheduled: true }).catch((e) => console.warn("[card-walk] 归学科", e)), 30 * 60 * 1000));
            }
        });
    }

    onVaultDeltaFile(file, oldPath = "") {
        if (file?.path?.endsWith(".md") || oldPath?.endsWith(".md")) this._vaultEditRev = (this._vaultEditRev || 0) + 1;
        this.deltaWatcher?.onFile(file, oldPath);
    }

    notify(kind, opts) {
        return notifyStateChange(this, kind, opts);
    }

    async ensureInboxReady() {
        if (getInboxDir(this)) return;
        await enableDefaultInbox(this, lang());
        new Notice(t("inboxSetupDone"));
    }

    onunload() {
        this._unloaded = true;
        clearTimeout(this.classifyTimer);
        this.deltaWatcher?.dispose();
        this.classifyTimer = null;
        this.stopSync();
        this.sync?.stop();
        clearLastUndo();
        stopPendingSounds();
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
        if (this.scheduler?.isLocal() || !this.sync?.relay?.on || this._syncCleanups.length) return;
        const tick = () => this.sync.loopTick();
        let hasWorker = false;
        try {
            const url = URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 5000)"], { type: "text/javascript" }));
            const w = new Worker(url);
            w.onmessage = tick;
            this._syncCleanups.push(() => { w.terminate(); URL.revokeObjectURL(url); });
            hasWorker = true;
        } catch (e) { console.warn("[card-walk] Worker 定时器起不来，只用普通定时器", e); }
        if (!hasWorker) {
            const iv = window.setInterval(tick, 5000);
            this._syncCleanups.push(() => window.clearInterval(iv));
        }
        const onVis = () => {
            if (!document.hidden && this.sync?.relay?.on && Date.now() - (this.sync.lastPollAt || 0) >= 3000) this.sync.poll();
        };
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
        if (this.settings.fxAnim && bar) {
            const lamp = bar.querySelector(".cw-trail-lamp");
            const anchor = lamp || bar;
            setTimeout(() => {
                if (this._unloaded || !anchor.isConnected) return;
                FX.confetti(anchor.getBoundingClientRect());
                lamp?.animate?.([{ transform: "translate(-50%, -50%) scale(1)" }, { transform: "translate(-50%, -50%) scale(1.85)", offset: 0.35 }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 420 });
            }, 250);
        }
        playSoundCue(this, "goal", { delayMs: 250 });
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

    async _commitSound(next, notice = false) {
        this.settings.fxSound = next.fxSound;
        this.settings.fxVolume = next.fxVolume;
        if (!next.fxSound) stopPendingSounds();
        await this.saveSettings();
        this.notify("sound");
        if (notice) new Notice(next.fxSound ? t("soundOnNotice", { v: next.fxVolume }) : t("soundOffNotice"));
    }

    setSoundEnabled(on, { notice = false } = {}) {
        const nextOn = !!on, cur = normalizeVolume(this.settings.fxVolume);
        return this._commitSound({ fxSound: nextOn, fxVolume: nextOn && cur === 0 ? DEFAULTS.fxVolume : cur }, notice);
    }

    toggleSound({ notice = false } = {}) {
        return this._commitSound(toggleSoundState(this.settings), notice);
    }

    setSoundVolume(vol) {
        return this._commitSound(setVolumeState(this.settings, vol), false);
    }

    async setUiTheme(theme, { notice = false } = {}) {
        const next = normalizeTheme(theme);
        this.settings.uiTheme = next;
        FX.setTheme(next);
        await this.saveSettings();
        this.notify("theme");
        if (notice) new Notice(t("themeChanged", { name: t(next === "cyber" ? "themeCyber" : "themeDefault") }));
    }

    toggleUiTheme(opts = {}) {
        return this.setUiTheme(nextTheme(this.settings.uiTheme), opts);
    }

    openSettings(groupId = "") {
        if (groupId) this.settingTab?.openGroup?.(groupId);
        this.app.setting?.open?.();
        this.app.setting?.openTabById?.(this.manifest?.id);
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

    pickViewLeaf(leaves = this.app.workspace.getLeavesOfType(VIEW)) {
        if (!leaves?.length) return null;
        return leaves.find((l) => l.parent?.children?.[l.parent.currentTab] === l || l.tabHeaderEl?.hasClass?.("is-active") || l.view?.containerEl?.isShown?.())
            || leaves.find((l) => !l.isDeferred)
            || leaves[0];
    }

    pruneDuplicateViews() {
        const leaves = this.app.workspace.getLeavesOfType(VIEW);
        if (leaves.length < 2) return;
        const byParent = new Map();
        for (const leaf of leaves) {
            const key = leaf.parent || leaf;
            if (!byParent.has(key)) byParent.set(key, []);
            byParent.get(key).push(leaf);
        }
        for (const group of byParent.values()) {
            if (group.length < 2) continue;
            const keep = this.pickViewLeaf(group);
            for (const leaf of group) if (leaf !== keep) leaf.detach();
        }
    }

    async openView(reveal) {
        this.pruneDuplicateViews();
        let leaf = this.pickViewLeaf();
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

    async walkFromMap({ item = null, scope = null, inboxDraft = null, openScenario = false, openProbe = false, mergeCards = null, mergeRetireTag = "merged", redTeamItems = null, redTeamMode = "redteam" } = {}) {
        const ws = this.app.workspace;
        if (inboxDraft || mergeCards?.length) {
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
        this.pruneDuplicateViews();
        let leaf = this.pickViewLeaf(ws.getLeavesOfType(VIEW));
        if (!leaf) {
            leaf = this.mobile ? ws.getLeaf("tab") : ws.getRightLeaf(false);
            this._skipNextViewOpenRender = true;
            try { await leaf.setViewState({ type: VIEW, active: true }); }
            finally { this._skipNextViewOpenRender = false; }
        } else await leaf.loadIfDeferred?.();
        const vw = leaf.view;
        if (vw instanceof CardView) {
            if (mergeCards?.length) {
                vw._mapScope = null; vw._pinItem = null; vw._openScenarioUid = null; vw._openProbeUid = null; vw._redTeamUid = null; vw._redTeamItems = null; vw._redTeamMode = null;
                vw._mergeCards = mergeCards.slice(0, MERGE_BASKET_MAX);
                vw._mergeMode = true;
                vw._mergeRetireTag = mergeRetireTag || "merged";
                vw._mergeRetireDefault = mergeRetireTag === "crystallized";
                vw._mergePreview = "";
            } else if (inboxDraft) {
                vw._mapScope = null; vw._pinItem = null; vw._openScenarioUid = null; vw._openProbeUid = null; vw._redTeamUid = null; vw._redTeamItems = null; vw._redTeamMode = null;
                vw._focusDraftUid = itemUid(inboxDraft);
            } else {
                vw._mapScope = scope || null;
                vw._pinItem = item || null;
                vw._openScenarioUid = openScenario && item ? itemUid(item) : null;
                vw._openProbeUid = openProbe && item ? itemUid(item) : null;
                vw._redTeamUid = redTeamItems?.length >= 2 && item ? itemUid(item) : null;
                vw._redTeamItems = redTeamItems?.length >= 2 ? redTeamItems : null;
                vw._redTeamMode = redTeamItems?.length >= 2 ? redTeamMode : null;
            }
            const done = this.tracker.goalDone(), wantTarget = vw.target > 0 ? vw.target : this.tracker.goalTarget();
            if (!inboxDraft && !mergeCards?.length && done >= wantTarget) {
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
