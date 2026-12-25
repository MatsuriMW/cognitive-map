# Cognitive Map × Cognitive Delta：双向飞轮、四维力学沙盘与哨塔架构落地 Spec

- **版本状态**：**Stage 1–3 已全量落地并通过全量门禁**（基于 `Cognitive Map v1.8.3+`，全库共 **70 个 `src/**/*.js` 模块**、合计 **20,226 行**、单文件上限 `<= 520` 行、**280+ 项自动化单测**全通过）。
- **与既有文档的分工**：
  - [DESIGN.md](../DESIGN.md)：产品总览、双排程后端与 Upstash 实时同步；
  - [cognitive-delta-spec.md](./cognitive-delta-spec.md)：`Cognitive Delta Loop` 上游四源捕捉、分类契约、Alpha 反哺与分诊工作流；
  - [card-architecture-visualization-spec.md](./card-architecture-visualization-spec.md)：2.5D 认知地图建筑映射、FSRS-6 DSR 几何关系与九类结构体检；
  - [gamification-spec.md](./gamification-spec.md)：Play / Classic 双模式、单手交互与 Socratic Tutor 双引擎；
  - **本文档**：打通 `Map → Delta` 反向控制论飞轮，给出基于路径推导四层 DAG 架构的双向飞轮完整落地规格（模块预算、数据结构契约、算法阈值、降级策略、机审护栏与全阶段验收结果）。

---

## 一、文档定位、基线现状与核心跃迁

### 1.1 架构基线演进（`v1.7.0` → 双向飞轮完成态）
- **起点基线（`v1.7.0`）**：四层 DAG 共 **51 个模块**（`L0 14` / `L1 14` / `L2 22` / `L3 1`），系统主要运行 **`Delta → Map` 单向流水线**——`harvest.js` / `inbox.js` / `local-scheduler.js` / `alpha-log.js` 产生状态与日志，`PoolMapView` 忠实绘制脚手架、柱高、`★` 亮院落与 `-Z` 桩基；但地图拓扑态势尚未反向驱动 `delta.js` 的收集排序、预算分配、合并压缩与迁移考校。
- **落地完成态（当前代码库）**：在不打破四层单向无环约束的前提下，通过将单文件硬上限稳步调整为 `<= 520` 行并引入路径推导分层与高内聚专用模块，全库收敛为 **`L0 21`（`core` 18 + `i18n` 3）/ `L1 16`（`host`）/ `L2 32`（`ui`）/ `L3 1`（`main.js`）= 70 个 `src/**/*.js` 模块（合计 20,226 行）**，全面打通 `Map ↔ Delta` 双向飞轮并完成 280+ 项自动化单测与实库热重载验证。

### 1.2 核心跃迁：从「单向渲染」到「双向控制论飞轮」
本规范沿三条主轴把「认知地图」与「认知增量循环」焊成实时闭环：
1. **认知地图纵深（四维力学沙盘）**：识别「高塔浅基 / 深基矮楼 / 跨区枢纽广场」、增加纯内存推导的第四维时间推杆（未来风化 × 历史编年史）、补齐候诊室与地图之间的落位预演、新增「街坊空间巡游（`spatial`）」。
2. **增量循环纵深（认知压缩与迁移验证器）**：以「街坊结晶」抗卡片通胀、以「跨卡盲审演练（Red-Team Audit）」验迁移识别、以「野生命中（Wild Hit）+ 静默内化」补齐正信号闭环。
3. **双向飞轮合体（`Map → Delta` × 哨塔架构）**：地图拓扑反哺 `scoreTopologySignal` 排序与周预算流向、北侧规划空地升级为「7 天探照灯」、可选叠加 AI 委托活跃度绘出 **核心主权区 / 外包哨塔区（Watchtower）/ 认知悬空区（Cognitive Debt Cliff）**。

```mermaid
flowchart LR
    Src["四源捕捉 (会话 / _btw-feed / Dream / done / 日记)"] --> Delta["规则与排序引擎 (delta-rules.js + delta.js)"]
    WildHit["野生命中 Wild Hit 确认 (ai-boundary.js)"] --> Helped["Card Inbox/_helped.md"]
    Helped --> Alpha["Alpha 正负效用画像"]
    Alpha --> Delta

    Delta -->|"候选流 + 拓扑权重"| Inbox["候诊室分诊 (triage-view.js / inbox-tools.js)"]
    Inbox -.->|"previewDraft 落位预演 & 密度警告"| Map["2.5D 四维力学沙盘 (PoolMapView)"]
    Inbox -->|"审批 / 结晶合并 / 周预算流向"| Active["正式卡片库 (local-scheduler / Anki)"]

    Active -->|"FSRS-6 DSR + revlog"| Map
    Active -->|"街坊巡游 spatial / 沿飞桥漫步"| Walk["侧栏刷卡控制台 (CardView)"]
    Walk -->|"单卡 Tutor (-Z) & ★ 命中"| Map
    Walk -->|"成熟卡 + 飞桥邻卡"| RedTeam["跨卡盲审演练 (redteam-tutor.js)"]
    RedTeam -->|"验证通路 bridges[] / 回炉 / ★"| Map

    Map -->|"力学诊断 / 结晶提名 / 探照灯 / 边界悬空区"| Topo["拓扑反哺画像 (pool-topology.js)"]
    Topo -->|"scoreTopologySignal & 7 天探照灯"| Delta
    AI["AI 委托密度扫描 (ai-boundary.js)"] -->|"核心主权 / 外包哨塔 / 认知悬空"| Map
```

### 1.3 必须坚守的六条硬原则
1. **诚实度第一**：禁止在缺少完整 `revlog` 的 Anki 导入卡上编造历史增长曲线；禁止把未证实的命中静默写入 `_helped.md`；禁止隐瞒「高塔浅基」的假熟风险。
2. **温和无焦虑**：认知悬空区与饱和街坊一律采用暖雾/虚线等中性克制视觉，不渲染刺眼红警、惩罚分数或欠账数字。
3. **Markdown-first & 零新增磁盘文件**：不引入任何私有卡片语法，不在 vault 或插件目录新增独立 JSON 文件（仅复用现有 `fsrs-state.json`、`plugin.local`、`Card Inbox/_*.md`）。
4. **独立插件可降级**：不装 `agent-deck`、不填 BYOK Key、使用 AnkiConnect 模式或移动端运行时，核心闭环均平滑降级（隐藏无效入口或退回剪贴板 Prompt / 本地模板）。
5. **人工审批不可绕过**：Wild Hit 仅提轻确认、结晶仅预装合并篮、AI 盲审不自动改卡、时间推杆严格只读模拟。
6. **单控制台与 1:1 空间守恒**：`CardView` 保持唯一刷卡控制台；1 张正式卡或草稿始终严格占据 1 块等权地基，新几何体（`#ct/check` 哨塔、枢纽同心环、浅基悬空底座）均不侵占邻卡坐标。

