import test from "node:test";
import assert from "node:assert/strict";
import { detectWildHits, extractWildHitStatements, matchWildHits, scanAiBoundary } from "../src/host/ai-boundary.js";
import { tokenize } from "../src/core/delta-rules.js";
import { auditPool } from "../src/core/pool-audit.js";
import { annotateMapTopology, classifyBoundaryZones, detectSilentMastery } from "../src/core/pool-topology.js";

test("extractWildHitStatements filters questions, belief reversals, code blocks, and existing cards", () => {
    const md = [
        "# 2026-12-13",
        "- 验收通过：[[HTTP]] PUT 整体替换前必须校验漏传字段不会置空",
        "- 为什么 [[HTTP]] PUT 会置空字段？",
        "- 原以为 [[HTTP]] PATCH 会全量替换",
        "- [[HTTP]] 已在接口层落实 PUT 全字段校验 #card",
        "- 今天复核了 [[Redis]] HSETNX 幂等防覆写逻辑，写入保护稳定",
        "```js",
        "- 验收通过：[[HTTP]] 代码块里的不算",
        "```",
    ].join("\n");

    const doneRes = extractWildHitStatements("Agent Deck/done/done.md", md, { startDate: "2026-12-10", endDate: "2026-12-13", markerOnly: true });
    assert.equal(doneRes.length, 1);
    assert.equal(doneRes[0].strong, true);
    assert.match(doneRes[0].text, /PUT 整体替换/);

    const jRes = extractWildHitStatements("日记/2026_12_13.md", md, { startDate: "2026-12-10", endDate: "2026-12-13", markerOnly: false });
    assert.equal(jRes.length, 2);
    assert.match(jRes[1].text, /HSETNX/);
});

test("matchWildHits enforces high-leverage cards, Wild Lapse exclusivity, 7d helped cooldown, and 14d mute", () => {
    const checkCard = { file: { path: "Sys/HTTP.md" }, line: 2, text: "- [[HTTP]] PUT 整体替换前必须检查漏传字段 #ct/check #card", links: ["http"], typeTag: "#ct/check", lapses: 0 };
    const termCard = { file: { path: "Sys/Redis.md" }, line: 1, text: "- [[Redis]] HSETNX 幂等防覆写 #ct/term #card", links: ["redis"], typeTag: "#ct/term", lapses: 0 };
    const leechTerm = { file: { path: "Sys/Redis.md" }, line: 5, text: "- [[Redis]] HSETNX 防覆写并发竞争 #ct/term #card", links: ["redis"], typeTag: "#ct/term", lapses: 2 };
    const existingCards = [checkCard, termCard, leechTerm];

    const statements = [
        { text: "PUT 整体替换时检查了漏传字段防置空", src: "Agent Deck/done/d.md#L2", date: "2026-12-13", links: ["http"], strong: true },
        { text: "今天线上压测验证了 HSETNX 防覆写并发竞争策略", src: "日记/2026_12_13.md#L6", date: "2026-12-13", links: ["redis"], strong: false },
    ];

    const hits = matchWildHits(statements, { existingCards, todayIso: "2026-12-13" });
    assert.equal(hits.length, 2);
    assert.equal(hits[0].cardRef, "Sys/HTTP.md#L3");
    assert.equal(hits[1].cardRef, "Sys/Redis.md#L6", "plain #ct/term with 0 lapses is skipped while lapsed card matches");

    const excluded = matchWildHits(statements, { existingCards, lapseRefs: new Set(["Sys/HTTP.md#L3"]), todayIso: "2026-12-13" });
    assert.equal(excluded.some((h) => h.cardRef === "Sys/HTTP.md#L3"), false);

    const cooled = matchWildHits(statements, {
        existingCards,
        helpedEntries: [{ date: "2026-12-10", key: "", src: "Sys/HTTP.md#L3" }],
        todayIso: "2026-12-13",
    });
    assert.equal(cooled.some((h) => h.cardRef === "Sys/HTTP.md#L3"), false);

    const muted = matchWildHits(statements, {
        existingCards,
        mutedMap: { [hits[0].muteKey]: "2026-12-10" },
        todayIso: "2026-12-13",
    });
    assert.equal(muted.some((h) => h.cardRef === "Sys/HTTP.md#L3"), false);
});

