# Cognitive Map 卡片库 2.5D 认知地图架构与可视化规范

> **状态**：**2.5D 认知地图建筑沙盘及双向飞轮（Stage 1–3）已全量落地**（56 个 `src/*.js` 模块，通过架构门禁、198 项自动化单测与 Obsidian 实机测试）；第 5 节「跨页稳健主键 `u:#blockId` 自动迁移」为后续规划；四维力学透视、时间推杆、候诊落位预演、街坊结晶与哨塔架构详规见 [cognitive-flywheel-spec.md](./cognitive-flywheel-spec.md)。
>
> **适用范围**：卡片池 2.5D 全景认知地图（Pool Panorama Map）、`[[wikilink]]` 概念本体聚类与跨笔记稳健排程主键升级  
> **架构约束**：严格遵守 [CLAUDE.md](../CLAUDE.md) 四层单向依赖 DAG（`L0 → L1 → L2 → L3`）、单文件 `<= 520` 行硬上限、零 Node/Electron API（兼容 Obsidian Desktop 与 iOS/Android 移动端）、无 `innerHTML` 与 `.obsidian` 硬编码，以及 `STR.zh` / `STR.en` 双语键 100% 对称且零冗余。

---

## 1. 设计背景与真实卡池痛点

在典型的双链大纲笔记工作流中，用户的间隔重复卡片（`#card` 无序列表块或 `==挖空==`）往往随手写于日常日记、对话整理与读书随笔之中，带来四个典型结构痛点：

1. **所在笔记页面只是临时容器，`[[双链概念]]` 才是核心主题**：同一篇日记可能混杂英语表达、量化金融与 Git 命令；按文件夹或所在 `.md` 页面分组会彻底扭曲知识拓扑。
2. **存量卡池往往高度失衡，急需诚实的「全景体检」**：
   - 大量历史卡片尚未进入本地 FSRS 复习（`reps = 0, S = 0`），或仍以未导入的旧版 Anki `<!-- nid:... -->` 形式平铺；
   - 大量散落卡漏标 `[[双链]]`，无法归入学科、也吃不到 `boostLinks` 优先抽卡权重；
   - 早期误把 `#card` 当普通高亮使用，混入日常待办、无子项空壳卡或极简题干，稀释复习信噪比；
   - 设置的重点主题（`boostLinks`）可能长期零存量卡，导致优先级策略空转。
3. **跨笔记剪切迁移卡片会导致进度断联（第 5 节待升级）**：现有 `localScheduler.noteKey(it)` 将 `file.path` 拼入主键 `b:${file.path}#${blockId}`，移动卡片到专题笔记后原状态会断联；同时全库可能存在多处重复的 `^block-id`，需要先在地图中检测与就地重排。

---

## 2. 核心设计原则（建筑学 × 认知科学）

### 2.1 单刷卡控制台架构（Plan A Live Sync）
- **职责单一，零重复造轮子**：右侧栏 `CardView` 是**唯一**的刷卡控制台，地图面板 **不** 重复嵌入第二套完整刷卡界面；主工作区全景地图（`PoolMapView`）专注于全局空间态势、实时动画同步与就地体检修缮。
- **双向实时同步**：
  - **侧栏 → 地图**：`onWalkEvent` 实时响应 `select`（高亮、仅在**揭开后**显式预测标高）、`hint`（悬停评分预览预浇筑虚线环）、`answer`（按多子卡重聚合并触发无惩罚脉冲 `grow` / `checkin` / `milestone` / `rescue`）、`burn`（戴冠常青碑脉冲）、`helped`（金星 `★` 光环爆发）、`tutor`（向下深挖 `-Z` 地下桩基脉冲）、`goalMet`（今日漫步足迹光波）及 `playMode`（诚实心流线发光）。
  - **地图 → 侧栏**：点选地图内范围（区域 / 体检分类 / 搜索）可一键「在侧栏漫步此范围」（`walkFromMap({ scope })`）；点击单卡或待审草稿也可一键推回侧栏跳转定位。

