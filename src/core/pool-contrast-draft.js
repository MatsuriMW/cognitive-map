import { cardMd, plain } from "./card-text.js";
import { buildCwComment } from "./delta-draft.js";
import { deltaKey } from "./delta-rules.js";
import { itemSrcRef, itemUid } from "./item-ref.js";
import { megaLinkLimitFor } from "./pool-skybridge-planner.js";
import { splitLines } from "./utils.js";

const cleanTopicToken = (raw) => String(raw || "")
    .replace(/\[\[|\]\]/g, "")
    .replace(/[|#\r\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export function pickCardAnchorConcept(card, map = null) {
    if (!card) return "";
    const links = Array.isArray(card.links) ? card.links : [];
    const linkIndex = map?.linkIndex instanceof Map ? map.linkIndex : null;
    const linkNames = map?.linkNames instanceof Map ? map.linkNames : null;
    const limit = megaLinkLimitFor(map);

    if (links.length) {
        const nonMega = links.filter((k) => {
            if (!k || k.length < 2) return false;
            return !linkIndex || (linkIndex.get(k)?.length || 0) <= limit;
        });
        const bestKey = nonMega[0] || links[0];
        const named = cleanTopicToken(linkNames?.get(bestKey) || bestKey);
        if (named) return named;
    }
    if (!card.journal && card.it?.file?.basename) {
        const base = cleanTopicToken(card.it.file.basename);
        if (base) return base;
    }
    const court = cleanTopicToken(card.court);
    if (court) return court;
    return cardStemSummary(card, 24);
}

export function cardStemSummary(card, maxLen = 88) {
    const raw = card?.it?.text || "";
    const first = splitLines(cardMd(raw))[0] || raw;
    const text = plain(first).replace(/\s+/g, " ").trim() || plain(raw).replace(/\s+/g, " ").trim();
    if (!text) return card?.court || "";
    return text.length > maxLen ? `${text.slice(0, Math.max(1, maxLen - 1))}…` : text;
}

export function contrastPairKey(cardA, cardB) {
    const a = cardA?.uid || itemUid(cardA?.it) || cardStemSummary(cardA, 48);
    const b = cardB?.uid || itemUid(cardB?.it) || cardStemSummary(cardB, 48);
    const pair = [String(a || ""), String(b || "")].sort();
    return deltaKey(`contrast\n${pair.join("\n")}`);
}

export function buildContrastDraftBlock(cardA, cardB, { map = null, coolIso = "", langCode = "zh", reasonLabel = "" } = {}) {
    if (!cardA || !cardB) return { text: "", key: "", topicA: "", topicB: "" };
    const zh = langCode === "zh";
    const topicA = pickCardAnchorConcept(cardA, map) || (zh ? "概念A" : "Concept A");
    const topicB = pickCardAnchorConcept(cardB, map) || (zh ? "概念B" : "Concept B");
    const sameTopic = topicA.toLowerCase() === topicB.toLowerCase();
    const sumA = cardStemSummary(cardA, 88);
    const sumB = cardStemSummary(cardB, 88);
    const key = contrastPairKey(cardA, cardB);
    const src = itemSrcRef(cardA.it);
    const cw = buildCwComment({
        src,
        cool: coolIso,
        seen: 1,
        reason: reasonLabel || (zh ? "地图对比" : "Map contrast"),
        key,
    });

    const head = zh
        ? (sameTopic
            ? `- [[${topicA}]] 中这两条知识的核心区别与适用边界是什么？ #ct/contrast #card`
            : `- [[${topicA}]] 与 [[${topicB}]] 的核心区别与适用边界是什么？ #ct/contrast #card`)
        : (sameTopic
            ? `- What is the core distinction and boundary between these two [[${topicA}]] ideas? #ct/contrast #card`
            : `- What is the core distinction and decision boundary between [[${topicA}]] and [[${topicB}]]? #ct/contrast #card`);

    const lineA = zh
        ? `  - ${sameTopic ? "要点 1" : `[[${topicA}]]`}：${sumA}`
        : `  - ${sameTopic ? "Point 1" : `[[${topicA}]]`}: ${sumA}`;
    const lineB = zh
        ? `  - ${sameTopic ? "要点 2" : `[[${topicB}]]`}：${sumB}`
        : `  - ${sameTopic ? "Point 2" : `[[${topicB}]]`}: ${sumB}`;
    const lineBoundary = zh
        ? "  - 分界条件：（待补充：什么场景下该选前者而非后者？）"
        : "  - Boundary: (TODO: when should you choose the first over the second?)";

    const text = `${head}${cw ? " " + cw : ""}\n${lineA}\n${lineB}\n${lineBoundary}`;
    return { text, key, topicA, topicB };
}

export function buildContrastLlmPrompt(cardA, cardB, { map = null, coolIso = "", langCode = "zh", reasonLabel = "" } = {}) {
    const zh = langCode === "zh";
    const topicA = pickCardAnchorConcept(cardA, map);
    const topicB = pickCardAnchorConcept(cardB, map);
    const key = contrastPairKey(cardA, cardB);
    const src = itemSrcRef(cardA?.it);
    const reason = reasonLabel || (zh ? "地图对比" : "Map contrast");
    const cw = buildCwComment({ src, cool: coolIso, seen: 1, reason, key });
    const bodyA = cardMd(cardA?.it?.text || "").trim();
    const bodyB = cardMd(cardB?.it?.text || "").trim();
    const linksHint = topicA && topicB && topicA.toLowerCase() !== topicB.toLowerCase()
        ? `[[${topicA}]] / [[${topicB}]]`
        : (topicA ? `[[${topicA}]]` : "");

    const system = zh
        ? "你是严谨的间隔重复（SRS）对比辨析制卡助手。只输出 1 张可直接写入 Obsidian 的纯 Markdown 列表卡片，不要代码块包裹；`#ct/contrast` 必须写在 `#card` 前，并在第一行末尾原样保留 `<!-- cw:... -->` 注释。"
        : "You are a precise SRS contrast-card writer. Output ONLY 1 plain Markdown list card for Obsidian (no code fences), keep `#ct/contrast` strictly before `#card`, and preserve the exact trailing `<!-- cw:... -->` comment on line 1.";

    const prompt = [
        zh ? "请把下面两张卡片提炼为 1 张锋利的对比辨析卡（聚焦机制差异、易混点与选型/决策分界线，最多 3 条缩进要点）："
            : "Synthesize the two cards below into 1 sharp contrast flashcard (focus on mechanism difference, confusion trap, and decision boundary; at most 3 indented bullets):",
        linksHint ? (zh ? `- 保留双链：${linksHint}` : `- Preserve wikilinks: ${linksHint}`) : "",
        zh ? `- 第一行必须以 \`#ct/contrast #card ${cw}\` 结尾` : `- Line 1 must end with \`#ct/contrast #card ${cw}\``,
        "",
        `### 1 (${cardA?.court || ""})`,
        bodyA,
        "",
        `### 2 (${cardB?.court || ""})`,
        bodyB,
    ].filter(Boolean).join("\n");

    return {
        system,
        prompt,
        cand: {
            src,
            seen: 1,
            key,
            text: `${topicA} vs ${topicB}`,
            suggestedType: "#ct/contrast",
        },
        key,
        topicA,
        topicB,
    };
}
