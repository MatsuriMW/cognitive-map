import test from "node:test";
import assert from "node:assert/strict";
import { applySovereignPolicies, buildAiContextPack, classifyCognitiveTier, pickCognitiveMissions, summarizeCognitiveDepth } from "../src/core/think-loop.js";
import { buildProbeClipboardPrompt, buildTransferClipboardPrompt, buildTransferSystemPrompt, buildTutorDistillPrompt, buildTutorSystemPrompt } from "../src/host/tutor-llm.js";

test("classifyCognitiveTier and summarizeCognitiveDepth support tagged and untagged legacy cards", () => {
    const taggedEval = { it: { typeTag: "#ct/check", text: "- Check #card" } };
    const taggedAnalyze = { it: { typeTag: "#ct/contrast", text: "- A vs B #card" } };
    const untaggedEval = { it: { text: "- 验收边界条件：必须检查并发锁 #card" } };
    const untaggedAnalyze = { it: { text: "- 原以为直接缓存就行，踩坑后发现会脏读 #card" } };
    const untaggedTerm = { it: { text: "- HTTP 200 表示请求成功 #card" } };
    const draft = { draft: true, it: { text: "- draft #card" } };

    assert.equal(classifyCognitiveTier(taggedEval), "evaluate");
    assert.equal(classifyCognitiveTier(taggedAnalyze), "analyze");
    assert.equal(classifyCognitiveTier(untaggedEval), "evaluate");
    assert.equal(classifyCognitiveTier(untaggedAnalyze), "analyze");
    assert.equal(classifyCognitiveTier(untaggedTerm), "remember");

    const sum = summarizeCognitiveDepth([taggedEval, taggedAnalyze, untaggedEval, untaggedAnalyze, untaggedTerm, draft]);
    assert.equal(sum.total, 5);
    assert.equal(sum.evaluate, 2);
    assert.equal(sum.analyze, 2);
    assert.equal(sum.remember, 1);
    assert.equal(sum.taggedCount, 2);
    assert.equal(sum.pctEvaluate + sum.pctAnalyze + sum.pctRemember, 100);
});

test("applySovereignPolicies distinguishes novice redline vs expert redline and tracks aiAttribution", () => {
    const dNoviceRed = { name: "Rust", aiDensity: 4, watchtowers: 0, mature: 0, active: 1, boundaryZone: "neutral", courts: [{ name: "Ownership" }] };
    const dExpertRed = { name: "Systems", aiDensity: 6, watchtowers: 0, mature: 4, active: 8, boundaryZone: "cliff", courts: [{ name: "Cache" }] };
    const dDelegate = { name: "Scripts", aiDensity: 8, watchtowers: 1, mature: 0, active: 0, boundaryZone: "cliff", courts: [] };
    const map = {
        districts: [dNoviceRed, dExpertRed, dDelegate],
        cliffDistricts: [dExpertRed, dDelegate],
        aiDebtTopics: ["systems"],
        aiTotal: 30,
    };

    applySovereignPolicies(map, { Rust: "redline", Systems: "redline", Scripts: "delegate" });
    assert.equal(dNoviceRed.boundaryZone, "novice_cliff");
    assert.equal(dNoviceRed.noviceDistrict, true);
    assert.equal(dDelegate.boundaryZone, "watchtower");
    assert.equal(map.aiAttributed, 18);
    assert.ok(map.cliffDistricts[0] === dNoviceRed, "novice_cliff prioritizes top of cliffDistricts");
    assert.ok(map.aiDebtTopics.includes("rust") && map.aiDebtTopics.includes("ownership"));

    // Round-trip back to delegate & auto restores original boundaryZone cleanly without stale cliff/debt entries
    applySovereignPolicies(map, { Rust: "delegate", Systems: "" });
    assert.equal(dNoviceRed.boundaryZone, "neutral");
    assert.equal(dExpertRed.boundaryZone, "cliff");
    assert.ok(!map.cliffDistricts.includes(dNoviceRed), "switching redline -> delegate removes from cliffDistricts");
    assert.ok(map.cliffDistricts.includes(dExpertRed), "resetting to auto keeps original cliff district");

    applySovereignPolicies(map, {});
    assert.equal(dNoviceRed.boundaryZone, "neutral");
    assert.equal(dDelegate.boundaryZone, "cliff");
    assert.ok(!map.aiDebtTopics.includes("rust"), "resetting all policies drops stale override debt topics");
});