### 2.2 空间意象与真实标高（Kevin Lynch × Edward Tufte）
- **凯文·林奇《城市意象》（*The Image of the City*）五要素映射**：
  - **大区（Districts）与空间恒常性（Spatial Constancy）**：按设置里配置的 `subjects` 固定顺序执行 Squarified Treemap 切分（`districtSort`），随后才是其他专题路径、未归类概念与日记散落，保证每个学科长期锚定在固定象限，不因数量增减漂移象限，沉淀为可用空间方位检索的个人记忆宫殿；
  - **街区名牌与地标尖塔解耦（Landmarks）**：大区名牌 `◇` 稳定立于各街区**几何质心**，该区最高活跃柱头顶独立立起纯几何 **地标尖塔 `◆`**，职责分离，不因最高柱落点偏角落而拖歪整区名牌；
  - **边界与待建空地（Edges）**：街区内外留出透视巷道（`courts` 院落 + `alley` 留白），北侧边缘悬停/点击可交互的虚线方格呈现缺失的 `boostLinks` 重点主题地块；
  - **路径与节点（Paths & Nodes）**：由当日 `revlog` 自动恢复漫步足迹（街面底投影线 + 屋顶实线串联），选卡/查卡时自动向跨区/跨街坊共享同一 `[[双链]]` 的卡片拉出三维抛物线张力飞桥。
- **爱德华·塔夫特（Edward Tufte）真实标高基准与防剧透**：
  - **纯稳定度 $S$ 对齐标高尺**：移除早先混入 `reps` 导致的刻度错位，柱高严格单调映射 FSRS-6 稳定度 $S$，与左侧 `0d / 1d / 7d / 30d / 180d` 刻度实现 1:1 对应；
  - **1:1 数量守恒**：1 张卡（含待审草稿）= 1 块独立占地；
  - **防剧透预测轨**：在右侧卡片未点「揭开」前严禁剧透 `1–4` 档预测结果；揭开后左侧标高尺才绘出圆角预测胶囊（`1 重来` / `2 困难` / `3 良好` / `4 简单` + 精确天数或学习步 `<1d`），支持悬停与点击预览柱顶虚线框。

### 2.3 FSRS-6 DSR 几何、FSRS-7 启发式材质与正交认知维度

| 建筑体块维度 | 绑定数据源 | 物理 / 认知语义 | 实现关系与代码口径 |
| :--- | :--- | :--- | :--- |
| **封顶总高度 $Z$** | FSRS-6 **稳定度 $S$** | 在 $R=90\%$ 阈值下可维持天数 | 未刷 `3.4 px`；开刷后 $Z = \min\!\left(74,\; 6 + 66\cdot\frac{\log_2(1+S)}{\log_2(366)}\right)$ |
| **多子卡聚合策略** | `aggregateSubRecords` | 兼顾主体掌握度与木桶短板预警 | 多挖空/双面卡按**中位 $S$ 与间隔**定高，**最弱子卡 $R$** 触发风化，**最高 $D$ 与累计 `lapses`** 决定斜撑，全部挂起才算常青毕业 |
| **实心核 vs. 上部虚框** | FSRS-6 **可提取性 $R(\Delta t, S)$** | 到期后当前时刻仍可回想的概率 | 按 $R = \left(1 + F\cdot\frac{\Delta t}{S}\right)^{-w_{20}}$：仅在 `due <= now` 且 $R < 90\%$ 时顶部剥落（`[0.70, 0.90)` 冰蓝黄金修缮窗，`< 0.70` 退灰） |
| **短期玻璃 vs. 长期钢混** | **巩固阶段**（`shortTerm`） | 借鉴 FSRS-7 长期/短期稳定度区分（保持本地 FSRS-6 引擎兼容） | 当 $S < 7\text{d}$ 或 `reps <= 2` 时呈**半透冰蓝玻璃幕墙 + 楼层肋线**；越过门槛固化为**普鲁士深钴蓝实心主楼**；`burned` 戴银白纪念冠 |
| **斜撑 + 3D 阶梯基座** | **难度 $D \ge 7.1$** 或 `lapses >= 1` | 卡片认知阻力与遗忘重建荷载 | 底部加装 `2.4 px` 3D 阶梯承重底座 + 立面十字抗震斜撑（`braced`） |
| **认知卡型与语义地貌** | `#ct/contrast`、`#ct/correction`、`#ct/check`、浅基/枢纽 | 辨析、纠偏与验收哨塔几何语义 | `#ct/contrast` 绘并列双子塔；`#ct/correction` 绘中段 `0.52h` 退台错层；`#ct/check` 顶配瞭望灯台檐口 + 信标；高塔浅基绘地下空心虚线方框；跨区枢纽绘地面双层同心环（详规见 [cognitive-flywheel-spec.md](./cognitive-flywheel-spec.md)） |
| **地下桩基 `-Z` 深度** | **Socratic Tutor 追问轮次** | 区别「只靠刷卡」与「苏格拉底深挖理解」 | 随实质追问逐轮加深：$d = \min\!\left(46,\; 5 + 11\cdot\log_2(1+n)\right)$；持久化于 `fsrs-state.json.tutor`；配合磨砂玻璃地面、局部悬停透视线框、`↓1/↓3/↓6` 标尺与「透视」开关 |
| **虚线脚手架与 Alpha CBD** | `Inbox` 待审、`★` 命中、退卡更新 | 从待审萌芽到现实复用闭环 | 候诊室草稿在目标街区以青蓝虚线脚手架占位（`alphaBoost` 标星）；`_helped.md` 赋底层亮院落（CBD）+ 光环 + 塔顶 `★`；开启「活力」压暗休眠地坪、网格与零活荒地 |

