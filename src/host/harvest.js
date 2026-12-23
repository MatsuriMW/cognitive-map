import { detectWildHits, scanAiBoundary } from "./ai-boundary.js";
import { logDismissedKey, readAllDeltaLogs, readDeltaLogEntries } from "./alpha-log.js";
import { getAgentDeckFolders, getAgentDeckPlugin, getAgentDeckQuestionsApi } from "./bridges.js";
import { shiftIsoDay } from "../core/card-meta.js";
import {
    buildAlphaProfile,
    buildBeliefTemplate,
    buildConsolidatePrompt,
    buildCustomRuleSet,
    buildDeepDeltaPrompt,
    buildDeltaCardPrompt,
    buildTemplateDraft,
    buildTutorQueueLine,
    classifyQuestion,
    deltaKey,
    extractJournalCandidates,
    normalizeDeltaText,
    normalizeLlmDraft,
    parseBtwFeed,
    parseDismissedKeys,
    parseDreamMemoryCandidate,
    parseMultiDraftReply,
    parsePendingKeys,
    parsePendingNorms,
    rankAndDedupeCandidates,
    redactText,
    splitBeliefArrow,
} from "../core/delta.js";
import { extractWikiLinks, getInboxDir } from "../core/item-ref.js";
import { allCards } from "./pool.js";
import { buildMapTopologyProfile } from "../core/pool-topology.js";
import { callTutorLlm } from "./tutor-llm.js";
import { split, withTrailingSlash } from "../core/utils.js";
import { appendLine, invalidateVaultCaches, markInternalWrite } from "./vault-edit.js";

const PULSE_TTL_MS = 5 * 60 * 1000;
export { getAgentDeckPlugin, getAgentDeckQuestionsApi, parseBtwFeed };

export function invalidateDeltaPulse(plugin) {
    invalidateVaultCaches(plugin, { pool: false, pulse: true });
}

export async function enableDefaultInbox(plugin, langCode = "en") {
    const s = plugin.settings;
    if (!getInboxDir(plugin)) s.inboxFolder = "Card Inbox";
    if (!String(s.cardTypes || "").trim()) {
        const zh = langCode === "zh";
        s.cardTypes = zh
            ? "术语：#ct/term\n辨析：#ct/contrast\n纠错：#ct/correction\n验收：#ct/check"
            : "Term: #ct/term\nContrast: #ct/contrast\nCorrection: #ct/correction\nCheck: #ct/check";
        s.typeBoost = zh
            ? { "术语": 0.5, "辨析": 1.2, "纠错": 1.8, "验收": 1.5 }
            : { Term: 0.5, Contrast: 1.2, Correction: 1.8, Check: 1.5 };
    }
    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    await plugin.saveSettings?.();
    return getInboxDir(plugin);
}

export function classifyDeltaVaultEvent(plugin, filePath) {
    const fp = String(filePath || "");
    if (!fp.endsWith(".md")) return "";
    const inboxDir = getInboxDir(plugin);
    if (inboxDir && fp.startsWith(inboxDir + "/")) return "inbox";
    if (!inboxDir) return "";
    const { dream, done } = getAgentDeckFolders(plugin);
    if (dream.some((d) => fp.startsWith(d + "/"))) return "source";
    if (done.some((d) => fp.startsWith(d + "/"))) return "source";
    const todayJournal = plugin?.tracker?.journalPath?.(Date.now());
    if (todayJournal && fp === todayJournal) return "source";
    return "";
}

let _customRuleTrig = null, _customRuleIgn = null, _customRuleSet = null;
export const getCustomRuleSet = (settings) => {
    const tr = settings?.deltaCustomTriggers ?? "", ig = settings?.deltaCustomIgnore ?? "";
    if (_customRuleSet && _customRuleTrig === tr && _customRuleIgn === ig) return _customRuleSet;
    _customRuleTrig = tr;
    _customRuleIgn = ig;
    return (_customRuleSet = buildCustomRuleSet(tr, ig));
};

