import { logDismissedKey, logDismissedMany, logPromotedKey } from "./alpha-log.js";
import { parseCwMeta, setCwCool, shiftIsoDay, stripCognitiveMarks, stripCwMeta } from "../core/card-meta.js";
import { CARD_TAG_STRIP_RE, plain, unCloze } from "../core/card-text.js";
import { buildCwComment } from "../core/delta.js";
import { getInboxDir } from "../core/item-ref.js";
import { detectEol, splitLines, trimSlashes } from "../core/utils.js";
import { appendLine, invalidateVaultCaches, markInternalWrite, removeExactBlock, removeExactBlockText, restoreExact, swapExactBlock } from "./vault-edit.js";

function insertIntoTarget(data, cleaned, beforeRe) {
    const eol = detectEol(data);
    const L = splitLines(data);
    if (beforeRe) {
        const idx = L.findIndex((l) => beforeRe.test(l));
        if (idx >= 0) {
            const ins = splitLines(cleaned);
            if (idx > 0 && L[idx - 1].trim() !== "") ins.unshift("");
            ins.push("");
            L.splice(idx, 0, ...ins);
            return L.join(eol);
        }
    }
    const trimmed = data.replace(/(?:\r?\n)+$/, "");
    const body = splitLines(cleaned).join(eol);
    return trimmed ? `${trimmed}${eol}${eol}${body}${eol}` : `${body}${eol}`;
}

const fmtCw = (meta) => {
    const cw = buildCwComment(meta || {});
    return cw ? ` ${cw}` : "";
};

function parseAnchorRe(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;
    try { return new RegExp(s); } catch { return null; }
}

export async function promoteDraft(plugin, draft, todayIso = "") {
    const vault = plugin.app.vault;
    const targetPath = trimSlashes(plugin.settings.inboxPromoteTarget) || plugin.tracker.journalPath(Date.now());
    const targetFile = vault.getAbstractFileByPath(targetPath);
    if (!targetFile) return { ok: false, reason: "noTarget", targetPath };

    const srcCur = await vault.cachedRead(draft.file);
    if (removeExactBlockText(srcCur, draft.line, draft.text) == null) return { ok: false, reason: "changed" };

    const cleaned = stripCwMeta(draft.text).trimEnd();
    if (splitLines(await vault.cachedRead(targetFile)).join("\n").includes(splitLines(cleaned.trim()).join("\n"))) return { ok: false, reason: "dupTarget", targetPath };

    const beforeRe = parseAnchorRe(plugin.settings.inboxInsertBefore);
    let beforeTarget = "", afterTarget = "";
    markInternalWrite(plugin);
    await vault.process(targetFile, (data) => { beforeTarget = data; afterTarget = insertIntoTarget(data, cleaned, beforeRe); return afterTarget; });

    const srcDel = await removeExactBlock(vault, draft.file, draft.line, draft.text);
    if (!srcDel.ok) { await restoreExact(vault, targetFile, afterTarget, beforeTarget); return { ok: false, reason: "changed" }; }

    const meta = { ...parseCwMeta(draft.text), ...draft.meta };
    const day = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const logRes = await logPromotedKey(plugin, { key: meta.key, text: draft.text, src: meta.src, day });
    const logUndo = logRes.skipped ? null : logRes.undo;

    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    return {
        ok: true, targetPath,
        undo: async () => {
            markInternalWrite(plugin);
            if (!(await restoreExact(vault, draft.file, srcDel.after, srcDel.before))) return false;
            if (!(await restoreExact(vault, targetFile, afterTarget, beforeTarget))) {
                await restoreExact(vault, draft.file, srcDel.before, srcDel.after);
                return false;
            }
            if (logUndo) await logUndo();
            invalidateVaultCaches(plugin, { pool: true, pulse: true });
            return true;
        },
    };
}

