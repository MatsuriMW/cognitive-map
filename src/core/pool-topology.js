import { shiftIsoDay } from "./card-meta.js";
import { t } from "../i18n/i18n.js";
import { extractWikiLinks } from "./item-ref.js";
import { PILLAR_BASE_HEIGHT } from "./pool-audit.js";
import { escapeRe } from "./utils.js";

export const CT_LADDER_RANK = Object.freeze({
    "#ct/term": 0,
    "": 1,
    "#ct/contrast": 2,
    "#ct/correction": 3,
    "#ct/check": 4,
});

export function annotateMapTopology(map) {
    if (!map?.cards) return map;
    const linkIndex = map.linkIndex || new Map();
    const megaLinkLimit = Math.max(35, Math.round(map.cards.length * 0.025));
    let shallowCount = 0, deepSeedCount = 0, hubCount = 0;

    for (const c of map.cards) {
        if (c.draft) {
            c.topology = { shallowTower: 0, deepSeed: false, isHub: false, hubDistricts: 0, crossNeighbors: 0, bridgeUids: [] };
            continue;
        }
        const s = Number(c.record?.s) || 0;
        const tutorCount = Number(c.tutorCount) || 0;
        const helped = Number(c.helped) || 0;
        const shallowTower = !c.burned && s >= 30 && tutorCount === 0 && helped === 0 ? (s >= 60 ? 2 : 1) : 0;
        const deepSeed = !c.burned && tutorCount >= 2 && (Boolean(c.shortTerm) || s < 14);

        const neighbors = new Map();
        const crossLinks = new Set();
        for (const k of c.links || []) {
            const group = linkIndex.get(k) || [];
            if (group.length > megaLinkLimit) continue;
            for (const n of group) {
                if (n === c || n.draft) continue;
                if (n.district && n.district !== c.district) crossLinks.add(k);
                if (!neighbors.has(n.uid)) neighbors.set(n.uid, n);
            }
        }
        const hubDistricts = new Set(c.district ? [c.district] : []);
        let crossNeighbors = 0;
        const bridges = [];
        for (const n of neighbors.values()) {
            const crossDistrict = n.district && n.district !== c.district;
            if (crossDistrict) {
                hubDistricts.add(n.district);
                crossNeighbors++;
                bridges.push(n);
            } else if (n.court !== c.court) {
                bridges.push(n);
            }
        }
        bridges.sort((a, b) =>
            ((b.district !== c.district ? 1 : 0) - (a.district !== c.district ? 1 : 0))
            || ((b.record?.s || 0) - (a.record?.s || 0))
            || String(a.uid).localeCompare(String(b.uid)));
        const bridgeUids = bridges.slice(0, 12).map((n) => n.uid);
        const isHub = !c.it?.lang && c.category !== "empty_shell" && c.category !== "fleeting_pseudo"
            && hubDistricts.size >= 3 && crossNeighbors >= 2 && crossLinks.size >= 2;

        if (shallowTower > 0) shallowCount++;
        if (deepSeed) deepSeedCount++;
        if (isHub) hubCount++;
        c.topology = { shallowTower, deepSeed, isHub, hubDistricts: hubDistricts.size, crossNeighbors, bridgeUids };
    }

    map.shallowCount = shallowCount;
    map.deepSeedCount = deepSeedCount;
    map.hubCount = hubCount;
    return map;
}

export function updateCardTopology(map, c) {
    if (!map || !c) return map;
    if (!c.topology) return annotateMapTopology(map);
    if (c.draft) return map;
    const s = Number(c.record?.s) || 0;
    const tutorCount = Number(c.tutorCount) || 0;
    const helped = Number(c.helped) || 0;
    const nextShallow = !c.burned && s >= 30 && tutorCount === 0 && helped === 0 ? (s >= 60 ? 2 : 1) : 0;
    const nextDeep = !c.burned && tutorCount >= 2 && (Boolean(c.shortTerm) || s < 14);
    const prevShallow = c.topology.shallowTower || 0;
    const prevDeep = !!c.topology.deepSeed;
    if ((prevShallow > 0) !== (nextShallow > 0)) {
        map.shallowCount = Math.max(0, (map.shallowCount || 0) + (nextShallow > 0 ? 1 : -1));
    }
    if (prevDeep !== nextDeep) {
        map.deepSeedCount = Math.max(0, (map.deepSeedCount || 0) + (nextDeep ? 1 : -1));
    }
    c.topology.shallowTower = nextShallow;
    c.topology.deepSeed = nextDeep;
    return map;
}