---

## 二、代码基线约束与模块预算策略

### 2.1 高密度编排与核心模块实测行数（`520` 行上限）
`scripts/lint-arch.mjs` 当前执行单文件 `<= 520` 行硬限制。以下核心编排与状态模块在收口阶段严格控制在 `<= 520` 行内，**仅保留顶层状态转发、路由挂载或参数透传，不直接堆叠底层算法与子抽屉逻辑**：

| 模块文件 | 层级 | 实测行数 | 剩余余量（`520` 上限） | 职责边界 |
|---|---:|---:|---:|---|
| `src/ui/pool-map-view.js` | L2 | `511` | `9` | 顶层地图控制器、HUD 栈编排与事件转发（时间/边界/探照灯浮层已外拆） |
| `src/host/local-scheduler.js` | L1 | `515` | `5` | 本地 FSRS-6 排程、`bridges` 验证飞桥并集持久化与只读状态暴露 |
| `src/ui/walk-card.js` | L2 | `488` | `32` | 刷卡卡片交互、`deferredDone` 保护与 `runPendingMapAction()` 入口透传 |
| `src/ui/view.js` | L2 | `518` | `2` | 页签总控、待审/收割落位预演事件钩子与键盘路由 |
| `src/ui/harvest-view.js` | L2 | `517` | `3` | 收割候选预览挂载、Wild Hit 金色轻确认条渲染与动作触发 |
| `src/ui/pool-map-canvas.js` | L2 | `515` | `5` | 2.5D 透视相机、边界模式渲染及 `metricOf(c)` / `ghostPreview` 委托 |
| `src/core/delta.js` | L0 | `513` | `7` | 四源规则汇总与 `rankAndDedupeCandidates` 可选 `topologyProfile` 加权透传 |
| `src/ui/inbox-tools.js` | L2 | `472` | `48` | 周预算流向提示、多卡合并篮接收预装与 `[crystallized]` 退卡调用 |
| `src/main.js` | L3 | `460` | `60` | 命令注册、多视图事件广播与状态同步 |

### 2.2 红线策略与已落地的 5 个高内聚模块
为避免顶层编排器为了几十行胶水代码做过度碎化拆分，同时确保新引入的四维推演、拓扑诊断、跨卡盲审与 AI 边界能力保持高内聚与可单测：
- **单文件上限收口至 `<= 520` 行**：[scripts/lint-arch.mjs](../scripts/lint-arch.mjs) 执行 `<= 520` 行单文件红线，按路径目录自动推导四层依赖边界（`src/core/` 18 + `src/i18n/` 3 + `src/host/` 16 + `src/ui/` 32 + `src/main.js` 1，共 70 模块）；
- **实际落地的 5 个高内聚模块**（实测行数、导入与导出均已通过 `lint-arch` 与 ESLint 校验）：

| 阶段 | 已落地模块 | 层级 | 实测行数 | 核心导出与职责边界 | 实际依赖 |
|---|---|---:|---:|---|---|
| Stage 1 | `src/core/pool-topology.js` | **L0** | `514` | `CT_LADDER_RANK`、`annotateMapTopology`、`buildSpatialWalkOrder`、`matchSubjectRuleText`、`resolveDraftPlacement`、`canonicalBridgeId`、`detectCrystallizeCourts`、`pickRedTeamBundle`、`activeSpotlights`、`buildMapTopologyProfile`、`scoreTopologySignal`、`classifyBoundaryZones`、`detectSilentMastery` | `card-meta`、`i18n`、`item-ref`、`pool-audit`、`utils` |
| Stage 1 | `src/core/pool-map-time.js` | **L0** | `236` | `TIME_ANCHORS`、`buildRevlogIndex`、`replayCardAt`、`projectMapAtOffset` | `card-meta`、`constants`、`fsrs`、`gamify`、`item-ref`、`pool-audit` |
| Stage 1 | `src/ui/pool-map-time-ui.js` | **L2** | `477` | `closeMapPopovers`、`attachMapTimeControls`、`renderDraftPreviewBanner`、`openEmptySlotPopover`、`openCliffWatchtowerPopover`、`attachMapBoundaryControls`、`renderEmptySlotBar` | `delta`、`harvest`、`i18n`、`inbox`、`item-ref`、`pool-map-time`、`pool-topology`、`ui-shared` |
| Stage 2 | `src/ui/redteam-tutor.js` | **L2** | `339` | `pickWalkRedTeamCards`、`openRedTeamAudit` | `alpha-log`、`card-meta`、`dom`、`gamify-ui`、`inbox-tools`、`i18n`、`item-ref`、`pool`、`pool-topology`、`tutor-llm`、`ui-shared` |
| Stage 3 | `src/host/ai-boundary.js` | **L1** | `464` | `invalidateAiBoundaryCache`、`scanAiBoundary`、`extractWildHitStatements`、`matchWildHits`、`detectWildHits` | `alpha-log`、`bridges`、`card-meta`、`delta-rules`、`delta`、`item-ref`、`utils` |

> 注：`src/core/pool-map-time.js` 与 `src/core/pool-topology.js` 均为 **L0** 模块，**严禁导入 L1 模块**（如 `src/host/alpha-log.js`、`src/host/pool.js`）；历史 `_helped.md` 过滤通过 `helpedEntries` 参数由 L2/L1 注入，保证四层 DAG 严格单向无环。

### 2.3 必须同步维护的机审护栏（`eslint.config.mjs` & `scripts/lint-arch.mjs`）
1. **路径推导分层与 glob 约束**：新增模块只需放入 `src/core/`、`src/i18n/`、`src/host/`、`src/ui/` 对应目录即可自动受 `scripts/lint-arch.mjs` 与 `eslint.config.mjs`（`["src/core/**/*.js", "src/i18n/**/*.js"]`）约束，无需再双处维护手工 `LAYERS` 字典。
2. **受限能力唯一出口**：
   - 外部插件探测（`agent-deck` / `nautilus-spiral` / `second-brain-local`）一律只能通过 `src/host/bridges.js`；
   - 4 个生命周期日志（`_dismissed.md` / `_promoted.md` / `_helped.md` / `_retired.md`）文件名引用一律只能在 `src/host/alpha-log.js`；
   - `inboxFolder` 标准化读取（`getInboxDir`）与 `#L` 1-based 行号构建（`itemSrcRef`）一律走 `src/core/item-ref.js`；
   - `poolService.cache` 失效一律走 `invalidateVaultCaches()` 或 `plugin.notify("pool")`。