---

## 3. 实机形态、九类体检与核心交互

### 3.1 实机全景与关键模式截图

| 实机全景 | 跟随特写 + 侧栏联动 | 熄灯活力 + `?` 折叠指南 | 原地体检与修缮抽屉 |
| :---: | :---: | :---: | :---: |
| ![认知地图实机全景](./cognitive-map-overview.png) | ![跟随特写与揭开预测同步](./cognitive-map-follow-review.png) | ![熄灯活力视图与可折叠指南](./cognitive-map-vitality-guide.png) | ![原地防剧透体检与修缮](./cognitive-map-inspector.png) |

### 3.2 建筑空间概念图谱

![从均质高度网格演进为建筑学认知空间沙盘](./cognitive-map-architecture.svg)
![单根记忆立柱的 FSRS-6 DSR 三元组建筑几何解剖](./cognitive-map-dsr-anatomy.svg)
![记忆立柱对数标高压缩曲线与冷黑双色成熟度阶位](./cognitive-map-pillar-tiers.svg)
![记忆立柱 DSR 四态动力学演化与 1/2/3/4 四档评分预浇筑标高尺](./cognitive-map-pillar-dynamics.svg)

### 3.3 九类结构体检分类（`pool-audit.js` 纯函数零 LLM 开销）

| 分类枚举（`categories`） | 判定条件 | 几何与视觉表现 | 用户侧说明（`i18n.js`） |
| :--- | :--- | :--- | :--- |
| `inbox_draft` | `c.draft`（来自 `pool.inbox`） | 青蓝虚线三维脚手架（高 Alpha 域带 `★`） | **待审草稿**（点开原地「收进 / 跳过 / 查看详情」） |
| `active_fsrs` | 聚合后 `height > 3.4`（$S > 0$ 且 `reps > 0`） | 短期冰蓝玻璃幕墙 → 长期深钴蓝钢混 → 常青纪念冠 | **正在复习** |
| `overgrown_or_dupid` | 无挖空正文 `> 240` 字，或跨文件重复 `^block-id` | 带 3D 底座；重号卡片间绘碳黑虚线跨区连线 | **长卡或编号重复**（支持一键重排 `^q-xxxx` / 入 Tutor） |
| `anki_legacy` | 本地无进度，但含 `<!-- nid:... -->` 或 Anki 映射 | 冷岩灰平顶桩 | **旧版 Anki 卡**（图例/体检框一键导入 Anki 进度） |
| `empty_shell` | 有 `[[双链]]`、单行无挖空且去标签后字数 `< 4` | 碳黑描边空心顶面 | **仅有标题**（支持一键移除 `#card`） |
| `elliptical_stem` | 有子列表、首行 `< 7` 字且无自身 `[[双链]]` | 石墨灰桩 | **提问简略**（支持加入 Tutor 队列） |
| `outline_ready` | 有 `[[双链]]`、问答/挖空清晰且待首次复习 | 冰蓝浅阶矮桩 | **待首次复习** |
| `fleeting_pseudo` | 无双链、单行无问号/分隔符且命中待办或感慨规则 | 碳黑空心顶面 | **疑似待办或感慨**（支持一键移除 `#card`） |
| `unanchored_knowledge` | 其余缺 `[[双链]]` 的知识卡片 | 深石墨实心桩 | **缺少双链的知识卡** |

