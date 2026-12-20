# dsh-practice-hub

DSH 的学习中心面板。侧栏的「学习中心」入口统一展示 5 个并行页签：**算法训练 / CUDA 算子 / 数学 / 系统设计 / 进度**。

- 算法训练（合并原学习路线与 12 个月计划）：
  - 仅保留洛谷题库（18,352 题）；已剔除 AcWing / POJ
  - 全部洛谷题目完成分类：22 个算法主题 + 未分类（仅来源标签的题目），页面展示分类覆盖情况
  - **主题先修路线**：7 个阶段、22 个算法主题 + 未分类，每个主题声明前置主题（如 语言入门 → 基础算法 → 线性数据结构 → 搜索 → 图论/树/DP/数学 → 进阶专题）；未满足前置的主题显示锁定与「先学」列表
  - **今日计划**：按当前路线重点、前置解锁状态、每日题量/时长目标生成「做哪个 topic 的几道题」，给出具体题号列表（可点击直接打开题目），并列出到期复习与「今天为什么这样安排」
  - **未来 7 天计划**：滚动生成每天 topic 与题数，自动避开已做/已安排题目
  - **12 个月主题进度**：2026-12 到 2027-11 每月主题及完成度
  - **动态调整**：计划每次读取都根据最新做题进度、学习档案（提问次数/掌握度/代码质量/用时/复习）重新计算；每日题量参考 AI 教练建议；在主题提问多且掌握度低时会减少新题、加入复盘；AI 教练计划在数据指纹变化后自动重新评估（2 分钟节流），并给出每日/每周/每月调整
  - 下方保留核心题单路线（8 阶段）与「全部题目」搜索/分页视图
  - 点击题目自动打开右侧写代码编辑器（无需再点「写代码」）；打开编辑器时题面与学习档案仍保持左右并排，不把 AI 教练挤到下方
  - 打开编辑器时左侧计划列收起为边缘悬浮的竖向「计划」小标签（不占整列），点击以覆盖式抽屉（420px）展开，不挤压题面/教练/编辑器列；关闭编辑器后恢复普通左栏
  - AI 教练的两个输入框（提问、笔记）自适应宽度并按内容自动增高（最高 220px 后内部滚动）
  - 点「写代码」/自动打开的 CodeMirror 编辑器支持 C++ 语法高亮、CodeMirror 基础代码补全、AI 代码评审、保存、运行测试、准备提交
  - 前端 API 响应缓存 2 分钟（localStorage + 内存）、后端 GET 响应与内部计划/状态/页面/代码计算缓存 60 秒；写操作（保存、做题、笔记、复习、提问等）自动失效，顶部「刷新」强制绕过缓存
- CUDA 算子：阶段路线、题库列表、题面详情（通过 `pro5000` 远程读取）
  - 点「写代码」直接在面板内写 CUDA 源码，保存后远程编译测试，并可切换完成状态
- 数学（证明只是开始，原「数学证明」改名并扩充）：5 个模块、39 节、210 个学习点、100 道练习
  - **数学证明与思维**（14 节 / 80 学习点）：Book of Proof + MIT 6.042J（集合/逻辑/计数 → 直接/逆否/反证 → 归纳/关系/函数/基数）
  - **微积分**（6 节 / 35 学习点）：MIT 18.01/18.02 + OpenStax（极限/导数/积分/级数/多元微分/矢量微积分）
  - **线性代数**（7 节 / 35 学习点）：MIT 18.06 + Axler + 3Blue1Brown（向量空间/矩阵/四子空间/正交/特征/SVD/抽象算子）
  - **概率统计**（7 节 / 35 学习点）：Harvard Stat 110 + MIT 18.05 + ISLR（概率公理/随机变量/分布/大数定律与 CLT/推断/贝叶斯/回归）
  - **进阶与应用数学**（5 节 / 25 学习点）：实分析、凸优化（Boyd）、信息论与概率模型、谱方法、综合建模
  - 每个模块/小节都声明先修，页面提供按先修关系分层的「学习路径图」与逐步解锁状态；每节列出学习点、材料来源与自测题
  - 每个学习点可点击「待学 / 已学」切换进度（写回 `plan.json` 并记录到 `log.jsonl`）