test("buildAiContextPack scores high-leverage rules cleanly even on untagged cards and respects maxChars", () => {
    const cards = [
        { it: { text: "- 普通概念：JWT 是无状态令牌 #card\n  - 三段式结构" }, category: "anki_legacy", record: { s: 2 }, helped: 0, tutorCount: 0, height: 3.4 },
        { it: { typeTag: "#ct/check", text: "- 验收红线：禁止拼接 SQL 字符串 #card ^q-123\n  - 一律走参数化 <!-- cw:k=1 -->" }, category: "active_fsrs", record: { s: 30, lapses: 1 }, helped: 2, tutorCount: 1, height: 35 },
        { it: { text: "- 踩坑对比：原以为 ==localStorage== 安全，实际不防 XSS #card\n  - " + "长解释条目，".repeat(30) }, category: "anki_legacy", record: { s: 12 }, braced: true, helped: 0, tutorCount: 2, height: 22 },
        { it: { text: "- [[规模经济|scale]] 验证规范 #ct/contrast #card\n  source:: https://example.com\n  - | 做法 | 结果 |\n  - | --- | --- |\n  - | 模糊 | 返工 |\n  - ![](https://cdn.example.com/a.png){:height 154, :width 245}\n  - ![[pic.png]]\n  -" }, category: "anki_legacy", record: { s: 14 }, helped: 0, tutorCount: 0, height: 20 },
        { it: { text: "- [[面料]] #card\n  - ![](https://cdn.example.com/b.png){:height 120, :width 200}" }, category: "anki_legacy", record: { s: 10 }, helped: 0, tutorCount: 0, height: 15 },
        { draft: true, it: { text: "- 草稿忽略 #card" } },
    ];
    const pack = buildAiContextPack("AI 与编程", cards, { langCode: "zh", maxCards: 6, maxChars: 1600 });
    assert.equal(pack.count, 4);
    assert.ok(pack.markdown.includes("个人 AI 验收红线 · AI 与编程"));
    assert.ok(pack.markdown.includes("禁止拼接 SQL 字符串 -> 一律走参数化 [★2]"));
    assert.ok(pack.markdown.includes("scale 验证规范 -> 做法 / 结果 · 模糊 / 返工"));
    assert.ok(pack.markdown.includes("…\n"), "long rules truncate cleanly with ellipsis");
    assert.ok(!pack.markdown.includes("https://") && !pack.markdown.includes("source::") && !pack.markdown.includes("| ---") && !pack.markdown.includes("pic.png") && !pack.markdown.includes("面料") && !pack.markdown.includes("· -"));
    assert.ok(!pack.markdown.includes("^q-123") && !pack.markdown.includes("cw:k=1") && !pack.markdown.includes("=="));

    const emptyPack = buildAiContextPack("Empty", [{ draft: true, it: { text: "- X" } }, { category: "empty_shell", it: { text: "- [[A]]" } }]);
    assert.equal(emptyPack.count, 0);
    assert.equal(emptyPack.markdown, "");
});

test("CS193T Probe-Until-Break and Unlabeled Transfer prompts build cleanly in zh and en", () => {
    const probeSys = buildTutorSystemPrompt({ langCode: "zh", revealed: true, cardMdText: "- Q\n  - A", probeBreak: true });
    assert.ok(probeSys.includes("探底对抗模式") && probeSys.includes("Expectation Failure"));
    const probeClip = buildProbeClipboardPrompt({ langCode: "en", cardMdText: "- Concept <!-- cw:k=1 -->\n  - Detail" });
    assert.ok(probeClip.includes("Probe-Until-Break") && !probeClip.includes("cw:k=1"));

    const cards = [
        { typeTag: "#ct/check", text: "- Card 1 #ct/check #card <!-- cw:k=1 -->" },
        { typeTag: "#ct/contrast", text: "- Card 2 #ct/contrast #card" },
    ];
    const trSys = buildTransferSystemPrompt({ langCode: "en", cards });
    assert.ok(trSys.includes("Unlabeled Cross-Context Transfer") && trSys.includes("[#1]") && !trSys.includes("cw:k=1"));
    const trClip = buildTransferClipboardPrompt({ langCode: "zh", cards });
    assert.ok(trClip.includes("无标签跨语境迁移辨认"));
});

test("pickCognitiveMissions prioritizes cliff/weather/shallow/crystallize/hub/frontier cleanly", () => {
    assert.deepEqual(pickCognitiveMissions(null), []);
    const c1 = { uid: "u1", court: "Cache", height: 24, recall: 0.72, record: { s: 40 }, links: ["a"], topology: { shallowTower: 2, isHub: true } };
    const c2 = { uid: "u2", court: "Auth", height: 18, recall: 0.96, record: { s: 20 }, links: ["a"], topology: { shallowTower: 0, isHub: false } };
    const rCryst = { name: "Cache", crystallizeSuggest: { count: 4, score: 80, cards: [c1, c2] } };
    const dCliff = { name: "AI", boundaryZone: "novice_cliff", aiDensity: 8, courts: [rCryst] };
    const map = {
        cards: [c1, c2],
        districts: [dCliff],
        cliffDistricts: [dCliff],
        empty: ["Compiler"],
        linkIndex: new Map([["a", [c1, c2]]]),
    };
    const m3 = pickCognitiveMissions(map, { maxMissions: 3 });
    assert.deepEqual(m3.map((m) => m.kind), ["cliff", "weather", "shallow"]);
    const mAll = pickCognitiveMissions(map, { maxMissions: 6 });
    assert.deepEqual(mAll.map((m) => m.kind), ["cliff", "weather", "shallow", "crystallize", "hub", "frontier"]);
});

test("buildTutorDistillPrompt extracts dialogue into correction card prompt", () => {
    const it = { typeTag: "#ct/check", text: "- 验收红线：禁止裸删 #card\n  - 用 trash" };
    const dist = buildTutorDistillPrompt({ langCode: "zh", cardMdText: it.text, transcript: "user: 原以为直接 rm\nassistant: 边界在废纸篓" });
    assert.ok(dist.includes("#ct/correction") && dist.includes("原以为直接 rm"));
});