test("scanAiBoundary degrades cleanly without Agent Deck and detects boundary zones & silent mastery", async () => {
    const emptyRes = await scanAiBoundary({});
    assert.equal(emptyRes.totalAi, 0);

    const files = [
        { path: "Agent Deck/done/d1.md", basename: "d1" },
        { path: "日记/2026_12_13.md", basename: "2026_12_13" },
    ];
    const contents = {
        "Agent Deck/done/d1.md": [
            "## 2026-12-13",
            "- DONE [[SQL]] task 1",
            "- DONE [[SQL]] task 2",
            "- DONE [[SQL]] task 3",
            "- DONE [[SQL]] task 4",
            "- DONE [[SQL]] task 5",
            "- 验收通过：[[HTTP]] PUT 漏传字段检查完成",
        ].join("\n"),
        "日记/2026_12_13.md": "- 🤖 [[HTTP]] refactored router\n- [[HTTP]] check\n",
    };
    const plugin = {
        app: { vault: { getMarkdownFiles: () => files, cachedRead: async (f) => contents[f.path] || "" } },
        tracker: { businessDay: () => "2026-12-13" },
        poolService: { excludeList: () => [], privateRe: () => null, journalDate: (f) => (f.path.startsWith("日记/") ? { format: () => "2026-12-13" } : null) },
        subjects: { list: () => [{ name: "SQL", links: new Set(["sql"]) }, { name: "HTTP", links: new Set(["http"]) }] },
        settings: {},
    };

    const boundary = await scanAiBoundary(plugin, { days: 30, force: true });
    assert.equal(boundary.totalAi, 7);
    assert.equal(boundary.byDistrict.get("SQL").ai, 5);

    const map = auditPool([
        {
            it: { file: { path: "SQL/A.md", basename: "A" }, line: 0, text: "- [[SQL]] index #ct/term #card", kind: "card", links: ["sql"], typeTag: "#ct/term" },
            subject: "SQL",
            records: [{ s: 12, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 12 }],
        },
        {
            it: { file: { path: "HTTP/B.md", basename: "B" }, line: 0, text: "- [[HTTP]] PUT check #ct/check #card", kind: "card", links: ["http"], typeTag: "#ct/check" },
            subject: "HTTP",
            records: [{ s: 90, reps: 6, lapses: 3, d: 5, q: 2, due: 1000, last: 500, ivl: 90 }],
        },
    ]);
    annotateMapTopology(map);
    classifyBoundaryZones(map, boundary);
    assert.equal(map.cliffDistricts.length, 1);
    assert.equal(map.cliffDistricts[0].name, "SQL");
    assert.equal(map.cliffDistricts[0].boundaryZone, "cliff");

    const smCount = detectSilentMastery(map, new Map([["http", 6]]), new Set());
    assert.equal(smCount, 1);
    assert.equal(map.cards[1].topology.silentMastery, true);

    const wh = await detectWildHits(plugin, {
        days: 3,
        existingCards: [{ file: { path: "HTTP/B.md" }, line: 0, text: "- [[HTTP]] PUT 漏传字段检查 #ct/check #card", links: ["http"], typeTag: "#ct/check", lapses: 0 }],
        todayIso: "2026-12-13",
    });
    assert.equal(wh.length, 1);
});