export async function promoteBlockDirect(plugin, blockText, { key = "", src = "", todayIso = "" } = {}) {
    const vault = plugin.app.vault;
    const targetPath = trimSlashes(plugin.settings.inboxPromoteTarget) || plugin.tracker.journalPath(Date.now());
    const targetFile = vault.getAbstractFileByPath(targetPath);
    if (!targetFile) return { ok: false, reason: "noTarget", targetPath };

    const raw = String(blockText || "").trim(), meta = parseCwMeta(raw), cleaned = stripCwMeta(raw).trimEnd();
    if (!cleaned) return { ok: false, reason: "changed" };
    if (splitLines(await vault.cachedRead(targetFile)).join("\n").includes(splitLines(cleaned.trim()).join("\n"))) return { ok: false, reason: "dupTarget", targetPath };

    const beforeRe = parseAnchorRe(plugin.settings.inboxInsertBefore);
    let beforeTarget = "", afterTarget = "";
    markInternalWrite(plugin);
    await vault.process(targetFile, (data) => { beforeTarget = data; afterTarget = insertIntoTarget(data, cleaned, beforeRe); return afterTarget; });

    const day = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const logRes = await logPromotedKey(plugin, { key: key || meta.key, text: raw, src: src || meta.src, day });
    const logUndo = logRes.skipped ? null : logRes.undo;

    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    return {
        ok: true, targetPath,
        undo: async () => {
            markInternalWrite(plugin);
            if (!(await restoreExact(vault, targetFile, afterTarget, beforeTarget))) return false;
            if (logUndo) await logUndo();
            invalidateVaultCaches(plugin, { pool: true, pulse: true });
            return true;
        },
    };
}

export async function editDraft(plugin, draft, nextText) {
    const clean = splitLines(nextText || "").join("\n").trimEnd();
    if (!clean.trim()) return { ok: false, reason: "changed" };
    if (clean === splitLines(draft.text || "").join("\n")) return { ok: true, text: clean, unchanged: true, undo: async () => true };
    markInternalWrite(plugin);
    const res = await swapExactBlock(plugin.app.vault, draft.file, draft.line, draft.text, clean);
    if (!res.ok) return { ok: false, reason: "changed" };
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true, text: clean, unchanged: false,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await restoreExact(plugin.app.vault, draft.file, res.after, res.before);
            if (ok) invalidateVaultCaches(plugin, { pool: true });
            return ok;
        },
    };
}

export async function dismissDraft(plugin, draft, todayIso) {
    const vault = plugin.app.vault;
    markInternalWrite(plugin);
    const srcDel = await removeExactBlock(vault, draft.file, draft.line, draft.text);
    if (!srcDel.ok) return { ok: false, reason: "changed" };

    let logUndo = null;
    const key = draft.meta?.key;
    if (key && getInboxDir(plugin)) {
        const lr = await logDismissedKey(plugin, { key, text: draft.text, day: todayIso, dedupe: false });
        logUndo = lr.undo;
    }

    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    return {
        ok: true,
        undo: async () => {
            markInternalWrite(plugin);
            if (!(await restoreExact(vault, draft.file, srcDel.after, srcDel.before))) return false;
            if (logUndo) await logUndo();
            invalidateVaultCaches(plugin, { pool: true, pulse: true });
            return true;
        },
    };
}