function sortSpatialGroup(wrapped, subjectOrder) {
    if (wrapped.length <= 1) return wrapped;
    const orderMap = new Map((subjectOrder || []).map((s, i) => [s, i]));
    const otherName = t("other");
    const subjRank = (name) => {
        if (!name || name === otherName) return [2, 0, ""];
        if (orderMap.has(name)) return [0, orderMap.get(name), name];
        return [1, 0, name];
    };

    const bySubj = new Map();
    for (const w of wrapped) {
        const key = w.meta.subject || "";
        if (!bySubj.has(key)) bySubj.set(key, []);
        bySubj.get(key).push(w);
    }
    const subjKeys = [...bySubj.keys()].sort((a, b) => {
        const ra = subjRank(a), rb = subjRank(b);
        return ra[0] - rb[0] || ra[1] - rb[1] || ra[2].localeCompare(rb[2]);
    });

    const out = [];
    for (const sk of subjKeys) {
        const group = bySubj.get(sk);
        const byCourt = new Map();
        for (const w of group) {
            const court = w.meta.court || w.it.links?.[0] || w.it.file?.basename || "";
            if (!byCourt.has(court)) byCourt.set(court, { name: court, items: [], links: new Set() });
            const c = byCourt.get(court);
            c.items.push(w);
            for (const l of w.it.links || []) c.links.add(String(l).toLowerCase());
        }
        const courts = [...byCourt.values()].sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name));
        const byLink = new Map();
        for (let i = 0; i < courts.length; i++) {
            for (const lk of courts[i].links) {
                let list = byLink.get(lk);
                if (!list) byLink.set(lk, (list = []));
                list.push(i);
            }
        }
        const orderedCourts = [];
        const used = new Uint8Array(courts.length);
        let firstUnused = 0;
        while (orderedCourts.length < courts.length) {
            const prev = orderedCourts.at(-1);
            while (firstUnused < courts.length && used[firstUnused]) firstUnused++;
            let bestIdx = firstUnused, bestOverlap = 0;
            if (prev?.links.size) {
                const counts = new Map();
                for (const lk of prev.links) {
                    const list = byLink.get(lk);
                    if (!list) continue;
                    for (let j = 0; j < list.length; j++) {
                        const idx = list[j];
                        if (!used[idx]) counts.set(idx, (counts.get(idx) || 0) + 1);
                    }
                }
                for (const [idx, ov] of counts) {
                    if (ov > bestOverlap || (ov === bestOverlap && idx < bestIdx)) {
                        bestOverlap = ov;
                        bestIdx = idx;
                    }
                }
            }
            used[bestIdx] = 1;
            orderedCourts.push(courts[bestIdx]);
        }
        for (const c of orderedCourts) {
            c.items.sort((a, b) => {
                const ra = CT_LADDER_RANK[String(a.meta.typeTag || "").toLowerCase()] ?? 1;
                const rb = CT_LADDER_RANK[String(b.meta.typeTag || "").toLowerCase()] ?? 1;
                return ra - rb || a.idx - b.idx;
            });
            out.push(...c.items);
        }
    }
    return out;
}

export function buildSpatialWalkOrder(items, getMeta, subjectOrder = []) {
    const list = Array.isArray(items) ? items : [];
    if (list.length <= 1) return [...list];
    const wrapped = list.map((it, idx) => ({ it, idx, meta: (getMeta && getMeta(it)) || {} }));
    const due = wrapped.filter((w) => w.meta.isDue);
    const rest = wrapped.filter((w) => !w.meta.isDue);
    return [...sortSpatialGroup(due, subjectOrder), ...sortSpatialGroup(rest, subjectOrder)].map((w) => w.it);
}

const RULE_MATCHER_CACHE = new WeakMap();