3. **DOM / CSS / i18n / SVG 守恒**：
   - 零 `innerHTML` / `outerHTML` / `insertAdjacentHTML`、零 `.obsidian` 硬编码、零 `console.log`、零假 `undo: () => false`；
   - `src/i18n/i18n-zh.js` 与 `src/i18n/i18n-en.js` 键集合必须 100% 对称且零未使用键；
   - `styles.css` 在 `/* Cognitive map */` 注释之前与之后分别校验 `--cw-*` 自定义属性闭环，新增样式不得破坏 Obsidian 按钮显式覆写；
   - 不要往 `docs/` 放置未在 `arch.test.mjs` 白名单登记的散落 `.svg` 文件。

---

## 三、第一阶（v1.8 候选）：零新数据、纯 L0/L2 高 ROI 闭环

本阶段**不修改任何磁盘存储格式或设置字段**，全部基于当前已有的 FSRS-6 状态、`revlog`、`tutorCount`、`helped`、`links` 与 `PoolMapView` 完成。

### 3.1 高塔浅基力学透视 & 跨区枢纽广场（Lynch Node）

#### 数据契约与纯 L0 判定（`src/core/pool-topology.js`）
在 `annotateMapTopology(map)` 中为每张 `c` 计算纯派生字段 `c.topology`（不落盘）：
- **高塔浅基（`shallowTower`）**：
  - 判定条件：`!c.draft && !c.burned && (c.record?.s || 0) >= 30 && (c.tutorCount || 0) === 0 && (c.helped || 0) === 0`；
  - 强度分档：`s >= 60` 为 `tier = 2`（强预警），`30 <= s < 60` 为 `tier = 1`（轻预警）；
  - **豁免逻辑**：已标注 `★`（`helped > 0`，已在现实实战验证过）或已光荣毕业（`burned`）的卡片不标为浅基，防止对真正用上的知识误报焦虑。
- **深基矮楼（`deepSeed`）**：
  - 判定条件：`!c.draft && !c.burned && (c.tutorCount || 0) >= 2 && (c.shortTerm || (c.record?.s || 0) < 14)`；
  - 语义：已通过 Tutor 建立理解锚点但记忆仍处短期玻璃期，是未来 2 周最高杠杆的巩固资产。
- **跨区枢纽广场（`isHub`）**：
  - 扫描 `c.links` 命中的 `map.linkIndex` 邻卡时，自动跳过超大容器型双链（`group.length > Math.max(35, Math.round(map.cards.length * 0.025))`），避免年/月/泛概念标签产生虚假全局枢纽；
  - 统计去重跨区大区集合 `hubDistricts`（含自身 `c.district`）、去重跨区邻卡数 `crossNeighbors` 以及实际命中的跨区非泛化双链集合 `crossLinks`；
  - 判定条件：`!c.draft && !c.it?.lang && c.category !== "empty_shell" && c.category !== "fleeting_pseudo" && hubDistricts.size >= 3 && crossNeighbors >= 2 && crossLinks.size >= 2`（排除语言卡、空壳卡与仅有单一重复跨链的假枢纽）。

#### 建筑视觉语法（`pool-map-shapes.js` & `pool-map-overlays.js`）
- **高塔浅基悬空底座**：在 `drawFoundations` 中，当处于 `cv.xray === true`、或 `cv.shallowHighlight === true`（顶部筛选选中 `mapShallowTower`）、或 `c === cv.selected || c === cv.hovered` 时，对 `shallowTower` 卡片在 `z = 0 .. -12` 绘制**浅虚线空心方框**（无实体深蓝桩基填色，`tier = 2` 使用高对比强调色），直觉上暴露「地上摩天楼、地下悬空未打桩」。
- **枢纽广场同心环**：在 `drawPillar` 中，对 `c.topology?.isHub` 卡片在地面 `z = 0.2` 绘制一圈极细的双层同心八角/圆角广场线框（与 `helped` 金环及 `activeWalk` 脉冲环错开半径 `size * 1.32`，互不遮挡）。

#### 交互与筛选流（`pool-map-view.js` & `pool-map-inspector.js`）
- `PoolMapView.updateStats()` 的 `tests` 字典新增 **4 类**拓扑筛选：`mapShallowTower`（高塔浅基）、`mapDeepSeed`（深基矮楼）、`mapHub`（跨区枢纽广场）与 `mapCrystallize`（待结晶街坊），支持在类型下拉框一键滤出并在侧栏「漫步此范围」。
- `renderMapInspector()` 针对不同诊断增加原地入口：
  - 若 `c.topology?.shallowTower`：提示「高稳定度但尚未经反事实追问或现实复用」，提供 **「场景考我」** 按钮（推回侧栏并直接打开 `openCardTutor(..., { scenarioCheck: true })`）与 **「加入 Tutor」**；
  - 若存在跨区飞桥邻卡：提供 **「沿飞桥漫步」**，通过 `applyMapWalkPlan` 将目标卡置顶、跨区邻卡按桥接顺序排成有序漫步队列。

---

### 3.2 第四维时间推杆（Time Scrubber：未来风化 × 历史编年史）

#### 真实数据约束核对
在 `src/host/local-scheduler.js` 第 263 行中，`state.revlog` 每条记录的真实结构为：
`[nowMs, cardId, ease, durMs, ivlDays, prevQueue]`（6 元组，**不含历史 `s` 与 `d` 快照**）。
同时 `state.cards[cardId]` 包含 `added`（首创业务日）、`s`、`d`、`q`、`reps`、`lapses`、`last`、`due`、`ivl`。

#### 纯 L0 双轨推演引擎（`src/core/pool-map-time.js`）
所有模拟均在纯内存快照上计算，**绝对不写 `state.cards` 或触发 `markDirty()`**：
1. **未来风化（`offsetDays > 0`，范围 `+1 .. +30`）**：
   - 令 `simNow = baseNow + offsetDays * DAY_MS`；
   - 直接调用 `pool-audit.js` 的 `aggregateSubRecords(c.records, simNow, c.weights)`；
   - 当 `rec.due <= simNow` 时，FSRS-6 幂律遗忘曲线自然下压 `recall` 与 `solid = height * recall`，露出顶部虚线风化架；
   - 同步输出各 `district` 与全城的 `weatheringCount`（`recall < 0.85` 的活跃卡数），供工具栏一键「加固将风化卡片」。