export function buildManualInboxDraft(raw, { src = "", todayIso = "", key = "", reasonLabel = "", settings = null, langCode = "zh" } = {}) {
    const isCard = /(?:^|\s)#(?:card|flashcard|reversed)\b|==[^=\n]+==/i.test(raw);
    if (isCard) return normalizeLlmDraft(raw, { src, key, seen: 1 }, { coolIso: todayIso, reasonLabel });
    const arrow = splitBeliefArrow(raw);
    if (arrow) return buildBeliefTemplate(arrow.before, arrow.after, { coolIso: todayIso, src, key, reasonLabel, langCode });
    const cls = classifyQuestion(raw, { mode: "journal", customRules: getCustomRuleSet(settings) });
    return buildTemplateDraft(
        { text: raw, src, key, seen: 1, conceptHint: cls?.conceptHint || "", query: cls?.queryHint || "", suggestedType: cls?.suggestedType || "#ct/term" },
        { coolIso: todayIso, style: "card", reasonLabel },
    );
}

function pushTranscriptQuestion(rawItems, r, endDate, fallbackPrefix = "agent", customRules = null) {
    const cls = classifyQuestion(r?.ask, { mode: "transcript", isBtw: !!r?.isBtw, isSideQuestion: !!r?.isSideQuestion, customRules });
    if (!cls) return;
    const src = String(r.src || `${r.client || r.agent || fallbackPrefix}:${r.sid || "s"}#R${r.round || 1}`);
    rawItems.push({
        key: deltaKey(`${r.client || r.agent}\n${r.sid}\n${r.round}\n${cls.text}`),
        tier: cls.tier, baseScore: cls.baseScore, score: cls.score, isBtw: cls.isBtw,
        btwOrigin: String(r.btwOrigin || ""), source: `transcript:${r.agent || r.client || fallbackPrefix}`,
        parentSid: String(r.parentSid || ""), parentTitle: String(r.parentTitle || ""),
        reasons: cls.reasons, projects: r.project ? [r.project] : [], seen: 1,
        src, date: r.date || endDate, conceptHint: cls.conceptHint, query: cls.queryHint,
        text: redactText(cls.text, 600), answer: redactText(r.said || "", 400),
        prevAsk: redactText(r.prevAsk || "", 120), suggestedType: cls.suggestedType,
    });
}

