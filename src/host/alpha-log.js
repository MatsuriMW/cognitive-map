import { parseCwMeta, shiftIsoDay, stripCognitiveMarks } from "../core/card-meta.js";
import { PRIVATE_LOG_HEADER, countRecentEntries, deltaKey, formatDeltaLogLine, parseDeltaLogEntries, parseDismissedKeys } from "../core/delta.js";
import { firstWikiLink, getInboxDir, itemSrcRef, itemUid } from "../core/item-ref.js";
import { appendLine, invalidateVaultCaches, markInternalWrite } from "./vault-edit.js";

const logCache = new WeakMap();
const LOG_TTL_MS = 30 * 1000;

export const DELTA_LOG_FILES = Object.freeze({
    dismissed: "_dismissed.md",
    promoted: "_promoted.md",
    helped: "_helped.md",
    retired: "_retired.md",
});

export function isDeltaLogPath(plugin, filePath) {
    const fp = String(filePath || "");
    const inboxDir = getInboxDir(plugin);
    if (!inboxDir || !fp.startsWith(inboxDir + "/")) return false;
    const rest = fp.slice(inboxDir.length + 1);
    return rest === DELTA_LOG_FILES.dismissed || rest === DELTA_LOG_FILES.promoted
        || rest === DELTA_LOG_FILES.helped || rest === DELTA_LOG_FILES.retired;
}

export function invalidateAlphaCache(vault, kind = null) {
    if (!vault) return;
    if (!kind) { logCache.delete(vault); return; }
    const map = logCache.get(vault);
    if (map) delete map[kind];
}

export function alphaKeyOf(item) {
    const k = parseCwMeta(item?.text || "").key;
    if (k && /^[A-Za-z0-9_-]+$/.test(k)) return k;
    return deltaKey(`${item?.file?.path || ""}\n${stripCognitiveMarks(item?.text || "").slice(0, 160)}`);
}

function logPathOf(plugin, kind) {
    const inboxDir = getInboxDir(plugin), fileName = DELTA_LOG_FILES[kind];
    return inboxDir && fileName ? `${inboxDir}/${fileName}` : "";
}

function getVaultLogSlots(vault) {
    let slots = logCache.get(vault);
    if (!slots) logCache.set(vault, (slots = {}));
    return slots;
}

async function readLogSlot(plugin, kind) {
    const logPath = logPathOf(plugin, kind), vault = plugin?.app?.vault;
    if (!logPath || !vault) return null;
    const slots = getVaultLogSlots(vault);
    const cur = slots[kind];
    if (cur?.data && cur.data.logPath === logPath && Date.now() - cur.data.at < LOG_TTL_MS) return cur.data;
    if (cur?.inflight && cur.inflightPath === logPath) return cur.inflight;

    const slot = (slots[kind] ||= {});
    slot.inflightPath = logPath;
    const gen = (slot.gen = (slot.gen || 0) + 1);
    const run = (async () => {
        const f = vault.getAbstractFileByPath(logPath);
        const raw = f ? await vault.cachedRead(f) : "";
        const entry = {
            at: Date.now(),
            logPath,
            raw,
            entries: null,
            lookup: null,
        };
        if (slot.gen === gen) slot.data = entry;
        return entry;
    })().finally(() => {
        if (slot.inflight === run) { slot.inflight = null; slot.inflightPath = ""; }
    });
    slot.inflight = run;
    return run;
}

function slotEntries(slotData) {
    if (!slotData) return [];
    if (!slotData.entries) {
        slotData.entries = slotData.raw ? parseDeltaLogEntries(slotData.raw) : [];
    }
    return slotData.entries;
}

function slotLookup(slotData) {
    if (!slotData) return { byKey: new Map(), bySrc: new Map() };
    if (!slotData.lookup) slotData.lookup = buildHelpedLookup(slotEntries(slotData));
    return slotData.lookup;
}

export async function readDeltaLogRaw(plugin, kind) {
    return (await readLogSlot(plugin, kind))?.raw || "";
}

export async function readDeltaLogEntries(plugin, kind) {
    return slotEntries(await readLogSlot(plugin, kind));
}

export async function readAllDeltaLogs(plugin) {
    const [dismissed, promoted, helped, retired] = await Promise.all([
        readDeltaLogRaw(plugin, "dismissed"),
        readDeltaLogRaw(plugin, "promoted"),
        readDeltaLogRaw(plugin, "helped"),
        readDeltaLogRaw(plugin, "retired"),
    ]);
    return { dismissed, promoted, helped, retired };
}

