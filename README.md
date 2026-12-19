# dsh-practice-hub

DSH 的学习中心面板。侧栏的「学习中心」入口统一展示：

- 洛谷路线：按既定路线学习（洛谷官方【深入浅出】基础篇/进阶篇 + 《进阶指南》为主线，方法卡参考 labuladong）
  - 8 个阶段：语言入门 → 基础算法 → 基础数据结构与图论 → 进阶算法与数据结构 → 图论 → 动态规划 → 数学 → 综合提升
  - 每个题单按官方顺序展示题目、完成进度与「继续下一题」，支持标记完成/标回待做
  - 仅保留洛谷题库（18,352 题）；已剔除 AcWing / POJ
  - 全部洛谷题目完成分类：22 个算法主题 + 未分类（仅来源标签的题目），页面展示分类覆盖情况
  - 12 个月训练计划：每月一个主题（语言入门与基础算法 → ... → 综合提升与查漏补缺），按主题给全部 18,352 题分配月份并统计进度
  - 保留今日三题与「全部题目」搜索/分页视图
  - 点「写代码」直接在面板内嵌的 CodeMirror 编辑器里写题（C++ 语法高亮、AI 行内补全、AI 代码评审、保存、运行测试、准备提交）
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
- 12 个月计划页含「AI 教练评估与计划调整」：结合各科进度、提问频率、掌握度、代码质量、用时与到期复习，评估基础水平（入门/基础/进阶/熟练 + 证据）并给出薄弱主题、月份调整、每日计划与复习建议（缓存 `/root/.dsh/practice-hub/coach-plan.json`）
- 进度：Context Insights 风格的进度看板（KPI、AI 学习教练、待复习与学习记录、学习趋势柱状图、科目与分类进度、章节进度、今日三题与最近动态）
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
- `/dsh-practice-hub/api/algo/complete`（与 `/cuda/complete` 共用百炼 DeepSeek 补全，429/5xx 自动重试）

编辑器静态资源 `/dsh-practice-hub/editor.js` 由 `editor-entry.js` 打包生成（CodeMirror 6 + C++ 语法，esbuild IIFE）；补全按需由 `Ctrl+Space` 或「AI 补全」按钮触发，建议以行内幽灵文本显示，`Tab` 接受。补全默认走 `OPENAI_API_KEY` + 百炼兼容入口，可用 `DPH_COMPLETION_BASE_URL` / `DPH_COMPLETION_MODEL` / `DPH_COMPLETION_API_KEY` 覆盖。

所有接口同源，并使用 DSH 的 `connection.admit` / `connection.requestRejection` 信任栅栏。
