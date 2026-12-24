import { alphaKeyOf } from "./alpha-log.js";
import { getAgentDeckFolders } from "./bridges.js";
import { shiftIsoDay, splitFenceSegments } from "../core/card-meta.js";
import { cardText, plain, stripBlockId } from "../core/card-text.js";
import {
    BELIEF_UPDATE_RE,
    deltaKey,
    findExistingCardMatch,
    getCardIndexMeta,
    indexExistingCards,
    redactText,
    tokenize,
} from "../core/delta-rules.js";
import { AI_HEAD_RE, BTW_LOG_RE, CARD_OR_CLOZE_RE, PIN_MARK_RE, VERIFY_OK_RE } from "../core/delta.js";
import { extractWikiLinks, getInboxDir, itemSrcRef } from "../core/item-ref.js";
import { escapeRe, sleep, splitLines, withTrailingSlash } from "../core/utils.js";

const BOUNDARY_TTL_MS = 10 * 60 * 1000;
const boundaryCache = new WeakMap();
const archiveFileCache = new WeakMap();
const QUESTION_OR_CONFUSE_RE = /[?？]|(?:是什么|什么意思|怎么理解|为什么|为啥|没看懂|看不懂|不懂|有啥区别|有什么区别|\bwhat\s+is\b|\bwhy\s+does\b)/i;
const HIGH_LEVERAGE_TYPES = new Set(["#ct/check", "#ct/correction", "#ct/contrast"]);
const UNFINISHED_TASK_RE = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[\s\]\s+|(?:TODO|FAILED|CANCELLED)\b)/i;
const WILD_PARTICLE_RE = /[的了着过吗呢吧啊呀哦嗯嘛]/;
const WILD_STOP_TOKENS = new Set([
    "问题", "原因", "情况", "方法", "方式", "东西", "意思", "概念", "作用", "功能",
    "地方", "时候", "时间", "过程", "结果", "内容", "部分", "方面", "领域", "事物",
    "因为", "所以", "如果", "但是", "虽然", "而且", "并且", "或者", "以及", "由于",
    "就是", "不是", "可以", "可能", "应该", "需要", "必须", "无法", "没有", "已经",
    "通过", "进行", "使用", "实现", "处理", "建立", "获取", "形成", "导致", "出现",
    "这样", "那样", "这种", "那种", "这些", "那些", "某些", "其他", "一些", "一个",
    "什么", "为什么", "怎么", "如何", "区别", "原理", "例如", "比如", "等等", "其实",
    "今天", "昨天", "最近", "目前", "当前", "现在", "过去", "未来", "长期", "长远",
]);
const isSubstantiveWildToken = (tk) => !!tk && !WILD_PARTICLE_RE.test(tk) && !WILD_STOP_TOKENS.has(tk);

export function invalidateAiBoundaryCache(vault) {
    if (vault) {
        boundaryCache.delete(vault);
        archiveFileCache.delete(vault);
    }
}

const emptyBoundary = () => ({ totalAi: 0, byTopic: new Map(), byDistrict: new Map(), activeTopicHits: new Map(), lapseTopics: new Set() });

function bumpMapCount(map, key, field, delta = 1) {
    if (!key) return;
    let entry = map.get(key);
    if (!entry) map.set(key, (entry = { ai: 0, dream: 0 }));
    entry[field] += delta;
}

function resolveDistrictName(links, subjectRules) {
    for (const r of subjectRules || []) {
        if (links.some((l) => r.links?.has(l))) return r.name;
    }
    return "";
}

function compileRuleMatchers(subjectRules) {
    return (subjectRules || []).map((r) => {
        const terms = [];
        const seen = new Set();
        for (const rawKw of [r.name, ...(r.links || [])]) {
            const kw = String(rawKw || "").trim().toLowerCase();
            if (kw.length < 2 || seen.has(kw)) continue;
            seen.add(kw);
            const isAscii = /^[a-z0-9 ._+-]+$/i.test(kw);
            const re = isAscii ? new RegExp(`(?:^|[^a-z0-9])${escapeRe(kw)}(?:$|[^a-z0-9])`, "i") : null;
            terms.push({ kw, re });
        }
        return { name: r.name, terms };
    });
}