2. **历史编年史（`offsetDays < 0`，范围 `-90 .. -1`）**：
   - **索引建表**：打开时间推杆时，一次性调用 `buildRevlogIndex(revlog)` 按 `cardId` 归集 `revlog` 切片（只保留 `row[0] <= baseNow`），并记录每张卡最早日志时间戳 `firstLogAt`；
   - **单卡状态重放（`replayCardAt`）**：在 `targetMs = baseNow + offsetDays * DAY_MS` 截断点上，按时间升序调用 `src/core/fsrs.js` 的 `reviewCard(simCard, ease, rowTs, replayOpts)` 重放该卡的所有历史记录（`replayOpts` 关闭 `withFuzz`、复用该卡所属学科 `resolveWeights(subject)`、传入简化无状态 `dayDiff`），得出该时刻的 `(s, d, q, reps, lapses, last, due, ivl)`；
   - **诚实边界（Anki 导入无全量日志 vs. 首次复习前留白）**：当 `replayCardAt` 在 `targetMs` 尚未命中任何日志时：
     - 若 `!existed`（依赖 `rec.added` 或 `c.it.at` 判断卡片在 `targetMs` 尚未创建），则标记为 `hidden: true`（在编年史与 `drawOverlays` / `drawRuler` 中暂不渲染）；
     - 否则比对当前已归集日志总数 `totalLogs`（`row[0] <= nowMs`）与卡片总复习次数 `totalReps`（`missingHistory = totalReps > 0 && totalLogs < totalReps`）：
       - 本地完整记录且尚早于首条复习日志的卡，以 `approximate: false` 诚实退回 `PILLAR_BASE_HEIGHT` 矮桩（不误增缺失基线计数）；
       - 仅当 `missingHistory === true`（典型来自 `importFromAnki()` 的无日志存量卡）才标记 `approximate: true` 并累计 `approximateCount`，**绝不靠倒推或插值编造虚假历史成长曲线**；
   - **历史 Alpha CBD 还原**：接收已解析的 `helpedEntries`，统计 `e.date <= targetIso` 的条目重构历史 `helped` 与 `courtAlpha`，让用户直观看见「CBD 院落是在哪一天亮起来的」。
3. **锚点枚举与按需缓存保证 60fps 拖拽**：
   - `TIME_ANCHORS` 定义 `[-90, -60, -30, -14, -7, 0, 7, 14, 30]`，L2 `attachMapTimeControls` 内部按 `offsetDays` 缓存已计算的快照，整数滑杆拖动经 `requestAnimationFrame` 合帧刷新，`offsetDays !== 0` 时若已打开体检面板则动态刷新其模拟指标（若当前选中卡变为 `hidden` 则自动收起面板）。

#### 非侵入渲染、体检联动与 HUD 布局（`pool-map-canvas.js`、`pool-map-inspector.js` & `pool-map-time-ui.js`）
- **零成本默认态**：在 `PoolMapCanvas` 中新增 `metricOf(c)` 读取 `this.timeState?.cards?.get(c.uid) || c`。当 `offsetDays === 0`（默认态）时 `this.timeState = null`，渲染热路径几乎零额外分支；`renderMapInspector` 在 `simOff !== 0` 时读取 `canvas.metricOf(c)` 并展示 `模拟 +Nd` 徽标（`mapSimTag`）、缺日志时的 `缺日志基线` 提示（`mapApproxTag`）以及模拟 `s` / `recall` / `stage` / `helped` / `burned`；`drawOverlays` 与 `drawRuler` 自动跳过 `metricOf(c)?.hidden` 卡片。
- **双模式降级**：
  - **Local FSRS 模式**：完整支持 `-90d .. +30d` 双向推演；
  - **AnkiConnect 模式**：由于插件本地仅存当前间隔与到期信息而无全量 `revlog`，自动将滑杆限制为 `0 .. +30d` 未来风化预览（标注「仅未来预演」`mapTimeAnkiOnly`）。
- **HUD 栈与紧凑控件布局**：左上角所有提示组件（图例 `legend`、探照灯栏 `empty`、模拟态浮标 `simBanner`、落位预演条 `previewTip`、边界三分区摘要 `cliffBar`）统一放入 `.cw-map-hud-stack` 纵向堆叠防重叠；底部工具栏保留 `clock` 模式按钮，展开后 `.cw-map-timebar` 停靠在工具栏正上方（桌面 `bottom: 76px`，`.is-mobile` 适配 `env(safe-area-inset-bottom)`），提供任意整数天滑杆与 **6 枚常用快捷胶囊**（`-90d` / `-30d` / `-7d` / `今天` / `+7d` / `+30d`），未来风化期动态亮起「加固将风化卡片」一键入队按钮；点击顶部 `simBanner` 可一键回到今天并销毁 `timeState`。

---

### 3.3 候诊审批地图落位预演（Inbox ↔ Map 实时联动）

#### 已落地桥接与落位解析（`resolveDraftPlacement`）
1. **挂载轻量预演负载**：在 `triage-view.js` 与 `harvest-view.js` 选中行时附带 `row._draftPreview`（含 `{ uid, kind: "draft" | "candidate", text, links, projects, key }`）；在 `CardView.select(c)` 中当 `!c?.cwState?.st?.it && c?._draftPreview` 时改派 `{ type: "previewDraft", preview: c._draftPreview }`，切走或离开 `inbox` 时清空预演。
2. **地图两种落位预演态**：
   - **情况 A（已存盘候诊草稿，`mode: "draft"`）**：命中 `byUid` 后直接高亮对应的青蓝虚线脚手架（`cv.selected = exact`）并聚焦镜头，拉出共享 `[[双链]]` 的跨区/同区非草稿飞桥；统计所在街坊非草稿卡数 `courtCount` 与飞桥数 `bridgeCount`；
   - **情况 B（尚未落盘的收割候选，`mode: "ghost"`）**：`resolveDraftPlacement` 按三层顺序匹配 `subjectRules`：① 显式 `links` 命中规则集；② `projects` 同时比对 `r.name` 与 `r.links`；③ 调用 `matchSubjectRuleText(preview.text, subjectRules)` 做纯文本兜底匹配（ASCII 按词边界、CJK 按子串）。匹配到 `courtObj` 时落于其范围内，否则按大区 `districtObj` 或兜底区分布并继承大区正式卡数（`courtCount` 不再误显示 `0`，也不拼出冗余的 `› 日记散落` 或虚高密度警告）；在 `cv.ghostPreview` 绘制呼吸闪烁的青蓝虚线幽灵脚手架及预连跨区飞桥，**不污染 `map.cards` 与 1:1 正式布局**。