export async function harvestDelta(plugin, { days = 1, maxCandidates = 20, dreamQuota = 3 } = {}) {
    const vault = plugin.app.vault;
    const endDate = plugin.tracker.businessDay();
    const startDate = shiftIsoDay(endDate, -(Math.max(1, Number(days) || 1) - 1));
    const maxJournalDate = shiftIsoDay(endDate, 1);
    const memoryStart = shiftIsoDay(endDate, -(Math.max(days, 14) - 1));
    const inboxDir = getInboxDir(plugin);
    const ex = plugin.poolService.excludeList();
    const exPrefixes = ex.map(withTrailingSlash);
    const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
    const priv = plugin.poolService.privateRe();
    const dc = plugin.poolService.dailyCfg();

    const dismissedKeys = new Set(), promotedKeys = new Set(), pendingKeys = new Set(), pendingNorms = new Set();
    let alphaProfile = null, helpedEntries = [];
    const files = vault.getMarkdownFiles();
    if (inboxDir) {
        const [logs, hEntries, rEntries] = await Promise.all([
            readAllDeltaLogs(plugin),
            readDeltaLogEntries(plugin, "helped"),
            readDeltaLogEntries(plugin, "retired"),
        ]);
        for (const k of parseDismissedKeys(logs.dismissed)) dismissedKeys.add(k);
        for (const k of parseDismissedKeys(logs.promoted)) promotedKeys.add(k);
        helpedEntries = hEntries;
        if (hEntries.length || rEntries.length) alphaProfile = buildAlphaProfile(hEntries, rEntries);
    }

    const rawItems = [], customRules = getCustomRuleSet(plugin.settings);
    let usedAgentDeck = false;
    const getQuestions = getAgentDeckQuestionsApi(plugin);
    if (getQuestions) {
        try {
            const qLimit = Math.min(800, Math.max(250, Math.max(1, Number(days) || 1) * 160));
            const qList = await getQuestions({ days, includeBtw: true, limit: qLimit });
            if (Array.isArray(qList)) {
                usedAgentDeck = true;
                for (const r of qList) pushTranscriptQuestion(rawItems, r, endDate, "agent", customRules);
            }
        } catch { usedAgentDeck = false; }
    }

    const { dream: memDirs, done: doneDirs } = getAgentDeckFolders(plugin);
    let usedBtwFeed = false;
    for (const dir of memDirs) {
        const feedFile = vault.getAbstractFileByPath(`${dir}/_btw-feed.md`);
        if (!feedFile) continue;
        const feedRows = parseBtwFeed(await vault.cachedRead(feedFile), { startDate, endDate });
        if (feedRows.length) usedBtwFeed = true;
        for (const r of feedRows) pushTranscriptQuestion(rawItems, { ...r, isBtw: true }, endDate, "agent", customRules);
    }
    const isDreamFile = (fp) => memDirs.some((d) => fp.startsWith(d + "/"));
    const isDoneFile = (fp) => doneDirs.some((d) => fp.startsWith(d + "/"));
    const rawCache = new Map();
    for (const f of files) {
        if (inboxDir && f.path.startsWith(inboxDir + "/")) {
            if (!f.basename.startsWith("_")) {
                const raw = await vault.cachedRead(f);
                for (const k of parsePendingKeys(raw)) pendingKeys.add(k);
                for (const norm of parsePendingNorms(raw)) pendingNorms.add(norm);
            }
            continue;
        }
        if (isDreamFile(f.path)) {
            if (f.basename.startsWith("_") || f.basename === "索引" || f.basename === "log") continue;
            const raw = await vault.cachedRead(f);
            const cand = parseDreamMemoryCandidate(f.path, raw, { memoryStart, endDate, privateRe: priv });
            if (cand) rawItems.push(cand);
            continue;
        }
        if (isDoneFile(f.path)) {
            if (f.basename.startsWith("_")) continue;
            const raw = await vault.cachedRead(f);
            rawCache.set(f.path, raw);
            rawItems.push(...extractJournalCandidates(f.path, raw, endDate, { startDate, endDate, markerOnly: true, privateRe: priv, customRules }));
            continue;
        }
        if (isEx(f.path)) continue;
        const jd = plugin.poolService.journalDate(f, dc);
        if (!jd) continue;
        const fIso = jd.format("YYYY-MM-DD");
        if (fIso < startDate || fIso > maxJournalDate) continue;
        const raw = await vault.cachedRead(f);
        rawCache.set(f.path, raw);
        rawItems.push(...extractJournalCandidates(f.path, raw, fIso, { startDate, endDate, includeAiRounds: !usedAgentDeck, privateRe: priv, customRules }));
    }

    const [pool, aiBoundary] = await Promise.all([plugin.poolService.walk(), scanAiBoundary(plugin)]);
    const existingCards = allCards(pool);
    const liveMap = plugin.mapViews?.()?.[0]?.map || {
        cards: existingCards.map((it) => ({ draft: false, links: it.links || [] })),
        empty: [],
        districts: [],
    };
    const tutorTopics = (pool.tutor || []).flatMap((tItem) => extractWikiLinks(tItem.summary || "", { basename: true, lower: true }));
    const debtTopics = new Set(liveMap.aiDebtTopics || []);
    if (!liveMap.districts?.length) {
        const checkTopics = new Set();
        for (const it of existingCards) {
            if (String(it.typeTag || "").toLowerCase() === "#ct/check") {
                for (const l of it.links || []) checkTopics.add(String(l).toLowerCase());
            }
        }
        for (const [tp, st] of aiBoundary?.byTopic || []) if (st.ai >= 5 && !checkTopics.has(tp)) debtTopics.add(tp);
    }
    const redZones = plugin.settings?.sovereignZones || {};
    const rules = plugin.subjects?.list?.() || [];
    for (const [distName, pol] of Object.entries(redZones)) {
        if (pol !== "redline") continue;
        debtTopics.add(distName.toLowerCase());
        const rule = rules.find((r) => r.name === distName);
        if (rule) for (const lk of rule.links || []) if (lk.length >= 2) debtTopics.add(lk);
    }
    const topologyProfile = buildMapTopologyProfile(liveMap, {
        boostLinks: split(plugin.settings.boostLinks),
        tutorTopics,
        spotlights: plugin.local?.spotlights || {},
        aiDebtTopics: [...debtTopics],
        todayIso: endDate,
    });
    const ranked = rankAndDedupeCandidates(rawItems, { dismissedKeys, pendingKeys, pendingNorms, promotedKeys, alphaProfile, topologyProfile, existingCards, maxCandidates, dreamQuota });
    const lapseRefs = new Set(ranked.candidates.filter((c) => c.hasCard && c.existingCardRef).map((c) => c.existingCardRef));
    const wildHits = inboxDir
        ? await detectWildHits(plugin, { days: Math.max(Number(days) || 1, 3), existingCards, helpedEntries, lapseRefs, todayIso: endDate, rawCache, files })
        : [];
    const btwCount = ranked.candidates.filter((c) => c.isBtw).length;
    const alphaCount = ranked.candidates.filter((c) => c.alphaHits > 0).length;
    return {
        startDate, endDate, days, usedAgentDeck, usedBtwFeed,
        stats: { ...ranked.stats, btwCount, alphaCount },
        candidates: ranked.candidates,
        wildHits,
    };
}

