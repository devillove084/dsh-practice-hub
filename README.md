# dsh-practice-hub

DSH 的学习中心面板。侧栏的「学习中心」入口统一展示 5 个并行页签：**算法训练 / CUDA 算子 / 数学证明 / 系统设计 / 进度**。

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
- 数学证明：按 Book of Proof（第 3 版）目录组织的 4 部分 14 节 80 个学习点、50 道练习（集合/逻辑/计数 → 直接/逆否/反证 → 非条件命题/集合证明/反驳/归纳 → 关系/函数/微积分证明/基数）
  - 每个小节列出学习点、材料来源与本节练习，支持先看提示与评分要点，再展开参考答案
  - 每个学习点可点击「待学 / 已学」切换进度（写回 `plan.json` 并记录到 `log.jsonl`）
  - 顶部给出「证明五步法」思路卡：翻译、拆定义、选策略、写草稿、成文与自检
- 系统设计：以系统设计为主线组织 7 个方向（系统设计基础 / 网络与接入 / 数据库与缓存 / 消息队列与异步 / 操作系统 / 分布式与可靠性 / AI Infra · 推理系统）
  - 当前激活「AI Infra · 推理系统」：学习计划、学习点、21 道练习与讲义/验收入口（原 Learning 面板侧栏入口已合并到这里）
  - 其余方向按 System Design Primer / SDFC / OSTEP 路线给出计划学习点与参考资料，待后续补充讲义与练习
- 学习档案与 AI 教练（算法 / CUDA 算子 / 数学证明 / 系统设计共用）：
  - 每次打开题目或小节自动累计学习时长；可手动/自动记录状态、掌握度（0–5）、代码质量（0–5）、笔记与下次复习日期
  - 「问 AI 教练」：预置提示或自由提问，AI 给启发式引导，并根据提问深度判断基础、建议掌握度与复习间隔，自动把问答记入笔记与复习计划
  - 编辑器支持「AI 评代码」：从正确性、边界、复杂度、可读性点评代码并记录质量分
  - 复习评级（重来/困难/一般/熟练）按间隔重复安排下次复习；笔记同步导出到 `/root/study/learning/practice-notes/<科目>/`
  - 原始记录保存在 `/root/.dsh/practice-hub/study-records.json`
- 四个训练页签（算法训练 / CUDA 算子 / 数学证明 / 系统设计）都内置同款的 **动态训练计划**：今日计划、未来 7 天、先修路线、调整说明，以及「AI 教练评估与计划调整」卡片；计划按做题/学习档案自动重算，AI 评估在数据指纹变化后自动重算（2 分钟节流）
  - 算法训练：`/algo/plan`，缓存 `coach-plan.json`
  - CUDA 算子：`/cuda/plan`（阶段：基础算子 → GEMM/矩阵 → Attention/推理 / 状态递推），缓存 `coach-plan-cuda.json`
  - 数学证明：`/math-proof/plan`（按 Book of Proof 章节线性先修，完成后解锁下一章），缓存 `coach-plan-proof.json`
  - 系统设计：`/system-design/plan`（7 个方向先修路线 + AI Infra 推理系统章节），缓存 `coach-plan-system.json`
  - 每个页签的每道题/每小节都共享同一份学习档案与 AI 教练面板（提问、笔记、掌握度、代码质量、时长、复习安排）
- 进度：Context Insights 风格的进度看板（KPI、AI 学习教练、待复习与学习记录、学习趋势柱状图、科目与分类进度、章节进度、最近动态）
  - 分类进度：洛谷全部算法标签统计（含未分类与覆盖率）、算子方向（按题库归组）、系统设计方向进度、数学证明阶段进度；另有算法路线各阶段进度与下一题推荐
  - 数学证明纳入科目进度、学习趋势与活跃天数/连续打卡统计
  - AI 学习教练：每日按当前进度（算法路线下一题、CUDA、系统设计方向与推理系统章节、数学证明当前小节）调用百炼模型生成 Markdown 建议，按天缓存到 `/root/.dsh/practice-hub/coach-<日期>.json`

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