test("detectWildHits resolves local scheduler lapses, scanAiBoundary captures lapseTopics, and classifyBoundaryZones enforces strong watchtowers", async () => {
    const files = [{ path: "日记/2026_12_13.md", basename: "2026_12_13" }];
    const contents = {
        "日记/2026_12_13.md": [
            "- 为什么 [[HTTP]] PUT 总是把漏传字段置空？",
            "- 今天线上压测验证了 [[Redis]] HSETNX 防覆写并发竞争策略，写入保护稳定",
            "- 🤖 [[SQL]] generated query 1",
            "- 🤖 [[SQL]] generated query 2",
            "- 🤖 [[SQL]] generated query 3",
            "- 🤖 [[SQL]] generated query 4",
            "- 🤖 [[SQL]] generated query 5",
        ].join("\n"),
    };
    const termCardNoLapsesField = {
        file: { path: "Sys/Redis.md" },
        line: 5,
        text: "- [[Redis]] HSETNX 防覆写并发竞争 #ct/term #card",
        links: ["redis"],
        typeTag: "#ct/term",
    };
    const plugin = {
        app: { vault: { getMarkdownFiles: () => files, cachedRead: async (f) => contents[f.path] || "" } },
        tracker: { businessDay: () => "2026-12-13" },
        poolService: { excludeList: () => [], privateRe: () => null, journalDate: (f) => (f.path.startsWith("日记/") ? { format: () => "2026-12-13" } : null) },
        subjects: { list: () => [{ name: "SQL", links: new Set(["sql"]) }, { name: "HTTP", links: new Set(["http"]) }] },
        settings: {},
        scheduler: {
            isLocal: () => true,
            local: {
                subCardsOf: () => [{ cardId: "b:Sys/Redis.md#6:0" }],
                state: { cards: { "b:Sys/Redis.md#6:0": { lapses: 2 } } },
            },
        },
    };

    const wh = await detectWildHits(plugin, {
        days: 3,
        existingCards: [termCardNoLapsesField],
        todayIso: "2026-12-13",
    });
    assert.equal(wh.length, 1);
    assert.equal(wh[0].cardRef, "Sys/Redis.md#L6");

    const untaggedCard = { file: { path: "Sys/Queue.md" }, line: 0, text: "- [[Redis]] 使用异步队列削峰保护吞吐量 #card", links: ["redis"], typeTag: "", lapses: 0 };
    const plainTerm = { file: { path: "Sys/Queue.md" }, line: 4, text: "- [[Redis]] 异步队列削峰名词解释 #ct/term #card", links: ["redis"], typeTag: "#ct/term", lapses: 0 };
    const weakStmt = [{ text: "记录 Redis 队列参数", src: "日记/2026_12_13.md#L2", date: "2026-12-13", links: ["redis"], strong: false }];
    assert.equal(matchWildHits(weakStmt, { existingCards: [untaggedCard, plainTerm], todayIso: "2026-12-13" }).length, 0, "untagged card requires >=3 tokens on weak journal line");
    const richStmt = [{ text: "实践证明 Redis 异步队列削峰能稳住吞吐量", src: "日记/2026_12_13.md#L3", date: "2026-12-13", links: ["redis"], strong: false }];
    const untaggedHit = matchWildHits(richStmt, { existingCards: [untaggedCard, plainTerm], todayIso: "2026-12-13" });
    assert.equal(untaggedHit.length, 1);
    assert.equal(untaggedHit[0].cardRef, "Sys/Queue.md#L1", "only substantive untagged card matches; #ct/term stays excluded");

    const boundary = await scanAiBoundary(plugin, { days: 30, force: true });
    assert.equal(boundary.lapseTopics.has("http"), true);

    const mapGlassCliff = auditPool([
        {
            it: { file: { path: "SQL/A.md", basename: "A" }, line: 0, text: "- [[SQL]] check 1 #ct/check #card", kind: "card", links: ["sql"], typeTag: "#ct/check" },
            subject: "SQL",
            records: [{ s: 3, reps: 1, d: 4, q: 2, due: 1000, last: 500, ivl: 3 }],
        },
        {
            it: { file: { path: "SQL/B.md", basename: "B" }, line: 1, text: "- [[SQL]] check 2 #ct/check #card", kind: "card", links: ["sql"], typeTag: "#ct/check" },
            subject: "SQL",
            records: [{ s: 4, reps: 2, d: 4, q: 2, due: 1000, last: 500, ivl: 4 }],
        },
        {
            it: { file: { path: "HTTP/C.md", basename: "C" }, line: 0, text: "- [[HTTP]] PUT check #ct/check #card", kind: "card", links: ["http"], typeTag: "#ct/check" },
            subject: "HTTP",
            records: [{ s: 90, reps: 6, lapses: 3, d: 5, q: 2, due: 1000, last: 500, ivl: 90 }],
        },
    ]);
    annotateMapTopology(mapGlassCliff);
    classifyBoundaryZones(mapGlassCliff, boundary);
    assert.equal(mapGlassCliff.districts.find((d) => d.name === "SQL").boundaryZone, "cliff");
    assert.equal(detectSilentMastery(mapGlassCliff, new Map([["http", 6]]), boundary.lapseTopics), 0);

    const mapWatchtower = auditPool([
        {
            it: { file: { path: "SQL/A.md", basename: "A" }, line: 0, text: "- [[SQL]] check 1 #ct/check #card", kind: "card", links: ["sql"], typeTag: "#ct/check" },
            subject: "SQL",
            records: [{ s: 3, reps: 1, d: 4, q: 2, due: 1000, last: 500, ivl: 3 }],
        },
        {
            it: { file: { path: "SQL/B.md", basename: "B" }, line: 1, text: "- [[SQL]] check 2 #ct/check #card", kind: "card", links: ["sql"], typeTag: "#ct/check" },
            subject: "SQL",
            records: [{ s: 30, reps: 4, d: 4, q: 2, due: 1000, last: 500, ivl: 30 }],
        },
    ]);
    annotateMapTopology(mapWatchtower);
    classifyBoundaryZones(mapWatchtower, boundary);
    assert.equal(mapWatchtower.districts.find((d) => d.name === "SQL").boundaryZone, "watchtower");
});