export async function appendDeltaLog(plugin, kind, { key = "", topic = "", tag = "", src = "", day = "", dedupe = false } = {}) {
    const path = logPathOf(plugin, kind), vault = plugin?.app?.vault;
    if (!path || !vault) return { ok: false, reason: "noTarget", key, undo: null };
    if (dedupe && key) {
        const cur = await readDeltaLogRaw(plugin, kind);
        if (cur && parseDismissedKeys(cur).has(key)) {
            return { ok: true, skipped: true, key, undo: async () => true };
        }
    }
    const useDay = day || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const line = formatDeltaLogLine({ day: useDay, key, tag, topic, src });
    markInternalWrite(plugin);
    const res = await appendLine(vault, path, PRIVATE_LOG_HEADER, line, PRIVATE_LOG_HEADER);
    invalidateAlphaCache(vault, kind);
    invalidateVaultCaches(plugin, { pool: false, pulse: true });
    return {
        ok: true,
        skipped: false,
        key,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) {
                invalidateAlphaCache(vault, kind);
                invalidateVaultCaches(plugin, { pool: false, pulse: true });
            }
            return ok;
        },
    };
}

export async function logPromotedKey(plugin, { key = "", text = "", src = "", day = "" } = {}) {
    if (!key || !getInboxDir(plugin)) return { ok: true, skipped: true, undo: null };
    return appendDeltaLog(plugin, "promoted", {
        key,
        topic: firstWikiLink(text, { stripMarks: true }),
        src,
        day,
        dedupe: true,
    });
}

export async function logDismissedKey(plugin, { key = "", text = "", fallbackTopic = "", day = "", dedupe = true } = {}) {
    if (!key || !getInboxDir(plugin)) return { ok: false, reason: "changed", undo: null };
    return appendDeltaLog(plugin, "dismissed", {
        key,
        topic: firstWikiLink(text, { stripMarks: true }) || fallbackTopic,
        day,
        dedupe,
    });
}

export async function logDismissedMany(plugin, entries, todayIso = "") {
    const path = logPathOf(plugin, "dismissed"), vault = plugin?.app?.vault;
    if (!path || !vault || !entries?.length) return { ok: true, undo: null };
    const useDay = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const lines = [];
    for (const item of entries) {
        if (!item?.key) continue;
        lines.push(formatDeltaLogLine({
            day: useDay,
            key: item.key,
            topic: firstWikiLink(item.text, { stripMarks: true }) || item.fallbackTopic || "",
        }));
    }
    if (!lines.length) return { ok: true, undo: null };
    markInternalWrite(plugin);
    const res = await appendLine(vault, path, PRIVATE_LOG_HEADER, lines.join("\n"), PRIVATE_LOG_HEADER);
    invalidateAlphaCache(vault, "dismissed");
    invalidateVaultCaches(plugin, { pool: false, pulse: true });
    return {
        ok: true,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) {
                invalidateAlphaCache(vault, "dismissed");
                invalidateVaultCaches(plugin, { pool: false, pulse: true });
            }
            return ok;
        },
    };
}

export async function readHelpedEntries(plugin) {
    return readDeltaLogEntries(plugin, "helped");
}

export function getCachedHelpedLookup(plugin, entries = null) {
    const vault = plugin?.app?.vault;
    const slot = vault ? logCache.get(vault)?.helped?.data : null;
    if (slot && (!entries || slot.entries === entries)) return slotLookup(slot);
    return buildHelpedLookup(entries || []);
}

export function buildHelpedLookup(entries) {
    const byKey = new Map(), bySrc = new Map();
    if (!Array.isArray(entries) || !entries.length) return { byKey, bySrc };
    entries.forEach((e, idx) => {
        if (e?.key) {
            let s = byKey.get(e.key);
            if (!s) byKey.set(e.key, (s = new Set()));
            s.add(idx);
        }
        if (e?.src) {
            let s = bySrc.get(e.src);
            if (!s) bySrc.set(e.src, (s = new Set()));
            s.add(idx);
        }
    });
    return { byKey, bySrc };
}

export function helpedCountInLookup(lookup, item) {
    if (!item || !lookup || (!lookup.byKey.size && !lookup.bySrc.size)) return 0;
    const keyHits = lookup.byKey.get(alphaKeyOf(item));
    const src = itemSrcRef(item);
    const srcHits = src ? lookup.bySrc.get(src) : null;
    if (!keyHits && !srcHits) return 0;
    if (!keyHits) return srcHits.size;
    if (!srcHits) return keyHits.size;
    const union = new Set(keyHits);
    for (const idx of srcHits) union.add(idx);
    return union.size;
}

export async function readHelpedCount(plugin, item) {
    if (!item) return 0;
    const slot = await readLogSlot(plugin, "helped");
    return slot ? helpedCountInLookup(slotLookup(slot), item) : 0;
}

export async function logHelpedCard(plugin, item, todayIso = "") {
    if (!item) return { ok: false, reason: "noTarget" };
    const res = await appendDeltaLog(plugin, "helped", {
        key: alphaKeyOf(item),
        topic: firstWikiLink(item.text, { stripMarks: true }),
        src: itemSrcRef(item),
        day: todayIso,
    });
    if (!res.ok) return { ok: false, reason: res.reason };
    const count = await readHelpedCount(plugin, item);
    return { ok: true, key: res.key, count, undo: res.undo };
}

