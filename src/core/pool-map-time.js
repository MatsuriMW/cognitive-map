import { parseCwMeta, shiftIsoDay } from "./card-meta.js";
import { BURN_MIN_DAYS } from "./constants.js";
import { DAY_MS, FSRS6_DEFAULTS, clamp, createNewCard, forgettingCurve, reviewCard } from "./fsrs.js";
import { stageOf } from "./gamify.js";
import { itemSrcRef } from "./item-ref.js";
import { PILLAR_BASE_HEIGHT, aggregateSubRecords, pillarHeight } from "./pool-audit.js";

export const TIME_ANCHORS = Object.freeze([-90, -60, -30, -14, -7, 0, 7, 14, 30]);
const REPLAY_LEARN_STEPS = [60000, 600000];
const REPLAY_RELEARN_STEPS = [600000];
const replayDayDiff = (fromMs, toMs) => Math.max(0, Math.floor((toMs - fromMs) / DAY_MS));
const CARD_TIME_META = new WeakMap();

function cardTimeMeta(c) {
    let m = CARD_TIME_META.get(c);
    if (m) return m;
    const metaKey = parseCwMeta(c.it?.text || "").key || "";
    let minAdded = "";
    for (const r of c.records || []) {
        if (r?.added && (!minAdded || r.added < minAdded)) minAdded = r.added;
    }
    m = { metaKey, minAdded };
    CARD_TIME_META.set(c, m);
    return m;
}

export function buildRevlogIndex(revlog) {
    const out = new Map();
    if (!Array.isArray(revlog)) return out;
    for (const row of revlog) {
        if (!Array.isArray(row) || row.length < 3) continue;
        const cid = String(row[1] || "");
        if (!cid) continue;
        let list = out.get(cid);
        if (!list) out.set(cid, (list = []));
        list.push(row);
    }
    for (const list of out.values()) list.sort((a, b) => a[0] - b[0]);
    return out;
}

export function replayCardAt(rows, targetMs, weights = FSRS6_DEFAULTS) {
    if (!Array.isArray(rows) || !rows.length) return null;
    let cur = null;
    const w = Array.isArray(weights) && weights.length === 21 ? weights : FSRS6_DEFAULTS;
    for (const row of rows) {
        const ts = Number(row[0]);
        if (!Number.isFinite(ts) || ts > targetMs) break;
        if (!cur) cur = createNewCard(ts, "");
        const ease = clamp(Number(row[2]) || 3, 1, 4);
        cur = reviewCard(cur, ease, ts, {
            w,
            retention: 0.9,
            maxInterval: 36500,
            learnSteps: REPLAY_LEARN_STEPS,
            relearnSteps: REPLAY_RELEARN_STEPS,
            nextDayDueMs: (days) => ts + days * DAY_MS,
            dayDiff: replayDayDiff,
            fuzzRand: null,
        }).card;
    }
    return cur;
}

function buildHelpedFilter(entries, targetIso) {
    const byKey = new Map(), bySrc = new Map();
    for (let i = 0; i < (entries || []).length; i++) {
        const e = entries[i];
        if (!e || (targetIso && e.date && e.date > targetIso)) continue;
        if (e.key) {
            let s = byKey.get(e.key);
            if (!s) byKey.set(e.key, (s = new Set()));
            s.add(i);
        }
        if (e.src) {
            let s = bySrc.get(e.src);
            if (!s) bySrc.set(e.src, (s = new Set()));
            s.add(i);
        }
    }
    return (c) => {
        if (!byKey.size && !bySrc.size) return 0;
        const metaKey = cardTimeMeta(c).metaKey;
        const src = itemSrcRef(c.it);
        const kh = metaKey ? byKey.get(metaKey) : null;
        const sh = src ? bySrc.get(src) : null;
        if (!kh && !sh) return 0;
        if (!kh) return sh.size;
        if (!sh) return kh.size;
        const union = new Set(kh);
        for (const idx of sh) union.add(idx);
        return union.size;
    };
}

function futureCardMetric(c, simNow) {
    let rec = null;
    if (c.records?.length) {
        rec = aggregateSubRecords(c.records, simNow, c.weights);
    } else if (c.record?.s > 0) {
        const r = c.record;
        const recall = r.last && r.due <= simNow && r.s > 0
            ? forgettingCurve((simNow - r.last) / DAY_MS, r.s, c.weights)
            : 1;
        rec = { ...r, recall };
    }
    const height = c.height;
    const recall = rec ? rec.recall : 1;
    const solid = recall < 0.9 ? height * recall : height;
    return {
        ...c,
        record: rec || c.record,
        recall,
        solid,
        hidden: false,
        approximate: false,
    };
}

function cardExistedAt(c, targetMs, targetIso) {
    if (c.bornDay && targetIso) return c.bornDay <= targetIso;
    const minAdded = cardTimeMeta(c).minAdded;
    if (minAdded && targetIso) return minAdded <= targetIso;
    if (c.it?.at > 0) return c.it.at <= targetMs;
    return true;
}

