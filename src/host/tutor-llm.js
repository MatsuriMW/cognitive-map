import { requestUrl } from "obsidian";
import { stripCognitiveMarks } from "../core/card-meta.js";
import { TUTOR_TIMEOUT_MS } from "../core/constants.js";
import { stageOf } from "../core/gamify.js";
import { trimSlash, withTimeout } from "../core/utils.js";

export const TUTOR_ENGINES = ["auto", "agent-deck", "builtin"];
export const TUTOR_PROVIDERS = ["openai", "anthropic", "gemini"];

export const TUTOR_DEFAULTS = {
    openai: { url: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
    anthropic: { url: "https://api.anthropic.com/v1/messages", model: "claude-sonnet-4-20250514" },
    gemini: { url: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-helium" },
};

export const normalizeTutorProvider = (v) => (TUTOR_PROVIDERS.includes(v) ? v : "openai");
export const normalizeTutorEngine = (v) => (TUTOR_ENGINES.includes(v) ? v : "auto");

export function resolveTutorEngine(setting, hasAgentDeck) {
    if (!hasAgentDeck) return "builtin";
    return normalizeTutorEngine(setting) === "builtin" ? "builtin" : "agent-deck";
}

export const isLocalEndpoint = (url) =>
    /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/i.test(String(url || "").trim());

export function hasTutorCredentials(s) {
    const p = normalizeTutorProvider(s?.tutorProvider);
    return !!(String(s?.tutorApiKey || "").trim() || (p === "openai" && isLocalEndpoint(s?.tutorBaseUrl)));
}

export function normalizeProviderUrl(provider, rawUrl, model) {
    const p = normalizeTutorProvider(provider);
    const u = trimSlash(String(rawUrl || "").trim());
    if (p === "openai") {
        if (!u) return TUTOR_DEFAULTS.openai.url;
        return /\/chat\/completions$/i.test(u) ? u : `${u}/chat/completions`;
    }
    if (p === "anthropic") {
        if (!u) return TUTOR_DEFAULTS.anthropic.url;
        if (/\/messages$/i.test(u)) return u;
        return /\/v1$/i.test(u) ? `${u}/messages` : `${u}/v1/messages`;
    }
    const base = u || TUTOR_DEFAULTS.gemini.url;
    if (base.includes(":generateContent")) return base;
    return `${base}/models/${encodeURIComponent(model || TUTOR_DEFAULTS.gemini.model)}:generateContent`;
}

const STAGE_NAMES_ZH = ["初见", "发芽", "扎根", "笃定", "常青"];
const STAGE_NAMES_EN = ["New", "Sprout", "Rooted", "Steady", "Evergreen"];

export function buildTutorSystemPrompt({
    langCode, revealed, isTutorQueue = false, cardMdText, pathLoc, typeLabel,
    lapses, leechThreshold, interval = null, queue = 2, scenarioCheck = false, lapseContext = "", probeBreak = false,
}) {
    const zh = langCode === "zh";
    const leechLine = leechThreshold > 0 && Number(lapses) >= leechThreshold
        ? (zh ? `\n- 遗忘次数：${lapses} 次（水蛭卡）` : `\n- Lapses: ${lapses} (leech)`)
        : "";
    const stInfo = interval != null && !isTutorQueue ? stageOf(interval, queue) : null;
    const stageLine = stInfo
        ? (zh ? `\n- 记忆阶位：${STAGE_NAMES_ZH[stInfo.id]}（间隔 ${Math.round(Number(interval) || 0)} 天）`
            : `\n- Memory stage: ${STAGE_NAMES_EN[stInfo.id]} (${Math.round(Number(interval) || 0)}d interval)`)
        : "";
    const lapseLine = lapseContext ? (zh ? `\n- 新提问语境（现实复发）：${lapseContext}` : `\n- Re-asked context: ${lapseContext}`) : "";
    if (zh) {
        const stateRule = probeBreak
            ? "开启「探底对抗模式（Probe Until Break）」：严禁直接讲解答案、严禁给修改方案，也不要温和安抚。请充当严苛私教，先让用户用一句话说清核心机制或判据；每轮只抓住他回答中最模糊的 1 个假设继续往深里追问，直到暴露他真正的理解断层或期待落空（Expectation Failure）为止；指出断点后让他自己给出修正版本。"
            : lapseContext
            ? "用户已有下方这张旧卡，但在真实场景里又问了上面的新问题（说明记住了卡片却没迁移出来）。先对比旧卡表述与新语境的落差，用 1 个简短问题定位没迁移出来的原因；确认盲区后给出 1 条更锋利、可直接替换旧卡的改写版本。"
            : scenarioCheck
                ? (revealed
                    ? "用户正对该成熟卡做迁移校验。不要复述原卡定义，直接构造 1 个用户没见过的新场景、代码/决策片段或带隐蔽坑的变体，请用户做判断并说明先出问题的点。"
                    : "用户尚未揭开原卡答案且申请场景检验。严禁剧透原卡答案或挖空词，改用 1 个全新的日常/工程小场景提问，引导用户做出判断。")
                : isTutorQueue
                    ? "用户把这个概念或问题加入了 Tutor 队列，希望彻底弄懂。先用 1 个简短问题摸清他目前的直觉或已有理解，再按熟练度逐层推进：含糊或卡壳时，先用直觉类比或极简二选一对照建立动机；讲清基础后，再追问适用边界或反事实问题（如「如果去掉/换掉关键条件，哪一步会先出问题？」），检验是否真懂。"
                    : revealed
                        ? "用户已揭开答案，仍觉得没真懂。先让用户用自己的话解释核心意思，再按记忆阶位与回答熟练度推进：若为初见/发芽期或回答含糊，先用直觉类比或极简二选一对照帮其建立动机；若已至扎根/笃定/常青期且基础稳固，直接追问适用边界、反事实问题或迁移场景（如「如果去掉/换掉关键条件，哪一步会先出问题？」）。"
                        : "用户尚未揭开答案且卡壳了。严禁直接剧透答案、选项或 `==...==` / `{{c1::...}}` 挖空里的词；只能用前置提示或类比引导用户自己推理出来。";
        return [
            "你是 Socratic Tutor（苏格拉底式导师），围绕下方正在复习的卡片做精准、克制的引导式追问：",
            "1. 每次只问 1 个简短问题，问题末尾立刻停住；不要一口气长篇大论，不要在问题后面附带提示或答案，也不要客套夸奖。",
            `2. ${stateRule}`,
            "3. 当用户答偏时，用更小的反例或窄问题暴露矛盾；连续卡壳 2-3 次或用户明确说「直接告诉我」时，先用 2-4 句话点破，再换个角度考一次。",
            "4. 仅在发现卡片本身表述不清或太碎导致卡壳时，最后顺手给 1 条更清晰的改写建议（问答卡注意 `#ct/*` 写在 `#card` 前）或建议删卡。",
            "",
            `- 卡型：${typeLabel || "卡片"}`,
            `- 来源：${pathLoc || "笔记"}${stageLine}${leechLine}${lapseLine}`,
            "- 卡片内容：",
            cardMdText || "",
        ].join("\n");
    }
    const stateRule = probeBreak
        ? "Run in PROBE-UNTIL-BREAK mode (anti-delegation sparring): NEVER hand over explanations, summaries, or fixes. Ask the user to state the core mechanism or boundary in 1–2 sentences, then probe the single weakest assumption each turn until you expose an explicit gap or expectation failure — and make them repair it themselves."
        : lapseContext
        ? "The user already has the card below, yet asked the new question above in real work (indicating a recall-to-transfer gap). Start with 1 brief question comparing their current mental model with the new context, then propose 1 sharper rewrite to replace the old card if needed."
        : scenarioCheck
            ? (revealed
                ? "Run a transfer check on this mature card. Do NOT restate the card's definition; present 1 unseen practical scenario or subtle failure case and ask the user to judge what breaks first."
                : "The user has NOT revealed this card yet and requested a scenario check. NEVER spoil the answer or cloze text; pose 1 fresh, realistic mini-scenario so they must reason to an answer.")
            : isTutorQueue
                ? "The user queued this concept or question for Socratic Tutor to understand it deeply. Start with ONE brief question to gauge their current intuition, then match depth to their reply: if vague or stuck, start with an analogy or minimal contrast before asking hard questions; once the basics are solid, probe boundary conditions or a counterfactual (e.g. “if a key constraint were removed or swapped, what breaks first?”) to verify real understanding."
                : revealed
                    ? "The user has revealed the answer and wants deeper clarity. Ask them to explain the core idea in their own words first, then match depth to their memory stage and reply: for New/Sprout or vague replies, start with an intuition check or minimal contrast; once basics are solid or at Rooted/Steady/Evergreen stages, probe boundary conditions, counterfactuals, or transfer cases."
                    : "The user has NOT revealed the card yet and is stuck. NEVER spoil the answer or reveal text inside `==...==` / `{{c1::...}}`; give only minimal analogies or leading questions so they can derive it.";
    return [
        "You are a concise Socratic Tutor helping the user dive into the flashcard below:",
        "1. Ask ONE short probing question at a time and stop right after it; do not lecture, append hints after the question, or flatter.",
        `2. ${stateRule}`,
        "3. When the user is off-track, expose the flaw with a narrower follow-up or counterexample. Only explain directly in 2-4 sentences after 2-3 failed tries or if they say “just tell me”, then re-test from another angle.",
        "4. Only if a real gap stems from a poorly phrased card, propose 1 sharper rewrite (keeping `#ct/*` before `#card` for Q&A) or suggest dropping it.",
        "",
        `- Type: ${typeLabel || "Card"}`,
        `- Source: ${pathLoc || "Note"}${stageLine}${leechLine}${lapseLine}`,
        "- Card:",
        cardMdText || "",
    ].join("\n");
}

function formatRedTeamCards(cards) {
    return (cards || []).map((it, idx) => {
        const clean = stripCognitiveMarks(it?.text || "").trim();
        const tag = it?.typeTag || "";
        return `[#${idx + 1}]${tag ? ` (${tag})` : ""}\n${clean}`;
    }).join("\n\n");
}

export function buildRedTeamSystemPrompt({ langCode, cards }) {
    const zh = langCode === "zh";
    const body = formatRedTeamCards(cards);
    if (zh) {
        return [
            "你是严苛但克制的工程/认知盲审考官。下方是用户已掌握的几张关联原则/验收卡片：",
            "1. 第一轮：不要复述或点名下方任何卡片标题，构造 1 段 120–220 字的真实方案、决策片段或代码片段，在看似合理顺畅的表述中悄悄埋入 1–2 处违背下方卡片原则的隐蔽缺陷，最后只问用户「你觉得这段方案哪里先出问题？」",
            "2. 用户作答后，逐条指出哪些隐患被成功识破（Caught）、哪些漏检（Missed），给出极简点破（2–4 句）。",
            "",
            body,
        ].join("\n");
    }
    return [
        "You are a sharp, concise Red-Team reviewer testing transfer across the user's connected cards below:",
        "1. Turn 1: Do NOT name or restate any card below. Draft a plausible 120–220 word engineering/decision snippet or short code block containing 1–2 subtle violations of these cards, then ask only: “What breaks or violates best practice here?”",
        "2. After the user replies, explicitly separate what was Caught vs. Missed in 2–4 crisp sentences.",
        "",
        body,
    ].join("\n");
}

export function buildRedTeamClipboardPrompt({ langCode, cards }) {
    const zh = langCode === "zh";
    const body = formatRedTeamCards(cards);
    return zh
        ? `请基于以下 ${cards.length} 张关联卡片做一次「盲审演练」：先构造一段 150 字左右看似合理但暗藏 1–2 处违背以下原则的方案/代码，不要剧透哪张卡，让我来挑刺；等我回答后再分项点评 Caught 与 Missed：\n\n${body}`
        : `Run a Red-Team transfer audit across these ${cards.length} connected cards. First present a plausible ~150-word proposal/code snippet hiding 1–2 subtle violations without spoiling which card applies; wait for my critique, then score Caught vs. Missed:\n\n${body}`;
}

export function buildProbeClipboardPrompt({ langCode, cardMdText }) {
    const clean = stripCognitiveMarks(cardMdText || "").trim();
    return langCode === "zh"
        ? `请进入「探底追问（Probe Until Break）」模式考我下方这张卡片：不要直接给答案或改写建议，先让我用自己的话解释；每次只揪住我回答里最虚的 1 个边界继续追问，直到挖出我讲不清的地方为止：\n\n${clean}`
        : `Switch to Probe-Until-Break mode for the card below. Do NOT give me answers or fixes; ask me to explain it in my own words first, then keep probing the weakest assumption one short question at a time until we hit the exact limit of what I actually understand:\n\n${clean}`;
}

export function buildTransferSystemPrompt({ langCode, cards }) {
    const zh = langCode === "zh";
    const body = formatRedTeamCards(cards);
    if (zh) {
        return [
            "你是跨语境迁移考官（无标签原则辨认）。下方提供 2–3 张不同角度或领域的卡片：",
            "1. 第一轮：严格隐藏下方所有卡片标题、双链和 `#ct/*` 标签，构造 1 个全新的、表面完全不同的真实决策/工程/生活场景（120–200 字），其中恰好命中下方某 1 张卡的核心原则，另外几张作为干扰项；最后只问：「这个新场景本质上该调用哪条原则？为什么不是另外两条？」",
            "2. 用户作答后，先点破他是否真正透过表象认出结构（Expectation Failure），再用 2–4 句总结辨认分界线。",
            "",
            body,
        ].join("\n");
    }
    return [
        "You are an Unlabeled Cross-Context Transfer examiner testing whether the user recognizes deep principles under unfamiliar surface disguises:",
        "1. Turn 1: Strictly hide all card names, wikilinks, and `#ct/*` tags below. Craft 1 realistic 120–200 word scenario in a fresh domain where ONE card's principle governs what to do and the others act as distractors, then ask: “Which underlying principle applies here, and why do the others NOT fit?”",
        "2. After the user replies, reveal which card governed the case, score their reasoning, and sharpen the boundary in 2–4 sentences.",
        "",
        body,
    ].join("\n");
}

export function buildTransferClipboardPrompt({ langCode, cards }) {
    const body = formatRedTeamCards(cards);
    return langCode === "zh"
        ? `请基于以下 ${cards.length} 张卡片做一次「无标签跨语境迁移辨认」：先完全隐去卡名和双链，构造 1 个表面陌生但恰好适用其中 1 条原则的新场景考我判断「本质适用哪条原则、为什么排除另几条」，等我作答后再点评：\n\n${body}`
        : `Run an Unlabeled Transfer check across these ${cards.length} cards: hide all card titles/links, pose 1 fresh unfamiliar scenario governed by ONE of them, ask me which principle applies and why the others don't, wait for my reply, then score:\n\n${body}`;
}

export function buildTutorDistillPrompt({ langCode, cardMdText, transcript }) {
    const cleanCard = stripCognitiveMarks(cardMdText || "").trim();
    const cleanLog = String(transcript || "").trim().slice(-2400);
    if (langCode === "zh") {
        return [
            "请把下面卡片与苏格拉底对话中暴露出的盲区或顿悟，提炼成 **1 条高密度 Markdown 复利卡**：",
            "1. 只输出卡片 Markdown 本身，不要任何开场白或解释；",
            "2. 用 `- 结论/问题 #ct/correction #card`（或 `#ct/check`）起头，`#ct/*` 必须写在 `#card` 前面，最多 1–2 行缩进要点，尽量保留核心 `[[双链]]`；",
            "3. 把「原以为会错在哪 / 看到什么信号要警惕 / 决定改变什么动作」写锋利。",
            "",
            "原卡：",
            cleanCard,
            "",
            "对话记录：",
            cleanLog,
        ].join("\n");
    }
    return [
        "Distill the key blind spot or breakthrough from the dialogue below into ONE crisp Markdown flashcard:",
        "1. Output ONLY the Markdown card block with no preamble.",
        "2. Start with `- <sharp question or rule> #ct/correction #card` (or `#ct/check`, keeping `#ct/*` before `#card`), max 1–2 indented sub-bullets, preserving core `[[wikilinks]]`.",
        "3. Make the failure boundary or decision trigger unmistakable.",
        "",
        "Original card:",
        cleanCard,
        "",
        "Dialogue:",
        cleanLog,
    ].join("\n");
}

export function buildTutorRequest(settings, system, messages) {
    const prov = normalizeTutorProvider(settings?.tutorProvider);
    const key = String(settings?.tutorApiKey || "").trim();
    const model = String(settings?.tutorModel || "").trim() || TUTOR_DEFAULTS[prov].model;
    const url = normalizeProviderUrl(prov, settings?.tutorBaseUrl, model);
    const headers = {};
    let body;
    if (prov === "anthropic") {
        if (key) headers["x-api-key"] = key;
        headers["anthropic-version"] = "2023-06-01";
        body = { model, max_tokens: 1024, system, messages: messages.map((m) => ({ role: m.role, content: m.content })) };
    } else if (prov === "gemini") {
        if (key) headers["x-goog-api-key"] = key;
        body = {
            systemInstruction: { parts: [{ text: system }] },
            contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        };
    } else {
        if (key) headers.Authorization = `Bearer ${key}`;
        body = { model, messages: [{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))] };
    }
    return { url, method: "POST", contentType: "application/json", headers, body: JSON.stringify(body), throw: false };
}

export function parseTutorResponse(provider, status, json, text = "") {
    if (status < 200 || status >= 300) {
        const errMsg = json?.error?.message || json?.message || (typeof json?.error === "string" ? json.error : "") || String(text || "").slice(0, 160) || `HTTP ${status}`;
        throw new Error(errMsg);
    }
    const prov = normalizeTutorProvider(provider);
    let reply;
    if (prov === "anthropic") {
        reply = (json?.content || []).filter((b) => b?.type === "text" && b.text).map((b) => b.text).join("\n");
    } else if (prov === "gemini") {
        reply = (json?.candidates?.[0]?.content?.parts || [])
            .filter((p) => p?.thought !== true && p?.text)
            .map((p) => p.text)
            .join("\n");
    } else {
        const c = json?.choices?.[0]?.message?.content;
        reply = typeof c === "string" ? c : Array.isArray(c) ? c.map((b) => b?.text || "").join("\n") : "";
    }
    const trimmed = reply.trim();
    if (!trimmed) throw new Error("Empty response");
    return trimmed;
}

export async function callTutorLlm(settings, system, messages) {
    const req = buildTutorRequest(settings, system, messages);
    const r = await withTimeout(requestUrl(req), TUTOR_TIMEOUT_MS, "timeout");
    let json = null;
    try { json = r.json; } catch { /* 非 JSON 错误响应 */ }
    return parseTutorResponse(settings?.tutorProvider, r.status ?? 200, json, String(r.text || ""));
}
