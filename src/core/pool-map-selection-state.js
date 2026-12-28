export const MAP_MULTI_SELECT_MAX = 4;

const isFormalCard = (c) => Boolean(c && !c.draft && c.uid);

export function toggleMultiSelection(list, card, { max = MAP_MULTI_SELECT_MAX, seedCard = null } = {}) {
    const cur = Array.isArray(list) ? list.filter(isFormalCard) : [];
    const cap = Math.max(2, Number(max) || MAP_MULTI_SELECT_MAX);
    if (!card) return { next: cur, changed: false, reason: "" };
    if (card.draft) return { next: cur, changed: false, reason: "draft" };
    if (!card.uid) return { next: cur, changed: false, reason: "" };

    const idx = cur.findIndex((c) => c === card || c.uid === card.uid);
    if (idx >= 0) {
        const next = cur.slice(0, idx).concat(cur.slice(idx + 1));
        return { next, changed: true, reason: "removed" };
    }

    if (!cur.length && isFormalCard(seedCard) && seedCard.uid !== card.uid) {
        return { next: [seedCard, card].slice(0, cap), changed: true, reason: "seeded" };
    }

    if (cur.length >= cap) {
        return { next: cur, changed: false, reason: "max" };
    }

    return { next: [...cur, card], changed: true, reason: "added" };
}

export function removeMultiSelectionByUid(list, uid) {
    const cur = Array.isArray(list) ? list : [];
    const next = cur.filter((c) => c && c.uid !== uid);
    return { next, changed: next.length !== cur.length };
}

export function swapMultiSelectionOrder(list, idxA = 0, idxB = 1) {
    if (!Array.isArray(list)) return [];
    if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= list.length || idxB >= list.length) {
        return list.slice();
    }
    const next = list.slice();
    const tmp = next[idxA];
    next[idxA] = next[idxB];
    next[idxB] = tmp;
    return next;
}

export function reconcileMultiSelection(prevListOrUids, map, { metricOf = null, max = MAP_MULTI_SELECT_MAX } = {}) {
    if (!Array.isArray(prevListOrUids) || !prevListOrUids.length || !map) return [];
    const cap = Math.max(2, Number(max) || MAP_MULTI_SELECT_MAX);
    const byUid = map.byUid instanceof Map
        ? map.byUid
        : new Map((map.cards || []).map((c) => [c.uid, c]));
    const out = [];
    const seen = new Set();
    for (const entry of prevListOrUids) {
        const uid = typeof entry === "string" ? entry : entry?.uid;
        if (!uid || seen.has(uid)) continue;
        const resolved = byUid.get(uid);
        if (!isFormalCard(resolved)) continue;
        if (metricOf?.(resolved)?.hidden) continue;
        seen.add(uid);
        out.push(resolved);
        if (out.length >= cap) break;
    }
    return out;
}

export function buildOrderedSelectionWalkIntent(cards, { label = "" } = {}) {
    const formal = (Array.isArray(cards) ? cards : []).filter(isFormalCard);
    if (!formal.length) return null;
    const uids = [];
    const seen = new Set();
    for (const c of formal) {
        if (seen.has(c.uid)) continue;
        seen.add(c.uid);
        uids.push(c.uid);
    }
    if (!uids.length) return null;
    const first = formal[0].court || formal[0].district || "";
    const scopeLabel = String(label || "").trim() || (first ? `${first} (${uids.length})` : `${uids.length}`);
    return {
        scope: {
            label: scopeLabel,
            keys: new Set(uids),
            orderedKeys: uids,
            mode: "audit_all",
            bypassGoal: true,
            bypassFilters: true,
        },
    };
}