export async function dismissMany(plugin, drafts, todayIso) {
    const vault = plugin.app.vault;
    const byFile = new Map();
    for (const d of drafts || []) {
        const key = d?.file?.path;
        if (!key) continue;
        let list = byFile.get(key);
        if (!list) byFile.set(key, (list = []));
        list.push(d);
    }
    const edits = [], removed = [];
    markInternalWrite(plugin);
    for (const list of byFile.values()) {
        list.sort((a, b) => b.line - a.line);
        const file = list[0].file;
        let before = "", after = "", count = 0;
        await vault.process(file, (data) => {
            before = data;
            let cur = data;
            for (const d of list) {
                const next = removeExactBlockText(cur, d.line, d.text);
                if (next == null) continue;
                cur = next;
                count++;
                removed.push(d);
            }
            after = cur;
            return count ? cur : data;
        });
        if (count) edits.push({ file, before, after });
    }
    if (!removed.length) return { ok: false, count: 0, undo: async () => true };

    let logUndo = null;
    if (getInboxDir(plugin)) {
        const logEntries = removed.filter((d) => d.meta?.key).map((d) => ({ key: d.meta.key, text: d.text }));
        if (logEntries.length) {
            const lr = await logDismissedMany(plugin, logEntries, todayIso);
            logUndo = lr.undo;
        }
    }
    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    return {
        ok: true,
        count: removed.length,
        undo: async () => {
            markInternalWrite(plugin);
            let all = true;
            for (let i = edits.length - 1; i >= 0; i--) {
                const { file, before, after } = edits[i];
                if (!(await restoreExact(vault, file, after, before))) all = false;
            }
            if (logUndo && !(await logUndo())) all = false;
            invalidateVaultCaches(plugin, { pool: true, pulse: true });
            return all;
        },
    };
}

export async function deferDraft(plugin, draft, todayIso) {
    const base = draft.meta?.cool && draft.meta.cool > todayIso ? draft.meta.cool : todayIso;
    const nextCool = shiftIsoDay(base, 1), lines = splitLines(draft.text);
    const idx = Math.max(0, lines.findIndex((l) => /<!--\s*cw:/.test(l)));
    lines[idx] = setCwCool(lines[idx], nextCool);
    markInternalWrite(plugin);
    const res = await swapExactBlock(plugin.app.vault, draft.file, draft.line, draft.text, lines.join("\n"));
    if (!res.ok) return { ok: false, reason: "changed" };
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true, cool: nextCool,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await restoreExact(plugin.app.vault, draft.file, res.after, res.before);
            if (ok) invalidateVaultCaches(plugin, { pool: true });
            return ok;
        },
    };
}

export async function moveDraftToTutor(plugin, draft) {
    const vault = plugin.app.vault, inboxDir = getInboxDir(plugin);
    if (!inboxDir) return { ok: false, reason: "changed" };
    if (removeExactBlockText(await vault.cachedRead(draft.file), draft.line, draft.text) == null) return { ok: false, reason: "changed" };

    const firstRaw = splitLines(draft.text)[0] || "";
    let summary = plain(firstRaw.replace(CARD_TAG_STRIP_RE, "")) || plain(draft.text);
    if (summary.length > 120) summary = summary.slice(0, 119) + "…";
    const meta = Object.keys(draft.meta || {}).length ? draft.meta : parseCwMeta(draft.text);
    markInternalWrite(plugin);
    const tgt = await appendLine(vault, `${inboxDir}/Tutor Queue.md`, "", `- [ ] ${summary} #ct/tutor${fmtCw(meta)}`);

    const srcDel = await removeExactBlock(vault, draft.file, draft.line, draft.text);
    if (!srcDel.ok) { await tgt.undo(); return { ok: false, reason: "changed" }; }
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true,
        undo: async () => {
            markInternalWrite(plugin);
            if (!(await restoreExact(vault, draft.file, srcDel.after, srcDel.before))) return false;
            await tgt.undo();
            invalidateVaultCaches(plugin, { pool: true });
            return true;
        },
    };
}

export async function keepPlainDraft(plugin, draft) {
    const next = stripCognitiveMarks(unCloze(draft.text.replace(CARD_TAG_STRIP_RE, "")));
    markInternalWrite(plugin);
    const res = await swapExactBlock(plugin.app.vault, draft.file, draft.line, draft.text, next);
    if (!res.ok) return { ok: false, reason: "changed" };
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await restoreExact(plugin.app.vault, draft.file, res.after, res.before);
            if (ok) invalidateVaultCaches(plugin, { pool: true });
            return ok;
        },
    };
}

