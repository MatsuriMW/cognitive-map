import { invalidateAiBoundaryCache } from "./ai-boundary.js";
import { invalidateAlphaCache, isDeltaLogPath } from "./alpha-log.js";
import { classifyDeltaVaultEvent, invalidateDeltaPulse, peekDeltaPulse } from "./harvest.js";
import { invalidateVaultCaches } from "./vault-edit.js";

function renderMatchingViews(plugin, { onlyInbox = false, respectEditing = false } = {}) {
    for (const vw of plugin.views?.() || []) {
        if (respectEditing) {
            if (vw.activeMode === "inbox" || vw.activeMode === "tutor") {
                if (!vw.isEditingInline?.()) vw.render?.();
            } else {
                vw.refreshTabBadges?.();
            }
            continue;
        }
        if (!onlyInbox || vw.activeMode === "inbox") vw.render?.();
    }
}

export function notifyStateChange(plugin, kind, opts = {}) {
    if (!plugin) return;
    if (kind === "goal") {
        for (const v of plugin.views?.() || []) v.updateGoal?.();
        return;
    }
    if (kind === "sound") {
        for (const v of plugin.views?.() || []) v.syncSound?.();
        return;
    }
    if (kind === "theme") {
        for (const v of plugin.views?.() || []) v.applyTheme?.();
        for (const mv of plugin.mapViews?.() || []) mv.applyTheme?.();
        return;
    }
    if (kind === "pool") {
        invalidateVaultCaches(plugin, { pool: true, pulse: !!opts.pulse });
        invalidateAiBoundaryCache(plugin.app?.vault);
        if (opts.renderViews) renderMatchingViews(plugin);
        if (opts.reloadMap) {
            for (const mv of plugin.mapViews?.() || []) mv.loadMap?.(!!opts.forceMap, { keepCamera: true });
        }
        if (opts.mapEvent) plugin.emitMap?.(opts.mapEvent);
        return;
    }
    if (kind === "inbox") {
        invalidateVaultCaches(plugin, { pool: opts.pool !== false, pulse: true });
        invalidateAlphaCache(plugin.app?.vault);
        const mapEvt = opts.mapEvent === undefined ? { type: "inboxChanged" } : opts.mapEvent;
        if (mapEvt) plugin.emitMap?.(mapEvt);
        if (opts.renderViews) renderMatchingViews(plugin, { onlyInbox: !!opts.onlyInbox, respectEditing: !!opts.respectEditing });
        return;
    }
    if (kind === "alpha") {
        invalidateAlphaCache(plugin.app?.vault);
        invalidateVaultCaches(plugin, { pool: false, pulse: true });
        if (opts.updateGoals) notifyStateChange(plugin, "goal");
        if (opts.mapEvent) plugin.emitMap?.(opts.mapEvent);
        return;
    }
    if (kind === "settings") {
        if (opts.pool) {
            invalidateVaultCaches(plugin, { pool: true, pulse: !!opts.pulse });
            invalidateAiBoundaryCache(plugin.app?.vault);
        }
        if (opts.renderViews) renderMatchingViews(plugin);
        if (opts.updateGoals) notifyStateChange(plugin, "goal");
        if (opts.sound) notifyStateChange(plugin, "sound");
        if (opts.theme) notifyStateChange(plugin, "theme");
        if (opts.reloadMap) {
            for (const mv of plugin.mapViews?.() || []) mv.loadMap?.(!!opts.forceMap, { keepCamera: true });
        }
    }
}

export function createVaultDeltaWatcher(plugin) {
    let inboxTimer = null, pulseTimer = null, disposed = false;
    const dispose = () => {
        disposed = true;
        clearTimeout(inboxTimer);
        clearTimeout(pulseTimer);
        inboxTimer = null;
        pulseTimer = null;
    };
    const onFile = (file, oldPath = "") => {
        if (disposed || plugin?._unloaded) return;
        const kind = classifyDeltaVaultEvent(plugin, file?.path) || classifyDeltaVaultEvent(plugin, oldPath);
        if (!kind) return;
        const external = Date.now() - (plugin._internalWriteAt || 0) > 800;
        if (kind === "inbox") {
            const isLog = isDeltaLogPath(plugin, file?.path) || isDeltaLogPath(plugin, oldPath);
            notifyStateChange(plugin, isLog ? "alpha" : "inbox", { mapEvent: null });
            if (!external) return;
            clearTimeout(inboxTimer);
            inboxTimer = setTimeout(() => {
                inboxTimer = null;
                if (disposed || plugin._unloaded) return;
                notifyStateChange(plugin, "inbox", { pool: false, renderViews: true, respectEditing: true });
            }, 450);
            return;
        }
        invalidateDeltaPulse(plugin);
        invalidateAiBoundaryCache(plugin.app?.vault);
        const views = plugin.views?.() || [];
        if (!external || !views.some((vw) => vw.containerEl?.isShown?.() !== false)) return;
        clearTimeout(pulseTimer);
        pulseTimer = setTimeout(async () => {
            pulseTimer = null;
            if (disposed || plugin._unloaded || !(plugin.views?.() || []).length) return;
            const pl = await peekDeltaPulse(plugin, { force: true });
            if (disposed || plugin._unloaded) return;
            for (const vw of plugin.views?.() || []) {
                if (vw.activeMode === "inbox") {
                    if (!vw.isEditingInline?.() && !vw.harvestBusy && (vw.harvestDays || 1) === 1 && pl?.result) {
                        vw.harvestState = pl.result;
                        vw.render?.();
                    }
                } else {
                    vw.refreshTabBadges?.();
                }
            }
        }, 3000);
    };
    return { onFile, dispose };
}