- 系统设计：10 个模块、41 节、214 个学习点、95 道练习，按依赖图从基础推进到专家
  - 模块：设计基础 → 网络与接入 / 数据库与存储 / 操作系统 → 缓存 / 消息与异步 → 分布式与共识 → 可靠性、可观测性与安全 → 架构模式与案例（短链/Feed/IM/支付/AI 推理服务）→ AI Infra 推理系统
  - 课程设计参考：DDIA、System Design Primer、SDFC、OSTEP、MIT 6.5840、CMU 15-445、Stanford CS144、Google SRE、AOSA、Computer Networks: A Systems Approach
  - 每个模块/小节都声明先修并带参考链接；每个学习点可点击切换进度（`/system-design/toggle`），今日计划与 AI 教练会按先修关系安排下一节
- 学习档案与 AI 教练（算法 / CUDA 算子 / 数学 / 系统设计共用）：
  - 每次打开题目或小节自动累计学习时长；可手动/自动记录状态、掌握度（0–5）、代码质量（0–5）、笔记与下次复习日期
  - 「问 AI 教练」：预置提示或自由提问，AI 给启发式引导，并根据提问深度判断基础、建议掌握度与复习间隔，自动把问答记入笔记与复习计划
  - 编辑器支持「AI 评代码」：从正确性、边界、复杂度、可读性点评代码并记录质量分
  - 复习评级（重来/困难/一般/熟练）按间隔重复安排下次复习；笔记同步导出到 `/root/study/learning/practice-notes/<科目>/`
  - 原始记录保存在 `/root/.dsh/practice-hub/study-records.json`
- 四个训练页签（算法训练 / CUDA 算子 / 数学 / 系统设计）都内置同款的 **动态训练计划**：今日计划、未来 7 天、学习路径图、先修路线、调整说明，以及「AI 教练评估与计划调整」卡片；计划按做题/学习档案自动重算，AI 评估在数据指纹变化后自动重算（2 分钟节流）
  - 算法训练：`/algo/plan`，缓存 `coach-plan.json`
  - CUDA 算子：`/cuda/plan`（阶段：基础算子 → GEMM/矩阵 → Attention/推理 / 状态递推），缓存 `coach-plan-cuda.json`
  - 数学：`/math-proof/plan`（5 模块 / 39 节先修图，按学习点解锁），缓存 `coach-plan-proof.json`
  - 系统设计：`/system-design/plan`（10 模块 / 41 节先修图，按学习点解锁），缓存 `coach-plan-system.json`
  - 每个页签的每道题/每小节都共享同一份学习档案与 AI 教练面板（提问、笔记、掌握度、代码质量、时长、复习安排）
- 进度：Context Insights 风格的进度看板（KPI、AI 学习教练、待复习与学习记录、学习趋势柱状图、科目与分类进度、章节进度、最近动态）
  - 分类进度：洛谷全部算法标签统计（含未分类与覆盖率）、算子方向（按题库归组）、系统设计 10 模块进度、数学 5 模块进度；另有算法路线各阶段进度与下一题推荐
  - 数学与系统设计纳入科目进度、学习趋势与活跃天数/连续打卡统计
  - AI 学习教练：每日按当前进度（算法路线下一题、CUDA、系统设计模块与章节、数学当前小节）调用百炼模型生成 Markdown 建议，按天缓存到 `/root/.dsh/practice-hub/coach-<日期>.json`

## 图结构学习页与本地资料

数学 / 系统设计改为图结构优先：每个模块是图上的节点，按先修关系分层展示；点击节点直接查看该模块的学习点、练习题和「本章资料」。

- 资料已 clone / 下载 / 整理到 `/root/study/learning/materials/`，并按模块写入 `index.json` 的 `stageIds`，内嵌在章节节点右侧直接阅读，不需要跳转外链或打开额外资料库弹窗
  - 数学：Book of Proof、Linear Algebra Done Right、Mathematics for Machine Learning、微积分中文学习指南（4 份）
  - 系统设计：System Design Primer 中文版与 8 篇中文案例、SDFC 资源、Computer Networks: A Systems Approach 全书章节、OSTEP 68 章 PDF、AI Infra 手册与习题（89 份）
