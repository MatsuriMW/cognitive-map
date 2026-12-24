# Cognitive Map · 项目规则

## 目标与非目标

Obsidian 公开插件 **Cognitive Map**（`manifest.id`: `card-walk`，仓库 `MatsuriMW/cognitive-map`）：从笔记 `#card` 与 `==挖空==` 提取卡片，提供内置离线 FSRS-6 与可选 AnkiConnect + Upstash 双排程、2.5D 认知地图、今日/本周新卡审阅与 Socratic Tutor。

- **非目标**：不强依赖 Anki 或外部可选插件；不引入 TypeScript 编译链、重型 UI 框架或 Node.js API（保持 `isDesktopOnly: false`）；不在无真实 `undo` 时静默改写笔记；仓库与默认值禁个人路径、私库名与凭证（token / API Key 仅存 `data.json`）。

## 始终遵守

- **正本与分层**：只改 `src/`（单文件 `<= 520` 行），禁直改构建产物 `main.js` 或库内副本。目录即分层：`core` / `i18n`（L0，零宿主/DOM）→ `host`（L1）→ `ui`（L2）→ `main.js`（L3），零循环依赖；具体作用域护栏与双语/CSS/版本一致性以 `eslint.config.mjs`、`scripts/lint-arch.mjs` 和 `test/arch.test.mjs` 为准。
- **根因收口**：禁堆兼容壳、无理由 suppress 注释或假 `undo: () => false`。
- **业务不变量**：
  - `bornDay` 优先级：`journalDay > min(firstSeenDay, addedDays, ankiCreatedDay) > file.stat.ctime`；自然周为周一 00:00 业务日至今。
  - `audit_all` 只读复查（「✓ 过了」）不写 `revlog`、不计入 `goalDone`、不扰动 FSRS 间隔；账本空扫描必须拒绝误清已有记录。
- **按需阅读**：不要通读全量文档或 `main.js`，按任务领域按需查 `DESIGN.md` 与 `docs/*-spec.md`。

## 验证、安装与 PR / 发版

- 修复先补回归单测，再跑完整门禁并随代码提交重建的 `main.js`（公开提交加脱敏与 `git diff --check`）：

```sh
npm run check && oxlint src test scripts esbuild.config.mjs eslint.config.mjs
```

- 也可直接使用差量路由入口（详单见 `.agents/skills/verify/SKILL.md`）：`npm run verify:fast`（日常）/ `npm run verify:full`（提交与 PR 前，与 `ci.yml` 保持同源断言）。

- 同步主库并热重载用 `npm run build:sync`，随后跑 `obsidian vault=<Vault名> dev:errors` 验零报错；操作正式库前先备份 `fsrs-state.json` 与 `data.json`，默认只做无损检查。
- 常规改动走单一主题 PR（英文小写 `kebab-case` 分支，未全绿前 `--draft`，收齐云端 `review-loop` 意见在同分支补 commit 复审；未经授权禁直推 `main` 或自合并）。
- **发版**：通过 PR 预先同步 `manifest.json`、`package.json`、`versions.json`（自动校验）及 `package-lock.json`（手动同步），合入 `main` 后由 `.github/workflows/release.yml` 自动发无 `v` 前缀标签与 3 个附件（`#minor` / `#major` 仅在本地 `sync.sh` 自动升版）。

## 审查重点（Review Focus）

- **排程与双端同步不变量**：核对 `bornDay` 优先级、自然周周一 00:00 业务日边界与显式时钟注入；`audit_all` 只读复查（「✓ 过了」）严禁写 `revlog`、计入 `goalDone` 或扰动 FSRS；账本空扫描必须拒绝误清已有记录；检查 FSRS 与 AnkiConnect / Upstash 双排程的离线回退与冲突合并边界。
- **可逆、跨端与版本卫生**：无真实 `undo` 不得静默改写笔记（禁假 `undo: () => false`）；保持 `isDesktopOnly: false`（零 Node API / 禁裸 `innerHTML`）；核对 `src/i18n/i18n-zh.js` 与 `src/i18n/i18n-en.js` 双语键对等及 `manifest.json`/`package.json`/`versions.json` 三端同步；禁个人路径、私库名与凭证。
- **跳过不审**：构建产物 `main.js`、`package-lock.json`，以及未改动的文档图示（`docs/*.png`、`docs/*.svg`）。
