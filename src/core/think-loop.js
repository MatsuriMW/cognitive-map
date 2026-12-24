import { stripCognitiveMarks } from "./card-meta.js";
import { cardMd, cardText, plain, unCloze } from "./card-text.js";
import { PILLAR_BASE_HEIGHT } from "./pool-audit.js";
import { pickRedTeamBundle } from "./pool-topology.js";
import { splitLines } from "./utils.js";

const EVAL_CUE_RE = /验收|红线|反例|必须检查|边界条件|什么时候会失效|什么情况下会出问题|\b(?:redline|check(?:list)?|verify|fails?\s+when|counterexample)\b/i;
const ANALYZE_CUE_RE = /区别|对比|vs\.?|原以为|误区|踩坑|容易混|纠错|≠|→|\b(?:contrast|difference\s+between|instead\s+of|pitfall|misconception)\b/i;
const normTopoTopic = (s) => String(s || "").trim().split("/").pop().toLowerCase();

export function classifyCognitiveTier(card) {
    if (!card) return "remember";
    const tag = String(card.it?.typeTag || "").toLowerCase();
    if (tag === "#ct/check") return "evaluate";
    if (tag === "#ct/contrast" || tag === "#ct/correction") return "analyze";
    if (tag === "#ct/term") return "remember";
    const text = plain(cardText(card.it?.text || ""));
    if (EVAL_CUE_RE.test(text)) return "evaluate";
    if (ANALYZE_CUE_RE.test(text) || (card.record?.lapses || 0) >= 1 || (card.tutorCount || 0) >= 1) return "analyze";
    return "remember";
}

export function summarizeCognitiveDepth(cards, metricOf = null) {
    let remember = 0, analyze = 0, evaluate = 0, taggedCount = 0;
    for (const c of cards || []) {
        const m = metricOf ? metricOf(c) : c;
        if (!c || c.draft || m?.hidden) continue;
        if (c.it?.typeTag) taggedCount++;
        const tier = classifyCognitiveTier(c);
        if (tier === "evaluate") evaluate++;
        else if (tier === "analyze") analyze++;
        else remember++;
    }
    const total = remember + analyze + evaluate;
    if (!total) return { remember: 0, analyze: 0, evaluate: 0, total: 0, taggedCount: 0, pctRemember: 0, pctAnalyze: 0, pctEvaluate: 0 };
    const pctEvaluate = Math.round((evaluate / total) * 100);
    const pctAnalyze = Math.round((analyze / total) * 100);
    const pctRemember = Math.max(0, 100 - pctEvaluate - pctAnalyze);
    return { remember, analyze, evaluate, total, taggedCount, pctRemember, pctAnalyze, pctEvaluate };
}

export function applySovereignPolicies(map, sovereignZones = {}) {
    if (!map?.districts) return map;
    let aiAttributed = 0;
    if (!map._autoDebtTopics) map._autoDebtTopics = [...(map.aiDebtTopics || [])];
    const cliffSet = new Set();
    const debtSet = new Set(map._autoDebtTopics);

    const addDebtTopics = (d) => {
        const dn = normTopoTopic(d.name);
        if (dn.length >= 2) debtSet.add(dn);
        for (const court of d.courts || []) {
            const cn = normTopoTopic(court.name);
            if (cn.length >= 2) debtSet.add(cn);
        }
    };

    for (const d of map.districts) {
        if (d._autoBoundaryZone === undefined) d._autoBoundaryZone = d.boundaryZone;
        aiAttributed += d.aiDensity || 0;
        const raw = sovereignZones?.[d.name];
        const policy = raw === "redline" || raw === "delegate" ? raw : "";
        d.sovereignPolicy = policy;
        const isNovice = (d.mature || 0) < 3 && (d.active || 0) < 5;
        d.noviceDistrict = isNovice;

        if (policy === "redline") {
            if ((d.aiDensity || 0) >= 3 && isNovice) {
                d.boundaryZone = "novice_cliff";
                cliffSet.add(d);
                addDebtTopics(d);
            } else if ((d.aiDensity || 0) >= 5 && (d.watchtowers || 0) === 0) {
                d.boundaryZone = "cliff";
                cliffSet.add(d);
                addDebtTopics(d);
            } else {
                d.boundaryZone = "sovereign";
            }
        } else if (policy === "delegate") {
            if ((d.aiDensity || 0) >= 5 && (d.watchtowers || 0) === 0) {
                d.boundaryZone = "cliff";
                cliffSet.add(d);
                addDebtTopics(d);
            } else if ((d.watchtowers || 0) >= 1) {
                d.boundaryZone = "watchtower";
            } else {
                d.boundaryZone = "neutral";
            }
        } else {
            d.boundaryZone = d._autoBoundaryZone;
            if (d.boundaryZone === "cliff") {
                cliffSet.add(d);
                addDebtTopics(d);
            }
        }
        d.noviceCliff = d.boundaryZone === "novice_cliff" || (d.boundaryZone === "cliff" && isNovice);
    }

    map.aiAttributed = aiAttributed;
    map.cliffDistricts = [...cliffSet].sort((a, b) =>
        (Number(b.boundaryZone === "novice_cliff") - Number(a.boundaryZone === "novice_cliff"))
        || ((b.aiDensity || 0) - (a.aiDensity || 0)));
    map.aiDebtTopics = [...debtSet];
    return map;
}