function matchRuleText(text, matchers) {
    if (!text || !matchers?.length) return null;
    const lower = String(text).toLowerCase();
    for (const r of matchers) {
        for (const { kw, re } of r.terms) {
            if (re ? re.test(lower) : lower.includes(kw)) return { district: r.name, topic: kw };
        }
    }
    return null;
}

const indentOf = (l) => (l.match(/^\s*/)?.[0] || "").replace(/\t/g, "    ").length;

export async function scanAiBoundary(plugin, { days = 30, force = false } = {}) {
    const vault = plugin?.app?.vault;
    if (!vault?.getMarkdownFiles) return emptyBoundary();
    const endDate = plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const inboxDir = getInboxDir(plugin);
    const ex = plugin.poolService?.excludeList?.() || [];
    const sig = [
        days, endDate, inboxDir, ex.join(","),
        plugin.settings?.privateLinks || "",
        plugin.subjects?.sig?.() || "",
    ].join("\0");
    const slot = boundaryCache.get(vault);
    if (!force && slot?.data && Date.now() - slot.data.at < BOUNDARY_TTL_MS && slot.data.sig === sig) return slot.data.data;
    if (!force && slot?.inflight && slot.inflightSig === sig) return slot.inflight;

    const targetSlot = slot || {};
    targetSlot.inflightSig = sig;
    const run = (async () => {
        const startDate = shiftIsoDay(endDate, -(Math.max(1, Number(days) || 30) - 1));
        const exPrefixes = ex.map(withTrailingSlash);
        const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
        const priv = plugin.poolService?.privateRe?.() || null;
        const privStr = String(plugin.settings?.privateLinks || "");
        const dc = plugin.poolService?.dailyCfg?.() || null;
        const subjectRules = plugin.subjects?.list?.() || [];
        const ruleMatchers = compileRuleMatchers(subjectRules);
        const { dream: memDirs, done: doneDirs } = getAgentDeckFolders(plugin);
        const isDreamFile = (fp) => memDirs.some((d) => fp.startsWith(d + "/"));
        const isDoneFile = (fp) => doneDirs.some((d) => fp.startsWith(d + "/"));
        let fileCache = archiveFileCache.get(vault);
        if (!fileCache) archiveFileCache.set(vault, (fileCache = new Map()));

        const data = emptyBoundary();
        const recordTopics = (links, { ai = 0, dream = 0, active = 0 } = {}) => {
            if (!links.length) return "";
            const dist = resolveDistrictName(links, subjectRules);
            for (const l of links) {
                if (ai) bumpMapCount(data.byTopic, l, "ai", ai);
                if (dream) bumpMapCount(data.byTopic, l, "dream", dream);
                if (active) data.activeTopicHits.set(l, (data.activeTopicHits.get(l) || 0) + active);
            }
            if (dist) {
                if (ai) bumpMapCount(data.byDistrict, dist, "ai", ai);
                if (dream) bumpMapCount(data.byDistrict, dist, "dream", dream);
            }
            return dist;
        };

        let n = 0;
        for (const f of vault.getMarkdownFiles()) {
            if (++n % 64 === 0) await sleep(0);
            if (inboxDir && f.path.startsWith(inboxDir + "/")) continue;
            const mtime = f.stat?.mtime, size = f.stat?.size;
            const canCache = typeof mtime === "number" && typeof size === "number";
            if (isDreamFile(f.path)) {
                if (f.basename.startsWith("_") || f.basename === "索引" || f.basename === "log") continue;
                const cacheKey = `dream:${f.path}`;
                const hit = canCache ? fileCache.get(cacheKey) : null;
                let links;
                if (hit && hit.mtime === mtime && hit.size === size && hit.privStr === privStr) {
                    links = hit.links;
                } else {
                    const raw = await vault.cachedRead(f);
                    if (/^\s*private\s*:\s*true\b/m.test(raw) || (priv && priv.test(raw)) || /^\s*status\s*:\s*(?:rejected|superseded)\b/im.test(raw)) {
                        if (canCache) fileCache.set(cacheKey, { mtime, size, privStr, links: null });
                        continue;
                    }
                    const proj = /^\s*project\s*:\s*["']?([^"'\r\n]+)["']?/m.exec(raw)?.[1]?.trim().toLowerCase() || "";
                    links = [...new Set([...extractWikiLinks(raw, { basename: true, lower: true }), ...(proj ? [proj] : [])])];
                    if (canCache) fileCache.set(cacheKey, { mtime, size, privStr, links });
                }
                if (links) recordTopics(links, { dream: 1 });
                continue;
            }
            if (isDoneFile(f.path)) {
                if (f.basename.startsWith("_")) continue;
                const cacheKey = `done:${f.path}`;
                const hit = canCache ? fileCache.get(cacheKey) : null;
                let tasks;
                if (hit && hit.mtime === mtime && hit.size === size && hit.privStr === privStr && hit.endDate === endDate && hit.startDate === startDate) {
                    tasks = hit.tasks;
                } else {
                    const raw = await vault.cachedRead(f);
                    const lines = raw.split(/\r?\n/);
                    tasks = [];
                    let curDate = endDate;
                    for (let i = 0; i < lines.length; i++) {
                        const line = lines[i];
                        const dm = /^#{1,4}\s+.*?(\d{4})[-_](\d{2})[-_](\d{2})/.exec(line);
                        if (dm) { curDate = `${dm[1]}-${dm[2]}-${dm[3]}`; continue; }
                        if (curDate < startDate || curDate > endDate) continue;
                        if (!/^(?:[-*+]|\d+[.)])\s+/.test(line) || (priv && priv.test(line))) continue;
                        const childLinks = [];
                        let j = i + 1;
                        while (j < lines.length && /^[ \t]+/.test(lines[j])) {
                            const sub = lines[j];
                            if (!/^\s*[-*+]\s*⏱/.test(sub) && !(priv && priv.test(sub))) {
                                childLinks.push(...extractWikiLinks(sub, { basename: true, lower: true }));
                            }
                            j++;
                        }
                        i = j - 1;
                        tasks.push({ line, links: [...new Set([...extractWikiLinks(line, { basename: true, lower: true }), ...childLinks])] });
                    }
                    if (canCache) fileCache.set(cacheKey, { mtime, size, privStr, startDate, endDate, tasks });
                }
                for (const task of tasks) {
                    data.totalAi++;
                    const dist = recordTopics(task.links, { ai: 1, active: 1 });
                    if (!dist) {
                        const hitRule = matchRuleText(task.line, ruleMatchers);
                        if (hitRule) {
                            bumpMapCount(data.byTopic, hitRule.topic, "ai", 1);
                            bumpMapCount(data.byDistrict, hitRule.district, "ai", 1);
                        }
                    }
                }
                continue;
            }
            if (isEx(f.path)) continue;
            const jd = plugin.poolService?.journalDate?.(f, dc);
            if (!jd) continue;
            const fIso = jd.format("YYYY-MM-DD");
            if (fIso < startDate || fIso > endDate) continue;
            const raw = await vault.cachedRead(f);
            let cardIndent = -1;
            for (const seg of splitFenceSegments(raw)) {
                if (seg.fenced) continue;
                for (const line of seg.lines) {
                    const w = indentOf(line);
                    if (cardIndent >= 0) { if (!line.trim() || w > cardIndent) continue; cardIndent = -1; }
                    const isCardLine = CARD_OR_CLOZE_RE.test(line);
                    if (!/^\s*(?:[-*+]|\d+[.)])\s+/.test(line) || (priv && priv.test(line))) {
                        if (isCardLine) cardIndent = w;
                        continue;
                    }
                    if (isCardLine) cardIndent = w;
                    const links = extractWikiLinks(line, { basename: true, lower: true });
                    const isAi = AI_HEAD_RE.test(line);
                    if (isAi) data.totalAi++;
                    if (!isAi && !isCardLine && (QUESTION_OR_CONFUSE_RE.test(line) || BELIEF_UPDATE_RE.test(line))) {
                        for (const l of links) data.lapseTopics.add(l);
                        continue;
                    }
                    const dist = recordTopics(links, { ai: isAi ? 1 : 0, active: 1 });
                    if (isAi && !dist) {
                        const hitRule = matchRuleText(line, ruleMatchers);
                        if (hitRule) {
                            bumpMapCount(data.byTopic, hitRule.topic, "ai", 1);
                            bumpMapCount(data.byDistrict, hitRule.district, "ai", 1);
                        }
                    }
                }
            }
        }
        targetSlot.data = { at: Date.now(), sig, data };
        return data;
    })().finally(() => {
        if (targetSlot.inflight === run) { targetSlot.inflight = null; targetSlot.inflightSig = ""; }
    });
    targetSlot.inflight = run;
    boundaryCache.set(vault, targetSlot);
    return run;
}

