import { extractWikiLinks } from "./item-ref.js";
import { detectEol, splitLines } from "./utils.js";

const INVALID_LINK_RE = /[[\]|#\r\n]/;

// Trailing metadata tokens peeled right-to-left on line 0 so [[Link]] stays outside clozes and before tags/comments/^block-id.
const TRAILING_TOKEN_PATTERNS = [
    /[ \t]+\^[\w-]+$/,
    /[ \t]*<!--(?:(?!-->)[\s\S])*-->$/,
    /[ \t]*#(?:card|flashcard|reversed)(?:-reminder|-reverse|\/reverse)?(?![\w-])$/i,
    /[ \t]*#ct\/[a-z0-9-]+(?![\w-])$/i,
];

export function megaLinkLimitFor(map) {
    return Math.max(35, Math.round((map?.cards?.length || 0) * 0.025));
}

export function linkKeyOf(raw) {
    return String(raw || "").split("/").pop().trim().toLowerCase();
}

export function sanitizeBridgeLinkName(raw) {
    let s = String(raw || "").trim();
    if (s.startsWith("[[") && s.endsWith("]]")) s = s.slice(2, -2).trim();
    if (!s) return { ok: false, name: "", reason: "empty" };
    if (INVALID_LINK_RE.test(s)) return { ok: false, name: s, reason: "invalid" };
    return { ok: true, name: s, reason: "" };
}

export function isMegaLink(linkName, map) {
    const limit = megaLinkLimitFor(map);
    const key = linkKeyOf(linkName);
    const count = key && map?.linkIndex instanceof Map ? (map.linkIndex.get(key)?.length || 0) : 0;
    return { isMega: count > limit, count, limit };
}

export function sharedBridgeLinks(cardA, cardB, map = null) {
    if (!cardA?.links?.length || !cardB?.links?.length) return [];
    const setB = new Set(cardB.links.map((k) => String(k || "").toLowerCase()));
    const linkIndex = map?.linkIndex instanceof Map ? map.linkIndex : null;
    const linkNames = map?.linkNames instanceof Map ? map.linkNames : null;
    const limit = megaLinkLimitFor(map);
    const out = [];
    const seen = new Set();
    for (const rawKey of cardA.links) {
        const k = String(rawKey || "").toLowerCase();
        if (!k || seen.has(k) || !setB.has(k)) continue;
        if (linkIndex && (linkIndex.get(k)?.length || 0) > limit) continue;
        seen.add(k);
        out.push(linkNames?.get(k) || rawKey);
    }
    return out;
}

export function insertWikiLinkInCardBlock(rawText, linkName) {
    const clean = sanitizeBridgeLinkName(linkName);
    if (!clean.ok) return { text: String(rawText ?? ""), changed: false, alreadyHas: false, error: clean.reason };
    const src = String(rawText ?? "");
    const targetKey = linkKeyOf(clean.name);
    const existing = extractWikiLinks(src, { basename: true, lower: true, stripMarks: true, excludeCode: true });
    if (existing.includes(targetKey)) {
        return { text: src, changed: false, alreadyHas: true, error: "" };
    }

    const eol = detectEol(src);
    const lines = splitLines(src);
    let head = lines[0].replace(/[ \t]+$/, "");
    let suffix = "";
    let matched = true;
    while (matched) {
        matched = false;
        for (const re of TRAILING_TOKEN_PATTERNS) {
            const m = head.match(re);
            if (!m) continue;
            suffix = m[0] + suffix;
            head = head.slice(0, m.index).replace(/[ \t]+$/, "");
            matched = true;
            break;
        }
    }

    const sep = suffix && !/^\s/.test(suffix) ? " " : "";
    const prefix = head ? `${head} ` : "";
    lines[0] = `${prefix}[[${clean.name}]]${sep}${suffix}`;
    return { text: lines.join(eol), changed: true, alreadyHas: false, error: "" };
}

function cardHasLinkKey(card, key) {
    if (!card || !key) return false;
    if ((card.links || []).some((k) => linkKeyOf(k) === key)) return true;
    return extractWikiLinks(card.it?.text || "", { basename: true, lower: true, stripMarks: true, excludeCode: true }).includes(key);
}

function collectBridgeCandidates(cardA, cardB, map) {
    const linkIndex = map?.linkIndex instanceof Map ? map.linkIndex : null;
    const linkNames = map?.linkNames instanceof Map ? map.linkNames : null;
    const limit = megaLinkLimitFor(map);
    const byKey = new Map();

    const addFrom = (card, source) => {
        for (const rawKey of card?.links || []) {
            const key = linkKeyOf(rawKey);
            if (!key || key.length < 2) continue;
            const count = linkIndex ? (linkIndex.get(key)?.length || 0) : 0;
            if (count > limit) continue;
            const prev = byKey.get(key);
            if (prev) {
                if (prev.source !== source) prev.source = "both";
                continue;
            }
            byKey.set(key, {
                key,
                name: linkNames?.get(key) || rawKey,
                source,
                count,
                defaultDirection: source === "A" ? "intoB" : "intoA",
            });
        }
    };

    addFrom(cardA, "A");
    addFrom(cardB, "B");

    const list = [...byKey.values()]
        .filter((c) => c.source !== "both")
        .map((c) => ({
            ...c,
            touchesJournal: c.source === "A" ? Boolean(cardB?.journal) : Boolean(cardA?.journal),
        }))
        .sort((x, y) =>
            (Number(x.touchesJournal) - Number(y.touchesJournal))
            || ((x.source === "A" ? 0 : 1) - (y.source === "A" ? 0 : 1))
            || (x.count - y.count)
            || x.name.localeCompare(y.name));
    if (!list.length) {
        for (const [card, source] of [[cardA, "A"], [cardB, "B"]]) {
            const fallback = (!card?.journal && card?.it?.file?.basename) ? card.it.file.basename : "";
            const clean = sanitizeBridgeLinkName(fallback);
            if (!clean.ok) continue;
            const key = linkKeyOf(clean.name);
            if (byKey.has(key)) continue;
            const mega = isMegaLink(clean.name, map);
            if (mega.isMega) continue;
            const entry = {
                key,
                name: clean.name,
                source,
                count: mega.count,
                defaultDirection: "both",
                touchesJournal: Boolean(cardA?.journal || cardB?.journal),
            };
            byKey.set(key, entry);
            list.push(entry);
        }
    }
    return list;
}

export function planSkybridgeLink(cardA, cardB, map = null, { customLink = "", direction = "auto" } = {}) {
    const sameCourt = Boolean(cardA && cardB && cardA.district === cardB.district && cardA.court === cardB.court);
    const existingShared = sharedBridgeLinks(cardA, cardB, map);
    const alreadyBridged = !sameCourt && existingShared.length > 0;
    const bothJournal = Boolean(cardA?.journal && cardB?.journal);
    const oneJournal = !bothJournal && Boolean(cardA?.journal || cardB?.journal);
    const hasDupId = Boolean(cardA?.duplicate || cardB?.duplicate);
    const megaLimit = megaLinkLimitFor(map);
    const candidates = collectBridgeCandidates(cardA, cardB, map);

    const pickDefaultCandidate = () => {
        if (!candidates.length) return null;
        if (cardA?.journal && !cardB?.journal) {
            return candidates.find((c) => c.source === "A") || candidates[0];
        }
        if (!cardA?.journal && cardB?.journal) {
            return candidates.find((c) => c.source === "B") || candidates[0];
        }
        return candidates.find((c) => c.source === "A" || c.source === "B") || candidates[0];
    };

    const rawInput = String(customLink || "").trim();
    const chosenCand = rawInput ? null : pickDefaultCandidate();
    const checked = sanitizeBridgeLinkName(rawInput || chosenCand?.name || "");
    const linkName = checked.ok ? checked.name : "";
    const linkError = checked.ok ? "" : checked.reason;
    const megaInfo = linkName ? isMegaLink(linkName, map) : { isMega: false, count: 0, limit: megaLimit };
    const targetKey = linkName ? linkKeyOf(linkName) : "";
    const aHas = Boolean(targetKey && cardHasLinkKey(cardA, targetKey));
    const bHas = Boolean(targetKey && cardHasLinkKey(cardB, targetKey));

    // Align strictly with collectBridgeNeighbors: A.links ∩ B.links must contain targetKey after edit.
    const allowedDirections = !targetKey ? []
        : (aHas && bHas) ? []
        : aHas ? ["intoB"]
        : bHas ? ["intoA"]
        : ["both"];

    let effectiveDirection = allowedDirections[0] || "both";
    if (direction && direction !== "auto" && allowedDirections.includes(direction)) {
        effectiveDirection = direction;
    }

    const targets = [];
    if (linkName && !linkError && allowedDirections.length) {
        if (effectiveDirection === "intoA" || effectiveDirection === "both") targets.push(cardA);
        if (effectiveDirection === "intoB" || effectiveDirection === "both") targets.push(cardB);
    }

    const edits = [];
    for (const card of targets) {
        if (!card?.it) continue;
        const patched = insertWikiLinkInCardBlock(card.it.text, linkName);
        if (!patched.changed) continue;
        edits.push({
            card,
            item: card.it,
            file: card.it.file,
            line: card.it.line,
            before: card.it.text,
            after: patched.text,
            beforeLine: splitLines(card.it.text)[0] || "",
            afterLine: splitLines(patched.text)[0] || "",
            isJournal: Boolean(card.journal),
            duplicate: Boolean(card.duplicate),
        });
    }

    const touchesJournal = edits.some((e) => e.isJournal);
    const willCreateBridge = Boolean(!sameCourt && linkName && !linkError && !megaInfo.isMega && edits.length > 0);

    return {
        linkName,
        linkError,
        isMega: megaInfo.isMega,
        megaCount: megaInfo.count,
        megaLimit,
        sameCourt,
        alreadyBridged,
        existingShared,
        bothJournal,
        oneJournal,
        touchesJournal,
        hasDupId,
        candidates,
        direction: effectiveDirection,
        allowedDirections,
        edits,
        willCreateBridge,
    };
}