function clipRule(text, max) {
    if (text.length <= max) return text;
    return text.slice(0, max - 1).replace(/[\s,:;：，、·—/-]+$/, "") + "…";
}

function cleanRuleLine(rawText) {
    const clean = unCloze(cardMd(stripCognitiveMarks(rawText || "")))
        .replace(/!\[[^\]]*\]\([^)]*\)(?:\{:[^}]*\})?/g, "")
        .replace(/!\[\[[^\]]*\]\]/g, "")
        .replace(/\{:[^{}\n]+\}/g, "")
        .replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, "$2")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/\*\*|__/g, "")
        .replace(/\s*\^[a-z0-9-]+\s*$/gim, "")
        .trim();
    const lines = [];
    for (const raw of splitLines(clean)) {
        let l = raw.replace(/^\s*(?:[-*+]|\d+[.)])(?:\s+|$)/, "").replace(/^\s*#{1,6}\s+/, "").trim();
        if (!l || /^\|?(?:\s*:?-+:?\s*\|)+\s*:?-*:?\s*$/.test(l) || /^[-*_]{3,}$/.test(l) || l.startsWith("```") || /^[a-zA-Z][\w-]*::\s*/.test(l)) continue;
        if (l.startsWith("|") && l.endsWith("|")) {
            l = l.slice(1, -1).split("|").map((c) => c.trim()).filter(Boolean).join(" / ");
            if (!l) continue;
        }
        l = l.replace(/\s+/g, " ").trim();
        if (l) lines.push(l);
    }
    if (!lines.length || lines.join("").replace(/\s+/g, "").length < 8) return "";
    if (lines.length === 1) return clipRule(lines[0], 180);
    const body = clipRule(lines.slice(1).join(" · "), 150);
    return `${clipRule(lines[0], 110)} -> ${body}`;
}

export function buildAiContextPack(scopeLabel, cards, { langCode = "zh", maxCards = 12, maxChars = 2400 } = {}) {
    const elig = (cards || []).filter((c) => c && !c.draft && c.category !== "empty_shell" && c.category !== "fleeting_pseudo");
    const scored = [];
    const seen = new Set();

    for (const c of elig) {
        const text = cleanRuleLine(c.it?.text);
        if (!text) continue;
        const norm = text.toLowerCase().slice(0, 64);
        if (seen.has(norm)) continue;
        seen.add(norm);

        const tag = String(c.it?.typeTag || "").toLowerCase();
        const tier = classifyCognitiveTier(c);
        const s = Number(c.record?.s) || 0;
        const helped = Number(c.helped) || 0;
        const tutorCount = Number(c.tutorCount) || 0;
        const lapses = Number(c.record?.lapses) || 0;
        let score = 0;
        if (tag === "#ct/check") score += 55;
        else if (tag === "#ct/correction") score += 42;
        else if (tag === "#ct/contrast") score += 30;
        else if (tier === "evaluate") score += 24;
        else if (tier === "analyze") score += 14;
        if (helped > 0) score += 26 + Math.min(12, helped * 4);
        if (tutorCount > 0) score += 14 + Math.min(10, tutorCount * 3);
        if (c.braced || lapses >= 1) score += 16;
        if (c.height > PILLAR_BASE_HEIGHT && s > 0) score += Math.min(20, Math.round(Math.log2(1 + s) * 3));

        const bucket = (tag === "#ct/check" || tier === "evaluate") ? "evaluate"
            : (tag === "#ct/correction" || tag === "#ct/contrast" || tier === "analyze" || lapses >= 1) ? "correction"
            : "principle";
        scored.push({ c, text, score, bucket, s, helped });
    }

    scored.sort((a, b) => b.score - a.score || b.helped - a.helped || b.s - a.s || a.text.localeCompare(b.text));
    const picked = scored.slice(0, maxCards);
    if (!picked.length) return { markdown: "", count: 0, buckets: { evaluate: 0, correction: 0, principle: 0 } };

    const zh = langCode === "zh";
    const topic = scopeLabel || (zh ? "全局" : "All");
    const buckets = { evaluate: [], correction: [], principle: [] };
    for (const item of picked) {
        const star = item.helped > 0 ? ` [★${item.helped}]` : "";
        buckets[item.bucket].push(`- ${item.text}${star}`);
    }

    const lines = [
        zh ? `## 个人 AI 验收红线 · ${topic}` : `## Personal AI Review Rubric · ${topic}`,
        zh
            ? "> 在执行或给结论前，先按下列我亲身踩坑与验收沉淀出的红线核查，发现违背先明确指出。"
            : "> Audit proposals against these curated personal principles and pitfalls below; flag violations explicitly before suggesting changes.",
    ];
    const pushSec = (title, items) => {
        if (!items.length) return;
        lines.push("", `### ${title}`, ...items);
    };
    pushSec(zh ? "验收哨塔（红线）" : "Review Watchtowers (Redlines)", buckets.evaluate);
    pushSec(zh ? "常见误区与辨析" : "Pitfalls & Contrasts", buckets.correction);
    pushSec(zh ? "核心原则" : "Core Principles", buckets.principle);

    let markdown = lines.join("\n");
    if (markdown.length > maxChars) {
        markdown = markdown.slice(0, maxChars).replace(/\n[^\n]*$/, "\n…");
    }
    return {
        markdown,
        count: picked.length,
        buckets: {
            evaluate: buckets.evaluate.length,
            correction: buckets.correction.length,
            principle: buckets.principle.length,
        },
    };
}

