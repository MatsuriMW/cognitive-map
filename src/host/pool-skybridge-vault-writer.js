import { normalizeLlmDraft } from "../core/delta-draft.js";
import { buildContrastLlmPrompt } from "../core/pool-contrast-draft.js";
import { detectEol, splitLines } from "../core/utils.js";
import { callTutorLlm } from "./tutor-llm.js";
import { invalidateVaultCaches, locateBlockLine, markInternalWrite, restoreExact } from "./vault-edit.js";

function applyGroupToContent(data, group) {
    const eol = detectEol(data);
    const lines = splitLines(data);
    // Apply bottom-up so earlier replacements never shift line indices of upper blocks in the same file.
    for (const ed of group) {
        const at = locateBlockLine(lines, ed.item.line, ed.item.text);
        if (at < 0) return { ok: false, after: data };
        lines.splice(at, splitLines(ed.item.text).length, ...splitLines(ed.after));
    }
    return { ok: true, after: lines.join(eol) };
}

export async function applySkybridgeLinkEdits(plugin, edits) {
    const vault = plugin?.app?.vault;
    if (!vault?.process) return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
    const valid = (Array.isArray(edits) ? edits : []).filter(
        (ed) => ed?.item?.file && typeof ed.after === "string" && ed.after !== ed.item.text,
    );
    if (!valid.length) return { ok: false, reason: "changed", changedCount: 0, migrated: [] };

    const local = plugin?.scheduler?.local;
    const prepared = valid.map((ed) => ({
        ...ed,
        oldKey: local?.noteKey ? local.noteKey(ed.item) : "",
    }));

    const byFile = new Map();
    for (const ed of prepared) {
        const key = ed.item.file.path;
        let list = byFile.get(key);
        if (!list) byFile.set(key, (list = []));
        list.push(ed);
    }

    const appliedFiles = [];
    const appliedEdits = [];
    const rollbackFiles = async () => {
        markInternalWrite(plugin);
        for (let i = appliedFiles.length - 1; i >= 0; i--) {
            const f = appliedFiles[i];
            try { await restoreExact(vault, f.file, f.after, f.before); } catch { /* best-effort rollback */ }
        }
    };

    markInternalWrite(plugin);
    for (const list of byFile.values()) {
        list.sort((a, b) => (b.item.line ?? 0) - (a.item.line ?? 0));
        const file = list[0].item.file;
        let before = "", after = "", matched = false;
        try {
            await vault.process(file, (data) => {
                before = data;
                const res = applyGroupToContent(data, list);
                if (!res.ok) return data;
                matched = true;
                after = res.after;
                return after;
            });
        } catch {
            await rollbackFiles();
            return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
        }
        if (!matched) {
            await rollbackFiles();
            return { ok: false, reason: "changed", changedCount: 0, migrated: [] };
        }
        appliedFiles.push({ file, before, after });
        appliedEdits.push(...list);
    }

    const migrated = [];
    if (local?.noteKey && local?.migrateNoteKey) {
        for (const ed of appliedEdits) {
            const newKey = local.noteKey({ ...ed.item, text: ed.after });
            if (ed.oldKey && newKey && ed.oldKey !== newKey && local.migrateNoteKey(ed.oldKey, newKey)) {
                migrated.push({ oldKey: ed.oldKey, newKey });
            }
        }
    }

    invalidateVaultCaches(plugin, { pool: true });

    const undo = async () => {
        markInternalWrite(plugin);
        const restored = [];
        let allOk = true;
        for (let i = appliedFiles.length - 1; i >= 0; i--) {
            const f = appliedFiles[i];
            const ok = await restoreExact(vault, f.file, f.after, f.before);
            if (!ok) { allOk = false; break; }
            restored.push(f);
        }
        if (!allOk) {
            for (const f of restored) {
                try { await restoreExact(vault, f.file, f.before, f.after); } catch { /* best-effort */ }
            }
            return false;
        }
        for (let i = migrated.length - 1; i >= 0; i--) {
            const { oldKey, newKey } = migrated[i];
            local?.migrateNoteKey?.(newKey, oldKey);
        }
        invalidateVaultCaches(plugin, { pool: true });
        return true;
    };

    return {
        ok: true,
        changedCount: appliedEdits.length,
        fileCount: appliedFiles.length,
        migrated,
        undo,
    };
}

export async function synthesizeContrastWithLlm(plugin, cardA, cardB, { map = null, coolIso = "", langCode = "zh", reasonLabel = "" } = {}) {
    const built = buildContrastLlmPrompt(cardA, cardB, { map, coolIso, langCode, reasonLabel });
    const reply = await callTutorLlm(plugin.settings, built.system, [{ role: "user", content: built.prompt }]);
    let normalized = normalizeLlmDraft(reply, built.cand, {
        coolIso,
        reasonLabel: reasonLabel || (langCode === "zh" ? "地图对比" : "Map contrast"),
    });
    const lines = splitLines(normalized);
    if (lines.length && !/#ct\/contrast(?![\w-])/i.test(lines[0])) {
        if (/#ct\/[a-z0-9-]+(?![\w-])/i.test(lines[0])) {
            lines[0] = lines[0].replace(/#ct\/[a-z0-9-]+(?![\w-])/i, "#ct/contrast");
        } else if (/#(?:card|flashcard|reversed)\b/i.test(lines[0])) {
            lines[0] = lines[0].replace(/(#(?:card|flashcard|reversed)(?:-\w+)?)/i, "#ct/contrast $1");
        } else if (/<!--\s*cw:/.test(lines[0])) {
            lines[0] = lines[0].replace(/(\s*<!--\s*cw:)/, " #ct/contrast$1");
        } else {
            lines[0] = `${lines[0].replace(/[ \t]+$/, "")} #ct/contrast`;
        }
        normalized = lines.join("\n");
    }
    return { text: normalized, key: built.key, topicA: built.topicA, topicB: built.topicB };
}
