import { Notice } from "obsidian";
import { recordDayCount } from "../core/gamify.js";
import { t } from "../i18n/i18n.js";

const UNDO_TTL_MS = 10 * 60 * 1000, UNDO_STACK_MAX = 30, undoStack = [], undoListeners = new Set();
let undoPruneTimer = null, undoTail = Promise.resolve();
const undoScopeOf = (view) => (view?.activeMode === "inbox" || view?.activeMode === "tutor" ? "triage" : "walk");
const matchesUndoScope = (entry, scope) => !scope || !entry.scope || entry.scope === scope;
const notifyUndoChange = () => { for (const fn of Array.from(undoListeners)) { try { fn(); } catch { /* ignore */ } } };
const clearUndoTimer = () => { if (!undoStack.length) { clearTimeout(undoPruneTimer); undoPruneTimer = null; } };

function findUndoIndex(scope = null) {
    for (let i = undoStack.length - 1; i >= 0; i--) if (matchesUndoScope(undoStack[i], scope)) return i;
    return -1;
}

function pruneUndoStack(now = Date.now(), silent = false) {
    let removed = false;
    for (let i = undoStack.length - 1; i >= 0; i--) if (now - undoStack[i].at > UNDO_TTL_MS) { undoStack.splice(i, 1); removed = true; }
    clearUndoTimer();
    if (removed && !silent) notifyUndoChange();
}

function scheduleUndoPrune() {
    clearTimeout(undoPruneTimer);
    if (!undoStack.length) { undoPruneTimer = null; return; }
    undoPruneTimer = setTimeout(() => { undoPruneTimer = null; pruneUndoStack(); if (undoStack.length) scheduleUndoPrune(); }, UNDO_TTL_MS + 500);
}

export function getUndoCount(scope = null) {
    pruneUndoStack(Date.now(), true);
    let n = 0;
    for (const entry of undoStack) if (matchesUndoScope(entry, scope)) n++;
    return n;
}

export function subscribeUndo(fn) {
    if (typeof fn !== "function") return () => {};
    undoListeners.add(fn);
    return () => { undoListeners.delete(fn); };
}

export function clearLastUndo() {
    clearTimeout(undoPruneTimer);
    undoPruneTimer = null;
    if (!undoStack.length) return;
    undoStack.length = 0;
    notifyUndoChange();
}

export function triggerLastUndo(scope = null) {
    const task = undoTail.catch(() => {}).then(async () => {
        pruneUndoStack();
        const idx = findUndoIndex(scope);
        if (idx < 0) return false;
        const [entry] = undoStack.splice(idx, 1);
        clearUndoTimer();
        notifyUndoChange();
        return entry.run();
    });
    return (undoTail = task);
}

function pushUndoEntry(undoFn, onResult, scope = "") {
    let used = false;
    const entry = {
        at: Date.now(), scope,
        run: async () => {
            if (used) return false;
            used = true;
            const idx = undoStack.indexOf(entry);
            if (idx >= 0) { undoStack.splice(idx, 1); clearUndoTimer(); notifyUndoChange(); }
            let ok;
            try { ok = !!(await undoFn()); } catch { ok = false; }
            onResult(ok);
            return ok;
        },
    };
    pruneUndoStack(entry.at, true);
    if (undoStack.length >= UNDO_STACK_MAX) undoStack.shift();
    undoStack.push(entry);
    scheduleUndoPrune();
    notifyUndoChange();
    return { entry, isActive: () => !used && undoStack.includes(entry) };
}

export function syncUndoButtons(view) {
    if (!view) return;
    if (view.activeMode === "inbox" || view.activeMode === "tutor") {
        const n = getUndoCount("triage");
        if (view.backBtn && view.backBtn.isConnected !== false) { view.backBtn.disabled = !n; view.backBtn.setAttr?.("aria-label", t("undoTriageTip")); }
        if (view.triageUndoBtn?.isConnected) {
            view.triageUndoBtn.disabled = !n;
            view.triageUndoBtn.setText(n > 1 ? t("undoTriageCount", { n }) : t("undoTriageBtn"));
            view.triageUndoBtn.toggleClass("is-ready", n > 0);
        }
    } else if (view.backBtn) {
        view.backBtn.disabled = !view.history?.length;
        view.backBtn.setAttr?.("aria-label", t("backTip"));
    }
}

export function registerUndoHotkey(view) {
    view.scope?.register?.(["Mod"], "z", (evt) => {
        if (evt?.shiftKey || evt?.altKey || evt?.isComposing) return;
        if (typeof evt?.target?.closest === "function" && evt.target.closest("input, textarea, select, [contenteditable='true']")) return;
        const scope = undoScopeOf(view);
        if (!getUndoCount(scope)) return;
        evt?.preventDefault?.();
        triggerLastUndo(scope);
        return false;
    });
}

export function pushQuietUndo(undoFn, doneMsg = t("undone"), { scope = "" } = {}) {
    if (!undoFn) return null;
    const { entry, isActive } = pushUndoEntry(undoFn, (ok) => new Notice(ok ? doneMsg : t("cantUndo")), scope);
    return { run: () => entry.run(), isActive };
}

export function undoNotice(msg, undoFn, { scope = "" } = {}) {
    if (!undoFn) { new Notice(msg); return; }
    const { entry } = pushUndoEntry(undoFn, (ok) => new Notice(t(ok ? "undone" : "cantUndo")), scope);
    new Notice(createFragment((f) => {
        f.appendText(msg);
        f.createEl("button", { text: t("undo") }).onclick = () => entry.run();
    }), 10000);
}

export function commitWithUndo(plugin, { field = "", delta = 1, msg, undo, mapEvent = null, onUndo = null, scope = "" }) {
    const syncGoal = () => (plugin.notify ? plugin.notify("goal") : (plugin.views?.() || []).forEach((v) => v.updateGoal?.()));
    if (field) {
        plugin.recordDayPlay((dp) => recordDayCount(dp, field, delta));
        syncGoal();
    }
    if (mapEvent) plugin.emitMap?.(mapEvent);
    undoNotice(msg, async () => {
        const ok = await undo();
        if (ok) {
            if (field) {
                plugin.recordDayPlay((dp) => recordDayCount(dp, field, -delta));
                syncGoal();
            }
            if (mapEvent) plugin.emitMap?.(mapEvent);
        }
        await onUndo?.(ok);
        return ok;
    }, { scope });
}

export { undoScopeOf };