3. **落位地形微提示条与互斥清理**：`.cw-map-preview-tip` 挂载在 `.cw-map-hud-stack` 中，展示落位街坊、卡数与跨区飞桥数（仅真实匹配到子街坊且 `courtCount >= 6 && alphaHits === 0` 时附带密度温和提示）；用户在地图上点击任意柱子、点「清除」或打开 `?` 指南时自动清掉 `ghostPreview` 与预览条并关闭打开的 `.cw-map-slot-pop`（按 `Escape` 时亦优先关闭 `.cw-map-slot-pop`）。

---

### 3.4 「街坊空间巡游（Spatial Walk）」起手模式

#### 规则与排序算法（`src/core/pool-topology.js` & `src/core/gamify.js`）
- 在 `src/core/gamify.js` 的 `WALK_STYLES` 枚举新增 `"spatial"`（与 `"standard"` / `"warmup"` / `"archaeology"` / `"minefield"` 并列），`gamify-ui.js` 的 `openWalkStyleMenu` 与 `i18n` 同步补齐双语标签「`街坊巡游 / Spatial Tour`」。
- **核心排序函数 `buildSpatialWalkOrder(items, metaMap, subjectOrder)`**（L0 纯函数）：
  1. **优先级保底**：到期卡（`isDue`）整体仍排在新卡之前，不破坏 FSRS/Anki 到期公平性；
  2. **大区恒常序**：按配置 `subjectOrder`（大区固定象限顺序）分组；
  3. **街坊聚合**：同一大区内按主 `court`（最高频 `[[双链]]` 或专题文件名）聚簇，若卡片间存在共享双链邻接关系则优先连续排布；
  4. **认知阶梯微序**：同一 `court` 内部按认知深度阶梯排列：
     `#ct/term`（rank `0`）→ 无标签（`1`）→ `#ct/contrast`（`2`）→ `#ct/correction`（`3`）→ `#ct/check`（`4`）。
- **扩展 `applyMapWalkPlan`（`src/ui/ui-shared.js`）**：
  - 保留原有 `scope.keys`（`Set`）兼容筛选；新增可选 `scope.orderedKeys`（`string[]`）。当传入 `orderedKeys` 时，按地图指定的空间/飞桥顺序重排匹配出的卡片，支撑「沿飞桥漫步」与「防风化加固巡游」。

---

## 四、第二阶（v1.9 候选）：认知代谢、迁移检验与拓扑反哺

### 4.1 街坊结晶（Crystallization）工作流

#### 触发判定（`detectCrystallizeCourts(map)` in `src/core/pool-topology.js`）
对每个非 `mapLoose` 的 `court` 过滤 `!c.draft && !c.burned && !c.it?.lang`（排除语言卡，且活跃候选 `>= 3` 张），满足以下任一条件即纳入候选：
- **条件 A（低阶碎片堆叠）**：`lowTier`（无 `#ct/*` 或 `#ct/term`）中 `lowActive`（本地 `reps >= 1` 或 `c.legacy`）满足 `((lowTier.length >= 4 && lowActive.length >= 2) || lowTier.length >= 8)`，且该 `court` 内 `#ct/check` 数量 `=== 0`；
- **条件 B（反复踩坑纠偏）**：同一 `court` 内 `#ct/correction` 或带斜撑（`c.braced`）卡片 `>= 3` 张；
- **源卡筛选与排名**：每街坊按 `lapses` 降序 → `reps` 降序 → `at` 降序选出 Top 5 源卡，全图按 `otherBonus`（已配置学科 `+50`，`mapOther` 为 `0`）+ 规模与 `lapses` 降序只返回 **Top 3** 个建议街坊，并同步接入工具栏 `mapCrystallize` 筛选与体检抽屉正文下方的独立 `.cw-map-callout` 提示条，保持克制不喧宾夺主。

#### `_retired.md` 日志标签扩展契约（`src/core/delta-rules.js`）
> [!IMPORTANT]
> **`src/core/delta-rules.js` `buildAlphaProfile()` 已锁定豁免规则**：
> 已使用 `EXEMPT_RETIRE_TAGS = new Set(["merged", "crystallized"])`（`test/delta-rules.test.mjs` 回归锁定），确保 `[crystallized]` 与 `[merged]` 一样**豁免进入 `obsoleteKeys` 与 `obsoleteTopics` 降权**，「旧砖石压缩成高楼」不会反过来惩罚该主题未来的收割得分。

#### 交互闭环（复用多卡合并篮）
1. **地图入口**：在 `PoolMapInspector` 查看该 `court` 内任意卡（或通过顶部类型下拉框 `mapCrystallize` 滤出）时，正文下方以 `.cw-map-callout` 横条展示轻提示，点 **「结晶合并」**：
   - 将 Top 5 源卡（上限 `MERGE_BASKET_MAX = 5`）装入 `CardView._mergeCards`；
   - 标记 `view._mergeRetireTag = "crystallized"` 并打开 `inbox` 页签展开 `renderMergePanel`（自动填入结构化合并模板或调用 BYOK `consolidateWithLlm`）。
2. **退卡与履历保留**：用户勾选「结晶并退场旧碎卡」确认提交后，`inbox-tools.js` 复用现有原子撤销链执行 `uncard` + `logRetiredCard(p, c, { tag: "crystallized", todayIso })`。
3. **建筑履历**：`alpha-log.js` 在读取 `_retired.md` 时顺便按 `[[topic]]` 聚合 `[crystallized]` 计数，新结晶塔在体检抽屉展示一行徽标「`💎 由 N 张早期卡结晶演进`」。

---

### 4.2 跨卡「盲审演练（Red-Team Audit）」

#### 1. 双入口与选包算法（`pickRedTeamBundle` in `src/core/pool-topology.js` & `pickWalkRedTeamCards` in `src/ui/redteam-tutor.js`）
- **双入口直达**：既可从地图体检面板 `PoolMapInspector` 点击 `红队盲审 (N)` 推回侧栏执行（`walk-card.js` 通过 `runPendingMapAction()` 保障即使当前卡片不可排程或已作答也能可靠拉起），也可直接在侧栏刷卡菜单（`showWalkCardMenu`）就地发起（地图未打开时自动回落读取 `poolService.cache` 全库共享 `[[双链]]` 组包，并自动跳过超大容器型双链与语言卡）。
- **选包策略**：第 1 席位为目标卡自身；第 2–3 席位通过 `linkIndex` 找共享双链邻卡 + 同 `court` 邻卡（过滤草稿与空壳卡），按跨区（`+30`）、成熟阶位（`stage >= 2` `+25`）、高杠杆卡型（`#ct/check` `+40` / `#ct/correction` `+34` / `#ct/contrast` `+22`）及 `shallowTower` 系数打分选出 1–2 张；找不到邻卡（`< 2` 张）时自动隐藏入口或回退单卡「场景考我」。

