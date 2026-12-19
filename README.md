# dsh-practice-hub

DSH 的题库面板。侧栏的「题库」入口统一展示：

- 洛谷路线：按既定路线学习（洛谷官方【深入浅出】基础篇/进阶篇 + 《进阶指南》为主线，阶段结构参考 AcWing，方法卡参考 labuladong）
  - 8 个阶段：语言入门 → 基础算法 → 基础数据结构与图论 → 进阶算法与数据结构 → 图论 → 动态规划 → 数学 → 综合提升
  - 每个题单按官方顺序展示题目、完成进度与「继续下一题」，支持标记完成/标回待做
  - 保留今日三题与「全部题库」搜索/分页视图
  - 点「写代码」直接在题库面板内嵌的 CodeMirror 编辑器里写题（C++ 语法高亮、AI 行内补全、保存、运行测试、准备提交）
- CUDA 算子：阶段路线、题库列表、题面详情（通过 `pro5000` 远程读取）
  - 点「写代码」直接在面板内写 CUDA 源码，保存后远程编译测试，并可切换完成状态
- 数学证明：按 Book of Proof（第 3 版）目录组织的 4 部分 14 节 80 个学习点、50 道练习（集合/逻辑/计数 → 直接/逆否/反证 → 非条件命题/集合证明/反驳/归纳 → 关系/函数/微积分证明/基数）
  - 每个小节列出学习点、材料来源与本节练习，支持先看提示与评分要点，再展开参考答案
  - 每个学习点可点击「待学 / 已学」切换进度（写回 `plan.json` 并记录到 `log.jsonl`）
  - 顶部给出「证明五步法」思路卡：翻译、拆定义、选策略、写草稿、成文与自检
- 系统设计：以系统设计为主线组织 7 个方向（系统设计基础 / 网络与接入 / 数据库与缓存 / 消息队列与异步 / 操作系统 / 分布式与可靠性 / AI Infra · 推理系统）
  - 当前激活「AI Infra · 推理系统」：学习计划、学习点、21 道练习与讲义/验收入口（原 Learning 面板侧栏入口已合并到这里）
  - 其余方向按 System Design Primer / SDFC / OSTEP 路线给出计划学习点与参考资料，待后续补充讲义与练习
- 进度：Context Insights 风格的进度看板（KPI、AI 学习教练、学习趋势柱状图、科目与分类进度、章节进度、今日三题与最近动态）
  - 分类进度：洛谷官方算法标签统计、算子方向（按题库归组）、系统设计方向进度、数学证明阶段进度；另有算法路线各阶段进度与下一题推荐
  - 数学证明纳入科目进度、学习趋势与活跃天数/连续打卡统计
  - AI 学习教练：每日按当前进度（算法路线下一题、CUDA、系统设计方向与推理系统章节、数学证明当前小节）调用百炼模型生成 Markdown 建议，按天缓存到 `/root/.dsh/practice-hub/coach-<日期>.json`

数据接口：

- `/dsh-practice-hub/api/algo/overview`
- `/dsh-practice-hub/api/algo/route`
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
- `/dsh-practice-hub/api/algo/complete`（与 `/cuda/complete` 共用百炼 DeepSeek 补全，429/5xx 自动重试）

编辑器静态资源 `/dsh-practice-hub/editor.js` 由 `editor-entry.js` 打包生成（CodeMirror 6 + C++ 语法，esbuild IIFE）；补全按需由 `Ctrl+Space` 或「AI 补全」按钮触发，建议以行内幽灵文本显示，`Tab` 接受。补全默认走 `OPENAI_API_KEY` + 百炼兼容入口，可用 `DPH_COMPLETION_BASE_URL` / `DPH_COMPLETION_MODEL` / `DPH_COMPLETION_API_KEY` 覆盖。

所有接口同源，并使用 DSH 的 `connection.admit` / `connection.requestRejection` 信任栅栏。