export async function toggleTutorDone(plugin, item) {
    const next = item.text.replace(/^(\s*-\s+\[)\s(\])/, "$1x$2");
    if (next === item.text) return { ok: false, reason: "changed" };
    markInternalWrite(plugin);
    const res = await swapExactBlock(plugin.app.vault, item.file, item.line, item.text, next);
    if (!res.ok) return { ok: false, reason: "changed" };
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await restoreExact(plugin.app.vault, item.file, res.after, res.before);
            if (ok) invalidateVaultCaches(plugin, { pool: true });
            return ok;
        },
    };
}

export async function queueTutorItem(plugin, { text = "", src = "", reason = "", key = "", todayIso = "" } = {}) {
    const inboxDir = getInboxDir(plugin);
    if (!inboxDir) return { ok: false, reason: "noTarget" };
    const firstRaw = String(text || "").split(/\r?\n/, 1)[0].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(CARD_TAG_STRIP_RE, "");
    let summary = plain(firstRaw) || plain(String(text || ""));
    if (!summary) return { ok: false, reason: "changed" };
    if (summary.length > 120) summary = summary.slice(0, 119) + "…";
    const targetPath = `${inboxDir}/Tutor Queue.md`, vault = plugin.app.vault;
    const day = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const line = `- [ ] ${summary} #ct/tutor${fmtCw({ src, cool: day, reason, key })}`;
    const existing = vault.getAbstractFileByPath(targetPath);
    if (existing) {
        const cur = await vault.cachedRead(existing);
        if (key && cur.includes(`key=${key}`)) return { ok: false, reason: "harvestDupKey", targetPath, summary };
        if (cur.includes(`- [ ] ${summary} #ct/tutor`)) return { ok: false, reason: "dupTarget", targetPath, summary };
    }
    markInternalWrite(plugin);
    const res = await appendLine(vault, targetPath, "", line, "");
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true, path: targetPath, line, summary,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) invalidateVaultCaches(plugin, { pool: true });
            return ok;
        },
    };
}

export async function replaceCardBlock(plugin, item, nextRaw) {
    let cleaned = stripCwMeta(String(nextRaw || "").trim()).trimEnd();
    if (!cleaned) return { ok: false, reason: "changed" };
    const idRe = /(\s+\^[\w-]+)\s*$/;
    const origLines = splitLines(item.text), nextLines = splitLines(cleaned);
    const m0 = origLines[0].match(idRe);
    if (m0 && !idRe.test(nextLines[0])) {
        nextLines[0] += m0[1];
    } else if (origLines.length > 1) {
        const mLast = origLines[origLines.length - 1].match(idRe);
        if (mLast && !nextLines.some((l) => idRe.test(l))) nextLines[nextLines.length - 1] += mLast[1];
    }
    cleaned = nextLines.join("\n");
    if (cleaned === splitLines(item.text || "").join("\n")) return { ok: true, text: cleaned, unchanged: true, undo: async () => true };
    const local = plugin?.scheduler?.local;
    const oldKey = local?.noteKey ? local.noteKey(item) : "";
    markInternalWrite(plugin);
    const res = await swapExactBlock(plugin.app.vault, item.file, item.line, item.text, cleaned);
    if (!res.ok) return { ok: false, reason: "changed" };
    const newKey = local?.noteKey ? local.noteKey({ ...item, text: cleaned }) : "";
    const migrated = !!(oldKey && newKey && oldKey !== newKey && local.migrateNoteKey?.(oldKey, newKey));
    invalidateVaultCaches(plugin, { pool: true });
    return {
        ok: true, text: cleaned, unchanged: false,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await restoreExact(plugin.app.vault, item.file, res.after, res.before);
            if (ok) {
                if (migrated) local.migrateNoteKey?.(newKey, oldKey);
                invalidateVaultCaches(plugin, { pool: true });
            }
            return ok;
        },
    };
}