export async function peekDeltaPulse(plugin, { force = false } = {}) {
    const inboxDir = getInboxDir(plugin);
    if (!inboxDir) return null;
    const today = plugin.tracker.businessDay();
    const cur = plugin._deltaPulse;
    if (!force && cur && cur.day === today && Date.now() - cur.at < PULSE_TTL_MS) return cur;
    if (plugin._deltaPulsePromise) return plugin._deltaPulsePromise;
    plugin._deltaPulsePromise = (async () => {
        try {
            const res = await harvestDelta(plugin, { days: 1, maxCandidates: 15, dreamQuota: 2 });
            const highCount = res.candidates.filter((c) => c.isBtw || c.tier === "P0").length;
            const snap = { at: Date.now(), day: today, result: res, count: res.candidates.length, highCount };
            plugin._deltaPulse = snap;
            return snap;
        } catch { return null; }
        finally { plugin._deltaPulsePromise = null; }
    })();
    return plugin._deltaPulsePromise;
}

export async function saveInboxDraft(plugin, blockText, { dateIso, key = "" } = {}) {
    const inboxDir = getInboxDir(plugin);
    if (!inboxDir) return { ok: false, reason: "noTarget", targetPath: "" };
    const clean = String(blockText || "").trim();
    if (!clean) return { ok: false, reason: "changed" };
    const targetPath = `${inboxDir}/${dateIso}.md`;
    const vault = plugin.app.vault;
    const existing = vault.getAbstractFileByPath(targetPath);
    let cur = "";
    if (existing) {
        cur = await vault.cachedRead(existing);
        if (key && cur.includes(`key=${key}`)) return { ok: false, reason: "harvestDupKey", path: targetPath };
        if (cur.includes(clean)) return { ok: false, reason: "dupTarget", targetPath };
    }
    const line = existing && cur.trim() ? `\n${clean}` : clean;
    markInternalWrite(plugin);
    const res = await appendLine(vault, targetPath, "", line, "");
    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    return {
        ok: true, path: targetPath,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) invalidateVaultCaches(plugin, { pool: true, pulse: true });
            return ok;
        },
    };
}