test("scanAiBoundary counts only top-level done tasks and attributes plain-text keywords without matching metadata footers or substrings", async () => {
    const files = [{ path: "Agent Deck/done/tasks.md", basename: "tasks" }];
    const contents = {
        "Agent Deck/done/tasks.md": [
            "## 2026-12-13",
            "- DONE 16:04 🤖 整理 Agent Deck 更新说明",
            "\t- ⏱ 14:40–15:03 · Codex",
            "\t- 💬 完成校验",
            "- DONE 17:00 🤖 send email report",
            "\t- ⏱ 17:00–17:10 · Codex",
        ].join("\n"),
    };
    const plugin = {
        app: { vault: { getMarkdownFiles: () => files, cachedRead: async (f) => contents[f.path] || "" } },
        tracker: { businessDay: () => "2026-12-13" },
        poolService: { excludeList: () => [], privateRe: () => null, journalDate: () => null },
        subjects: { list: () => [{ name: "AI", links: new Set(["ai", "agent deck", "codex"]) }] },
        settings: {},
    };
    const res = await scanAiBoundary(plugin, { days: 30, force: true });
    assert.equal(res.totalAi, 2, "indented sub-bullets must not inflate totalAi");
    assert.equal(res.byDistrict.get("AI")?.ai, 1, "only the task mentioning Agent Deck in title matches AI; 'email' and timing footer 'Codex' must not");
});