### 3.4 交互控制矩阵
- **视角操控**：拖动旋转（绕地面可移轴 `pivot` 做刚体投影补偿，零跳变），滚轮/双指缩放，`Shift + 拖动` 平移，双击或 `Alt/Option + 点击` 设新旋转轴，一键重置全景或居中定位。
- **区域导航与「跟随」特写**：点击 `◇` 街区名牌飞入 1:200 近景并同步顶部筛选与「在侧栏漫步此范围」；下拉栏内置 **「仅看已归类学科（`__subjects__`）」** 一键略过散落荒地并框选学科边界；工具栏 **「跟随（`follow`）」** 会在侧栏切卡或 Tutor 深挖时自动推进至 `zoom ≈ 3.4` 特写（`animateTo` 实时读取容器宽高），手动拖拽/滚轮时自动暂停跟随。
- **底部栏模式与 `?` 折叠指南**：右下角工具栏抬高至 `bottom: 34px` 避让 Obsidian 浮动状态栏，提供带文字的 **「活力 / 透视 / 跟随」** 开关，末尾 **`?` 指南按钮**打开 `renderMapGuide` 折叠抽屉（`<details>` / `<summary>`，默认仅展开「建筑体块含义」与「基本用法」，其余「调度算法」「演化成记忆宫殿」「参考思想」折叠收起，底部直达 [GitHub Wiki](https://github.com/MatsuriMW/cognitive-map/wiki)）。

---

## 4. 双语交互词条约定（`src/i18n.js`）

所有地图、体检分类、修缮动作、标尺标签与 `?` 指南文案均维护于 `L0` 层 `src/i18n.js` 的 `STR.zh` 与 `STR.en`（当前通过 `test/arch.test.mjs` 强制校验双语键集合全等且零未使用键，涉及键名前缀包括 `mapTitle` / `mapOpen` / `mapCount` / `mapHelp` / `mapCurated` / `mapAlphaShort` / `mapXrayShort` / `mapFollow*` / `mapEmptySlot` / `mapGuide*` / `mapDraft*` / `mapImportAnki` / `mapFixDup` / `mapAssignSubj` 等）。

---

## 5. 后续规划：跨页稳健排程主键（Page-Independent `noteKey`）

目前重号探测与安全重排 `^q-xxxx` 前置安全网已实装；跨页移动防丢进度的 `noteKey(it)` 升级保留为下一阶段独立改造：
1. 在 `pool.walk()` 扫描阶段统计全库 `blockIdFreq`。
2. 当 `blockIdFreq.get(blockId) === 1` 时，将排程主键从 `b:${file.path}#${blockId}:${idx}` 升级为路径无关的 `u:#${blockId}:${idx}`。
3. 读取 `fsrs-state.json` 时优先查找 `u:#...`，未命中则平滑回退并迁移旧 `b:*#${blockId}` 记录；重号或无块 ID 卡片继续沿用含路径兜底键并在作答时生成唯一 `^q-xxxx`。

---

## 6. 已落地模块分解与四层架构合规清单

全库共 **56 个 `src/*.js` 模块**（合计 **15,084 行**），认知地图核心与关键联动文件如下，全部单文件 `<= 520` 行：

| 模块文件 | 层级 | 当前行数 | 职责与实现要点 |
| :--- | :--- | :--- | :--- |
| `src/pool-audit.js` | **L0** | `280` | `pillarHeight`（纯 $S$）、`tutorFoundationDepth`、`aggregateSubRecords`（中位 $S$ / 最弱 $R$ / 最大 $D$）、9 类体检判定、固定 `subjectOrder` 空间恒常 Squarified Treemap、纯修缮辅助函数 |
| `src/pool-topology.js` | **L0** | `449` | 力学诊断（高塔浅基 / 深基矮楼 / 跨区枢纽）、`spatial` 巡游、候诊落位预演、街坊结晶探测、盲审选包、拓扑画像反哺与边界三分区（详规见 [cognitive-flywheel-spec.md](./cognitive-flywheel-spec.md)） |
| `src/pool-map-time.js` | **L0** | `200` | 第四维未来风化推演与基于 `revlog` 的历史编年史重放、诚实基线边界与 Alpha CBD 历史回放 |
| `src/ai-boundary.js` | **L1** | `349` | 近 30 天 AI 委托活跃度扫描（10 分钟缓存）、Wild Hit 正信号探测与日记困惑主题归集 |
| `src/pool-map-shapes.js` | **L2** | `211` | 地下 `-Z` 棱柱桩基 + 浅基虚线框、`Inbox` 虚线施工架/幽灵预演、`#ct/check` 验收哨塔檐口、枢纽同心环、短期玻璃 vs 长期钢混、`burned` 纪念碑、`#ct/contrast` 双子塔、`#ct/correction` 退台、3D 阶梯基座 + 斜撑与风化虚框 |
| `src/pool-map-canvas.js` | **L2** | `445` | 33° 透视相机、统一平滑飞行 `animateTo`（`focusDistrict` / `focusBounds` / `focusCardClose`）、拖拽暂停跟随、`metricOf(c)` 时间状态委托、边界模式地坪叠加与北侧探照灯绘制 |
| `src/pool-map-overlays.js` | **L2** | `385` | 无惩罚脉冲绘制、跨区双链飞桥 & 验证实线飞桥、漫步足迹与流光连击、居中 `◇` 名牌（含边界标识）与独立 `◆` 尖塔、悬停 X 光框、左右双轨标尺与北侧 `🔦` 探照灯常驻标 |
| `src/pool-map-inspector.js` | **L2** | `347` | `summarizeMapPool`、`runImportAnki`、时间模拟感知的防剧透体检面板（含正式卡修缮、结晶横条、跨卡盲审入口与草稿操作），以及 `?` 可折叠 `renderMapGuide` |
| `src/pool-map-time-ui.js` | **L2** | `360` | 时间推杆 `.cw-map-timebar`、模拟回退浮标、候诊落位预演条、北侧探照灯栏与边界悬空区「立第 1 座验收哨塔」浮层 |
| `src/pool-map-view.js` | **L2** | `510` | `PoolMapView` 全宽舞台控制器、`__subjects__` / 4 类拓扑筛选、`hudStackEl`、与 `CardView` 的 `onWalkEvent` / `previewDraft` 双向同步及 `Esc` 分层关闭 |
| 关键联动模块 | L0–L3 | 均 `<= 475` | `src/alpha-log.js` (`264`)、`src/local-scheduler.js` (`475`)、`src/redteam-tutor.js` (`238`)、`src/ui-shared.js` (`381`)、`src/walk-card.js` (`461`)、`src/view.js` (`461`)、`src/tutor-chat.js` (`424`)、`src/inbox-tools.js` (`419`)、`src/triage-view.js` (`358`)、`src/harvest-view.js` (`460`)、`src/main.js` (`411`)、`src/i18n*.js` (`26`/`253`/`253`) |

---

## 7. 性能、质量门禁与阶段状态

- **自动化全量门禁**：`npm run check`（ESLint 0 报错 + 198 项 Node 单测 + `esbuild` + `node --check main.js`）+ `oxlint src test scripts esbuild.config.mjs eslint.config.mjs`（92 文件 0 告警、0 报错）+ `redact.py --check`（0 隐私泄露）。
- **千卡级性能与移动端**：`isFrontQuad` 背面剔除 + `requestAnimationFrame` 按需重绘 + 双指捏合缩放与 `@container` 响应式布局。

### 实施清单
- [x] **阶段一（L0 体检引擎与空间恒常 Treemap + 纯修缮函数）**：`src/pool-audit.js` 与 `test/pool-audit.test.mjs` 全量验证通过。
- [x] **阶段二（2.5D 认知舞台、单一刷卡控制台与 FSRS-6 DSR 几何映射）**：`pool-map-canvas.js`、`pool-map-shapes.js`、`pool-map-overlays.js`、`pool-map-view.js` 全量上线并同步 `CardView`。
- [x] **阶段三（建筑学 × 认知科学深度打磨：Tutor `-Z` 桩基、Inbox 脚手架、Alpha CBD 活力、跟随特写、纯 $S$ 标尺校准、多子卡木桶聚合与可折叠 `?` 指南）**：全量上线并通过 `test/pool-map.test.mjs` 与 Obsidian 桌面实机截图验看。
- [x] **双向飞轮 Stage 1–3（四维力学与时间推杆、候诊落位预演、街坊结晶、验证飞桥、`#ct/check` 验收哨塔与三分区边界）**：完整落地并经 198 项单测与实库验证（详规见 [cognitive-flywheel-spec.md](./cognitive-flywheel-spec.md)）。
- [ ] **后续阶段（跨页稳健主键 `u:#blockId` 自动迁移）**：保持第 5 节方案待后续独立版本排期。
