import { parseCwMeta, shiftIsoDay, stripCognitiveMarks } from "./card-meta.js";
import { PRIVATE_LOG_HEADER, countRecentEntries, deltaKey, formatDeltaLogLine, parseDeltaLogEntries } from "./delta.js";
import { trimSlashes } from "./utils.js";
import { appendLine, invalidateVaultCaches, markInternalWrite } from "./vault-edit.js";

const helpedCache = new WeakMap();
const HELPED_TTL_MS = 30 * 1000;

export function invalidateAlphaCache(vault) {
    if (vault) helpedCache.delete(vault);
}

export function alphaKeyOf(item) {
    const k = parseCwMeta(item?.text || "").key;
    if (k && /^[A-Za-z0-9_-]+$/.test(k)) return k;
    return deltaKey(`${item?.file?.path || ""}\n${stripCognitiveMarks(item?.text || "").slice(0, 160)}`);
}

function entryLine(item, day, tag = "") {
    const key = alphaKeyOf(item);
    const clean = stripCognitiveMarks(item?.text || "");
    const linkM = clean.match(/\[\[([^\]|#\n]+)/);
    const topic = linkM ? linkM[1].trim() : "";
    const src = item?.file?.path ? `${item.file.path}#L${(item.line ?? 0) + 1}` : "";
    return { key, line: formatDeltaLogLine({ day, key, tag, topic, src }) };
}

async function readHelpedCacheEntry(plugin) {
    const inboxDir = trimSlashes(plugin.settings?.inboxFolder || "");
    const vault = plugin.app?.vault;
    if (!inboxDir || !vault) return null;
    const logPath = `${inboxDir}/_helped.md`;
    const cached = helpedCache.get(vault);
    if (cached && cached.logPath === logPath && Date.now() - cached.at < HELPED_TTL_MS) return cached;
    const f = vault.getAbstractFileByPath(logPath);
    const raw = f ? await vault.cachedRead(f) : "";
    const entries = raw ? parseDeltaLogEntries(raw) : [];
    const entry = { at: Date.now(), logPath, entries, lookup: buildHelpedLookup(entries) };
    helpedCache.set(vault, entry);
    return entry;
}

export async function readHelpedEntries(plugin) {
    return (await readHelpedCacheEntry(plugin))?.entries || [];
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
    const src = item.file?.path ? `${item.file.path}#L${(item.line ?? 0) + 1}` : "";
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
    const cached = await readHelpedCacheEntry(plugin);
    return cached ? helpedCountInLookup(cached.lookup, item) : 0;
}

export async function logHelpedCard(plugin, item, todayIso = "") {
    const inboxDir = trimSlashes(plugin.settings?.inboxFolder || ""), vault = plugin.app?.vault;
    if (!inboxDir || !vault || !item) return { ok: false, reason: "noTarget" };
    const day = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const { key, line } = entryLine(item, day);
    markInternalWrite(plugin);
    const res = await appendLine(vault, `${inboxDir}/_helped.md`, PRIVATE_LOG_HEADER, line, PRIVATE_LOG_HEADER);
    invalidateAlphaCache(vault);
    invalidateVaultCaches(plugin, { pool: false, pulse: true });
    const count = await readHelpedCount(plugin, item);
    return {
        ok: true, key, count,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) { invalidateAlphaCache(vault); invalidateVaultCaches(plugin, { pool: false, pulse: true }); }
            return ok;
        },
    };
}

export async function logRetiredCard(plugin, item, { tag = "obsolete", todayIso = "" } = {}) {
    const inboxDir = trimSlashes(plugin.settings?.inboxFolder || ""), vault = plugin.app?.vault;
    if (!inboxDir || !vault || !item) return { ok: true, key: "", undo: async () => true };
    const day = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const { key, line } = entryLine(item, day, tag);
    markInternalWrite(plugin);
    const res = await appendLine(vault, `${inboxDir}/_retired.md`, PRIVATE_LOG_HEADER, line, PRIVATE_LOG_HEADER);
    invalidateVaultCaches(plugin, { pool: false, pulse: true });
    return {
        ok: true, key,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) invalidateVaultCaches(plugin, { pool: false, pulse: true });
            return ok;
        },
    };
}

export async function readWeeklyPromotedCount(plugin, todayIso = "") {
    const inboxDir = trimSlashes(plugin.settings?.inboxFolder || ""), vault = plugin.app?.vault;
    if (!inboxDir || !vault) return 0;
    const f = vault.getAbstractFileByPath(`${inboxDir}/_promoted.md`);
    if (!f) return 0;
    const end = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const start = shiftIsoDay(end, -6);
    return countRecentEntries(await vault.cachedRead(f), start, end);
}

export async function readAlphaSummary(plugin, todayIso = "") {
    const [weeklyPromoted, entries] = await Promise.all([
        readWeeklyPromotedCount(plugin, todayIso),
        readHelpedEntries(plugin),
    ]);
    return { weeklyPromoted, totalHelped: entries.length };
}

export async function readRetiredCount(plugin) {
    const inboxDir = trimSlashes(plugin?.settings?.inboxFolder || ""), vault = plugin?.app?.vault;
    if (!inboxDir || !vault) return 0;
    const f = vault.getAbstractFileByPath(`${inboxDir}/_retired.md`);
    if (!f) return 0;
    const raw = await vault.cachedRead(f);
    return raw ? parseDeltaLogEntries(raw).length : 0;
}

export function tutorKeyOf(plugin, item) {
    if (!item) return "";
    return plugin?.scheduler?.local?.noteKey?.(item) || (item?.file?.path ? `${item.file.path}#${item.line ?? 0}` : "");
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