#### 2. 全三引擎统一结算抽屉（`src/host/tutor-llm.js` + `src/ui/redteam-tutor.js`）
- **提示词与引擎路由**：`buildRedTeamSystemPrompt` 构造 `120–220` 字看似合理却潜藏 1–2 处违背核心原则缺陷的实战片段（严禁剧透卡名），先请用户扮演审稿人挑刺再逐条核对；路由时若显式配置 `tutorEngine === "agent-deck"` 且已装 `agent-deck` 则派发后台并加深参与卡 `-Z` 桩基，配置了 BYOK Key / 本机 Ollama 时直连内联 `.cw-redteam-drawer`（`openRedTeamAudit` 打开期间触发 `st.deferredDone = true` 保护抽屉不被作答收尾拆毁），无配置则自动复制结构化 Prompt 至剪贴板。
- **统一逐卡结算面板（`renderRedTeamSettlement`）**：**内置 BYOK、`agent-deck` 与离线剪贴板三种引擎均打开同一套 `.cw-redteam-drawer` 结算界面**，逐张列出参与盲审的卡片并提供 4 项联动动作：点击卡名跳回原文改卡（`openAt`）、记录现实命中 `★`（写入 `_helped.md`）、加深 `↓ +1`（`bumpTutorDepth`）、拉回今日提前复习（`nudgeNoteDue`，仅 Local 模式），以及底部的 **「固化验证飞桥」**。

#### 3. 跨区验证飞桥固化（`fsrs-state.json.bridges`）
- 在 `fsrs-state.json`（及 `mergeState()` in `src/host/local-scheduler.js`）新增可选数组字段 `bridges?: string[]`（默认省略，零膨胀）；
- 每次盲审成功验出缺陷后，将成对卡片规范化键名写入：
  `bridgeId = [k1, k2].sort().join("|")`（去重上限建议 `500` 条，LRU 截断或全保留，`mergeState` 时取并集）；
- `PoolMapOverlays` 绘飞桥时若该对卡片命中 `state.bridges`（在 `PoolMapView` 构建为 `Set` 挂于 `cv.verifiedBridges`），将原本的半透明虚线抛物线升级为 **微亮实线张力桥 + 中点小菱形锚点**。

---

### 4.3 地形拓扑反哺 `delta` 排序、周预算流向与规划空地探照灯（`Map → Delta`）

#### 1. 拓扑画像与排序加权（`src/core/pool-topology.js`、`src/core/delta.js` & `src/host/harvest.js`）
在 `src/core/pool-topology.js` 导出纯函数 `buildMapTopologyProfile(map, { boostLinks = [], tutorTopics = [], spotlights = {}, aiDebtTopics = [], todayIso = "" })`：
- 输出 **5 项**轻量集合：
  - `spotlightTopics`：7 天未过期的手动探照灯主题集合（`+16`，`"spotlight"`）；
  - `debtTopics`：地图识别的认知悬空区（`aiDebtTopics`），或地图未打开时 `harvest.js` 按 `ai >= 5` 且库内暂无对应 `#ct/check` 卡的主题回落归集（`+10`，`"debt"`）；
  - `frontierTopics`：北侧 `map.empty`（有 `boostLinks` 但缺卡）与 `Tutor Queue` 长期未落卡主题（`+10`，`"frontier"`）；
  - `saturatedTopics`：已有 `>= 6` 张成熟卡、近 30 天零 `★` 命中、且尚无结晶的碎片饱和街坊（非 `P0`/非 `/btw`/非 `alphaHits > 0` 时 `-6`，`"saturated"`）；
  - `shallowTopics`：含 `shallowTower` 的主题集合（提示收割阶段应优先推 Tutor 而非继续叠卡）。
- 在 `src/core/delta.js` 的 `rankAndDedupeCandidates(rawItems, opts)` 增加可选参数 `topologyProfile = null`（默认 `null`，确保 `scripts/replay-delta.mjs` 与既有单测 100% 向后兼容），在 `alphaProfile` 打分后叠加 `scoreTopologySignal(cand, topologyProfile)`。

#### 2. 周预算流向拆解（`src/ui/inbox-tools.js`）
在 `renderInboxBudgetBar` 读取 `readDeltaLogRaw(plugin, "promoted")` 中近 7 天的日志条目（`parseDeltaLogEntries` 已经包含 `topic` 与 `tag`），结合当前 `map`（若已缓存）或卡池双链分布统计本周新晋卡片流向，在预算条右侧温和展示一句轻量分布提示（例：`本周 4/7：新开拓 2 · 巩固 1 · 结晶 1`），不加红点或打断审批流。

#### 3. 北侧规划空地升级为「7 天探照灯」（`src/ui/pool-map-time-ui.js` & `src/ui/pool-map-overlays.js`）
1. **双入口联动**：既可在画布直接点击北侧虚线规划空地打开 `openEmptySlotPopover`，也可点击顶部统计指标「缺卡的重点主题」在 `.cw-map-hud-stack` 展开可点击的 `renderEmptySlotBar`（含 `□` / `🔦` 状态同步）；
2. **开启 / 关闭 7 天探照灯**：写入 `plugin.local.spotlights[topicLower] = todayIso`（有效期 7 天，到期自动失效，零磁盘文件）；开启后 `PoolMapCanvas` 将北侧边框点亮为持续青光，且 `PoolMapOverlays` **常驻绘制** `🔦 <topic>` 信标标签（不仅在悬停时显示）；
3. **勘探入队 & 复制提纲**：支持一键调用 `queueTutorItem()` 写入 `Card Inbox/Tutor Queue.md`，或生成主动勘探提问提纲复制到剪贴板。

---

## 五、第三阶（v2.0 候选）：野生命中与「哨塔架构 / 认知悬空区」

### 5.1 野生命中（Wild Hit）正信号探测 & 静默内化（Silent Mastery）

#### 1. 野生命中（Wild Hit）三道高精度防误报门槛（`src/host/ai-boundary.js`）
与现有 `Wild Lapse` 共享 `indexExistingCards()` 索引（`src/core/delta-rules.js`），但两者**严格互斥**（绝不同时把一句话既当复发又当命中）：
1. **门槛一（陈述与验收语境过滤）**：
   - 仅扫描 `Agent Deck/done/*.md` 中命中 `VERIFY_OK_RE` / `PIN_MARK_RE` / `✍️ 答：` 的条目，以及日记中**不含问号 `?？`、不含困惑词（`QUESTION_OR_CONFUSE_RE`）、且不命中 `BELIEF_UPDATE_RE`（`原以为/搞反了`）**的陈述性结论/总结行；