test("ai-boundary ignores attached #card, indented card children, layout/AI subtrees, self-matches, shared-link inflation, and raw #card display", async () => {
    const md = [
        "# 2026-12-13",
        "- [[自媒体]] 讲解#card",
        "  - 这是卡片背面的总结要点，不是野生验证",
        "  - 为什么子行疑问不该算入 lapseTopics？ [[ZeroRatio]]",
        "- ==闭卷挖空== 核心前提",
        "  - 挖空子行解释 [[ClozeChild]]",
        "<!-- agent-deck:layout:start -->",
        "- [[LayoutTopic]] 排版区里的摘要不应提取为野生命中",
        "<!-- agent-deck:layout:end -->",
        "- 🤖 14:00 AI 对话记录",
        "  - 验收通过：[[BotTopic]] AI 回答子树不提取",
        "- 验收通过：[[SelfMedia]] 实际复盘验证过长内容分布与完播率的关系",
    ].join("\n");

    const sts = extractWildHitStatements("日记/2026_12_13.md", md, { startDate: "2026-12-10", endDate: "2026-12-13", markerOnly: false });
    assert.equal(sts.length, 1);
    assert.match(sts[0].text, /SelfMedia/);

    const cardObj = {
        file: { path: "日记/2026_12_13.md" },
        line: 11,
        typeTag: "#ct/check",
        links: ["selfmedia"],
        text: "- 验收通过：[[SelfMedia]] 实际复盘验证过长内容分布与完播率的关系 #card ^bid1",
    };
    const otherCheck = {
        file: { path: "Notes/Media.md" },
        line: 3,
        typeTag: "#ct/check",
        links: ["selfmedia"],
        text: "- [[SelfMedia]] 复盘长内容分布与完播率的关系时必须同时核对留存曲线 #card ^m3",
    };
    // Untyped card whose stripped plain length is < 16 must NOT qualify via #card / cw meta padding
    const paddedShort = {
        file: { path: "Notes/Short.md" },
        line: 1,
        links: ["selfmedia"],
        text: "- [[SelfMedia]] 短句 #card <!-- cw:src=abcdef123456;cool=2026-12-13 -->",
    };
    const selfHits = matchWildHits(sts, { existingCards: [cardObj, paddedShort], todayIso: "2026-12-13" });
    assert.equal(selfHits.length, 0, "statement must never self-match its own source card or short tag-padded card");

    // Shared wikilink alone ("自媒体" -> bigrams "自媒"+"媒体") without 2 extra overlapping tokens must not trigger hit
    const sharedOnlySt = [{ text: "今天聊了 [[自媒体]] 的冷启动思路", src: "日记/2026_12_13.md#L20", date: "2026-12-13", links: ["自媒体"], strong: false }];
    const sharedCard = { file: { path: "Notes/M2.md" }, line: 0, typeTag: "#ct/check", links: ["自媒体"], text: "- [[自媒体]] 为什么需要固定更新节奏？ #card" };
    assert.equal(matchWildHits(sharedOnlySt, { existingCards: [sharedCard], todayIso: "2026-12-13" }).length, 0);

    const cleanHits = matchWildHits(sts, { existingCards: [otherCheck], todayIso: "2026-12-13" });
    assert.equal(cleanHits.length, 1);
    assert.equal(/#card|\^m3|^-\s/.test(cleanHits[0].cardText), false, "cardText must strip list prefix, #card, and block id");

    const files = [{ path: "日记/2026_12_13.md", basename: "2026_12_13" }];
    const plugin = {
        app: { vault: { getMarkdownFiles: () => files, cachedRead: async () => md } },
        tracker: { businessDay: () => "2026-12-13" },
        poolService: { excludeList: () => [], privateRe: () => null, journalDate: () => ({ format: () => "2026-12-13" }) },
        subjects: { list: () => [{ name: "Media", links: new Set(["selfmedia", "自媒体"]) }] },
        settings: {},
    };
    const boundary = await scanAiBoundary(plugin, { days: 7, force: true });
    assert.equal(boundary.lapseTopics.has("zeroratio"), false, "indented child question under #card must not enter lapseTopics");
});

test("Wild Hit tightens CJK tokenization, filler tokens, thresholds, and unfinished tasks", () => {
    const toks = tokenize("不具备显著的[[网络效应]]");
    assert.equal(toks.has("网络"), true);
    assert.equal(toks.has("效应"), true);
    assert.equal(toks.has("的网"), false, "bigrams must not bridge across [[ brackets");

    // Unchecked / TODO / FAILED / CANCELLED tasks must not enter wildHit statements
    const taskMd = [
        "## 2026-12-20",
        "- [ ] 排查 [[Redis]] HSETNX 并发覆盖问题",
        "- TODO 补充 [[HTTP]] PUT 整体替换校验",
        "- FAILED 验证 [[SQL]] 索引下推性能",
        "- CANCELLED 对比 [[Kafka]] 分区策略",
        "- 验收通过：[[HTTP]] PUT 整体替换前核查漏传字段",
    ].join("\n");
    const taskStmts = extractWildHitStatements("日记/2026_12_20.md", taskMd, { startDate: "2026-12-18", endDate: "2026-12-21" });
    assert.equal(taskStmts.length, 1);
    assert.match(taskStmts[0].text, /PUT 整体替换/);

    // False positive: shared [[护城河]] + "问题" + cross-bracket "的网" + only 2 substantive overlaps (模型, 网络)
    const fpCard = {
        file: { path: "日记/2024_12_19.md" },
        line: 24,
        typeTag: "",
        links: ["openai 1", "护城河", "c端", "网络效应", "微软"],
        text: "- [[openai 1|openai]]当前面临四重问题#card ^6763f0\n\t- 1. 模型没有天堑式[[护城河]]；\n\t- 3. [[c端]]产品不具备显著的[[网络效应]]。",
    };
    const fpStmt = [{
        text: "从长远来看，[[护城河]]就是由于某些原因无法加速的事物，例如物理定律问题、用户或客户之间的网络努力，以及无法在模型中捕捉到。",
        src: "日记/2026_12_16.md#L11",
        date: "2026-12-16",
        links: ["护城河"],
        strong: false,
    }];
    assert.equal(matchWildHits(fpStmt, { existingCards: [fpCard], todayIso: "2026-12-21" }).length, 0, "weak untagged card with only 2 real overlaps must not trigger");

    // True positive: substantive multi-token overlap on untagged card still hits
    const tpCard = {
        file: { path: "Concepts/Memory.md" },
        line: 10,
        typeTag: "",
        links: ["海马体", "新皮层"],
        text: "- 睡眠离线状态促进记忆巩固 #card\n\t- [[海马体]]重放近期经历并逐步整合到[[新皮层]]。",
    };
    const tpStmt = [{
        text: "安静休息处于离线状态时，[[海马体]]会重现经历并将记忆巩固整合到[[新皮层]]。",
        src: "日记/2026_12_20.md#L9",
        date: "2026-12-20",
        links: ["海马体", "新皮层"],
        strong: false,
    }];
    const tpHits = matchWildHits(tpStmt, { existingCards: [tpCard], todayIso: "2026-12-21" });
    assert.equal(tpHits.length, 1);
    assert.equal(tpHits[0].cardRef, "Concepts/Memory.md#L11");
});