export function extractWildHitStatements(relPath, raw, { startDate = "", endDate = "", markerOnly = false, privateRe = null } = {}) {
    const out = [];
    let curDate = endDate;
    let lineOffset = 0, inLayout = false, cardIndent = -1, aiIndent = -1, privIndent = -1;
    for (const seg of splitFenceSegments(raw)) {
        if (seg.fenced) { lineOffset += seg.lines.length; continue; }
        for (let idx = 0; idx < seg.lines.length; idx++) {
            const line = seg.lines[idx], lineNo = lineOffset + idx + 1;
            if (/<!--\s*agent-deck:layout:start\s*-->/i.test(line)) { inLayout = true; continue; }
            if (/<!--\s*agent-deck:layout:end\s*-->/i.test(line)) { inLayout = false; aiIndent = -1; privIndent = -1; cardIndent = -1; continue; }
            if (inLayout && !markerOnly) continue;
            const dm = /^#{1,4}\s+.*?(\d{4})[-_](\d{2})[-_](\d{2})/.exec(line);
            if (dm) { curDate = `${dm[1]}-${dm[2]}-${dm[3]}`; cardIndent = -1; aiIndent = -1; privIndent = -1; continue; }
            if ((startDate && curDate < startDate) || (endDate && curDate > endDate)) continue;
            const isList = /^\s*(?:[-*+]|\d+[.)])\s+/.test(line), w = indentOf(line);
            if (privIndent >= 0) { if (!line.trim() || w > privIndent) continue; privIndent = -1; }
            if (privateRe && isList && privateRe.test(line)) { privIndent = w; continue; }
            if (aiIndent >= 0) { if ((isList && w > aiIndent) || (!isList && line.trim() && w > 0)) continue; aiIndent = -1; }
            if (cardIndent >= 0) { if (!line.trim() || w > cardIndent) continue; cardIndent = -1; }
            if (!isList) continue;
            if (AI_HEAD_RE.test(line)) { if (!markerOnly) aiIndent = w; continue; }
            if (CARD_OR_CLOZE_RE.test(line)) { cardIndent = w; continue; }
            if (BTW_LOG_RE.test(line)) continue;
            if (UNFINISHED_TASK_RE.test(line)) continue;

            const body = line.replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?/, "").replace(/\s+\^[\w-]+$/, "").trim();
            if (!body || body.length < 8) continue;

            const vm = VERIFY_OK_RE.exec(body), pm = PIN_MARK_RE.exec(body);
            const isAns = /^✍️\s*答[：:]/.test(body);
            if (markerOnly && !vm && !pm && !isAns) continue;
            if (QUESTION_OR_CONFUSE_RE.test(body) || BELIEF_UPDATE_RE.test(body)) continue;

            const text = vm ? vm[1].trim() : pm ? pm[1].trim() : body.replace(/^✍️\s*答[：:]\s*/, "");
            const links = extractWikiLinks(text, { basename: true, lower: true });
            out.push({ text: redactText(text, 240), src: `${relPath}#L${lineNo}`, date: curDate, links, strong: Boolean(vm || pm) });
        }
        lineOffset += seg.lines.length;
    }
    return out;
}