export async function saveTutorCandidate(plugin, cand, todayIso, reasonLabel = "") {
    const inboxDir = getInboxDir(plugin);
    if (!inboxDir) return { ok: false, reason: "noTarget" };
    const targetPath = `${inboxDir}/Tutor Queue.md`, vault = plugin.app.vault;
    const line = buildTutorQueueLine(cand, { todayIso, reasonLabel });
    const existing = vault.getAbstractFileByPath(targetPath);
    if (existing) {
        const cur = await vault.cachedRead(existing);
        if (cand?.key && cur.includes(`key=${cand.key}`)) return { ok: false, reason: "harvestDupKey" };
        const norm = normalizeDeltaText(cand?.text);
        if (norm.length >= 6 && parsePendingNorms(cur).has(norm)) return { ok: false, reason: "harvestDupKey" };
        if (cur.includes(line)) return { ok: false, reason: "dupTarget" };
    }
    markInternalWrite(plugin);
    const res = await appendLine(vault, targetPath, "", line, "");
    invalidateVaultCaches(plugin, { pool: true, pulse: true });
    return {
        ok: true,
        undo: async () => {
            markInternalWrite(plugin);
            const ok = await res.undo();
            if (ok) invalidateVaultCaches(plugin, { pool: true, pulse: true });
            return ok;
        },
    };
}

export async function dismissCandidate(plugin, cand, todayIso) {
    if (!getInboxDir(plugin) || !cand?.key) return { ok: false, reason: "changed" };
    return logDismissedKey(plugin, {
        key: cand.key,
        text: cand.text,
        fallbackTopic: cand.projects?.[0] || "",
        day: todayIso,
        dedupe: true,
    });
}

export async function generateDraftWithLlm(plugin, cand, { langCode = "zh", coolIso = "", reasonLabel = "" } = {}) {
    const prompt = buildDeltaCardPrompt(cand, { langCode, coolIso });
    const sys = langCode === "zh"
        ? "你是严谨的间隔重复（SRS）制卡助手。只输出可直接写入 Obsidian 的纯 Markdown 列表卡片（1张），不要代码块，#ct/* 标签写在 #card 前，保留第一行末尾 cw 注释。"
        : "You are a precise SRS flashcard assistant. Output ONLY 1 plain Markdown list card for Obsidian (no code fences), keep #ct/* before #card, and preserve the trailing cw HTML comment on line 1.";
    const reply = await callTutorLlm(plugin.settings, sys, [{ role: "user", content: prompt }]);
    return normalizeLlmDraft(reply, cand, { coolIso, reasonLabel });
}

export async function extractDeepDeltaWithLlm(plugin, pastedText, { langCode = "zh", coolIso = "" } = {}) {
    const inboxFolder = getInboxDir(plugin) || "Card Inbox";
    const prompt = buildDeepDeltaPrompt(redactText(pastedText, 12000), { langCode, coolIso, inboxFolder });
    const sys = langCode === "zh"
        ? "你是高信噪比认知增量提炼助手，只抽取信念反转、品味取舍与验收红线卡片，宁缺毋滥，不要代码块。"
        : "You are a high-signal Cognitive Delta extractor. Output only high-Alpha belief reversals, taste rules, and review redlines as Obsidian list cards without code fences.";
    const reply = await callTutorLlm(plugin.settings, sys, [{ role: "user", content: prompt }]);
    return parseMultiDraftReply(reply, { src: "paste", coolIso, reasonLabel: langCode === "zh" ? "AI深挖" : "AI mine" });
}

export async function consolidateWithLlm(plugin, blocks, { langCode = "zh", coolIso = "" } = {}) {
    const prompt = buildConsolidatePrompt(blocks, { langCode, coolIso });
    const sys = langCode === "zh"
        ? "你是知识压缩助手，把多张碎片卡片合并成 1 张高层次原则/辨析/验收卡片（纯 Markdown，无代码块，#ct/* 在 #card 前）。"
        : "You condense multiple granular flashcards into 1 higher-level principle/contrast/check Obsidian card (plain Markdown, no fences, #ct/* before #card).";
    const reply = await callTutorLlm(plugin.settings, sys, [{ role: "user", content: prompt }]);
    return normalizeLlmDraft(reply, { src: "", seen: 1, key: deltaKey(`merge\n${(blocks || []).join("\n").slice(0, 400)}`) }, { coolIso, reasonLabel: langCode === "zh" ? "多卡合并" : "Consolidated" });
}
