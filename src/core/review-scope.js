import { shiftIsoDay } from "./card-meta.js";
import { itemUid } from "./item-ref.js";

const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDay(s) {
    return typeof s === "string" && ISO_DAY_RE.test(s) && shiftIsoDay(s, 0) === s;
}

export function isoDayFromMs(ms) {
    const n = Number(ms);
    if (!Number.isFinite(n) || n <= 0) return "";
    const d = new Date(n);
    if (Number.isNaN(d.getTime())) return "";
    return [
        String(d.getFullYear()).padStart(4, "0"),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
    ].join("-");
}

export function weekStartIso(todayBiz) {
    if (!isIsoDay(todayBiz)) return "";
    const [y, m, d] = todayBiz.split("-").map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const delta = dow === 0 ? -6 : 1 - dow;
    return shiftIsoDay(todayBiz, delta);
}

export function createdWindowRange(preset, todayBiz) {
    if (!isIsoDay(todayBiz)) return { preset: "all", startIso: "", endIso: "" };
    if (preset === "today") return { preset: "today", startIso: todayBiz, endIso: todayBiz };
    if (preset === "week") return { preset: "week", startIso: weekStartIso(todayBiz), endIso: todayBiz };
    if (preset === "7d") return { preset: "7d", startIso: shiftIsoDay(todayBiz, -6), endIso: todayBiz };
    if (preset === "30d") return { preset: "30d", startIso: shiftIsoDay(todayBiz, -29), endIso: todayBiz };
    return { preset: "all", startIso: "", endIso: "" };
}

export function matchCreatedWindow(bornDay, range) {
    if (!range?.startIso) return true;
    if (!isIsoDay(bornDay)) return false;
    return bornDay >= range.startIso && (!range.endIso || bornDay <= range.endIso);
}

export function resolveCardBornDay(item, {
    journalDay = "",
    firstSeenDay = "",
    addedDays = [],
    ankiCreatedDay = "",
    dayOfMs = isoDayFromMs,
} = {}) {
    if (isIsoDay(journalDay)) return journalDay;
    const candidates = [firstSeenDay, ...(Array.isArray(addedDays) ? addedDays : []), ankiCreatedDay].filter(isIsoDay);
    if (candidates.length) {
        candidates.sort();
        return candidates[0];
    }
    return item?.at > 0 ? dayOfMs(item.at) : "";
}

export function createCreatedReviewScope(preset, todayBiz, label = "") {
    return {
        id: `created:${preset}`,
        kind: "created",
        preset,
        range: createdWindowRange(preset, todayBiz),
        label,
        mode: "audit_all",
        bypassGoal: true,
        bypassFilters: true,
    };
}

export function normalizeWalkScope(scope) {
    if (!scope) return null;
    const mode = scope.mode === "audit_all" ? "audit_all" : "strict_due";
    return {
        ...scope,
        mode,
        bypassGoal: Boolean(scope.bypassGoal ?? mode === "audit_all"),
        bypassFilters: Boolean(scope.bypassFilters ?? scope.kind === "created"),
    };
}

function cmpAuditItem(a, b, bornMap) {
    const ba = bornMap.get(a) || "", bb = bornMap.get(b) || "";
    if (ba !== bb) return bb.localeCompare(ba);
    const pa = a?.file?.path || "", pb = b?.file?.path || "";
    if (pa !== pb) return pa.localeCompare(pb);
    return (a?.line ?? 0) - (b?.line ?? 0);
}

export function buildWalkPlan({
    order = [],
    allItems = [],
    scope = null,
    pinItem = null,
    openSet = null,
    dueSet = null,
    noteKeyOf = null,
    bornDayOf = null,
    excludeUids = null,
} = {}) {
    const normScope = normalizeWalkScope(scope);
    const isReviewable = (it) => {
        if (!openSet || !noteKeyOf) return true;
        const k = noteKeyOf(it);
        return !k || openSet.has(k);
    };
    const isDue = (it) => {
        if (!dueSet || !noteKeyOf) return false;
        const k = noteKeyOf(it);
        return !!(k && dueSet.has(k));
    };
    const matchesScope = (it) => {
        if (!normScope) return true;
        if (normScope.kind === "created" && normScope.range) {
            return bornDayOf ? matchCreatedWindow(bornDayOf(it), normScope.range) : false;
        }
        if (normScope.keys?.size) return normScope.keys.has(itemUid(it));
        return true;
    };
    const sortByOrderedKeys = (list) => {
        if (!normScope?.orderedKeys?.length) return list;
        const rank = new Map(normScope.orderedKeys.map((k, i) => [k, i]));
        return list.sort((a, b) => (rank.get(itemUid(a)) ?? 1e9) - (rank.get(itemUid(b)) ?? 1e9));
    };

    let out;
    if (normScope?.mode === "audit_all") {
        const seen = new Set();
        const pool = [];
        for (const it of allItems || []) {
            const uid = itemUid(it);
            if (!uid || seen.has(uid) || excludeUids?.has(uid)) continue;
            if (!matchesScope(it)) continue;
            seen.add(uid);
            pool.push(it);
        }
        if (normScope.orderedKeys?.length) {
            out = sortByOrderedKeys(pool);
        } else {
            const bornMap = new Map(pool.map((it) => [it, bornDayOf ? bornDayOf(it) : ""]));
            const dueItems = [], openNewItems = [], inspectOnlyItems = [];
            for (const it of pool) {
                if (isDue(it)) dueItems.push(it);
                else if (isReviewable(it)) openNewItems.push(it);
                else inspectOnlyItems.push(it);
            }
            const cmp = (a, b) => cmpAuditItem(a, b, bornMap);
            dueItems.sort(cmp);
            openNewItems.sort(cmp);
            inspectOnlyItems.sort(cmp);
            out = [...dueItems, ...openNewItems, ...inspectOnlyItems];
        }
    } else if (normScope) {
        const matched = (order || []).filter(matchesScope);
        out = matched.length ? matched : (allItems || []).filter(matchesScope);
        out = sortByOrderedKeys(out);
    } else {
        out = [...(order || [])];
    }

    if (pinItem) {
        const pinUid = itemUid(pinItem);
        out = [pinItem, ...out.filter((it) => itemUid(it) !== pinUid)];
    }

    const reviewableUids = new Set();
    const inspectOnlyUids = new Set();
    for (const it of out) {
        const uid = itemUid(it);
        if (!uid) continue;
        if (isReviewable(it)) reviewableUids.add(uid);
        else inspectOnlyUids.add(uid);
    }
    return {
        items: out,
        reviewableUids,
        inspectOnlyUids,
        totalCount: out.length,
        reviewableCount: reviewableUids.size,
        inspectOnlyCount: inspectOnlyUids.size,
    };
}