export function matchWildHits(statements, {
    existingCards = [],
    helpedEntries = [],
    mutedMap = {},
    lapseRefs = new Set(),
    todayIso = "",
} = {}) {
    if (!statements?.length || !existingCards?.length) return [];
    const isHighLeverage = (it) => {
        const tag = String(it?.typeTag || "").toLowerCase();
        return HIGH_LEVERAGE_TYPES.has(tag) || Number(it?.lapses) >= 1;
    };
    const isSubstantiveUntagged = (it) => !it?.typeTag && !it?.lang && plain(cardText(it?.text || "")).length >= 16;
    const leverCards = existingCards.filter((it) => isHighLeverage(it) || isSubstantiveUntagged(it));
    if (!leverCards.length) return [];

    const coolStart = todayIso ? shiftIsoDay(todayIso, -6) : "";
    const muteStart = todayIso ? shiftIsoDay(todayIso, -13) : "";
    const recentHelpedKeys = new Set();
    const recentHelpedSrcs = new Set();
    for (const e of helpedEntries || []) {
        if (coolStart && e.date && e.date < coolStart) continue;
        if (e.key) recentHelpedKeys.add(e.key);
        if (e.src) recentHelpedSrcs.add(e.src);
    }

    const indexed = indexExistingCards(leverCards);
    const { byLink } = getCardIndexMeta(indexed);
    const meta = indexed.map((entry) => {
        const card = entry.card;
        const tag = String(card?.typeTag || "").toLowerCase();
        const highLev = HIGH_LEVERAGE_TYPES.has(tag) || Number(card?.lapses) >= 1;
        const ref = itemSrcRef(card);
        return { entry, card, ref, highLev, isCheck: tag === "#ct/check", aKey: null };
    });
    const entryMeta = new Map(indexed.map((e, idx) => [e.card, meta[idx]]));
    const getAlphaKey = (m) => (m.aKey ??= alphaKeyOf(m.card));
    const linkTokCache = new Map();
    const hits = [];
    const seenCardRefs = new Set();

    for (const st of statements) {
        const stTok = tokenize(st.text);
        if (stTok.size < 2) continue;
        let matched = null, score = 0, bestIdx = Infinity;

        if (st.links?.length) {
            const candIndices = new Set();
            for (const l of st.links) {
                if (!l || l.length < 2) continue;
                const bucket = byLink.get(l);
                if (bucket) for (let bi = 0; bi < bucket.length; bi++) candIndices.add(bucket[bi]);
            }
            for (const idx of candIndices) {
                const m = meta[idx];
                if (!m.ref || m.ref === st.src || lapseRefs.has(m.ref) || seenCardRefs.has(m.ref)) continue;
                if (recentHelpedSrcs.has(m.ref) || (recentHelpedKeys.size && recentHelpedKeys.has(getAlphaKey(m)))) continue;
                const sharedLink = st.links.find((l) => l.length >= 2 && m.entry.linkSet.has(l));
                if (!sharedLink) continue;
                let linkToks = linkTokCache.get(sharedLink);
                if (!linkToks) linkTokCache.set(sharedLink, (linkToks = tokenize(sharedLink)));
                let inter = 0;
                for (const tk of stTok) if (!linkToks.has(tk) && isSubstantiveWildToken(tk) && m.entry.tok.has(tk)) inter++;
                const needInter = m.highLev ? (st.strong ? 2 : 3) : (st.strong ? 3 : 4);
                if (inter >= needInter) {
                    const s = (st.strong ? 20 : 10) + inter * 4 + (m.isCheck ? 8 : 0) + (m.highLev ? 4 : 0);
                    if (s > score || (s === score && idx < bestIdx)) {
                        score = s;
                        bestIdx = idx;
                        matched = { card: m.card, ref: m.ref, topic: sharedLink };
                    }
                }
            }
        }
        if (!matched) {
            const exact = findExistingCardMatch({ text: st.text, query: "" }, stTok, indexed);
            if (exact && isHighLeverage(exact.card) && exact.ref !== st.src && !lapseRefs.has(exact.ref) && !seenCardRefs.has(exact.ref)) {
                const m = entryMeta.get(exact.card);
                if (!recentHelpedSrcs.has(exact.ref) && (!recentHelpedKeys.size || !recentHelpedKeys.has(m ? getAlphaKey(m) : alphaKeyOf(exact.card)))) {
                    const cardTok = m ? m.entry.tok : tokenize(cardText(exact.card.text || ""));
                    let inter = 0;
                    for (const tk of stTok) if (isSubstantiveWildToken(tk) && cardTok.has(tk)) inter++;
                    if (inter >= (st.strong ? 3 : 4)) {
                        score = (st.strong ? 16 : 8) + inter * 3;
                        matched = { card: exact.card, ref: exact.ref, topic: exact.card.links?.[0] || "" };
                    }
                }
            }
        }
        if (!matched) continue;
        const muteKey = deltaKey(`${matched.ref}\n${st.src}`);
        const mutedAt = mutedMap?.[muteKey];
        if (mutedAt && (!muteStart || mutedAt >= muteStart)) continue;
        seenCardRefs.add(matched.ref);
        hits.push({
            score,
            card: matched.card,
            cardRef: matched.ref,
            cardText: redactText(stripBlockId(splitLines(cardText(matched.card.text || ""))[0].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "")).trim(), 140),
            evidence: st.text,
            evidenceSrc: st.src,
            topic: matched.topic,
            muteKey,
        });
    }
    hits.sort((a, b) => b.score - a.score || a.cardRef.localeCompare(b.cardRef));
    return hits.slice(0, 3);
}

