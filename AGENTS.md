# Cognitive Map · 项目规则

## 项目目标（Goals）

在 Obsidian 中构建公开插件 **Cognitive Map**（`manifest.id`: `card-walk`，公开仓库 `MatsuriMW/cognitive-map`）：围绕 **Cognitive Delta Loop（认知增量循环）** 与 **2.5D 建筑学认知地图（Cognitive Map）**，从笔记里的 `#card` 与 `==挖空==` 提取可复习卡片，提供 **内置独立 FSRS-6（与 Anki 对齐，离线可用）** 与可选 **AnkiConnect + Upstash 手机实时同步** 双排程模式，配套今日/本周新卡一键审阅（`audit_all`）、Socratic Tutor 原地追问、Play/Classic 双手感与跨卡找错演练。

## 非目标（Non-Goals）

-   不强制依赖桌面 Anki 或任何外部可选插件（外部探测统一走 `src/host/bridges.js` 并安全降级）。
-   不引入 TypeScript 编译链、重型 UI 框架或 Node.js API（保持 `isDesktopOnly: false` 与纯浏览器/Obsidian ESM 构建）。
-   不在无真实 `undo` 恢复逻辑的情况下静默改写或删改用户笔记正文；不把个人路径、私库名或 Upstash token 写入仓库或默认值。

## 始终遵守

-   **唯一正本与包体约束**：源码正本在 `src/`（共 70 模块，单文件硬上限 `<= 520` 行），禁直改构建产物 `main.js` 或库内安装副本；增删改名模块时同步相关 Spec 与架构文档。
-   **路径分层与零环依赖**（由 `scripts/lint-arch.mjs` 基于 `espree` AST 强校验）：

    -   **L0**：`src/core/**/*.js`（含 `constants` / `utils` / `card-meta` / `card-text` / `delta*` / `fsrs` / `fsrs-state` / `gamify` / `item-ref` / `pool-audit` / `pool-map-time` / `pool-topology` / `review-scope` / `theme` / `think-loop`）与 `src/i18n/**/*.js`——禁引 `obsidian`、`@codemirror/*`、Node API 或 DOM 全局变量。
    -   **L1**：`src/host/**/*.js`（含 `ai-boundary` / `alpha-log` / `anki` / `bridges` / `card-ledger` / `harvest` / `inbox` / `local-scheduler` / `pool` / `relay` / `scheduler` / `state-sync` / `subjects` / `tracker` / `tutor-llm` / `vault-edit`）——禁引 `@codemirror/*` 或 Node API。
    -   **L2**：`src/ui/**/*.js`（视图、2.5D 认知地图、设置、音效、动效、审阅会话 `walk-session` 等）。
    -   **L3**：`src/main.js`——注册 12 条命令（`open-map` / `open` / `review-today` / `review-week` / `sync-now` / `toggle-play-mode` / `toggle-sound` / `toggle-theme` / `create-starter-note` / `harvest-delta` / `send-to-tutor` / `send-to-inbox`），严禁底层反引 `src/main.js`，全树零循环依赖。
-   **只改根因所属层与 ESLint 作用域护栏（**`eslint.config.mjs`**）**：

    -   禁裸 `innerHTML` / `outerHTML` / `insertAdjacentHTML`，禁硬编码 `.obsidian`，禁假 `undo: () => false`；禁堆兼容壳或用注释/`eslint-disable` 掩盖临时补丁。
    -   外部插件探测仅走 `src/host/bridges.js`。
    -   增量生命周期日志（`_dismissed` / `_promoted` / `_helped` / `_retired.md`）仅走 `src/host/alpha-log.js`。
    -   `inboxFolder` 标准化读取用 `getInboxDir(plugin)`，1-based 行号引用用 `itemSrcRef(item)`，统一 ID 用 `itemUid(item)`（均在 `src/core/item-ref.js`）。
    -   池缓存失效走 `invalidateVaultCaches()` 或 `plugin.notify("pool")`；仅 `src/host/vault-edit.js` 与 `src/main.js` 可直赋 `poolService.cache`。
    -   提示音通过 `src/ui/sound-controller.js` 的 `playSoundCue()` / `stopPendingSounds()` 调用，禁在业务视图直引 `AudioFX`。