2. **门槛二（高杠杆卡 & 实质无标签知识卡对齐）**：
   - `detectWildHits` 先从本地 FSRS `scheduler.local.subCardsOf(it)` 补齐每张卡的真实 `lapses`（因为主池列表项默认不带 `lapses`）；
   - 高杠杆卡（`#ct/check`、`#ct/correction`、`#ct/contrast` 或 `lapses >= 1`）：满足「共享非泛化 `[[双链]]` 且词元重叠 `>= 2`」或「无共同双链但命中 `findExistingCardMatch` 且重叠词元 `>= 3`」即候选；
   - 未标卡型的实质性非语言知识卡（`!typeTag && !lang && trimLen >= 16`）：仅允许在**共享双链且提高重叠门限**下参与匹配（`st.strong` 时重叠 `>= 2`，一般陈述 `>= 3`，禁用无双链精确回落），而 `#ct/term`（`lapses === 0`）仍严格排除；
3. **门槛三（冷却与忽略抑制）**：
   - 若该卡片在 `_helped.md` 近 `7` 天内已有命中记录，跳过；
   - 若用户在过去 `14` 天内点过「忽略这次命中」（记在 `plugin.local.wildHitMuted` 仅 `localStorage`），跳过。
- **零静默双链接交互**：收割面板顶部渲染最多 `3` 条金色轻量确认条，证据来源与命中卡引用均为可点击的 `.cw-src-link`（支持直接跳转编辑验证），提供「确认 `★`」（走 `logHelpedCard` + 派发 `helped` 地图脉冲，可 `Z` 撤销）与「忽略」两键。

#### 2. 静默内化（Silent Mastery）识别
- 判定条件（纯只读交叉推导）：`scanAiBoundary` 在扫描近 30 天日记时额外收集命中 `QUESTION_OR_CONFUSE_RE` 或 `BELIEF_UPDATE_RE`（且非 `🤖`、非卡片）行的主题进入 `lapseTopics` 并从 `activeTopicHits` 排除；当某张非草稿未毕业卡历史 `lapses >= 2`、当前 `stage >= 3`（`ivl >= 60d`），且核心 `[[双链]]` 处于 `activeTopicHits >= 5` 同时不在 `lapseTopics` 中时判定为静默内化；
- 表现：在 `renderMapInspector()` 卡片体检面板给出一行温和徽标（`mapSilentMasteryTag`），辅助用户理性毕业（Burn）不再需要反复刷的成熟规则。

---

### 5.2 AI 委托活跃度叠加层 × 哨塔架构（Watchtower）与认知悬空区

#### 1. 数据扫描、顶层计数与纯文本归属（`src/host/ai-boundary.js`）
- 复用 `src/host/bridges.js` 的 `getAgentDeckFolders(plugin)` 与 `plugin.poolService.journalDate()`：
  - 只读扫描近 `30` 天内的 `done/*.md` 条目、日记中的 `🤖` 块（复用 `AI_HEAD_RE` 口径）以及 `Agent Deck/记忆/*.md` 活跃 Dream 记录（过滤 `private: true` 与 `status: rejected|superseded`）；
  - `done/*.md` **按顶格任务项（`/^(?:[-*+]|\d+[.)])\s+/`）精确计数 `1` 条任务**，合并其缩进子行（排除 `⏱` 元数据脚标避免被客户端名误匹配）的 `[[双链]]`；
  - 若任务/日记 `🤖` 行无显式 `[[双链]]` 归入已知学科，使用预编译 `subjectRules` 词典（ASCII 词边界、CJK 子串）按正文归类到对应 `byDistrict` 与 `byTopic`，同时保持 `activeTopicHits` 仅计显式 `[[双链]]`；
  - 结果挂 10 分钟内存 TTL 缓存（同 `POOL_TTL_MS`），随 `invalidateAiBoundaryCache` / `invalidateVaultCaches` 刷新；
  - **独立插件保护**：若全库 `aiTotal` 为 `0`（用户未使用 Agent Deck 也没有 `🤖` 记录），地图底部工具栏**自动隐藏「边界（Boundary）」开关**，零多余 UI 噪音。

#### 2. `#ct/check` 第三种建筑构型——验收哨塔（`src/pool-map-shapes.js`）
目前 `pool-map-shapes.js` 已区分 `#ct/contrast`（双子塔）与 `#ct/correction`（错层退台）。本阶段补全 `#ct/check` 的专属几何构型：
- 当 `!hollow && tag === "#ct/check"` 且柱高 `> PILLAR_BASE_HEIGHT` 时：
  - 主柱顶 `z = h` 之上绘出一圈略宽的 **瞭望灯台檐口** + 中心微亮顶冠信标（`2.5px` 高）；
  - 严格复用原卡片占地 `size` 与纯 `S` 标高，与 `burned` 常青冠可和谐叠加。

#### 3. 边界叠加层、三分区判定与双向引导（`src/core/pool-topology.js` + `src/ui/pool-map-canvas.js` + `src/ui/pool-map-time-ui.js`）
当用户开启工具栏 **「边界（Boundary）」** 模式时，对每个街区计算战略分区（按判定优先级 `cliff` > `watchtower` > `sovereign` > `neutral`，并在地图名牌追加 `⚠` / `🗼×N` / `🛡` 轻标识）：

| 战略分区 | 判定阈值（默认） | 地形视觉语法 | 交互与可执行动作 |
|---|---|---|---|
| **认知悬空区（`cliff`）** | `aiDensity >= 5` 且（`watchtowers === 0` 或 `strongWatchtowers === 0 && solidWatchtowers === 0`，其中 `strong` 要求 `stage >= 2 \|\| tutorCount >= 1`，`solid` 要求 `!shortTerm`） | 地面铺温和**琥珀暖雾虚线边界** + 名牌 `⚠`（**严禁使用刺眼红警**） | 顶部 `.cw-map-cliff-bar` 常驻汇总并列出悬空街区按钮；**无论点击 `.cw-map-cliff-bar` 按钮还是点击画布 `◇` 悬空名牌**，均飞入特写并打开 `openCliffWatchtowerPopover`（自动开启 7 天探照灯 + 预填 `#ct/check` 草稿或入 Tutor 队列） |
| **外包哨塔区（`watchtower`）** | `aiDensity >= 5` 且 `watchtowers >= 2 && strongWatchtowers >= 1` | 地坪边缘绘青蓝高亮边界框（`lineWidth = 1.5`），名牌带 `🗼×N` | 保持「少而精」的哨塔巡检，不盲目扩建碎卡 |
| **核心主权区（`sovereign`）** | `(active >= 3) && (helpedHits > 0 \|\| tutored >= 2)` | 保持深蓝/CBD 亮院落与主权边线（`lineWidth = 1.1`），名牌带 `🛡` | 正常刷卡、街坊结晶、盲审加固 |
| **中性背景区（`neutral`）** | 不满足以上三项的低活跃或少委托街区 | 边界模式下地坪 `baseAlpha = 0.28`、轮廓 `0.42` 自动压暗降噪 | 视觉退居背景，突出主权、哨塔与悬空三类边界 |

