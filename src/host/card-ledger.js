import { reconcileFirstSeen } from "../core/fsrs-state.js";
import { resolveCardBornDay } from "../core/review-scope.js";
import { allCards } from "./pool.js";

function ankiDayOf(plugin, it) {
    const nid = Number(plugin?.ankiClient?.nidOf?.(it));
    if (!Number.isFinite(nid) || nid <= 1e11) return "";
    return plugin.tracker.businessDay(nid);
}

function journalDayOf(plugin, file, cache = null) {
    if (cache?.has(file)) return cache.get(file);
    const jd = plugin?.poolService?.journalDate?.(file);
    const day = jd ? jd.format("YYYY-MM-DD") : "";
    cache?.set(file, day);
    return day;
}

export function cardBornDay(plugin, it) {
    const local = plugin?.scheduler?.local;
    const nk = local ? local.noteKey(it) : "";
    const journalDay = journalDayOf(plugin, it?.file);
    const firstSeenDay = nk ? (local?.state?.seen?.[nk] || "") : "";
    const addedDays = local ? local.subCardsOf(it).map((sc) => local.state.cards?.[sc.cardId]?.added).filter(Boolean) : [];
    const ankiCreatedDay = ankiDayOf(plugin, it);
    const dayOfMs = (ms) => plugin.tracker.businessDay(ms);
    return resolveCardBornDay(it, { journalDay, firstSeenDay, addedDays, ankiCreatedDay, dayOfMs });
}

export function syncPoolFirstSeen(plugin, pool) {
    const local = plugin?.scheduler?.local;
    if (!local || !pool) return false;
    if (local._seenPoolAt === pool.at && local.state?.seenInit) return false;
    const jCache = new Map();
    const dayOfMs = (ms) => plugin.tracker.businessDay(ms);
    const entries = allCards(pool).map((it) => {
        const journalDay = journalDayOf(plugin, it.file, jCache);
        const addedDays = local.subCardsOf(it).map((sc) => local.state.cards?.[sc.cardId]?.added).filter(Boolean);
        const ankiCreatedDay = ankiDayOf(plugin, it);
        return {
            key: local.noteKey(it),
            isJournal: !!journalDay,
            fallbackDay: resolveCardBornDay(it, { journalDay, addedDays, ankiCreatedDay, dayOfMs }),
        };
    });
    const res = reconcileFirstSeen(local.state, entries, plugin.tracker.businessDay());
    local._seenPoolAt = pool.at;
    if (res.changed) {
        local.state.seen = res.seen;
        local.state.seenInit = true;
        local.markDirty();
        return true;
    }
    return false;
}