- Markdown 原文渲染、PDF 内嵌阅读（Range 流式）、相对图片资源代理；未翻译资料可点击「中文翻译 / 中文导读」，结果写回 `zh.md` 缓存复用
- 节点底部保留今日计划与 AI 教练评估；学习点直接在图节点详情内打卡
- 每个学习点带 `pointRefs`（资料文档 + 章节标题 + PDF 页码），点击学习点自动打开对应资料并滚动/跳转到指定章节，系统设计学习点已按本地资料重新整理
- 资料接口：`/dsh-practice-hub/api/materials?subject=math|system`、`/materials/doc`、`/materials/translate`、`/materials/file`、`/materials/asset`

数据接口：

- `/dsh-practice-hub/api/algo/overview`
- `/dsh-practice-hub/api/algo/route`
- `/dsh-practice-hub/api/algo/plan`
- `/dsh-practice-hub/api/algo/group`
- `/dsh-practice-hub/api/algo/problems`
- `/dsh-practice-hub/api/algo/problem`
- `/dsh-practice-hub/api/algo/editor`
- `/dsh-practice-hub/api/algo/save`
- `/dsh-practice-hub/api/algo/source`
- `/dsh-practice-hub/api/algo/test`
- `/dsh-practice-hub/api/algo/submit`
- `/dsh-practice-hub/api/algo/toggle`
- `/dsh-practice-hub/api/cuda/overview`
- `/dsh-practice-hub/api/cuda/plan`
- `/dsh-practice-hub/api/math-proof/plan`
- `/dsh-practice-hub/api/system-design/plan`
- `/dsh-practice-hub/api/cuda/problems`
- `/dsh-practice-hub/api/cuda/problem`
- `/dsh-practice-hub/api/cuda/editor`
- `/dsh-practice-hub/api/cuda/save`
- `/dsh-practice-hub/api/cuda/test`
- `/dsh-practice-hub/api/cuda/toggle`
- `/dsh-practice-hub/api/ai-infra`
- `/dsh-practice-hub/api/math-proof`
- `/dsh-practice-hub/api/math-proof/toggle`
- `/dsh-practice-hub/api/system-design`
- `/dsh-practice-hub/api/system-design/toggle`
- `/dsh-practice-hub/api/progress`
- `/dsh-practice-hub/api/coach`
- `/dsh-practice-hub/api/study/overview`
- `/dsh-practice-hub/api/study/item`
- `/dsh-practice-hub/api/study/update`
- `/dsh-practice-hub/api/study/note`
- `/dsh-practice-hub/api/study/review`
- `/dsh-practice-hub/api/coach/ask`
- `/dsh-practice-hub/api/coach/code`
- `/dsh-practice-hub/api/coach/plan`

编辑器静态资源 `/dsh-practice-hub/editor.js` 由 `editor-entry.js` 打包生成（CodeMirror 6 + C++ 语法 + `@codemirror/autocomplete`，esbuild IIFE）；基础补全使用社区 CodeMirror autocomplete（当前文档单词 + C++ 关键字/STL 名称列表），`Ctrl-Space` 触发，不调用模型。

缓存策略：后端在 `createRouteHandlers` 中对 GET 响应做 60 秒内存缓存（同 URL 并发请求合并），并对 `algoPlan` / `cudaPlan` / `cudaOverview` / `mathProofOverview` / `mathProofPlan` / `systemDesignOverview` / `systemDesignPlan` / `studyOverview` / `progressOverview` 做 60 秒 memoize；POST 写操作清空全部缓存（纯计时 `study/update` 除外）。AI 教练计划在指纹变化且缓存超过 2 分钟时后台刷新，先返回旧结果不阻塞页面。前端 `apiGet` 使用 2 分钟 localStorage + 内存缓存，写操作清空，刷新按钮通过 `__dph_b` 参数让后端跳过缓存。

所有接口同源，并使用 DSH 的 `connection.admit` / `connection.requestRejection` 信任栅栏。