> 右下角 `?` 折叠指南（`mapGuideBlocksB` / `mapGuideUseB`）同步补充了 `#ct/check` 哨塔檐口、浅基虚线框、时间推杆与边界三分区的用户可读说明。

---

## 六、数据结构变更总表与存储隔离矩阵

本方案严格保证 **零新增磁盘文件、零改动 Markdown 笔记契约、零变更 `cw:snap` v1 手机同步协议**：

| 存储位置 | 当前结构 / 用途 | 本方案新增 / 扩展字段 | 阶段 | 同步与回退安全性 |
|---|---|---|---|---|
| `fsrs-state.json` | `LocalScheduler` 持久化（`cards`、`byDay`、`revlog`、`tutor`） | 可选 `bridges?: string[]`（规范化有序对 `"k1|k2"`） | Stage 2 | `mergeState()` 取去重并集；`anki` 模式零写入；老版本忽略未知字段 |
| `plugin.local`（`localStorage`） | 设备本地偏好（`walkStyle`、`playMode`、`dayPlay`） | `walkStyle: "spatial"`；`spotlights: Record<topic, iso>`（7 天 TTL）；`wildHitMuted: Record<key, iso>`（14 天 TTL） | Stage 1–3 | 仅本机生效，零磁盘合并冲突 |
| `Card Inbox/_retired.md` | `_retired` 生命周期日志（`[obsolete]` / `[merged]`） | 新增 `[crystallized]` 标签 | Stage 2 | 严格遵循 `formatDeltaLogLine`；`buildAlphaProfile` 豁免降权 |
| `Card Inbox/_helped.md` | 现实命中日志 | 仅扩展写入来源（Wild Hit 人工确认 + Red-Team 逐卡确认） | Stage 2–3 | 行格式零变化，完全复用 `alpha-log.js` |
| `data.json`（`settings`） | 插件设置 | **零新增必填设置项**（所有边界阈值与探照灯自动激活/隐藏） | 全阶段 | 100% 向后兼容 |
| Markdown 笔记正文 & `cw:snap` | 卡片正文与手机端 Redis 快照 | **零变更** | 全阶段 | 现有脚本 `vault-flashcard` 与手机同步无感兼容 |

---

## 七、分阶段实施计划与自动化验证门禁

### 7.1 分阶段里程碑与必补测试

| 阶段 | 包含特性 | 涉及核心文件 | 状态与验证 |
|---|---|---|---|
| **Stage 1** | 520 行预算微调 + 高塔浅基 & 枢纽广场 + 第四维时间推杆 + 候诊地图落位预演 + `spatial` 街坊巡游 | `pool-topology.js`、`pool-map-time.js`、`pool-map-time-ui.js`、`pool-map-shapes.js`、`pool-map-overlays.js`、`pool-map-canvas.js`、`pool-map-view.js`、`pool-map-inspector.js`、`gamify.js`、`gamify-ui.js`、`ui-shared.js`、`triage-view.js`、`harvest-view.js`、`view.js` | **已落地**：`test/pool-topology.test.mjs`、`test/pool-map-time.test.mjs`、`test/pool-map.test.mjs` 全过 |
| **Stage 2** | 街坊结晶（+ `[crystallized]` 豁免）+ 跨卡盲审演练 + 验证飞桥 `bridges[]` + `Map → Delta` 拓扑反哺排序 + 周预算流向 + 北侧 7 天探照灯 | `pool-topology.js`、`delta-rules.js`、`delta.js`、`harvest.js`、`redteam-tutor.js`、`tutor-llm.js`、`local-scheduler.js`、`inbox-tools.js`、`pool-map-time-ui.js`、`pool-map-overlays.js` | **已落地**：`test/redteam-tutor.test.mjs`、`test/delta-rules.test.mjs`、`test/delta.test.mjs`、`test/local-scheduler.test.mjs` 全过 |
| **Stage 3** | 野生命中（Wild Hit）确认流 + 静默内化提示 + `ai-boundary.js` AI 密度扫描 + `#ct/check` 哨塔几何 + 边界三分区与悬空区引导 | `ai-boundary.js`、`pool-map-shapes.js`、`pool-topology.js`、`pool-map-canvas.js`、`pool-map-time-ui.js`、`harvest-view.js`、`pool-map-inspector.js`、`state-sync.js` | **已落地**：`test/ai-boundary.test.mjs`、`test/e2e-delta-loop.test.mjs`、`test/pool-map.test.mjs` 全过 |

### 7.2 每次合入必跑门禁
```bash
npm run check                                                   # ESLint + lint-arch + 280+ 项 node:test + esbuild + node --check main.js
oxlint src test scripts esbuild.config.mjs eslint.config.mjs    # 零警告、零报错
python3 ~/claude/obsidian-plugins/redact.py . --check           # 零个人路径 / 隐私词泄露
node scripts/replay-delta.mjs --vault <vault-dir> --days 7 --json      # 离线回放验证规则改动无回归
npm run build:sync && obsidian vault=<vault> dev:errors         # 实库热重载后零控制台报错
```

---

## 八、显式非目标与风险防线

1. **绝不在缺日志的卡片上伪造历史**：Anki 导入卡若无 `revlog` 轨迹，时间推杆诚实显示「历史基线缺省 / 未建卡」，不用指数倒推欺骗用户。
2. **绝不静默篡改正向效用日志**：Wild Hit 最多在收割面板呈现 3 条人工确认项，绝不自动写入 `_helped.md`；任何结晶、合并、退卡、改卡必须保留多步可逆 `undo`。
3. **绝不引入焦虑型视觉污染**：认知悬空区与高塔浅基禁止使用刺眼红色、感叹号弹窗或倒计时催促，统一沿用蓝/琥珀建筑线框语义。
4. **绝不破坏下游脚本契约**：`delta.js` 新增的 `topologyProfile` 参数默认 `null`，保证 `daily-delta/scripts/prefilter.mjs --card-walk` 与 `scripts/replay-delta.mjs` 离线调用零破坏。
5. **绝不强依赖外部生态**：不装 `agent-deck`、不填 BYOK Key、关闭 `inboxFolder` 或运行在手机端时，整个插件依然作为纯离线 FSRS-6 刷卡器与 2.5D 认知地图流畅工作。
