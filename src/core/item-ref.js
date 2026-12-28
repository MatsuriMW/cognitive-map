import { INBOX_STALE_DAYS } from "./constants.js";
import { diffIsoDays, splitFenceSegments, stripCognitiveMarks } from "./card-meta.js";
import { trimSlashes } from "./utils.js";

export const WIKILINK_RE = /\[\[([^\]|#\r\n]+)(?:[|#][^\]]*)?\]\]/g;
const INLINE_CODE_RE = /(`+)[\s\S]*?\1/g;
const OBSIDIAN_COMMENT_RE = /%%[\s\S]*?%%/g;
const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;

function stripCodeAndComments(text) {
    const raw = String(text || "");
    const nonFenced = (raw.includes("```") || raw.includes("~~~"))
        ? splitFenceSegments(raw).filter((seg) => !seg.fenced).map((seg) => seg.lines.join("\n")).join("\n")
        : raw;
    return nonFenced
        .replace(INLINE_CODE_RE, " ")
        .replace(OBSIDIAN_COMMENT_RE, " ")
        .replace(HTML_COMMENT_RE, " ");
}

export function extractWikiLinks(text, { basename = false, lower = false, stripMarks = false, excludeCode = false } = {}) {
    let src = stripMarks ? stripCognitiveMarks(text) : String(text || "");
    if (excludeCode) src = stripCodeAndComments(src);
    const out = [];
    const seen = new Set();
    for (const m of src.matchAll(WIKILINK_RE)) {
        let name = m[1];
        if (basename) name = name.split("/").pop();
        name = name.trim();
        if (lower) name = name.toLowerCase();
        if (!name || seen.has(name)) continue;
        seen.add(name);
        out.push(name);
    }
    return out;
}

export function firstWikiLink(text, opts = {}) {
    return extractWikiLinks(text, opts)[0] || "";
}

export const itemUid = (it) => (it?.file?.path ? `${it.file.path}#${it.line ?? 0}` : "");

export const itemSrcRef = (it) => (it?.file?.path ? `${it.file.path}#L${(it.line ?? 0) + 1}` : "");

export const getInboxDir = (plugin) => trimSlashes(plugin?.settings?.inboxFolder || "");

export function partitionInboxDrafts(drafts, todayIso, staleDays = INBOX_STALE_DAYS) {
    const ready = [], cooling = [], stale = [];
    for (const d of drafts || []) {
        const cool = d.meta?.cool || "", age = diffIsoDays(d.dateIso, todayIso);
        if (cool && cool > todayIso) cooling.push(d);
        else if (age > staleDays) stale.push(d);
        else ready.push(d);
    }
    return { ready, cooling, stale };
}