function getRuleMatchers(subjectRules) {
    let matchers = RULE_MATCHER_CACHE.get(subjectRules);
    if (matchers) return matchers;
    matchers = subjectRules.map((r) => {
        const terms = [], seen = new Set();
        for (const rawKw of [r.name, ...(r.links || [])]) {
            const kw = String(rawKw || "").trim().toLowerCase();
            if (kw.length < 2 || seen.has(kw)) continue;
            seen.add(kw);
            const re = /^[a-z0-9 ._+-]+$/i.test(kw) ? new RegExp(`(?:^|[^a-z0-9])${escapeRe(kw)}(?:$|[^a-z0-9])`, "i") : null;
            terms.push({ kw, re });
        }
        return { name: r.name, terms };
    });
    RULE_MATCHER_CACHE.set(subjectRules, matchers);
    return matchers;
}

export function matchSubjectRuleText(text, subjectRules = []) {
    if (!text || !subjectRules?.length) return "";
    const lower = String(text).toLowerCase();
    for (const r of getRuleMatchers(subjectRules)) {
        for (const { kw, re } of r.terms) {
            if (re ? re.test(lower) : lower.includes(kw)) return r.name;
        }
    }
    return "";
}

function buildExactPlacement(mode, exact, linkIndex, extra) {
    const courtCount = (exact.courtObj?.cards || []).filter((x) => !x.draft).length;
    const crossDistrict = new Set(), otherNeighbor = new Set();
    for (const k of exact.links || []) {
        for (const n of linkIndex.get(k) || []) {
            if (n === exact || n.draft) continue;
            if (n.district !== exact.district) crossDistrict.add(n.uid);
            else if (n.court !== exact.court) otherNeighbor.add(n.uid);
        }
    }
    return {
        mode, card: exact, district: exact.district, court: exact.court,
        x: exact.x, y: exact.y, size: exact.size, height: exact.height,
        links: exact.links || [], courtCount, bridgeCount: crossDistrict.size || otherNeighbor.size, ...extra,
    };
}

export function resolveDraftPlacement(preview, map, subjectRules = []) {
    if (!preview || !map) return null;
    const linkIndex = map.linkIndex || new Map();
    if (preview.uid) {
        const exact = map.byUid?.get(preview.uid) || map.cards.find((c) => c.uid === preview.uid);
        if (exact) {
            const courtCount = (exact.courtObj?.cards || []).filter((x) => !x.draft).length;
            return buildExactPlacement("draft", exact, linkIndex, { denseWarning: courtCount >= 6 && (exact.courtObj?.alphaHits ?? 0) === 0 });
        }
    }
    if (preview.existingCardRef) {
        const m = /^(.+?)#L(\d+)$/i.exec(String(preview.existingCardRef).trim());
        const lapseUid = m ? `${m[1]}#${Math.max(0, Number(m[2]) - 1)}` : "";
        const exact = lapseUid ? (map.byUid?.get(lapseUid) || map.cards?.find((c) => c.uid === lapseUid) || null) : null;
        if (exact) return buildExactPlacement("lapse", exact, linkIndex, { stabilityDays: Math.round(exact.record?.s || 0), denseWarning: false });
    }
    const links = [...new Set((preview.links || []).map((l) => String(l || "").trim().toLowerCase()).filter(Boolean))];
    const matchedRuleName = (subjectRules || []).find((r) =>
        links.some((l) => r.links?.has(l))
        || (preview.projects || []).some((p) => {
            const pl = String(p || "").trim().toLowerCase();
            return pl && (r.name.toLowerCase() === pl || r.links?.has(pl));
        }))?.name || matchSubjectRuleText(preview.text, subjectRules);
    const districtName = matchedRuleName || (links.length ? t("mapOther") : t("mapLoose"));
    const primaryKey = links.reduce((best, k) => (!best || (linkIndex.get(k)?.length || 0) > (linkIndex.get(best)?.length || 0) ? k : best), "");
    const districtObj = (map.districts || []).find((d) => d.name === districtName) || (map.districts || []).find((d) => d.name === t("mapLoose")) || map.districts?.[0];
    const courtObj = primaryKey
        ? (districtObj?.courts || []).find((r) => r.name.toLowerCase() === primaryKey || r.cards?.some((c) => c.links?.includes(primaryKey)))
        : null;
    const targetBox = courtObj || districtObj;
    if (!targetBox) return null;

    const hashSeed = links.join(",") || String(preview.key || preview.text || "");
    let h = 2166136261;
    for (let i = 0; i < hashSeed.length; i++) { h ^= hashSeed.charCodeAt(i); h = Math.imul(h, 16777619); }
    const rx = ((h >>> 0) % 100) / 100 - 0.5;
    const ry = (((h >>> 8) & 0xff) / 255) - 0.5;
    const x = targetBox.x + targetBox.w * (0.5 + rx * 0.45);
    const y = targetBox.y + targetBox.h * (0.5 + ry * 0.45);
    const size = Math.max(4, Math.min(12, Math.min(targetBox.w, targetBox.h) * 0.25));

    const bridgeTargets = [];
    const seen = new Set();
    for (const k of links) {
        for (const n of linkIndex.get(k) || []) {
            if (n.draft || seen.has(n.uid) || n.district === districtName) continue;
            seen.add(n.uid);
            bridgeTargets.push(n);
        }
    }
    const courtCount = courtObj ? (courtObj.count ?? 0) : (districtObj.cards || []).filter((x) => !x.draft).length;
    const alphaHits = courtObj?.alphaHits ?? 0;
    return {
        mode: "ghost", card: null, district: districtName, court: courtObj?.name || primaryKey || (matchedRuleName ? "" : t("mapLoose")),
        x, y, size, height: 11, links, bridgeTargets: bridgeTargets.slice(0, 12),
        courtCount, bridgeCount: bridgeTargets.length,
        denseWarning: Boolean(courtObj && courtCount >= 6 && alphaHits === 0),
    };
}