export function projectMapAtOffset(map, offsetDays, {
    nowMs = Date.now(),
    todayIso = "",
    revlogIndex = null,
    helpedEntries = [],
    isLocal = true,
} = {}) {
    const off = Math.round(Number(offsetDays) || 0);
    if (!off || !map?.cards) return null;
    const cards = new Map();
    const targetMs = nowMs + off * DAY_MS;
    const targetIso = todayIso ? shiftIsoDay(todayIso, off) : "";

    if (off > 0) {
        const weatheringUids = [];
        let visibleCount = 0, activeCount = 0, helpedCount = 0;
        for (const c of map.cards) {
            if (c.draft) continue;
            const m = futureCardMetric(c, targetMs);
            cards.set(c.uid, m);
            visibleCount++;
            if (m.height > PILLAR_BASE_HEIGHT) activeCount++;
            if (m.helped > 0) helpedCount += m.helped;
            if (m.height > PILLAR_BASE_HEIGHT && m.recall < 0.85) weatheringUids.push(c.uid);
        }
        return {
            offsetDays: off, targetIso, cards, courtAlpha: null, weatheringUids, approximateCount: 0,
            summary: { visibleCount, activeCount, weatheringCount: weatheringUids.length, helpedCount },
        };
    }

    if (!isLocal) return null;
    const countHelpedAt = buildHelpedFilter(helpedEntries, targetIso);
    const courtAlpha = new Map();
    let approximateCount = 0, visibleCount = 0, activeCount = 0, weatheringCount = 0, helpedCount = 0;

    for (const c of map.cards) {
        if (c.draft) continue;
        const subIds = c.subCardIds || (c.noteKey ? [`${c.noteKey}:0`] : []);
        const histRecs = [];
        for (const cid of subIds) {
            const rows = revlogIndex?.get(cid);
            if (!rows?.length) continue;
            const h = replayCardAt(rows, targetMs, c.weights);
            if (h) histRecs.push(h);
        }

        const existed = cardExistedAt(c, targetMs, targetIso);
        const helped = existed ? countHelpedAt(c) : 0;
        if (helped > 0 && c.courtObj) {
            courtAlpha.set(c.courtObj, (courtAlpha.get(c.courtObj) || 0) + helped);
        }

        if (histRecs.length) {
            const rec = aggregateSubRecords(histRecs, targetMs, c.weights);
            const height = pillarHeight(rec);
            const burned = Boolean(rec?.q === -1 && (rec.ivl >= BURN_MIN_DAYS || rec.s >= BURN_MIN_DAYS));
            const shortTerm = height > PILLAR_BASE_HEIGHT && !burned && ((rec?.s || 0) < 7 || (rec?.reps || 0) <= 2);
            const stage = burned ? 4 : (rec?.reps > 0 && rec.s > 0 ? stageOf(rec.ivl || rec.s, rec.q ?? 2).id : 0);
            const recall = rec ? rec.recall : 1;
            const solid = recall < 0.9 ? height * recall : height;
            const braced = rec?.lapses >= 1 || rec?.d >= 7.1;
            visibleCount++;
            if (height > PILLAR_BASE_HEIGHT) {
                activeCount++;
                if (recall < 0.85) weatheringCount++;
            }
            helpedCount += helped;
            cards.set(c.uid, { ...c, record: rec, height, burned, shortTerm, stage, recall, solid, braced, helped, hidden: false, approximate: false });
            continue;
        }

        if (!existed) {
            cards.set(c.uid, { ...c, height: PILLAR_BASE_HEIGHT, solid: PILLAR_BASE_HEIGHT, recall: 1, burned: false, shortTerm: false, stage: 0, braced: false, helped: 0, hidden: true, approximate: false });
            continue;
        }

        let totalLogs = 0;
        for (const cid of subIds) {
            const rows = revlogIndex?.get(cid);
            if (!rows?.length) continue;
            for (const r of rows) if (Number(r?.[0]) <= nowMs) totalLogs++;
        }
        const totalReps = (c.records || []).reduce((sum, r) => sum + (Number(r?.reps) || 0), 0);
        const missingHistory = totalReps > 0 && totalLogs < totalReps;
        if (missingHistory) approximateCount++;
        visibleCount++;
        helpedCount += helped;
        cards.set(c.uid, {
            ...c,
            record: null,
            height: PILLAR_BASE_HEIGHT,
            solid: PILLAR_BASE_HEIGHT,
            recall: 1,
            burned: false,
            shortTerm: false,
            stage: 0,
            braced: false,
            helped,
            hidden: false,
            approximate: missingHistory,
        });
    }

    return {
        offsetDays: off, targetIso, cards, courtAlpha, weatheringUids: [], approximateCount,
        summary: { visibleCount, activeCount, weatheringCount, helpedCount },
    };
}