export async function logRetiredCard(plugin, item, { tag = "obsolete", todayIso = "" } = {}) {
    if (!item) return { ok: true, key: "", undo: async () => true };
    const res = await appendDeltaLog(plugin, "retired", {
        key: alphaKeyOf(item),
        tag,
        topic: firstWikiLink(item.text, { stripMarks: true }),
        src: itemSrcRef(item),
        day: todayIso,
    });
    if (!res.ok) return { ok: true, key: "", undo: async () => true };
    return { ok: true, key: res.key, undo: res.undo };
}

export async function readWeeklyPromotedCount(plugin, todayIso = "") {
    const raw = await readDeltaLogRaw(plugin, "promoted");
    if (!raw) return 0;
    const end = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    return countRecentEntries(raw, shiftIsoDay(end, -6), end);
}

export async function readAlphaSummary(plugin, todayIso = "") {
    const [weeklyPromoted, entries] = await Promise.all([
        readWeeklyPromotedCount(plugin, todayIso),
        readHelpedEntries(plugin),
    ]);
    return { weeklyPromoted, totalHelped: entries.length };
}

export async function readRetiredCount(plugin) {
    return (await readDeltaLogEntries(plugin, "retired")).length;
}

export async function readCrystallizedMap(plugin) {
    const entries = await readDeltaLogEntries(plugin, "retired");
    const out = new Map();
    for (const e of entries) {
        if (e.tag !== "crystallized" || !e.topic) continue;
        const k = e.topic.split("/").pop().trim().toLowerCase();
        if (k) out.set(k, (out.get(k) || 0) + 1);
    }
    return out;
}

export async function readWeeklyPromoteBreakdown(plugin, todayIso = "") {
    const [promEntries, retEntries] = await Promise.all([
        readDeltaLogEntries(plugin, "promoted"),
        readDeltaLogEntries(plugin, "retired"),
    ]);
    const end = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const start = shiftIsoDay(end, -6);
    const recentProm = promEntries.filter((e) => e.date >= start && e.date <= end);
    const recentRet = retEntries.filter((e) => e.date >= start && e.date <= end);
    const crystallized = recentRet.filter((e) => e.tag === "crystallized" || e.tag === "merged").length;
    const topics = recentProm.map((e) => e.topic.split("/").pop().trim().toLowerCase()).filter(Boolean);
    return { total: recentProm.length, topics, crystallized };
}

export function tutorKeyOf(plugin, item) {
    if (!item) return "";
    return plugin?.scheduler?.local?.noteKey?.(item) || itemUid(item);
}

export function getTutorDepthMap(plugin) {
    const out = new Map();
    const saved = plugin?.lsGet?.("tutor-depth") || {};
    const localTutor = plugin?.scheduler?.local?.state?.tutor || {};
    for (const src of [saved, localTutor]) {
        if (!src || typeof src !== "object") continue;
        for (const [k, n] of Object.entries(src)) {
            const val = Math.max(0, Number(n) || 0);
            if (k && val > (out.get(k) || 0)) out.set(k, val);
        }
    }
    return out;
}

export function bumpTutorDepth(plugin, item, delta = 1) {
    const key = tutorKeyOf(plugin, item);
    if (!key) return 0;
    const saved = { ...plugin?.lsGet?.("tutor-depth") };
    const localTutor = plugin?.scheduler?.local?.state?.tutor || {};
    const prev = Math.max(Number(saved[key]) || 0, Number(localTutor[key]) || 0);
    const next = Math.max(0, prev + delta);
    if (next > 0) saved[key] = next;
    else delete saved[key];
    plugin?.lsSet?.("tutor-depth", saved);
    const loc = plugin?.scheduler?.local;
    if (loc?.loaded && loc.state) {
        loc.state.tutor ||= {};
        if (next > 0) loc.state.tutor[key] = next;
        else delete loc.state.tutor[key];
        if (delta < 0) loc._tutorOverridden?.add(key);
        (loc.markDirty || loc.scheduleSave)?.call(loc);
    }
    plugin?.emitMap?.({ type: "tutor", it: item, count: next, delta });
    return next;
}

export function migrateTutorDepthStorage(plugin, oldKey, newKey) {
    if (!plugin?.lsGet || !plugin?.lsSet || !oldKey || !newKey || oldKey === newKey) return false;
    const saved = plugin.lsGet("tutor-depth");
    if (!saved || typeof saved !== "object" || !Object.prototype.hasOwnProperty.call(saved, oldKey)) return false;
    const next = { ...saved };
    const merged = Math.max(Number(next[oldKey]) || 0, Number(next[newKey]) || 0);
    if (merged > 0) next[newKey] = merged;
    else delete next[newKey];
    delete next[oldKey];
    plugin.lsSet("tutor-depth", next);
    return true;
}