export function canonicalBridgeId(k1, k2) {
    const a = String(k1 || "").trim(), b = String(k2 || "").trim();
    if (!a || !b || a === b) return "";
    return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function detectCrystallizeCourts(map, maxSuggestions = 3) {
    if (!map?.districts) return [];
    const looseName = t("mapLoose");
    const out = [];
    for (const d of map.districts) {
        for (const court of d.courts || []) {
            court.crystallizeSuggest = null;
            if (court.name === looseName) continue;
            const live = (court.cards || []).filter((c) => !c.draft && !c.burned && !c.it?.lang);
            if (live.length < 3) continue;
            const checks = live.filter((c) => String(c.it?.typeTag || "").toLowerCase() === "#ct/check");
            const lowTier = live.filter((c) => {
                const tag = String(c.it?.typeTag || "").toLowerCase();
                return !tag || tag === "#ct/term";
            });
            const lowActive = lowTier.filter((c) => (c.record?.reps || 0) >= 1 || c.legacy);
            const corrections = live.filter((c) => String(c.it?.typeTag || "").toLowerCase() === "#ct/correction" || c.braced);
            const condA = ((lowTier.length >= 4 && lowActive.length >= 2) || lowTier.length >= 8) && checks.length === 0;
            const condB = corrections.length >= 3;
            if (!condA && !condB) continue;
            const picked = (condB ? corrections : lowTier).slice().sort((a, b) =>
                ((b.record?.lapses || 0) - (a.record?.lapses || 0))
                || ((b.record?.reps || 0) - (a.record?.reps || 0))
                || ((b.it?.at || 0) - (a.it?.at || 0))).slice(0, 5);
            const lapses = picked.reduce((sum, c) => sum + (c.record?.lapses || 0), 0);
            const otherBonus = d.name !== t("mapOther") ? 50 : 0;
            out.push({
                court,
                sug: {
                    district: d.name,
                    court: court.name,
                    reason: condB ? "correction" : "fragments",
                    count: picked.length,
                    score: otherBonus + (condB ? corrections.length : lowTier.length) * 2 + picked.length * 5 + lapses * 3,
                    cards: picked,
                },
            });
        }
    }
    out.sort((a, b) => b.sug.score - a.sug.score || a.sug.court.localeCompare(b.sug.court));
    const top = out.slice(0, maxSuggestions);
    for (const { court, sug } of top) court.crystallizeSuggest = sug;
    return top.map((x) => x.sug);
}

export function pickRedTeamBundle(target, map, maxCards = 3) {
    if (!target || target.draft || !map?.cards) return [];
    const linkIndex = map.linkIndex || new Map();
    const megaLinkLimit = Math.max(35, Math.round(map.cards.length * 0.025));
    const candidates = new Map();
    for (const k of target.links || []) {
        const group = linkIndex.get(k) || [];
        if (group.length > megaLinkLimit) continue;
        for (const n of group) {
            if (n !== target && !n.draft && n.category !== "empty_shell" && n.category !== "fleeting_pseudo") {
                candidates.set(n.uid, n);
            }
        }
    }
    for (const n of target.courtObj?.cards || []) {
        if (n !== target && !n.draft && n.category !== "empty_shell" && n.category !== "fleeting_pseudo") {
            candidates.set(n.uid, n);
        }
    }
    const score = (c) => {
        const tag = String(c.it?.typeTag || "").toLowerCase();
        const cross = c.district !== target.district ? 30 : 0;
        const mature = (c.stage || 0) >= 2 ? 25 : 0;
        const typeScore = tag === "#ct/check" ? 40 : tag === "#ct/correction" ? 34 : tag === "#ct/contrast" ? 22 : 5;
        const shallow = (c.topology?.shallowTower || 0) * 15;
        return cross + mature + typeScore + shallow + Math.min(20, Math.round(c.record?.s || 0) / 5);
    };
    const scored = [...candidates.values()].map((c) => [c, score(c)]);
    scored.sort((a, b) => b[1] - a[1] || String(a[0].uid).localeCompare(String(b[0].uid)));
    const picked = [target, ...scored.slice(0, Math.max(1, maxCards - 1)).map((x) => x[0])];
    return picked.length >= 2 ? picked : [];
}

export function activeSpotlights(spotlightsObj, todayIso, ttlDays = 7) {
    const out = new Set();
    if (!spotlightsObj || typeof spotlightsObj !== "object") return out;
    const minDay = todayIso ? shiftIsoDay(todayIso, -(ttlDays - 1)) : "";
    for (const [topic, day] of Object.entries(spotlightsObj)) {
        const clean = String(topic || "").trim().toLowerCase();
        if (!clean || !day) continue;
        if (!minDay || String(day) >= minDay) out.add(clean);
    }
    return out;
}

const normTopoTopic = (s) => String(s || "").trim().split("/").pop().toLowerCase();

export function buildMapTopologyProfile(map, {
    boostLinks = [],
    tutorTopics = [],
    spotlights = {},
    aiDebtTopics = [],
    todayIso = "",
} = {}) {
    const spotlightTopics = activeSpotlights(spotlights, todayIso, 7);
    const frontierTopics = new Set();
    const debtTopics = new Set((aiDebtTopics || []).map(normTopoTopic).filter((x) => x.length >= 2));
    const saturatedTopics = new Set();
    const shallowTopics = new Set();

    const existingLinks = new Set();
    for (const c of map?.cards || []) {
        if (c.draft) continue;
        for (const k of c.links || []) existingLinks.add(normTopoTopic(k));
        if (c.topology?.shallowTower > 0) {
            for (const k of c.links || []) shallowTopics.add(normTopoTopic(k));
        }
    }
    for (const b of boostLinks || []) {
        const k = normTopoTopic(b);
        if (k.length >= 2 && (!existingLinks.has(k) || map?.empty?.some((e) => normTopoTopic(e) === k))) frontierTopics.add(k);
    }
    for (const tt of tutorTopics || []) {
        const k = normTopoTopic(tt);
        if (k.length >= 2) frontierTopics.add(k);
    }
    for (const d of map?.districts || []) {
        for (const court of d.courts || []) {
            const live = (court.cards || []).filter((c) => !c.draft);
            const mature = live.filter((c) => (c.stage || 0) >= 2).length;
            if (live.length >= 6 && mature >= 3 && (court.alphaHits || 0) === 0 && !court.crystallizeSuggest) {
                const k = normTopoTopic(court.name);
                if (k.length >= 2) saturatedTopics.add(k);
            }
        }
    }
    return { spotlightTopics, frontierTopics, debtTopics, saturatedTopics, shallowTopics };
}

export function scoreTopologySignal(cand, profile) {
    if (!cand || !profile) return { bonus: 0, reason: "" };
    const probes = new Set();
    for (const p of cand.projects || []) { const k = normTopoTopic(p); if (k.length >= 2) probes.add(k); }
    for (const l of extractWikiLinks(cand.text || "")) { const k = normTopoTopic(l); if (k.length >= 2) probes.add(k); }
    const qk = normTopoTopic(cand.query);
    if (qk.length >= 2) probes.add(qk);

    for (const k of probes) if (profile.spotlightTopics?.has(k)) return { bonus: 16, reason: "spotlight" };
    for (const k of probes) if (profile.debtTopics?.has(k)) return { bonus: 10, reason: "debt" };
    for (const k of probes) if (profile.frontierTopics?.has(k)) return { bonus: 10, reason: "frontier" };
    if (cand.tier !== "P0" && !cand.isBtw && !(cand.alphaHits > 0)) {
        for (const k of probes) if (profile.saturatedTopics?.has(k)) return { bonus: -6, reason: "saturated" };
    }
    return { bonus: 0, reason: "" };
}

export function classifyBoundaryZones(map, aiBoundary = null) {
    if (!map?.districts) return map;
    const byDistrict = aiBoundary?.byDistrict || new Map();
    const cliffDistricts = [];
    const debtTopics = new Set();

    for (const d of map.districts) {
        const stats = byDistrict.get(d.name) || { ai: 0, dream: 0 };
        let watchtowers = 0, strongWatchtowers = 0, solidWatchtowers = 0;
        for (const c of d.cards || []) {
            if (c.draft || c.height <= PILLAR_BASE_HEIGHT) continue;
            if (String(c.it?.typeTag || "").toLowerCase() === "#ct/check") {
                watchtowers++;
                if ((c.stage || 0) >= 2 || (c.tutorCount || 0) >= 1) strongWatchtowers++;
                if (!c.shortTerm) solidWatchtowers++;
            }
        }
        d.watchtowers = watchtowers;
        d.strongWatchtowers = strongWatchtowers;
        d.aiDensity = stats.ai || 0;
        d.dreamCount = stats.dream || 0;

        if (d.aiDensity >= 5 && (watchtowers === 0 || (strongWatchtowers === 0 && solidWatchtowers === 0))) {
            d.boundaryZone = "cliff";
            cliffDistricts.push(d);
            const dn = normTopoTopic(d.name);
            if (dn.length >= 2) debtTopics.add(dn);
            for (const court of d.courts || []) {
                const cn = normTopoTopic(court.name);
                if (cn.length >= 2) debtTopics.add(cn);
            }
        } else if (d.aiDensity >= 5 && watchtowers >= 2 && strongWatchtowers >= 1) {
            d.boundaryZone = "watchtower";
        } else if ((d.active || 0) >= 3 && ((d.helpedHits || 0) > 0 || (d.tutored || 0) >= 2)) {
            d.boundaryZone = "sovereign";
        } else {
            d.boundaryZone = "neutral";
        }
    }

    map.aiTotal = Number(aiBoundary?.totalAi) || 0;
    map.cliffDistricts = cliffDistricts;
    map.aiDebtTopics = [...debtTopics];
    return map;
}

export function detectSilentMastery(map, activeTopicHits = null, lapseTopics = new Set()) {
    if (!map?.cards || !activeTopicHits?.size) return 0;
    let count = 0;
    for (const c of map.cards) {
        if (!c.topology) continue;
        c.topology.silentMastery = false;
        if (c.draft || c.burned) continue;
        if ((c.record?.lapses || 0) < 2 || (c.stage || 0) < 3) continue;
        const hit = (c.links || []).some((k) => (activeTopicHits.get(k) || 0) >= 5 && !lapseTopics.has(k));
        if (hit) {
            c.topology.silentMastery = true;
            count++;
        }
    }
    map.silentMasteryCount = count;
    return count;
}