-   **审阅与账本不变量**：

    -   新卡创建日（`bornDay`）优先级固定为：`journalDay > min(firstSeenDay, addedDays, ankiCreatedDay) > file.stat.ctime`；自然周固定为周一 00:00 业务日至今。
    -   `audit_all` 审阅态下的「✓ 过了」仅做只读复查，绝不写 `revlog`、不计入 `goalDone`、不扰动 FSRS 间隔；`dismissWalk` 仅在 `st.audited || (st.answered && st.ease !== 1)` 时记入 `_scopePassed`。
    -   `src/core/fsrs-state.js` 维护 `seen` / `seenInit` 账本合并与孤儿清理，空扫描时必须拒绝误清已有记录。
-   **双语、样式与版本一致性**：

    -   `STR.zh` 与 `STR.en` 键集合必须完全一致且零冗余未使用键；默认值保持公开中立。
    -   `styles.css` 引用的所有 `--cw-*` 变量必须显式声明，`/* Cognitive map */` 之后仅使用地图区声明的 `--cw-*` 变量。
    -   `manifest.json`、`package.json`、`package-lock.json` 与 `versions.json` 版本号保持同步。
-   **隐私与凭证安全**：Upstash token 仅存插件目录 `data.json`，绝不落盘进仓库、日志或默认值；测试与文档禁个人路径与私库名。

## 按需读取

按任务涉及的领域读取对应文档，不要默认通读全部文档和构建产物 `main.js`。

| 领域 | 必读文档 / 入口 |
| --- | --- |
| 整体设计与分层 | `DESIGN.md`、`eslint.config.mjs`、`scripts/lint-arch.mjs` |
| 认知增量与卡片分类 | `docs/cognitive-delta-spec.md`、`scripts/replay-delta.mjs` |
| 游戏化与 Socratic Tutor | `docs/gamification-spec.md` |
| 2.5D 认知地图建筑可视化 | `docs/card-architecture-visualization-spec.md` |
| 双向飞轮与架构收口 | `docs/cognitive-flywheel-spec.md` |
| 对外说明（双语） | `README.md`、`README.zh-CN.md` |

## 验证、安装与交接

-   **修复先写回归，再走标准门禁**：改动代码后先跑相关测试，再执行完整门禁（构建产物 `main.js` 须随代码一并更新提交）：

```sh
npm run check && oxlint src test scripts esbuild.config.mjs eslint.config.mjs
```

-   公开提交前跑脱敏校验（若本机已配置脱敏脚本）及 `git diff --check`（有暂存改动加 `git diff --cached --check`）。
-   **安装、实库测试与手机端测试**：

    -   部署与热重载用 `npm run build:sync`；改动后跑 `obsidian vault=<Vault名> dev:errors` 确认零 `card-walk` 报错。
    -   在正式库做端到端测试前先备份插件目录 `fsrs-state.json` 与 `data.json`，默认只做无损检查，绝不擅自修改真实卡片排程或正文。
    -   测手机端无需真机：复制临时插件副本，将 `MOBILE` 设为 `true`、视图与本机存储前缀改名，直连本机模拟的 Upstash 接口对跑。
-   **AI 施工、PR 与发版流程**：

    -   常规改动走单一主题、结构完整的 PR：建英文小写 `kebab-case` 分支提 PR（`gh pr create`），本地未全绿前加 `--draft`，正文写清范围与实测命令；大迭代或体验改造先定完整设计，在同分支打磨收口并实测后再提 PR，不为凑小 diff 打补丁或合入半成品。
    -   收到云端 Gemini `review-loop`（或 CodeRabbit）有效意见后在同分支补 commit 复审（不采纳项留说明）；未经明确授权禁直推 `main` 或自合并。
    -   **发版**：通过 PR 同步更新 `manifest.json`、`versions.json`、`package.json`、`package-lock.json`（提交说明按需带 `#minor` / `#major`）；合入 `main` 后由 `.github/workflows/release.yml` 自动打无 `v` 前缀标签并发布 `main.js`、`manifest.json`、`styles.css` 三个附件。