export async function detectWildHits(plugin, {
    days = 3,
    existingCards = [],
    helpedEntries = [],
    lapseRefs = new Set(),
    todayIso = "",
    rawCache = null,
    files = null,
} = {}) {
    const vault = plugin?.app?.vault;
    if (!vault?.getMarkdownFiles || !existingCards.length) return [];
    const endDate = todayIso || plugin.tracker?.businessDay?.() || new Date().toISOString().slice(0, 10);
    const startDate = shiftIsoDay(endDate, -(Math.max(1, Number(days) || 3) - 1));
    const inboxDir = getInboxDir(plugin);
    const ex = plugin.poolService?.excludeList?.() || [];
    const exPrefixes = ex.map(withTrailingSlash);
    const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
    const priv = plugin.poolService?.privateRe?.() || null;
    const dc = plugin.poolService?.dailyCfg?.() || null;
    const { done: doneDirs } = getAgentDeckFolders(plugin);
    const isDoneFile = (fp) => doneDirs.some((d) => fp.startsWith(d + "/"));
    const statements = [];

    let n = 0;
    for (const f of files || vault.getMarkdownFiles()) {
        if (++n % 64 === 0) await sleep(0);
        if (inboxDir && f.path.startsWith(inboxDir + "/")) continue;
        if (isDoneFile(f.path)) {
            if (f.basename.startsWith("_")) continue;
            const raw = rawCache?.has(f.path) ? rawCache.get(f.path) : await vault.cachedRead(f);
            statements.push(...extractWildHitStatements(f.path, raw, { startDate, endDate, markerOnly: true, privateRe: priv }));
            continue;
        }
        if (isEx(f.path)) continue;
        const jd = plugin.poolService?.journalDate?.(f, dc);
        if (!jd) continue;
        const fIso = jd.format("YYYY-MM-DD");
        if (fIso < startDate || fIso > endDate) continue;
        const raw = rawCache?.has(f.path) ? rawCache.get(f.path) : await vault.cachedRead(f);
        statements.push(...extractWildHitStatements(f.path, raw, { startDate, endDate, markerOnly: false, privateRe: priv }));
    }
    if (!statements.length) return [];
    const localSched = plugin?.scheduler?.isLocal?.() && plugin.scheduler.local?.subCardsOf && plugin.scheduler.local?.state?.cards
        ? plugin.scheduler.local
        : null;
    const enrichedCards = localSched
        ? existingCards.map((it) => {
            if (it.lapses != null) return it;
            const lapses = localSched.subCardsOf(it).reduce((sum, sc) => sum + (Number(localSched.state.cards[sc.cardId]?.lapses) || 0), 0);
            return { ...it, lapses };
        })
        : existingCards;
    return matchWildHits(statements, {
        existingCards: enrichedCards,
        helpedEntries,
        mutedMap: plugin.local?.wildHitMuted || {},
        lapseRefs,
        todayIso: endDate,
    });
}