export function pickCognitiveMissions(map, { verifiedBridges = null, maxMissions = 3 } = {}) {
    if (!map?.cards?.length) return [];
    const missions = [];
    if (map.cliffDistricts?.length) {
        const d = map.cliffDistricts[0];
        missions.push({
            id: "cliff",
            kind: "cliff",
            district: d,
            labelKey: d.boundaryZone === "novice_cliff" ? "mapMissionNoviceCliff" : "mapMissionCliff",
            params: { name: d.name, ai: d.aiDensity || 0 },
        });
    }
    const weathering = map.cards
        .filter((c) => !c.draft && !c.burned && c.height > PILLAR_BASE_HEIGHT && (c.recall ?? 1) < 0.88)
        .sort((a, b) => (a.recall ?? 1) - (b.recall ?? 1));
    if (weathering.length) {
        missions.push({
            id: "weather",
            kind: "weather",
            cards: weathering,
            labelKey: "mapMissionWeather",
            params: { n: weathering.length },
        });
    }
    const shallow = map.cards
        .filter((c) => !c.draft && (c.topology?.shallowTower || 0) > 0)
        .sort((a, b) => (b.record?.s || 0) - (a.record?.s || 0));
    if (shallow.length) {
        missions.push({
            id: "shallow",
            kind: "shallow",
            card: shallow[0],
            count: shallow.length,
            labelKey: "mapMissionShallow",
            params: { n: shallow.length },
        });
    }
    let bestCryst = null;
    for (const d of map.districts || []) {
        for (const r of d.courts || []) {
            if (r.crystallizeSuggest && (!bestCryst || r.crystallizeSuggest.score > bestCryst.crystallizeSuggest.score)) {
                bestCryst = r;
            }
        }
    }
    if (bestCryst) {
        missions.push({
            id: "crystallize",
            kind: "crystallize",
            court: bestCryst,
            sug: bestCryst.crystallizeSuggest,
            labelKey: "mapMissionCrystallize",
            params: { court: bestCryst.name, n: bestCryst.crystallizeSuggest.count },
        });
    }
    const hubs = map.cards
        .filter((c) => !c.draft && c.topology?.isHub)
        .map((c) => {
            const bundle = pickRedTeamBundle(c, map);
            if (bundle.length < 2) return null;
            const hasUnverified = !verifiedBridges?.size || bundle.slice(1).some((x) => {
                const a = String(c.noteKey || "").trim(), b = String(x.noteKey || "").trim();
                const bid = a && b ? (a < b ? `${a}|${b}` : `${b}|${a}`) : "";
                return !bid || !verifiedBridges.has(bid);
            });
            return { c, bundle, hasUnverified };
        })
        .filter(Boolean)
        .sort((a, b) => (Number(b.hasUnverified) - Number(a.hasUnverified)) || ((b.c.topology?.crossNeighbors || 0) - (a.c.topology?.crossNeighbors || 0)));
    if (hubs.length) {
        missions.push({
            id: "hub",
            kind: "hub",
            card: hubs[0].c,
            bundle: hubs[0].bundle,
            labelKey: "mapMissionHub",
            params: { court: hubs[0].c.court, n: hubs[0].bundle.length },
        });
    }
    if (map.empty?.length) {
        missions.push({
            id: "frontier",
            kind: "frontier",
            topic: map.empty[0],
            labelKey: "mapMissionFrontier",
            params: { topic: map.empty[0] },
        });
    }
    return missions.slice(0, Math.max(1, maxMissions));
}
