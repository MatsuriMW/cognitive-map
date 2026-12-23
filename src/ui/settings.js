import { PluginSettingTab, Setting } from "obsidian";
import { t } from "../i18n/i18n.js";
import { getInboxDir } from "../core/item-ref.js";
import { createStarterNote } from "./onboarding.js";
import {
    renderAdvancedSection,
    renderAudioPlaySection,
    renderCoreSection,
    renderDeltaSection,
    renderTutorSection,
} from "./settings-sections.js";

const POOL_DIRTY_KEYS = new Set(["journalFolder", "excludeFolders", "privateLinks", "langPattern", "langExcept", "langGuess", "knowledgeFolders"]);
const RELAY_KEYS = new Set(["relayUrl", "relayToken"]);

export class CWSettings extends PluginSettingTab {
    constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
        this._openGroups = null;
        this._flushSave = null;
    }

    openGroup(id) {
        if (!this._openGroups) {
            this._openGroups = new Set(["core", "play", ...(getInboxDir(this.plugin) ? ["delta"] : [])]);
        }
        if (id) this._openGroups.add(id);
    }

    hide() { this._flushSave?.(); }

    display() {
        this._flushSave?.();
        const c = this.containerEl;
        c.empty();
        const p = this.plugin, s = p.settings;
        if (!this._openGroups) {
            this._openGroups = new Set(["core", "play", ...(getInboxDir(p) ? ["delta"] : [])]);
        }
        const save = () => p.saveSettings();
        let saveTimer = null, pendingOpts = { pool: false, pulse: false, relay: false, data: false, local: false };
        const flushSave = () => {
            clearTimeout(saveTimer);
            saveTimer = null;
            const { pool, pulse, relay, data, local } = pendingOpts;
            pendingOpts = { pool: false, pulse: false, relay: false, data: false, local: false };
            if (pool) p.notify("settings", { pool: true, pulse });
            if (relay && !p.scheduler.isLocal()) {
                if (p.sync?.relay?.on) p.startSync();
                else { p.stopSync(); p.sync?.stop(); }
            }
            if (local) p.saveLocal();
            if (data) save();
        };
        this._flushSave = flushSave;
        const saveSoon = (opts = {}) => {
            if (opts.data !== false) pendingOpts.data = true;
            if (opts.local) pendingOpts.local = true;
            if (opts.pool) pendingOpts.pool = true;
            if (opts.pulse) pendingOpts.pulse = true;
            if (opts.relay) pendingOpts.relay = true;
            clearTimeout(saveTimer);
            saveTimer = setTimeout(flushSave, 300);
        };

        const quick = c.createDiv({ cls: "cw-set-quick" });
        quick.createSpan({ cls: "cw-set-quick-label", text: t("sQuickActions") });
        const qBtns = quick.createDiv({ cls: "cw-set-quick-btns" });
        qBtns.createEl("button", { text: t("open") }).onclick = () => p.openView?.(true);
        qBtns.createEl("button", { text: t("mapOpen") }).onclick = () => p.openMap?.();
        const stBtn = qBtns.createEl("button", { text: t("starterCreateBtn"), cls: "mod-cta" });
        stBtn.onclick = async () => {
            if (stBtn.disabled) return;
            stBtn.disabled = true;
            try { await createStarterNote(p); }
            finally { if (stBtn.isConnected) stBtn.disabled = false; }
        };

        const group = (id, title, defOpen = false) => {
            const det = c.createEl("details", { cls: "cw-set-group" });
            det.open = this._openGroups ? this._openGroups.has(id) : defOpen;
            det.createEl("summary", { cls: "cw-set-sum", text: title });
            det.addEventListener("toggle", () => {
                if (det.open) this._openGroups.add(id);
                else this._openGroups.delete(id);
            });
            return det.createDiv({ cls: "cw-set-body" });
        };

        const text = (host, name, desc, key) => new Setting(host).setName(name).setDesc(desc || "").addText((x) => {
            x.setValue(String(s[key] ?? "")).onChange((v) => {
                s[key] = v;
                saveSoon({ pool: POOL_DIRTY_KEYS.has(key), relay: RELAY_KEYS.has(key) });
            });
            if (POOL_DIRTY_KEYS.has(key) || RELAY_KEYS.has(key)) x.inputEl.addEventListener("blur", flushSave);
        });

        const num = (host, name, desc, key, min = 1, float = false) => new Setting(host).setName(name).setDesc(desc || "").addText((x) => {
            x.setValue(String(s[key])).onChange((v) => {
                const n = float ? parseFloat(v) : parseInt(v, 10);
                if (Number.isFinite(n) && n >= min) { s[key] = n; saveSoon(); }
            });
            x.inputEl.addEventListener("blur", () => { x.setValue(String(s[key])); });
        });

        const tog = (host, name, desc, key) => new Setting(host).setName(name).setDesc(desc || "").addToggle((x) => x.setValue(!!s[key]).onChange(async (v) => {
            s[key] = v;
            if (POOL_DIRTY_KEYS.has(key)) p.notify("settings", { pool: true });
            await save();
        }));

        const area = (host, name, desc, key, rows) => {
            let ta;
            new Setting(host).setName(name).setDesc(desc).addTextArea((x) => {
                ta = x;
                x.setValue(String(s[key] ?? "")).onChange((v) => { s[key] = v; saveSoon(); });
                x.inputEl.rows = rows;
                x.inputEl.addClass("cw-wide");
            });
            return ta;
        };

        const ctx = {
            p, s, containerEl: c, group, text, num, tog, area,
            save, saveSoon, flushSave, redisplay: () => this.display(),
            fillSubjBoostRef: { fn: () => {} },
        };
        renderCoreSection(ctx);
        renderAudioPlaySection(ctx);
        renderDeltaSection(ctx);
        renderTutorSection(ctx);
        renderAdvancedSection(ctx);
    }
}
