/**
 * Practice Hub host side.
 *
 * Serves read-only question-bank views for:
 *   - /root/algorithm-practice-lab/data/catalog.db (Luogu only)
 *   - pro5000:/root/cuda-operator-lab (CUDA Operator Lab)
 *   - /root/study/learning/ai-infra (AI Infra Learning Coach subject)
 */

import { execFile } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { DatabaseSync } from "node:sqlite";

const execFileAsync = promisify(execFile);

const ROUTE_PREFIX = "/dsh-practice-hub/api";
const ALGO_ROOT = "/root/algorithm-practice-lab";
const ALGO_DB_PATH = "/root/algorithm-practice-lab/data/catalog.db";
const AI_INFRA_DIR = "/root/study/learning/ai-infra";
const MATH_PROOF_DIR = "/root/study/learning/math-proof";
const SYSTEM_DESIGN_DIR = "/root/study/learning/system-design";
const MATERIALS_DIR = "/root/study/learning/materials";
const MATERIAL_SUBJECTS = new Set(["math", "system"]);
const MATERIAL_ID_RE = /^[A-Za-z0-9._-]{1,80}$/;
let materialTranslateQueue = Promise.resolve();
let mathProofQueue = Promise.resolve();
let systemDesignQueue = Promise.resolve();
const CUDA_HOST = "pro5000";
const CUDA_ROOT = "/root/cuda-operator-lab";
const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url));
const LUOGU_TAGS_PATH = path.join(ALGO_ROOT, "data", "luogu-tags.json");
const COACH_DIR = "/root/.dsh/practice-hub";
const STUDY_FILE = path.join(COACH_DIR, "study-records.json");
const COACH_PLAN_FILE = path.join(COACH_DIR, "coach-plan.json");
const PRACTICE_NOTES_DIR = "/root/study/learning/practice-notes";
const STUDY_SUBJECTS = new Set(["algo", "cuda", "proof", "system"]);
const STUDY_STATUSES = new Set(["todo", "learning", "solved", "review", "mastered"]);
let studyQueue = Promise.resolve();
const EDITOR_MAX_BYTES = 1024 * 1024;
const COMPLETION_BASE_URL =
  process.env.DPH_COMPLETION_BASE_URL ||
  "https://ws-92rt5di7u8x3g6hh.cn-beijing.maas.aliyuncs.com/compatible-mode/v1";
const COMPLETION_MODEL = process.env.DPH_COMPLETION_MODEL || "deepseek-v4.1-flash-1214";

const DIFFICULTY = {
  0: "暂无评定",
  1: "入门",
  2: "普及−",
  3: "普及/提高−",
  4: "普及+/提高",
  5: "提高+/省选−",
  6: "省选/NOI−",
  7: "NOI/NOI+/CTSC",
};

const ANSI_RE = /\u001b\[[0-9;?]*[ -/]*[@-~]/g;
const PLATFORM_RE = /^[a-z0-9_-]{1,32}$/;
const PID_RE = /^[A-Za-z0-9._-]{1,64}$/;
const GROUP_RE = /^[A-Za-z0-9_.:-]{1,80}$/;

const ALGO_ROUTE_STAGES = [
  {
    id: "s1",
    title: "阶段 1 · 语言与入门",
    subtitle: "顺序、分支、循环、数组、字符串、函数与结构体",
    groupIds: ["luogu:100", "luogu:101", "luogu:102", "luogu:103", "luogu:104", "luogu:105"],
    guides: [
      {
        title: "labuladong · 编程语言基础",
        url: "https://labuladong.online/zh/programming-language/guide/",
      },
    ],
  },
  {
    id: "s2",
    title: "阶段 2 · 基础算法",
    subtitle: "模拟、排序、枚举、递推/递归、贪心、二分、搜索",
    groupIds: ["luogu:106", "luogu:107", "luogu:108", "luogu:109", "luogu:110", "luogu:111", "luogu:112"],
    guides: [
      {
        title: "labuladong · 核心刷题框架",
        url: "https://labuladong.online/algo/menu/core/",
      },
    ],
  },
  {
    id: "s3",
    title: "阶段 3 · 基础数据结构与图论",
    subtitle: "线性表、二叉树、集合、图的基本应用、基础数学",
    groupIds: ["luogu:113", "luogu:114", "luogu:115", "luogu:116", "luogu:117"],
    guides: [
      {
        title: "labuladong · 数据结构基础",
        url: "https://labuladong.online/algo/menu/quick-start/",
      },
      {
        title: "labuladong · 经典数据结构算法",
        url: "https://labuladong.online/algo/menu/ds/",
      },
    ],
  },
  {
    id: "s4",
    title: "阶段 4 · 进阶算法与数据结构",
    subtitle: "前缀和/差分、分治/倍增、字符串、进阶搜索、堆/树状数组、线段树",
    groupIds: ["luogu:200", "luogu:201", "luogu:202", "luogu:203", "luogu:204", "luogu:205", "luogu:206", "luogu:221"],
    guides: [
      {
        title: "labuladong · 经典数据结构算法",
        url: "https://labuladong.online/algo/menu/ds/",
      },
      {
        title: "labuladong · 其他常见算法技巧",
        url: "https://labuladong.online/algo/menu/other/",
      },
    ],
  },
  {
    id: "s5",
    title: "阶段 5 · 图论",
    subtitle: "树、最短路、最小生成树、连通性",
    groupIds: ["luogu:207", "luogu:208", "luogu:209", "luogu:210"],
    guides: [
      {
        title: "labuladong · 经典图算法",
        url: "https://labuladong.online/algo/menu/graph/",
      },
    ],
  },
  {
    id: "s6",
    title: "阶段 6 · 动态规划",
    subtitle: "线性、区间/环形、树/图、状压、DP 优化",
    groupIds: ["luogu:211", "luogu:212", "luogu:213", "luogu:214", "luogu:215", "luogu:225"],
    guides: [
      {
        title: "labuladong · 动态规划",
        url: "https://labuladong.online/algo/menu/dp/",
      },
    ],
  },
  {
    id: "s7",
    title: "阶段 7 · 数学",
    subtitle: "数论、组合计数、概率统计、线性代数",
    groupIds: ["luogu:216", "luogu:217", "luogu:218", "luogu:219"],
    guides: [
      {
        title: "labuladong · 数学运算技巧",
        url: "https://labuladong.online/algo/menu/math/",
      },
    ],
  },
  {
    id: "s8",
    title: "阶段 8 · 综合提升（进阶指南）",
    subtitle: "李煜东《算法竞赛进阶指南》例题 + 习题，主线完成后综合巩固",
    optional: true,
    groupIds: [
      "luogu:505362",
      "luogu:503750",
      "luogu:506746",
      "luogu:504516",
      "luogu:506754",
      "luogu:504581",
      "luogu:506768",
      "luogu:504623",
      "luogu:506779",
      "luogu:504649",
      "luogu:506816",
      "luogu:505327",
      "luogu:506837",
      "luogu:505477",
    ],
    guides: [
      {
        title: "labuladong · 完整目录学习规划",
        url: "https://labuladong.online/algo/intro/beginner-learning-plan/",
      },
    ],
  },
];

const TRAINING_PLAN_12M = {
  title: "洛谷 12 个月训练计划",
  startMonth: "2026-12",
  months: [
    {
      theme: "语言入门与基础算法",
      topics: ["语言入门", "基础算法"],
      goals: ["输入输出、模拟、枚举、排序、二分、前缀和与差分、贪心基础", "完成学习路线阶段 1–2 的核心题单"],
    },
    {
      theme: "线性数据结构与搜索",
      topics: ["线性数据结构", "搜索"],
      goals: ["栈、队列、链表、堆与并查集", "DFS / BFS、剪枝与记忆化搜索"],
    },
    {
      theme: "图论",
      topics: ["图论"],
      goals: ["最短路、最小生成树、拓扑排序、连通性与二分图", "图论建模与常见变形"],
    },
    {
      theme: "树论与树形数据结构",
      topics: ["树论", "树形数据结构"],
      goals: ["树的遍历与 LCA、树形 DP、树链剖分、线段树与平衡树"],
    },
    {
      theme: "动态规划基础",
      topics: ["动态规划 DP"],
      goals: ["线性 / 区间 / 背包 / 树形 / 状态压缩 DP 的转移设计与实现"],
    },
    {
      theme: "动态规划优化与组合优化",
      topics: ["动态规划优化", "组合优化"],
      goals: ["单调队列、斜率优化、决策单调性与常见优化套路"],
    },
    {
      theme: "数学与数论",
      topics: ["数学", "数论"],
      goals: ["整除、同余、素数筛、扩展欧几里得、组合计数基础"],
    },
    {
      theme: "组合数学、概率与博弈",
      topics: ["组合数学", "概率论", "博弈论"],
      goals: ["计数原理、期望与概率 DP、SG 函数与常见博弈模型"],
    },
    {
      theme: "字符串",
      topics: ["字符串"],
      goals: ["哈希、KMP、Trie、AC 自动机、后缀数组与后缀自动机入门"],
    },
    {
      theme: "计算几何与线性代数",
      topics: ["计算几何", "线性代数"],
      goals: ["向量与凸包、叉积应用、矩阵与高斯消元"],
    },
    {
      theme: "多项式与其它技巧",
      topics: ["多项式", "微积分", "群论", "其它技巧"],
      goals: ["FFT / NTT 入门、分治与根号分治、CDQ、整体二分等技巧"],
    },
    {
      theme: "综合提升与查漏补缺",
      topics: ["未分类"],
      goals: ["复习所有到期题目与薄弱题", "补做未分类与综合题，整理错题笔记"],
    },
  ],
};

const ALGO_TOPIC_ROADMAP = [
  {
    id: "p1",
    title: "阶段 1 · 语言与基础算法",
    topics: [
      { name: "语言入门", requires: [] },
      { name: "基础算法", requires: ["语言入门"] },
    ],
  },
  {
    id: "p2",
    title: "阶段 2 · 线性数据结构与搜索",
    topics: [
      { name: "线性数据结构", requires: ["基础算法"] },
      { name: "搜索", requires: ["线性数据结构"] },
    ],
  },
  {
    id: "p3",
    title: "阶段 3 · 图论与树",
    topics: [
      { name: "图论", requires: ["搜索"] },
      { name: "树论", requires: ["图论"] },
      { name: "树形数据结构", requires: ["树论", "基础算法"] },
    ],
  },
  {
    id: "p4",
    title: "阶段 4 · 动态规划",
    topics: [
      { name: "动态规划 DP", requires: ["搜索", "基础算法"] },
      { name: "动态规划优化", requires: ["动态规划 DP"] },
      { name: "组合优化", requires: ["动态规划 DP"] },
    ],
  },
  {
    id: "p5",
    title: "阶段 5 · 数学基础",
    topics: [
      { name: "数学", requires: ["语言入门"] },
      { name: "数论", requires: ["数学"] },
      { name: "组合数学", requires: ["数学", "动态规划 DP"] },
      { name: "概率论", requires: ["数学"] },
      { name: "博弈论", requires: ["组合数学", "动态规划 DP"] },
    ],
  },
  {
    id: "p6",
    title: "阶段 6 · 进阶专题",
    topics: [
      { name: "字符串", requires: ["基础算法", "线性数据结构"] },
      { name: "计算几何", requires: ["数学", "基础算法"] },
      { name: "线性代数", requires: ["数学"] },
      { name: "多项式", requires: ["数学", "数论"] },
      { name: "微积分", requires: ["数学"] },
      { name: "群论", requires: ["数学", "线性代数"] },
      { name: "其它技巧", requires: ["基础算法", "搜索", "动态规划 DP"] },
    ],
  },
  {
    id: "p7",
    title: "阶段 7 · 综合与查漏补缺",
    topics: [{ name: "未分类", requires: ["基础算法"] }],
  },
];

function addMonthsToYm(ym, delta) {
  const [year, month] = String(ym).split("-").map(Number);
  const total = year * 12 + (month - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "content-length": Buffer.byteLength(body),
  });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { ok: false, error: message });
}

function trustRejection(connection, req) {
  const host = String(req?.headers?.host ?? "").trim();
  if (host === "") return 403;
  if (
    connection === undefined ||
    connection === null ||
    (typeof connection.admit !== "function" &&
      typeof connection.requestRejection !== "function")
  ) {
    return 503;
  }
  // DSH 0.3 runs the Host/Origin + credential fence in webServer.authorize
  // before the handler. `admit` marks that the request was already admitted.
  if (typeof connection.admit === "function") return undefined;
  const rejection = connection.requestRejection(req);
  return typeof rejection === "number" ? rejection : undefined;
}

function toInt(value, fallback, min, max) {
  const n = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function cleanText(value, max = 200) {
  return String(value ?? "")
    .replace(ANSI_RE, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .trim()
    .slice(0, max);
}

function beijingDay() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function parseJsonArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string" || value.trim() === "") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function withAlgoDb(fn) {
  const db = new DatabaseSync(ALGO_DB_PATH, { readOnly: true });
  try {
    return fn(db);
  } finally {
    try {
      db.close();
    } catch {
      /* ignore close errors */
    }
  }
}

async function runAlgoCli(args, timeoutMs = 60_000) {
  try {
    const { stdout, stderr } = await execFileAsync("./practice.sh", args, {
      cwd: ALGO_ROOT,
      timeout: timeoutMs,
      maxBuffer: 4 * 1024 * 1024,
      encoding: "utf8",
    });
    return {
      exitCode: 0,
      stdout: String(stdout || "").replace(ANSI_RE, ""),
      stderr: String(stderr || "").replace(ANSI_RE, ""),
    };
  } catch (error) {
    return {
      exitCode: typeof error?.code === "number" ? error.code : 1,
      stdout: String(error?.stdout || "").replace(ANSI_RE, ""),
      stderr: String(error?.stderr || error?.message || "").replace(ANSI_RE, ""),
    };
  }
}

function algoIdentity(input) {
  const platform = String(input?.platform || "luogu");
  const pid = String(input?.pid || "");
  if (platform !== "luogu" || !PLATFORM_RE.test(platform) || !PID_RE.test(pid)) {
    throw new Error("当前只支持洛谷题号");
  }
  return { platform, pid };
}

async function algoSource(input) {
  const { platform, pid } = algoIdentity(input);
  const result = await runAlgoCli(["source", platform, pid], 20_000);
  if (result.exitCode !== 0) {
    throw new Error(result.stderr.trim() || result.stdout.trim() || "初始化代码文件失败");
  }
  const path = result.stdout.trim().split(/\r?\n/).pop() || "";
  return {
    platform,
    pid,
    path,
    workRelativePath: path.startsWith(`${ALGO_ROOT}/`)
      ? path.slice(ALGO_ROOT.length + 1)
      : path,
  };
}

function algoEditorPath(platform, pid) {
  return path.join(ALGO_ROOT, "practice", platform, pid, "main.cpp");
}

async function readAlgoEditor(platform, pid) {
  const filePath = algoEditorPath(platform, pid);
  let code = "";
  let exists = true;
  try {
    code = await readFile(filePath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") {
      exists = false;
    } else {
      throw error;
    }
  }
  return {
    platform,
    pid,
    path: filePath,
    workRelativePath: path.relative(ALGO_ROOT, filePath),
    exists,
    code,
  };
}

async function algoEditor(input) {
  const { platform, pid } = algoIdentity(input);
  return readAlgoEditor(platform, pid);
}

async function algoSave(input) {
  const { platform, pid } = algoIdentity(input);
  if (typeof input?.code !== "string") {
    throw new Error("code 必须是字符串");
  }
  if (Buffer.byteLength(input.code, "utf8") > EDITOR_MAX_BYTES) {
    throw new Error("代码文件超过 1 MiB 上限");
  }
  const filePath = algoEditorPath(platform, pid);
  const directory = path.dirname(filePath);
  await mkdir(directory, { recursive: true });
  const temporary = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temporary, input.code, "utf8");
  await rename(temporary, filePath);
  return {
    platform,
    pid,
    path: filePath,
    workRelativePath: path.relative(ALGO_ROOT, filePath),
    bytes: Buffer.byteLength(input.code, "utf8"),
  };
}

const MEMO_TTL_MS = 60_000;
const memoCache = new Map();

function memoize(key, ttlMs, loader) {
  const now = Date.now();
  const hit = memoCache.get(key);
  if (hit && now - hit.ts < ttlMs) return hit.promise;
  const promise = Promise.resolve()
    .then(loader)
    .catch((error) => {
      if (memoCache.get(key)?.promise === promise) memoCache.delete(key);
      throw error;
    });
  memoCache.set(key, { ts: now, promise });
  return promise;
}

function clearMemoCache() {
  memoCache.clear();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, init, attempts = 4) {
  let lastError = null;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(url, init);
      if (response.status !== 429 && response.status < 500) return response;
      const detail = await response.text().catch(() => "");
      lastError = new Error(
        `HTTP ${response.status}${detail ? `: ${detail.slice(0, 160)}` : ""}`,
      );
      if (attempt === attempts - 1) throw lastError;
      let delay = 600 * 2 ** attempt;
      const header = response.headers.get("retry-after");
      if (header) {
        const seconds = Number(header);
        if (Number.isFinite(seconds) && seconds > 0) {
          delay = Math.min(seconds * 1000, 8000);
        } else {
          const at = Date.parse(header);
          if (Number.isFinite(at)) delay = Math.min(Math.max(0, at - Date.now()), 8000);
        }
      }
      await sleep(delay);
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) throw error;
      await sleep(600 * 2 ** attempt);
    }
  }
  throw lastError || new Error("completion request failed");
}

async function algoTest(input) {
  const { platform, pid } = algoIdentity(input);
  const args = ["test", platform, pid];
  if (input?.case !== undefined && input?.case !== null && String(input.case).trim() !== "") {
    const caseIndex = toInt(input.case, 0, 0, 1000);
    args.push("--case", String(caseIndex));
  }
  const result = await runAlgoCli(args, 60_000);
  return {
    platform,
    pid,
    passed: result.exitCode === 0,
    exitCode: result.exitCode,
    output: [result.stdout, result.stderr].filter(Boolean).join("\n").trim(),
  };
}

async function algoSubmit(input) {
  const { platform, pid } = algoIdentity(input);
  if (platform !== "luogu") {
    throw new Error("当前在线提交只支持洛谷题库");
  }
  const result = await runAlgoCli(["submit", platform, pid, "--json"], 90_000);
  if (result.exitCode !== 0) {
    const detail = [result.stderr, result.stdout].filter(Boolean).join("\n").trim();
    throw new Error(detail || "本地测试未通过，无法准备提交");
  }
  let draft;
  try {
    draft = JSON.parse(result.stdout.trim());
  } catch {
    throw new Error(`提交输出不是合法 JSON：${result.stdout.slice(0, 300)}`);
  }
  return {
    platform,
    pid,
    url: String(draft.url || ""),
    language: String(draft.language || ""),
    source: String(draft.source || ""),
    checks: String(draft.checks || ""),
    code: String(draft.code || ""),
  };
}

function algoOverview() {
  return withAlgoDb((db) => {
    const day = beijingDay();
    const topic = null;

    const stats = db
      .prepare(
        `SELECT platform,
                COUNT(*) AS total,
                COALESCE(SUM(CASE WHEN done = 1 THEN 1 ELSE 0 END), 0) AS done,
                COALESCE(SUM(CASE WHEN statement IS NOT NULL AND length(statement) > 0 THEN 1 ELSE 0 END), 0) AS with_statement
           FROM problems
          WHERE platform = 'luogu'
          GROUP BY platform
          ORDER BY platform`,
      )
      .all();

    const focus = db
      .prepare("SELECT id, topic FROM practice_focus ORDER BY id LIMIT 1")
      .get();

    return {
      day,
      topic,
      focus: focus ? { id: focus.id, topic: focus.topic } : null,
      stats: stats.map((row) => ({
        platform: String(row.platform),
        total: Number(row.total || 0),
        done: Number(row.done || 0),
        withStatement: Number(row.with_statement || 0),
      })),
    };
  });
}

function algoProblems(params) {
  const platform = "luogu";
  const status = ["all", "todo", "done"].includes(String(params.status))
    ? String(params.status)
    : "all";
  const query = cleanText(params.query, 100);
  const offset = toInt(params.offset, 0, 0, 1_000_000);
  const limit = toInt(params.limit, 30, 1, 100);

  const where = ["platform = ?"];
  const values = [platform];
  if (status === "todo") where.push("COALESCE(done, 0) = 0");
  if (status === "done") where.push("COALESCE(done, 0) = 1");
  if (query) {
    const like = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(title LIKE ? ESCAPE '\\' OR pid LIKE ? ESCAPE '\\' OR tags LIKE ? ESCAPE '\\')");
    values.push(like, like, like);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  return withAlgoDb((db) => {
    const total = Number(
      db.prepare(`SELECT COUNT(*) AS n FROM problems ${whereSql}`).get(...values)?.n || 0,
    );
    const rows = db
      .prepare(
        `SELECT platform, pid, title, difficulty, tags, done,
                CASE WHEN statement IS NOT NULL AND length(statement) > 0 THEN 1 ELSE 0 END AS has_statement
           FROM problems
           ${whereSql}
          ORDER BY platform ASC,
                   CASE
                     WHEN platform = 'luogu' AND pid GLOB 'P[0-9]*' THEN 0
                     WHEN platform = 'luogu' AND pid GLOB 'B[0-9]*' THEN 1
                     ELSE 2
                   END,
                   pid ASC
          LIMIT ? OFFSET ?`,
      )
      .all(...values, limit, offset);
    return {
      total,
      offset,
      limit,
      items: rows.map((row) => ({
        platform: String(row.platform),
        pid: String(row.pid),
        title: String(row.title || ""),
        difficulty: Number(row.difficulty ?? 0),
        difficultyLabel: DIFFICULTY[Number(row.difficulty ?? 0)] || "未评级",
        tags: parseJsonArray(row.tags),
        done: Boolean(row.done),
        hasStatement: Boolean(row.has_statement),
      })),
    };
  });
}

function algoProblem(params) {
  const platform = String(params.platform || "luogu");
  const pid = String(params.pid || "");
  if (platform !== "luogu" || !PLATFORM_RE.test(platform) || !PID_RE.test(pid)) {
    throw new Error("当前只支持洛谷题号");
  }
  return withAlgoDb((db) => {
    const row = db
      .prepare(
        `SELECT platform, pid, title, url, statement, samples, difficulty, tags, done
           FROM problems
          WHERE platform = ? AND pid = ?`,
      )
      .get(platform, pid);
    if (!row) throw new Error("没有找到这道题");
    return {
      platform: String(row.platform),
      pid: String(row.pid),
      title: String(row.title || ""),
      url: String(row.url || ""),
      statement: String(row.statement || ""),
      samples: parseJsonArray(row.samples),
      difficulty: Number(row.difficulty ?? 0),
      difficultyLabel: DIFFICULTY[Number(row.difficulty ?? 0)] || "未评级",
      tags: parseJsonArray(row.tags),
      done: Boolean(row.done),
    };
  });
}

function percentOf(done, total) {
  if (!total) return 0;
  return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
}

function buildAlgoRoute(db) {
  const allGroupIds = ALGO_ROUTE_STAGES.flatMap((stage) => stage.groupIds);
  const placeholders = allGroupIds.map(() => "?").join(",");
  const statsRows = db
    .prepare(
      `SELECT g.id, g.title, g.url, g.category,
              COUNT(m.pid) AS total,
              COALESCE(SUM(CASE WHEN p.done = 1 THEN 1 ELSE 0 END), 0) AS done
         FROM groups g
         LEFT JOIN members m ON m.group_id = g.id
         LEFT JOIN problems p ON p.platform = m.platform AND p.pid = m.pid
        WHERE g.id IN (${placeholders})
        GROUP BY g.id`,
    )
    .all(...allGroupIds);
  const stats = new Map(statsRows.map((row) => [String(row.id), row]));

  const stages = ALGO_ROUTE_STAGES.map((stage) => {
    const groups = stage.groupIds
      .map((groupId) => {
        const row = stats.get(groupId);
        if (!row) return null;
        const total = Number(row.total || 0);
        const done = Number(row.done || 0);
        return {
          id: String(row.id),
          title: String(row.title || ""),
          url: String(row.url || ""),
          category: String(row.category || ""),
          total,
          done,
          percent: percentOf(done, total),
        };
      })
      .filter(Boolean);
    const total = groups.reduce((sum, group) => sum + group.total, 0);
    const done = groups.reduce((sum, group) => sum + group.done, 0);
    return {
      id: stage.id,
      title: stage.title,
      subtitle: stage.subtitle,
      optional: Boolean(stage.optional),
      guides: stage.guides || [],
      groups,
      total,
      done,
      percent: percentOf(done, total),
    };
  });

  const unique = db
    .prepare(
      `SELECT COUNT(DISTINCT m.platform || ':' || m.pid) AS total,
              COUNT(DISTINCT CASE WHEN p.done = 1 THEN m.platform || ':' || m.pid END) AS done
         FROM members m
         JOIN problems p ON p.platform = m.platform AND p.pid = m.pid
        WHERE m.platform = 'luogu' AND m.group_id IN (${placeholders})`,
    )
    .get(...allGroupIds);
  const total = Number(unique?.total || 0);
  const done = Number(unique?.done || 0);

  const flatGroups = stages.flatMap((stage) =>
    stage.groups.map((group) => ({ stage, group })),
  );
  let focusGroupId = "";
  if (flatGroups.length) {
    const groupPlaceholders = flatGroups.map(() => "?").join(",");
    try {
      const recent = db
        .prepare(
          `SELECT m.group_id AS group_id
             FROM practice_events e
             JOIN members m ON m.platform = e.platform AND m.pid = e.pid
            WHERE m.group_id IN (${groupPlaceholders})
            ORDER BY e.day DESC, e.id DESC
            LIMIT 1`,
        )
        .get(...flatGroups.map((item) => item.group.id));
      if (recent?.group_id) focusGroupId = String(recent.group_id);
    } catch {
      /* events are optional */
    }
  }
  const focusIndex = flatGroups.findIndex((item) => item.group.id === focusGroupId);
  const focus =
    focusIndex >= 0
      ? {
          stageId: flatGroups[focusIndex].stage.id,
          stageTitle: flatGroups[focusIndex].stage.title,
          groupId: flatGroups[focusIndex].group.id,
          groupTitle: flatGroups[focusIndex].group.title,
        }
      : null;

  let next = null;
  const orderedGroups =
    focusIndex >= 0
      ? [...flatGroups.slice(focusIndex), ...flatGroups.slice(0, focusIndex)]
      : flatGroups;
  for (const { stage, group } of orderedGroups) {
    if (group.total > 0 && group.done >= group.total) continue;
    const problem = db
      .prepare(
        `SELECT m.pid, p.title, p.difficulty
           FROM members m
           JOIN problems p ON p.platform = m.platform AND p.pid = m.pid
          WHERE m.group_id = ? AND COALESCE(p.done, 0) = 0
          ORDER BY m.position ASC, m.pid ASC
          LIMIT 1`,
      )
      .get(group.id);
    if (problem) {
      const difficulty = Number(problem.difficulty ?? 0);
      next = {
        stageId: stage.id,
        stageTitle: stage.title,
        groupId: group.id,
        groupTitle: group.title,
        platform: "luogu",
        pid: String(problem.pid),
        title: String(problem.title || ""),
        difficulty,
        difficultyLabel: DIFFICULTY[difficulty] || "未评级",
      };
      break;
    }
  }

  return {
    source: "洛谷官方【深入浅出】题单为主线 · labuladong 方法卡",
    total,
    done,
    percent: percentOf(done, total),
    stages,
    next,
    focus,
    activeStageId: next?.stageId || stages[stages.length - 1]?.id || "",
  };
}

function algoRoute() {
  return withAlgoDb((db) => buildAlgoRoute(db));
}

function topicsSize(set) {
  return set && typeof set.size === "number" ? set.size : 0;
}

function planFingerprint(parts) {
  const text = JSON.stringify(parts);
  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash * 33) ^ text.charCodeAt(index)) >>> 0;
  }
  return hash.toString(16);
}

function planLessonTitleMap(plan) {
  const map = new Map();
  for (const stage of plan?.stages || []) {
    for (const lesson of stage.lessons || []) {
      map.set(String(lesson.id || ""), String(lesson.title || lesson.id || ""));
    }
  }
  return map;
}

function collectPlanReferences(plan) {
  const seen = new Set();
  const result = [];
  const add = (reference) => {
    if (!reference || typeof reference !== "object") return;
    const url = String(reference.url || "");
    const title = String(reference.title || url || "");
    if (!url || !title || seen.has(url)) return;
    seen.add(url);
    result.push({ title, url });
  };
  for (const reference of plan?.references || []) add(reference);
  for (const stage of plan?.stages || []) {
    for (const reference of stage.references || []) add(reference);
  }
  return result;
}

function buildPlanGraph(plan, phases) {
  const stageById = new Map(
    (plan?.stages || []).map((stage) => [String(stage.id || ""), stage]),
  );
  const phaseById = new Map(phases.map((phase) => [String(phase.id || ""), phase]));
  const levelMemo = new Map();
  const visiting = new Set();
  const levelOf = (id) => {
    if (levelMemo.has(id)) return levelMemo.get(id);
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const requires = Array.isArray(stageById.get(id)?.requires)
      ? stageById.get(id).requires.map(String)
      : [];
    const level = requires.length
      ? 1 + Math.max(...requires.map((item) => levelOf(item)), 0)
      : 0;
    visiting.delete(id);
    levelMemo.set(id, level);
    return level;
  };
  const nodes = phases.map((phase) => {
    const id = String(phase.id || "");
    const stage = stageById.get(id);
    const requiresIds = Array.isArray(stage?.requires)
      ? stage.requires.map(String)
      : [];
    const topics = phase.topics || [];
    const total = topics.reduce((sum, topic) => sum + Number(topic.total || 0), 0);
    const done = topics.reduce(
      (sum, topic) => sum + Math.min(Number(topic.done || 0), Number(topic.total || 0)),
      0,
    );
    const prereqStatus = requiresIds.map((reqId) => {
      const prereqPhase = phaseById.get(reqId);
      const prereqTopics = prereqPhase?.topics || [];
      const satisfied =
        prereqTopics.length > 0 &&
        prereqTopics.every(
          (topic) => Number(topic.total || 0) > 0 && Number(topic.done || 0) >= Number(topic.total || 0),
        );
      return {
        id: reqId,
        title: String(prereqPhase?.title || stageById.get(reqId)?.shortTitle || stageById.get(reqId)?.title || reqId),
        satisfied,
      };
    });
    return {
      id,
      title: String(phase.title || id),
      shortTitle: String(stage?.shortTitle || phase.title || id),
      level: levelOf(id),
      requires: prereqStatus.map((item) => item.title),
      requiresIds,
      prereqStatus,
      unlocked: prereqStatus.every((item) => item.satisfied),
      total,
      done,
      percent: percentOf(done, total),
    };
  });
  const edges = nodes.flatMap((node) =>
    node.requiresIds.map((from) => ({ from, to: node.id })),
  );
  return { nodes, edges };
}

function normalizeCoachSubject(value) {
  const subject = String(value || "algo");
  return ["algo", "cuda", "proof", "system"].includes(subject) ? subject : "algo";
}

function coachPlanFile(subject) {
  const normalized = normalizeCoachSubject(subject);
  return path.join(
    COACH_DIR,
    normalized === "algo" ? "coach-plan.json" : `coach-plan-${normalized}.json`,
  );
}

async function readCoachPlanCache(subject = "algo") {
  try {
    return JSON.parse(await readFile(coachPlanFile(subject), "utf8"));
  } catch {
    return null;
  }
}

async function getSubjectPlan(subject) {
  const normalized = normalizeCoachSubject(subject);
  if (normalized === "cuda") return cudaPlan();
  if (normalized === "proof") return mathProofPlan();
  if (normalized === "system") return systemDesignPlan();
  return algoPlan();
}

function algoPlan() {
  return memoize("algo:plan", MEMO_TTL_MS, loadAlgoPlan);
}

async function loadAlgoPlan() {
  const topicMap = await luoguTopicMap();
  const studyStore = await readStudyStore();
  const coachCache = await readCoachPlanCache();
  return withAlgoDb((db) => buildAlgoPlan(db, topicMap, studyStore, coachCache));
}

function buildAlgoPlan(db, topicMap, studyStore, coachCache) {
  const rows = db
    .prepare(
      "SELECT pid, title, difficulty, tags, done FROM problems WHERE platform = 'luogu'",
    )
    .all();
  const today = beijingDay();
  const months = TRAINING_PLAN_12M.months.map((definition, index) => ({
    index: index + 1,
    month: addMonthsToYm(TRAINING_PLAN_12M.startMonth, index),
    theme: definition.theme,
    topics: definition.topics,
    goals: definition.goals,
    total: 0,
    done: 0,
    percent: 0,
  }));
  const topicToMonth = new Map();
  for (const month of months) {
    for (const topic of month.topics) {
      if (!topicToMonth.has(topic)) topicToMonth.set(topic, month.index - 1);
    }
  }
  let classified = 0;
  let unclassified = 0;
  const topicCounts = new Map();
  const problems = [];
  const problemByPid = new Map();
  for (const row of rows) {
    let tags = [];
    try {
      const parsed = JSON.parse(row.tags || "[]");
      if (Array.isArray(parsed)) tags = parsed;
    } catch {
      tags = [];
    }
    const tops = new Set();
    for (const tag of tags) {
      const top = topicMap.get(String(tag).replace(/\ufeff/g, "").trim());
      if (top) tops.add(top);
    }
    let monthIndex = null;
    for (const top of tops) {
      const candidate = topicToMonth.get(top);
      if (candidate !== undefined && (monthIndex === null || candidate < monthIndex)) {
        monthIndex = candidate;
      }
    }
    if (topicsSize(tops) === 0) {
      unclassified += 1;
      tops.add("未分类");
    } else {
      classified += 1;
    }
    const topicList = [...tops];
    for (const top of topicList) {
      const entry = topicCounts.get(top) || { name: top, total: 0, done: 0 };
      entry.total += 1;
      if (row.done) entry.done += 1;
      topicCounts.set(top, entry);
    }
    if (monthIndex === null) monthIndex = months.length - 1;
    months[monthIndex].total += 1;
    if (row.done) months[monthIndex].done += 1;
    const item = {
      pid: String(row.pid),
      title: String(row.title || ""),
      difficulty: Number(row.difficulty ?? 0),
      done: Boolean(row.done),
      tops: topicList,
    };
    problems.push(item);
    problemByPid.set(item.pid, item);
  }
  const topics = [...topicCounts.values()].sort(
    (left, right) => right.total - left.total || left.name.localeCompare(right.name),
  );
  const topicInfo = new Map(topics.map((item) => [item.name, item]));
  const todayMonth = today.slice(0, 7);
  let activeMonthIndex = months.findIndex((month) => month.month === todayMonth);
  if (activeMonthIndex < 0) {
    activeMonthIndex =
      todayMonth < TRAINING_PLAN_12M.startMonth ? 0 : months.length - 1;
  }
  for (const month of months) {
    month.percent = percentOf(month.done, month.total);
    month.active = month.index - 1 === activeMonthIndex;
    month.status =
      month.total > 0 && month.done >= month.total
        ? "done"
        : month.active
          ? "active"
          : month.index - 1 < activeMonthIndex
            ? "past"
            : "upcoming";
  }
  const total = months.reduce((sum, month) => sum + month.total, 0);
  const done = months.reduce((sum, month) => sum + month.done, 0);

  const studyByTopic = new Map();
  const studyRecords = Object.values(studyStore?.items || {});
  for (const record of studyRecords) {
    if (record.subject !== "algo") continue;
    const pid = String(record.id || "").replace(/^luogu:/, "");
    const problem = problemByPid.get(pid);
    if (!problem) continue;
    const active =
      record.status !== "todo" ||
      Number(record.askCount) > 0 ||
      Number(record.mastery) > 0 ||
      Number(record.timeSec) > 0;
    if (!active) continue;
    for (const top of problem.tops) {
      const entry = studyByTopic.get(top) || {
        studied: 0,
        mastered: 0,
        asks: 0,
        timeSec: 0,
        masterySum: 0,
        masteryCount: 0,
      };
      entry.studied += 1;
      if (Number(record.mastery) >= 4) entry.mastered += 1;
      entry.asks += Number(record.askCount) || 0;
      entry.timeSec += Number(record.timeSec) || 0;
      if (Number(record.mastery) > 0) {
        entry.masterySum += Number(record.mastery);
        entry.masteryCount += 1;
      }
      studyByTopic.set(top, entry);
    }
  }

  const roadmap = ALGO_TOPIC_ROADMAP.map((phase) => ({
    id: phase.id,
    title: phase.title,
    topics: phase.topics.map((definition) => {
      const stat = topicInfo.get(definition.name) || {
        name: definition.name,
        total: 0,
        done: 0,
      };
      const learned = studyByTopic.get(definition.name) || {
        studied: 0,
        mastered: 0,
        asks: 0,
        timeSec: 0,
        masterySum: 0,
        masteryCount: 0,
      };
      const prereqStatus = (definition.requires || []).map((name) => {
        const prerequisite = topicInfo.get(name);
        const prerequisiteStudy = studyByTopic.get(name);
        return {
          name,
          done: Number(prerequisite?.done || 0),
          studied: Number(prerequisiteStudy?.studied || 0),
          satisfied:
            Number(prerequisite?.done || 0) > 0 ||
            Number(prerequisiteStudy?.studied || 0) > 0,
        };
      });
      const unlocked = prereqStatus.every((item) => item.satisfied);
      const target = Math.min(
        stat.total,
        Math.max(6, Math.round(stat.total * 0.02)),
      );
      return {
        name: definition.name,
        requires: definition.requires || [],
        prereqStatus,
        unlocked,
        total: stat.total,
        done: stat.done,
        percent: percentOf(stat.done, stat.total),
        target,
        studies: {
          studied: learned.studied,
          mastered: learned.mastered,
          asks: learned.asks,
          timeSec: learned.timeSec,
          avgMastery:
            learned.masteryCount > 0
              ? Number((learned.masterySum / learned.masteryCount).toFixed(1))
              : 0,
        },
      };
    }),
  }));
  const unlockedTopics = roadmap.flatMap((phase) =>
    phase.topics.filter((topic) => topic.unlocked && topic.total > 0),
  );
  const weakTopics = unlockedTopics.filter(
    (topic) =>
      topic.studies.asks >= 2 &&
      (topic.studies.avgMastery <= 2 ||
        (topic.studies.studied > 0 && topic.studies.mastered === 0)),
  );
  const preferred = unlockedTopics.filter((topic) => topic.done < topic.target);
  const fallback = unlockedTopics.filter((topic) => topic.done < topic.total);
  let focusTopics = (preferred.length ? preferred : fallback).slice(0, 2);
  if (weakTopics.length && !focusTopics.some((topic) => topic.name === weakTopics[0].name)) {
    if (focusTopics.length >= 2) focusTopics[1] = weakTopics[0];
    else focusTopics.push(weakTopics[0]);
  }
  if (!focusTopics.length && unlockedTopics.length) {
    focusTopics = unlockedTopics.slice(0, 1);
  }

  const coachDailyPlan = Array.isArray(coachCache?.plan?.dailyPlan)
    ? coachCache.plan.dailyPlan
    : [];
  const coachMinutes = coachDailyPlan.reduce(
    (sum, item) => sum + (Number(item?.minutes) || 0),
    0,
  );
  let dailyMinutes = coachMinutes > 0 ? Math.min(240, coachMinutes) : 60;
  let dailyCount = clampInt(Math.round(dailyMinutes / 15), 2, 8, 4);
  if (weakTopics.length > 0) {
    dailyCount = Math.max(2, dailyCount - 1);
    dailyMinutes = Math.max(30, dailyMinutes - 15);
  }

  const problemsByTopic = new Map();
  for (const problem of problems) {
    if (problem.done) continue;
    for (const top of problem.tops) {
      if (!problemsByTopic.has(top)) problemsByTopic.set(top, []);
      problemsByTopic.get(top).push(problem);
    }
  }
  const sortProblem = (left, right) => {
    const leftDifficulty = left.difficulty || 99;
    const rightDifficulty = right.difficulty || 99;
    if (leftDifficulty !== rightDifficulty) return leftDifficulty - rightDifficulty;
    const leftP = left.pid.startsWith("P");
    const rightP = right.pid.startsWith("P");
    if (leftP !== rightP) return leftP ? -1 : 1;
    return left.pid.localeCompare(right.pid, "en", { numeric: true });
  };
  for (const list of problemsByTopic.values()) list.sort(sortProblem);

  const used = new Set();
  const takeFromTopics = (names, count) => {
    let remaining = count;
    const groups = [];
    for (const name of names) {
      if (remaining <= 0) break;
      const pool = problemsByTopic.get(name) || [];
      const picked = [];
      for (const problem of pool) {
        if (picked.length >= remaining) break;
        if (used.has(problem.pid)) continue;
        used.add(problem.pid);
        picked.push({
          platform: "luogu",
          pid: problem.pid,
          title: problem.title,
          difficulty: problem.difficulty,
          difficultyLabel: DIFFICULTY[problem.difficulty] || "未评级",
          tags: problem.tops,
        });
      }
      if (picked.length > 0) {
        groups.push({ topic: name, count: picked.length, problems: picked });
        remaining -= picked.length;
      }
    }
    return { groups, remaining };
  };
  const focusNames = focusTopics.map((topic) => topic.name);
  const otherNames = unlockedTopics
    .map((topic) => topic.name)
    .filter((name) => !focusNames.includes(name));
  const weekdayLabels = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const week = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const day = addDaysToDay(today, offset);
    const weekday = weekdayLabels[new Date(`${day}T12:00:00+08:00`).getDay()];
    let groups = [];
    let wantTotal = dailyCount;
    if (focusNames.length >= 2) {
      const wants = [
        [focusNames[0], Math.ceil(dailyCount / 2)],
        [focusNames[1], Math.floor(dailyCount / 2)],
      ];
      for (const [name, want] of wants) {
        if (want <= 0) continue;
        const taken = takeFromTopics([name], want);
        groups.push(...taken.groups);
        wantTotal -= taken.groups.reduce((sum, item) => sum + item.count, 0);
      }
    } else if (focusNames.length === 1) {
      const taken = takeFromTopics([focusNames[0]], wantTotal);
      groups.push(...taken.groups);
      wantTotal -= taken.groups.reduce((sum, item) => sum + item.count, 0);
    }
    if (wantTotal > 0) {
      const taken = takeFromTopics([...focusNames, ...otherNames], wantTotal);
      groups.push(...taken.groups);
    }
    groups = groups.filter((group) => group.count > 0);
    const reviewDue = studyRecords
      .filter(
        (record) =>
          record.review?.nextAt &&
          record.review.nextAt <= day &&
          record.status !== "mastered",
      )
      .map((record) => ({
        key: record.key,
        subject: record.subject,
        title: record.title || record.id,
        nextAt: record.review.nextAt,
        mastery: record.mastery || 0,
      }));
    week.push({
      day,
      weekday,
      isToday: offset === 0,
      topics: groups,
      total: groups.reduce((sum, group) => sum + group.count, 0),
      reviews: reviewDue.slice(0, 6),
      reviewCount: reviewDue.length,
    });
  }
  const todayPlan = week[0] || null;
  const adjustments = [];
  adjustments.push(
    `每日目标 ${dailyCount} 题 · 约 ${dailyMinutes} 分钟${coachMinutes > 0 ? "（参考 AI 教练每日计划）" : "（默认节奏，AI 教练评估后自动调整）"}`,
  );
  if (focusTopics.length) {
    adjustments.push(
      `当前路线重点：${focusTopics
        .map(
          (topic) =>
            `${topic.name}（路线目标 ${topic.done}/${topic.target}，共 ${formatNumber(topic.total)} 题）`,
        )
        .join(" → ")}`,
    );
  }
  if (weakTopics.length) {
    adjustments.push(
      `最近在 ${weakTopics.map((topic) => topic.name).join("、")} 提问较多且掌握度偏低：今天减少新题量，优先复盘笔记与例题`,
    );
  }
  const dueToday = todayPlan?.reviewCount || 0;
  if (dueToday > 0) {
    adjustments.push(`今天有 ${dueToday} 道到期复习，先复习再开新题`);
  } else if (todayPlan?.topics?.length) {
    adjustments.push("今天没有到期复习，按路线推进新题");
  }
  const activeMonth = months[activeMonthIndex];
  if (activeMonth) {
    adjustments.push(
      `本月主题「${activeMonth.theme}」：已完成 ${activeMonth.done}/${formatNumber(activeMonth.total)}`,
    );
  }

  const fingerprint = planFingerprint({
    day: today,
    monthDone: months.map((month) => month.done),
    study: studyRecords
      .map((record) => [
        record.key,
        record.status,
        record.mastery,
        record.askCount,
        record.codeQuality,
        record.review?.nextAt || "",
        record.updatedAt || "",
      ])
      .sort(),
  });
  return {
    title: TRAINING_PLAN_12M.title,
    startMonth: TRAINING_PLAN_12M.startMonth,
    activeMonthIndex,
    activeMonth: months[activeMonthIndex]?.month || "",
    total,
    done,
    percent: percentOf(done, total),
    classified,
    unclassified,
    topics,
    topicCoverage: { total: rows.length, classified, unclassified },
    months,
    roadmap,
    focusTopics: focusTopics.map((topic) => ({
      name: topic.name,
      done: topic.done,
      total: topic.total,
      target: topic.target,
      percent: topic.percent,
      asks: topic.studies.asks,
      avgMastery: topic.studies.avgMastery,
    })),
    weakTopics: weakTopics.map((topic) => topic.name),
    dailyCount,
    dailyMinutes,
    todayPlan,
    week,
    adjustments,
    fingerprint,
  };
}

function collectStudyByTopic(records, subject, namesById) {
  const map = new Map();
  for (const record of records) {
    if (record.subject !== subject) continue;
    const names = namesById.get(String(record.id || ""));
    if (!names) continue;
    const active =
      record.status !== "todo" ||
      Number(record.askCount) > 0 ||
      Number(record.mastery) > 0 ||
      Number(record.timeSec) > 0;
    if (!active) continue;
    for (const name of names) {
      const entry = map.get(name) || {
        studied: 0,
        mastered: 0,
        asks: 0,
        timeSec: 0,
        masterySum: 0,
        masteryCount: 0,
      };
      entry.studied += 1;
      if (Number(record.mastery) >= 4) entry.mastered += 1;
      entry.asks += Number(record.askCount) || 0;
      entry.timeSec += Number(record.timeSec) || 0;
      if (Number(record.mastery) > 0) {
        entry.masterySum += Number(record.mastery);
        entry.masteryCount += 1;
      }
      map.set(name, entry);
    }
  }
  return map;
}

function buildWeekPlanForSubject({
  subject,
  focusNames,
  otherNames,
  pools,
  dailyCount,
  today,
  studyRecords,
}) {
  const used = new Set();
  const take = (names, count) => {
    let remaining = count;
    const groups = [];
    for (const name of names) {
      if (remaining <= 0) break;
      const pool = pools.get(name) || [];
      const picked = [];
      for (const item of pool) {
        if (picked.length >= remaining) break;
        if (used.has(item.uid)) continue;
        used.add(item.uid);
        picked.push(item);
      }
      if (picked.length > 0) {
        groups.push({ topic: name, count: picked.length, problems: picked });
        remaining -= picked.length;
      }
    }
    return { groups, remaining };
  };
  const weekdayLabels = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const week = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const day = addDaysToDay(today, offset);
    const weekday = weekdayLabels[new Date(`${day}T12:00:00+08:00`).getDay()];
    let groups = [];
    let need = dailyCount;
    if (focusNames.length >= 2) {
      const wants = [
        [focusNames[0], Math.ceil(dailyCount / 2)],
        [focusNames[1], Math.floor(dailyCount / 2)],
      ];
      for (const [name, want] of wants) {
        if (want <= 0) continue;
        const taken = take([name], want);
        groups.push(...taken.groups);
        need -= taken.groups.reduce((sum, item) => sum + item.count, 0);
      }
    } else if (focusNames.length === 1) {
      const taken = take([focusNames[0]], need);
      groups.push(...taken.groups);
      need -= taken.groups.reduce((sum, item) => sum + item.count, 0);
    }
    if (need > 0) {
      const taken = take([...focusNames, ...otherNames], need);
      groups.push(...taken.groups);
    }
    groups = groups.filter((group) => group.count > 0);
    const reviewDue = studyRecords
      .filter(
        (record) =>
          record.subject === subject &&
          record.review?.nextAt &&
          record.review.nextAt <= day &&
          record.status !== "mastered",
      )
      .map((record) => ({
        key: record.key,
        subject: record.subject,
        title: record.title || record.id,
        nextAt: record.review.nextAt,
        mastery: record.mastery || 0,
      }));
    week.push({
      day,
      weekday,
      isToday: offset === 0,
      topics: groups,
      total: groups.reduce((sum, group) => sum + group.count, 0),
      reviews: reviewDue.slice(0, 6),
      reviewCount: reviewDue.length,
    });
  }
  return week;
}

function makeTopicStats(stat, learned) {
  const total = Number(stat?.total || 0);
  const done = Number(stat?.done || 0);
  return {
    total,
    done,
    percent: percentOf(done, total),
    studies: {
      studied: Number(learned?.studied || 0),
      mastered: Number(learned?.mastered || 0),
      asks: Number(learned?.asks || 0),
      timeSec: Number(learned?.timeSec || 0),
      avgMastery:
        learned && learned.masteryCount > 0
          ? Number((learned.masterySum / learned.masteryCount).toFixed(1))
          : 0,
    },
  };
}

function computeFocusAndWeak(unlockedTopics, studyMap) {
  const weakTopics = unlockedTopics.filter(
    (topic) =>
      Number(studyMap.get(topic.name)?.asks || 0) >= 2 &&
      (Number(
        (() => {
          const s = studyMap.get(topic.name);
          return s && s.masteryCount > 0 ? s.masterySum / s.masteryCount : 0;
        })(),
      ) <= 2 ||
        (Number(studyMap.get(topic.name)?.studied || 0) > 0 &&
          Number(studyMap.get(topic.name)?.mastered || 0) === 0)),
  );
  return weakTopics;
}

const CUDA_ROADMAP_PHASES = [
  {
    id: "c1",
    title: "阶段 1 · 基础算子",
    topics: [{ name: "基础算子", requires: [] }],
  },
  {
    id: "c2",
    title: "阶段 2 · GEMM / 矩阵",
    topics: [{ name: "GEMM / 矩阵", requires: ["基础算子"] }],
  },
  {
    id: "c3",
    title: "阶段 3 · Attention / 推理",
    topics: [{ name: "Attention / 推理", requires: ["基础算子", "GEMM / 矩阵"] }],
  },
  {
    id: "c4",
    title: "阶段 4 · 状态递推 / 训练",
    topics: [{ name: "状态递推 / 训练", requires: ["基础算子"] }],
  },
];

function cudaPlan() {
  return memoize("cuda:plan", MEMO_TTL_MS, loadCudaPlan);
}

async function loadCudaPlan() {
  const [items, studyStore, coachCache] = await Promise.all([
    cudaList(),
    readStudyStore(),
    readCoachPlanCache("cuda"),
  ]);
  const today = beijingDay();
  const groupOfBank = (bank) => CUDA_BANK_GROUPS[bank] || "其他";
  const topicNames = CUDA_ROADMAP_PHASES.flatMap((phase) =>
    phase.topics.map((topic) => topic.name),
  );
  if (items.some((item) => groupOfBank(item.bank) === "其他")) topicNames.push("其他");
  const topicCounts = new Map(topicNames.map((name) => [name, { name, total: 0, done: 0 }]));
  const topicByItem = new Map();
  const bankOrder = [...new Set(items.map((item) => item.bank))];
  const pools = new Map();
  for (const item of items) {
    const group = groupOfBank(item.bank);
    const stat = topicCounts.get(group) || { name: group, total: 0, done: 0 };
    stat.total += 1;
    if (item.done) stat.done += 1;
    topicCounts.set(group, stat);
    topicByItem.set(`${item.bank}:${item.id}`, group);
    if (!item.done) {
      if (!pools.has(group)) pools.set(group, []);
      pools.get(group).push({
        uid: `cuda:${item.bank}:${item.id}`,
        kind: "cuda",
        bank: item.bank,
        id: item.id,
        title: item.title,
        label: `${item.bank} #${item.id} ${item.title}`.trim(),
      });
    }
  }
  for (const pool of pools.values()) {
    pool.sort((left, right) => {
      const bankDiff =
        bankOrder.indexOf(left.bank) - bankOrder.indexOf(right.bank);
      if (bankDiff !== 0) return bankDiff;
      return left.id.localeCompare(right.id, "en", { numeric: true });
    });
  }
  const records = Object.values(studyStore?.items || {});
  const studyByTopic = collectStudyByTopic(records, "cuda", new Map(
    [...topicByItem.entries()].map(([key, group]) => [key, [group]]),
  ));
  const roadmapDefs = [
    ...CUDA_ROADMAP_PHASES,
    ...(topicNames.includes("其他")
      ? [{ id: "c5", title: "阶段 5 · 其他算子", topics: [{ name: "其他", requires: ["基础算子"] }] }]
      : []),
  ];
  const roadmap = roadmapDefs.map((phase) => ({
    id: phase.id,
    title: phase.title,
    topics: phase.topics.map((definition) => {
      const stat = topicCounts.get(definition.name) || {
        name: definition.name,
        total: 0,
        done: 0,
      };
      const learned = studyByTopic.get(definition.name);
      const base = makeTopicStats(stat, learned);
      const prereqStatus = (definition.requires || []).map((name) => {
        const prerequisite = topicCounts.get(name);
        const prerequisiteStudy = studyByTopic.get(name);
        return {
          name,
          done: Number(prerequisite?.done || 0),
          studied: Number(prerequisiteStudy?.studied || 0),
          satisfied:
            Number(prerequisite?.done || 0) > 0 ||
            Number(prerequisiteStudy?.studied || 0) > 0,
        };
      });
      const unlocked = prereqStatus.every((item) => item.satisfied);
      const target = Math.min(stat.total, Math.max(2, Math.round(stat.total * 0.05)));
      return {
        name: definition.name,
        requires: definition.requires || [],
        prereqStatus,
        unlocked,
        ...base,
        target,
      };
    }),
  }));
  const unlockedTopics = roadmap.flatMap((phase) =>
    phase.topics.filter((topic) => topic.unlocked && topic.total > 0),
  );
  const weakTopics = computeFocusAndWeak(unlockedTopics, studyByTopic);
  const preferred = unlockedTopics.filter((topic) => topic.done < topic.target);
  const fallback = unlockedTopics.filter((topic) => topic.done < topic.total);
  let focusTopics = (preferred.length ? preferred : fallback).slice(0, 2);
  if (weakTopics.length && !focusTopics.some((topic) => topic.name === weakTopics[0].name)) {
    if (focusTopics.length >= 2) focusTopics[1] = weakTopics[0];
    else focusTopics.push(weakTopics[0]);
  }
  if (!focusTopics.length && unlockedTopics.length) focusTopics = unlockedTopics.slice(0, 1);
  const coachDailyPlan = Array.isArray(coachCache?.plan?.dailyPlan)
    ? coachCache.plan.dailyPlan
    : [];
  const coachMinutes = coachDailyPlan.reduce(
    (sum, item) => sum + (Number(item?.minutes) || 0),
    0,
  );
  let dailyMinutes = coachMinutes > 0 ? Math.min(240, coachMinutes) : 90;
  let dailyCount = clampInt(Math.round(dailyMinutes / 45), 1, 4, 2);
  if (weakTopics.length) {
    dailyCount = Math.max(1, dailyCount - 1);
    dailyMinutes = Math.max(45, dailyMinutes - 30);
  }
  const focusNames = focusTopics.map((topic) => topic.name);
  const otherNames = unlockedTopics
    .map((topic) => topic.name)
    .filter((name) => !focusNames.includes(name));
  const week = buildWeekPlanForSubject({
    subject: "cuda",
    focusNames,
    otherNames,
    pools,
    dailyCount,
    today,
    studyRecords: records,
  });
  const adjustments = [
    `每日目标 ${dailyCount} 道 CUDA 题 · 约 ${dailyMinutes} 分钟${coachMinutes > 0 ? "（参考 AI 教练每日计划）" : "（默认节奏）"}`,
  ];
  if (focusTopics.length) {
    adjustments.push(
      `当前路线重点：${focusTopics
        .map((topic) => `${topic.name}（${topic.done}/${topic.total}）`)
        .join(" → ")}`,
    );
  }
  if (weakTopics.length) {
    adjustments.push(
      `最近在 ${weakTopics.map((topic) => topic.name).join("、")} 提问较多且掌握度偏低：今天减少新题，先复盘 kernel 思路与笔记`,
    );
  }
  if (week[0]?.reviewCount) adjustments.push(`今天有 ${week[0].reviewCount} 道到期复习`);
  const fingerprint = planFingerprint({
    day: today,
    subject: "cuda",
    done: items.filter((item) => item.done).length,
    study: records
      .filter((record) => record.subject === "cuda")
      .map((record) => [record.key, record.status, record.mastery, record.askCount, record.updatedAt || ""])
      .sort(),
  });
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  return {
    subject: "cuda",
    title: "CUDA 算子训练计划",
    total,
    done,
    percent: percentOf(done, total),
    roadmap,
    topics: [...topicCounts.values()].map((stat) => ({
      name: stat.name,
      total: stat.total,
      done: stat.done,
    })),
    focusTopics: focusTopics.map((topic) => ({
      name: topic.name,
      done: topic.done,
      total: topic.total,
      target: topic.target,
      percent: topic.percent,
      asks: topic.studies.asks,
      avgMastery: topic.studies.avgMastery,
    })),
    weakTopics: weakTopics.map((topic) => topic.name),
    dailyCount,
    dailyMinutes,
    todayPlan: week[0],
    week,
    adjustments,
    fingerprint,
  };
}

function mathProofPlan() {
  return memoize("proof:plan", MEMO_TTL_MS, loadMathProofPlan);
}

async function loadMathProofPlan() {
  const [bankRaw, planRaw, studyStore, coachCache] = await Promise.all([
    readFile(path.join(MATH_PROOF_DIR, "question-bank.json"), "utf8"),
    readFile(path.join(MATH_PROOF_DIR, "plan.json"), "utf8"),
    readStudyStore(),
    readCoachPlanCache("proof"),
  ]);
  const bank = JSON.parse(bankRaw);
  const plan = JSON.parse(planRaw);
  const today = beijingDay();
  const questionsByLesson = new Map();
  for (const item of bank.items || []) {
    const lessonId = String(item.lessonId || "");
    if (!questionsByLesson.has(lessonId)) questionsByLesson.set(lessonId, []);
    questionsByLesson.get(lessonId).push(item);
  }
  const records = Object.values(studyStore?.items || {});
  const recordByLesson = new Map();
  for (const record of records) {
    if (record.subject === "proof") recordByLesson.set(String(record.id || ""), record);
  }
  const lessonTitleById = planLessonTitleMap(plan);
  const topicCounts = new Map();
  const idToName = new Map();
  const pools = new Map();
  const lessonsOrdered = [];
  let previousLessonId = null;
  for (const stage of plan.stages || []) {
    for (const lesson of stage.lessons || []) {
      const lessonId = String(lesson.id || "");
      const title = String(lesson.title || lessonId);
      const points = Array.isArray(lesson.points) ? lesson.points : [];
      const learned = normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
        (value) => value >= 1 && value <= points.length,
      );
      const record = recordByLesson.get(lessonId);
      const recordSolved =
        record && (record.status === "solved" || record.status === "mastered");
      const done = lesson.status === "done" || recordSolved ? points.length : learned.length;
      topicCounts.set(title, { name: title, total: points.length, done });
      idToName.set(lessonId, [title]);
      const pool = [];
      points.forEach((point, index) => {
        const pointIndex = index + 1;
        if (!learned.includes(pointIndex)) {
          pool.push({
            uid: `proof:${lessonId}:p${pointIndex}`,
            kind: "proof",
            lessonId,
            pointIndex,
            title: `学习点 ${pointIndex}`,
            label: `${title} · 学习点 ${pointIndex}：${String(point).slice(0, 70)}`,
          });
        }
      });
      for (const question of questionsByLesson.get(lessonId) || []) {
        pool.push({
          uid: `proof:${lessonId}:q${question.id}`,
          kind: "proof",
          lessonId,
          questionId: String(question.id || ""),
          title: String(question.title || ""),
          label: `${title} · 练习 ${question.id} ${question.title || ""}`,
        });
      }
      pools.set(title, pool);
      const hasExplicit = Array.isArray(lesson.requires);
      const requiresIds = hasExplicit
        ? lesson.requires.map(String)
        : previousLessonId
          ? [previousLessonId]
          : [];
      lessonsOrdered.push({
        id: lessonId,
        title,
        stageId: String(stage.id || `stage-${lessonsOrdered.length}`),
        stageTitle: String(stage.title || ""),
        requiresIds,
        requires: requiresIds.map((id) => lessonTitleById.get(id) || id),
        total: points.length,
        done,
        learnedCount: learned.length,
        record,
      });
      previousLessonId = lessonId;
    }
  }
  const studyByTopic = collectStudyByTopic(records, "proof", idToName);
  const stages = [];
  const stageMap = new Map();
  for (const lesson of lessonsOrdered) {
    if (!stageMap.has(lesson.stageId)) {
      const entry = { id: lesson.stageId, title: lesson.stageTitle, topics: [] };
      stageMap.set(lesson.stageId, entry);
      stages.push(entry);
    }
    const stat = topicCounts.get(lesson.title);
    const learned = studyByTopic.get(lesson.title);
    const base = makeTopicStats(stat, learned);
    const prereqStatus = lesson.requires.map((name) => {
      const prerequisite = topicCounts.get(name);
      const prerequisiteStudy = studyByTopic.get(name);
      const total = Number(prerequisite?.total || 0);
      const done = Number(prerequisite?.done || 0);
      return {
        name,
        done,
        studied: Number(prerequisiteStudy?.studied || 0),
        satisfied: total > 0 && done >= total,
      };
    });
    stageMap.get(lesson.stageId).topics.push({
      name: lesson.title,
      requires: lesson.requires,
      requiresIds: lesson.requiresIds,
      prereqStatus,
      unlocked: prereqStatus.every((item) => item.satisfied),
      ...base,
      target: Math.max(1, base.total),
      lessonId: lesson.id,
    });
  }
  const unlockedTopics = stages.flatMap((phase) =>
    phase.topics.filter((topic) => topic.unlocked && topic.total > 0),
  );
  const weakTopics = computeFocusAndWeak(unlockedTopics, studyByTopic);
  const preferred = unlockedTopics.filter((topic) => topic.done < topic.total);
  let focusTopics = (preferred.length ? preferred : unlockedTopics).slice(0, 2);
  if (weakTopics.length && !focusTopics.some((topic) => topic.name === weakTopics[0].name)) {
    if (focusTopics.length >= 2) focusTopics[1] = weakTopics[0];
    else focusTopics.push(weakTopics[0]);
  }
  const coachDailyPlan = Array.isArray(coachCache?.plan?.dailyPlan)
    ? coachCache.plan.dailyPlan
    : [];
  const coachMinutes = coachDailyPlan.reduce(
    (sum, item) => sum + (Number(item?.minutes) || 0),
    0,
  );
  let dailyMinutes = coachMinutes > 0 ? Math.min(240, coachMinutes) : 45;
  let dailyCount = clampInt(Math.round(dailyMinutes / 20), 1, 5, 2);
  if (weakTopics.length) dailyCount = Math.max(1, dailyCount - 1);
  const focusNames = focusTopics.map((topic) => topic.name);
  const otherNames = unlockedTopics
    .map((topic) => topic.name)
    .filter((name) => !focusNames.includes(name));
  const week = buildWeekPlanForSubject({
    subject: "proof",
    focusNames,
    otherNames,
    pools,
    dailyCount,
    today,
    studyRecords: records,
  });
  const totalLessons = lessonsOrdered.length;
  const doneLessons = lessonsOrdered.filter((lesson) => lesson.done >= lesson.total && lesson.total > 0).length;
  const pointsTotal = lessonsOrdered.reduce((sum, lesson) => sum + lesson.total, 0);
  const pointsDone = lessonsOrdered.reduce((sum, lesson) => sum + Math.min(lesson.done, lesson.total), 0);
  const lockedTopics = stages.flatMap((phase) =>
    phase.topics.filter((topic) => !topic.unlocked && topic.total > 0),
  );
  const adjustments = [
    `每日目标 ${dailyCount} 个学习点/练习 · 约 ${dailyMinutes} 分钟${coachMinutes > 0 ? "（参考 AI 教练每日计划）" : "（默认节奏）"}`,
  ];
  if (focusTopics.length) {
    adjustments.push(
      `当前章节重点：${focusTopics
        .map((topic) => `${topic.name}（学习点 ${topic.done}/${topic.total}）`)
        .join(" → ")}`,
    );
  }
  if (lockedTopics.length) {
    adjustments.push(
      `还有 ${lockedTopics.length} 个章节等待前置完成：${lockedTopics
        .slice(0, 3)
        .map((topic) => `${topic.name}（先学 ${(topic.requires || []).join(" / ")}）`)
        .join("；")}`,
    );
  }
  if (weakTopics.length) {
    adjustments.push(
      `最近在 ${weakTopics.map((topic) => topic.name).join("、")} 提问较多且掌握度偏低：今天减少新内容，先复盘定义与例题`,
    );
  }
  if (week[0]?.reviewCount) adjustments.push(`今天有 ${week[0].reviewCount} 个到期复习`);
  const fingerprint = planFingerprint({
    day: today,
    subject: "proof",
    done: pointsDone,
    study: records
      .filter((record) => record.subject === "proof")
      .map((record) => [record.key, record.status, record.mastery, record.askCount, record.updatedAt || ""])
      .sort(),
  });
  return {
    subject: "proof",
    title: String(plan.title || "数学学习计划"),
    total: pointsTotal,
    done: pointsDone,
    percent: percentOf(pointsDone, pointsTotal),
    lessonsTotal: totalLessons,
    lessonsDone: doneLessons,
    roadmap: stages,
    graph: buildPlanGraph(plan, stages),
    topics: [...topicCounts.values()].map((stat) => ({
      name: stat.name,
      total: stat.total,
      done: stat.done,
    })),
    focusTopics: focusTopics.map((topic) => ({
      name: topic.name,
      done: topic.done,
      total: topic.total,
      target: topic.target,
      percent: topic.percent,
      asks: topic.studies.asks,
      avgMastery: topic.studies.avgMastery,
    })),
    weakTopics: weakTopics.map((topic) => topic.name),
    dailyCount,
    dailyMinutes,
    todayPlan: week[0],
    week,
    adjustments,
    fingerprint,
  };
}

function systemDesignPlan() {
  return memoize("system:plan", MEMO_TTL_MS, loadSystemDesignPlan);
}

async function loadSystemDesignPlan() {
  const [planRaw, bankRaw, studyStore, coachCache] = await Promise.all([
    readFile(path.join(SYSTEM_DESIGN_DIR, "plan.json"), "utf8"),
    readFile(path.join(SYSTEM_DESIGN_DIR, "question-bank.json"), "utf8"),
    readStudyStore(),
    readCoachPlanCache("system"),
  ]);
  const learningPlan = JSON.parse(planRaw);
  const bank = JSON.parse(bankRaw);
  const today = beijingDay();
  const records = Object.values(studyStore?.items || {});
  const recordByLesson = new Map();
  for (const record of records) {
    if (record.subject !== "system") continue;
    const id = String(record.id || "");
    if (!id.startsWith("track:")) recordByLesson.set(id, record);
  }
  const questionsByLesson = new Map();
  for (const item of bank.items || []) {
    const lessonId = String(item.lessonId || "");
    if (!questionsByLesson.has(lessonId)) questionsByLesson.set(lessonId, []);
    questionsByLesson.get(lessonId).push(item);
  }
  const lessonTitleById = planLessonTitleMap(learningPlan);
  const topicCounts = new Map();
  const idToName = new Map();
  const pools = new Map();
  const lessonsOrdered = [];
  let previousLessonId = null;
  for (const stage of learningPlan.stages || []) {
    for (const lesson of stage.lessons || []) {
      const lessonId = String(lesson.id || "");
      const title = String(lesson.title || lessonId);
      const points = Array.isArray(lesson.points) ? lesson.points : [];
      const learned = normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
        (value) => value >= 1 && value <= points.length,
      );
      const record = recordByLesson.get(lessonId);
      const recordSolved =
        record && (record.status === "solved" || record.status === "mastered");
      const done = lesson.status === "done" || recordSolved ? points.length : learned.length;
      topicCounts.set(title, { name: title, total: points.length, done });
      idToName.set(lessonId, [title]);
      const pool = [];
      points.forEach((point, index) => {
        const pointIndex = index + 1;
        if (!learned.includes(pointIndex)) {
          pool.push({
            uid: `system:${lessonId}:p${pointIndex}`,
            kind: "system",
            lessonId,
            pointIndex,
            title: `学习点 ${pointIndex}`,
            label: `${title} · 学习点 ${pointIndex}：${String(point).slice(0, 70)}`,
          });
        }
      });
      for (const question of questionsByLesson.get(lessonId) || []) {
        pool.push({
          uid: `system:${lessonId}:q${question.id}`,
          kind: "system",
          lessonId,
          questionId: String(question.id || ""),
          title: String(question.title || ""),
          label: `${title} · 练习 ${question.id} ${question.title || ""}`,
        });
      }
      pools.set(title, pool);
      const hasExplicit = Array.isArray(lesson.requires);
      const requiresIds = hasExplicit
        ? lesson.requires.map(String)
        : previousLessonId
          ? [previousLessonId]
          : [];
      lessonsOrdered.push({
        id: lessonId,
        title,
        stageId: String(stage.id || `stage-${lessonsOrdered.length}`),
        stageTitle: String(stage.title || ""),
        requiresIds,
        requires: requiresIds.map((id) => lessonTitleById.get(id) || id),
        total: points.length,
        done,
      });
      previousLessonId = lessonId;
    }
  }
  const studyByLesson = collectStudyByTopic(records, "system", idToName);
  const roadmapPhases = [];
  for (const stage of learningPlan.stages || []) {
    const stageId = String(stage.id || "");
    const stageLessons = lessonsOrdered.filter((lesson) => lesson.stageId === stageId);
    const topics = stageLessons.map((lesson) => {
      const stat = topicCounts.get(lesson.title);
      const learned = studyByLesson.get(lesson.title);
      const base = makeTopicStats(stat, learned);
      const prereqStatus = lesson.requires.map((name) => {
        const prerequisite = topicCounts.get(name);
        const prerequisiteStudy = studyByLesson.get(name);
        const total = Number(prerequisite?.total || 0);
        const done = Number(prerequisite?.done || 0);
        return {
          name,
          done,
          studied: Number(prerequisiteStudy?.studied || 0),
          satisfied: total > 0 && done >= total,
        };
      });
      return {
        name: lesson.title,
        requires: lesson.requires,
        requiresIds: lesson.requiresIds,
        prereqStatus,
        unlocked: prereqStatus.every((item) => item.satisfied),
        ...base,
        target: Math.max(1, base.total),
        lessonId: lesson.id,
      };
    });
    roadmapPhases.push({
      id: stageId,
      title: String(stage.title || stageId),
      shortTitle: String(stage.shortTitle || stage.title || stageId),
      topics,
    });
  }
  const trackStats = new Map();
  for (const phase of roadmapPhases) {
    const total = phase.topics.reduce((sum, topic) => sum + Number(topic.total || 0), 0);
    const done = phase.topics.reduce(
      (sum, topic) => sum + Math.min(Number(topic.done || 0), Number(topic.total || 0)),
      0,
    );
    trackStats.set(phase.title, {
      name: phase.shortTitle || phase.title,
      total,
      done,
    });
  }
  const unlockedLessons = roadmapPhases.flatMap((phase) =>
    phase.topics.filter((topic) => topic.unlocked && topic.total > 0),
  );
  const weakTopics = computeFocusAndWeak(unlockedLessons, studyByLesson);
  const preferred = unlockedLessons.filter((topic) => topic.done < topic.total);
  let focusTopics = (preferred.length ? preferred : unlockedLessons).slice(0, 2);
  if (weakTopics.length && !focusTopics.some((topic) => topic.name === weakTopics[0].name)) {
    if (focusTopics.length >= 2) focusTopics[1] = weakTopics[0];
    else focusTopics.push(weakTopics[0]);
  }
  const coachDailyPlan = Array.isArray(coachCache?.plan?.dailyPlan)
    ? coachCache.plan.dailyPlan
    : [];
  const coachMinutes = coachDailyPlan.reduce(
    (sum, item) => sum + (Number(item?.minutes) || 0),
    0,
  );
  let dailyMinutes = coachMinutes > 0 ? Math.min(240, coachMinutes) : 60;
  let dailyCount = clampInt(Math.round(dailyMinutes / 20), 1, 5, 2);
  if (weakTopics.length) dailyCount = Math.max(1, dailyCount - 1);
  const focusNames = focusTopics.map((topic) => topic.name);
  const otherNames = unlockedLessons
    .map((topic) => topic.name)
    .filter((name) => !focusNames.includes(name));
  const week = buildWeekPlanForSubject({
    subject: "system",
    focusNames,
    otherNames,
    pools,
    dailyCount,
    today,
    studyRecords: records,
  });
  const lockedTopics = roadmapPhases.flatMap((phase) =>
    phase.topics.filter((topic) => !topic.unlocked && topic.total > 0),
  );
  const adjustments = [
    `每日目标 ${dailyCount} 个学习点/练习 · 约 ${dailyMinutes} 分钟${coachMinutes > 0 ? "（参考 AI 教练每日计划）" : "（默认节奏）"}`,
  ];
  if (focusTopics.length) {
    adjustments.push(
      `当前章节重点：${focusTopics
        .map((topic) => `${topic.name}（学习点 ${topic.done}/${topic.total}）`)
        .join(" → ")}`,
    );
  }
  if (lockedTopics.length) {
    adjustments.push(
      `还有 ${lockedTopics.length} 个章节等待前置完成：${lockedTopics
        .slice(0, 3)
        .map((topic) => `${topic.name}（先学 ${(topic.requires || []).join(" / ")}）`)
        .join("；")}`,
    );
  }
  if (weakTopics.length) {
    adjustments.push(
      `最近在 ${weakTopics.map((topic) => topic.name).join("、")} 提问较多且掌握度偏低：今天减少新内容，先复盘笔记与例题`,
    );
  }
  if (week[0]?.reviewCount) adjustments.push(`今天有 ${week[0].reviewCount} 个到期复习`);
  const pointsTotal = lessonsOrdered.reduce((sum, lesson) => sum + lesson.total, 0);
  const pointsDone = lessonsOrdered.reduce(
    (sum, lesson) => sum + Math.min(lesson.done, lesson.total),
    0,
  );
  const fingerprint = planFingerprint({
    day: today,
    subject: "system",
    done: pointsDone,
    study: records
      .filter((record) => record.subject === "system")
      .map((record) => [record.key, record.status, record.mastery, record.askCount, record.updatedAt || ""])
      .sort(),
  });
  return {
    subject: "system",
    title: String(learningPlan.title || "系统设计学习计划"),
    total: pointsTotal,
    done: pointsDone,
    percent: percentOf(pointsDone, pointsTotal),
    roadmap: roadmapPhases,
    graph: buildPlanGraph(learningPlan, roadmapPhases),
    topics: [...trackStats.values()].map((stat) => ({
      name: stat.name,
      total: stat.total,
      done: stat.done,
    })),
    focusTopics: focusTopics.map((topic) => ({
      name: topic.name,
      done: topic.done,
      total: topic.total,
      target: topic.target,
      percent: topic.percent,
      asks: topic.studies.asks,
      avgMastery: topic.studies.avgMastery,
    })),
    weakTopics: weakTopics.map((topic) => topic.name),
    dailyCount,
    dailyMinutes,
    todayPlan: week[0],
    week,
    adjustments,
    fingerprint,
  };
}

function formatNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString("en-US") : "0";
}

function algoGroup(params) {
  const id = String(params?.id || "");
  if (!GROUP_RE.test(id)) throw new Error("无效的题单");
  return withAlgoDb((db) => {
    const group = db
      .prepare("SELECT id, platform, category, title, url FROM groups WHERE id = ?")
      .get(id);
    if (!group) throw new Error("没有找到该题单");
    const rows = db
      .prepare(
        `SELECT m.position, p.platform, p.pid, p.title, p.difficulty, p.tags, p.done,
                CASE WHEN p.statement IS NOT NULL AND length(p.statement) > 0 THEN 1 ELSE 0 END AS has_statement
           FROM members m
           JOIN problems p ON p.platform = m.platform AND p.pid = m.pid
          WHERE m.group_id = ?
          ORDER BY m.position ASC, m.pid ASC`,
      )
      .all(id);
    return {
      group: {
        id: String(group.id),
        platform: String(group.platform),
        category: String(group.category || ""),
        title: String(group.title || ""),
        url: String(group.url || ""),
      },
      total: rows.length,
      done: rows.filter((row) => row.done).length,
      items: rows.map((row) => {
        const difficulty = Number(row.difficulty ?? 0);
        return {
          platform: String(row.platform),
          pid: String(row.pid),
          title: String(row.title || ""),
          difficulty,
          difficultyLabel: DIFFICULTY[difficulty] || "未评级",
          tags: parseJsonArray(row.tags),
          done: Boolean(row.done),
          hasStatement: Boolean(row.has_statement),
        };
      }),
    };
  });
}

async function algoToggle(input) {
  const { platform, pid } = algoIdentity(input);
  const result = await runAlgoCli(["toggle", platform, pid], 20_000);
  if (result.exitCode !== 0) {
    throw new Error(result.stderr.trim() || result.stdout.trim() || "切换完成状态失败");
  }
  const row = withAlgoDb((db) =>
    db.prepare("SELECT done FROM problems WHERE platform = ? AND pid = ?").get(platform, pid),
  );
  return {
    platform,
    pid,
    done: Boolean(row?.done),
    output: result.stdout.trim(),
  };
}

const cudaCache = {
  list: { at: 0, value: null },
  stages: { at: 0, value: null },
  statements: new Map(),
  paths: new Map(),
};

function shellQuote(value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

async function sshCuda(command, timeoutMs = 30_000) {
  const { stdout } = await execFileAsync(
    "ssh",
    [
      "-T",
      "-o",
      "BatchMode=yes",
      "-o",
      "ConnectTimeout=8",
      CUDA_HOST,
      `cd ${CUDA_ROOT} && ${command}`,
    ],
    { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024, encoding: "utf8" },
  );
  return String(stdout || "").replace(ANSI_RE, "");
}

async function cudaList() {
  const now = Date.now();
  if (cudaCache.list.value && now - cudaCache.list.at < 60_000) return cudaCache.list.value;
  const text = await sshCuda("./practice.sh list all");
  const items = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const bank = parts[0].trim();
    const id = parts[1].trim();
    const rest = parts.slice(2).join("\t").trim();
    const statusMatch = rest.match(/^\[(待做|完成)\]/);
    const done = statusMatch?.[1] === "完成";
    let title = rest.replace(/^\[[^\]]+\]\s*/, "").trim();
    const idPrefix = new RegExp(`^.+?\\s+#${String(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+`);
    title = title.replace(idPrefix, "").replace(/\s{2,}/g, " ").trim() || rest.trim();
    if (!bank || !id) continue;
    items.push({ bank, id, title, done });
  }
  cudaCache.list = { at: now, value: items };
  return items;
}

async function cudaStages() {
  const now = Date.now();
  if (cudaCache.stages.value && now - cudaCache.stages.at < 600_000) return cudaCache.stages.value;
  const text = await sshCuda("cat docs/roadmap.md");
  const stages = [];
  for (const match of text.matchAll(/^##\s+(\d+)\s+·\s+(.+)$/gm)) {
    stages.push({ num: Number(match[1]), title: match[2].trim() });
  }
  cudaCache.stages = { at: now, value: stages };
  return stages;
}

function cudaOverview() {
  return memoize("cuda:overview", MEMO_TTL_MS, loadCudaOverview);
}

async function loadCudaOverview() {
  const [items, stages] = await Promise.all([cudaList(), cudaStages()]);
  const bankMap = new Map();
  let done = 0;
  for (const item of items) {
    const entry = bankMap.get(item.bank) || { bank: item.bank, total: 0, done: 0 };
    entry.total += 1;
    if (item.done) {
      entry.done += 1;
      done += 1;
    }
    bankMap.set(item.bank, entry);
  }
  const banks = [...bankMap.values()].sort((a, b) => b.total - a.total || a.bank.localeCompare(b.bank));
  return {
    total: items.length,
    done,
    banks,
    stages,
  };
}

async function cudaProblems(params) {
  const bank = PLATFORM_RE.test(String(params.bank || "")) ? String(params.bank) : "all";
  const status = ["all", "todo", "done"].includes(String(params.status))
    ? String(params.status)
    : "all";
  const query = cleanText(params.query, 100).toLowerCase();
  const offset = toInt(params.offset, 0, 0, 10_000);
  const limit = toInt(params.limit, 30, 1, 100);
  const all = await cudaList();
  const filtered = all.filter((item) => {
    if (bank !== "all" && item.bank !== bank) return false;
    if (status === "todo" && item.done) return false;
    if (status === "done" && !item.done) return false;
    if (query) {
      const haystack = `${item.bank} ${item.id} ${item.title}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
  return {
    total: filtered.length,
    offset,
    limit,
    items: filtered.slice(offset, offset + limit),
  };
}

async function cudaProblem(params) {
  const bank = String(params.bank || "");
  const id = String(params.id || "");
  if (!PLATFORM_RE.test(bank) || !PID_RE.test(id)) {
    throw new Error("无效的题库或题号");
  }
  const key = `${bank}:${id}`;
  const cached = cudaCache.statements.get(key);
  if (cached && Date.now() - cached.at < 600_000) return cached.value;
  const text = await sshCuda(`./practice.sh show ${bank} ${id}`);
  let meta = null;
  try {
    const items = await cudaList();
    meta = items.find((item) => item.bank === bank && item.id === id) || null;
  } catch {
    meta = null;
  }
  const value = {
    bank,
    id,
    title: meta?.title || "",
    done: Boolean(meta?.done),
    text: text.trim(),
  };
  cudaCache.statements.set(key, { at: Date.now(), value });
  return value;
}

function cudaIdentity(input) {
  const bank = String(input?.bank || "");
  const id = String(input?.id || "");
  if (!PLATFORM_RE.test(bank) || !PID_RE.test(id)) {
    throw new Error("无效的 CUDA 题库或题号");
  }
  return { bank, id };
}

async function cudaSourcePath(bank, id) {
  const key = `${bank}:${id}`;
  const cached = cudaCache.paths.get(key);
  if (cached && Date.now() - cached.at < 300_000) return cached.value;
  const out = await sshCuda(
    `./practice.sh source ${shellQuote(bank)} ${shellQuote(id)}`,
    30_000,
  );
  const filePath = out
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .pop() || "";
  if (!filePath.startsWith("/") || !/^[A-Za-z0-9._@+/-]+$/.test(filePath)) {
    throw new Error("无法定位 CUDA 源文件");
  }
  cudaCache.paths.set(key, { at: Date.now(), value: filePath });
  return filePath;
}

function cudaRelativePath(filePath) {
  return filePath.startsWith(`${CUDA_ROOT}/`)
    ? filePath.slice(CUDA_ROOT.length + 1)
    : filePath;
}

async function cudaReadFile(filePath) {
  const encoded = (await sshCuda(`base64 -w0 ${shellQuote(filePath)}`, 20_000)).trim();
  return Buffer.from(encoded, "base64").toString("utf8");
}

async function cudaEditor(input) {
  const { bank, id } = cudaIdentity(input);
  cudaCache.paths.delete(`${bank}:${id}`);
  const filePath = await cudaSourcePath(bank, id);
  const code = await cudaReadFile(filePath);
  return {
    bank,
    id,
    path: filePath,
    workRelativePath: cudaRelativePath(filePath),
    exists: true,
    code,
  };
}

async function cudaSave(input) {
  const { bank, id } = cudaIdentity(input);
  if (typeof input?.code !== "string") {
    throw new Error("code 必须是字符串");
  }
  if (Buffer.byteLength(input.code, "utf8") > 512 * 1024) {
    throw new Error("CUDA 代码文件超过 512 KiB 上限");
  }
  const filePath = await cudaSourcePath(bank, id);
  const encoded = Buffer.from(input.code, "utf8").toString("base64");
  await sshCuda(
    `printf '%s' ${shellQuote(encoded)} | base64 -d > ${shellQuote(filePath)}`,
    30_000,
  );
  return {
    bank,
    id,
    path: filePath,
    workRelativePath: cudaRelativePath(filePath),
    bytes: Buffer.byteLength(input.code, "utf8"),
  };
}

async function cudaTest(input) {
  const { bank, id } = cudaIdentity(input);
  try {
    const output = await sshCuda(
      `./practice.sh test ${shellQuote(bank)} ${shellQuote(id)}`,
      240_000,
    );
    return { bank, id, passed: true, output: output.trim() };
  } catch (error) {
    const stdout = String(error?.stdout || "").replace(ANSI_RE, "");
    const stderr = String(error?.stderr || error?.message || "").replace(ANSI_RE, "");
    return {
      bank,
      id,
      passed: false,
      output: [stdout, stderr].filter(Boolean).join("\n").trim(),
    };
  }
}

async function cudaToggle(input) {
  const { bank, id } = cudaIdentity(input);
  const output = await sshCuda(
    `./practice.sh toggle ${shellQuote(bank)} ${shellQuote(id)}`,
    30_000,
  );
  cudaCache.list = { at: 0, value: null };
  return { bank, id, output: output.trim() };
}

async function aiInfraOverview() {
  const [bankRaw, planRaw] = await Promise.all([
    readFile(path.join(AI_INFRA_DIR, "question-bank.json"), "utf8"),
    readFile(path.join(AI_INFRA_DIR, "plan.json"), "utf8"),
  ]);
  const bank = JSON.parse(bankRaw);
  const plan = JSON.parse(planRaw);
  const items = Array.isArray(bank.items) ? bank.items : [];
  const lessonMeta = new Map();
  for (const stage of plan.stages || []) {
    for (const lesson of stage.lessons || []) {
      lessonMeta.set(String(lesson.id), {
        id: String(lesson.id),
        title: String(lesson.title || lesson.id),
        outline: String(lesson.outline || ""),
        points: Array.isArray(lesson.points) ? lesson.points : [],
        questions: [],
      });
    }
  }
  for (const item of items) {
    const lessonId = String(item.lessonId || "");
    const lesson = lessonMeta.get(lessonId);
    if (lesson) {
      lesson.questions.push({
        id: String(item.id || ""),
        title: String(item.title || ""),
        pointIndex: Number(item.pointIndex || 0),
        prompt: String(item.question || ""),
        rubric: Array.isArray(item.rubric) ? item.rubric : [],
        answer: String(item.answer || ""),
        hints: Array.isArray(item.hints) ? item.hints : [],
      });
    }
  }
  return {
    subject: String(plan.subject || "ai-infra"),
    title: String(plan.title || "AI Infra"),
    goal: String(plan.goal?.summary || ""),
    total: items.length,
    lessons: [...lessonMeta.values()],
  };
}

function mathProofOverview() {
  return memoize("proof:overview", MEMO_TTL_MS, loadMathProofOverview);
}

async function loadMathProofOverview() {
  const [bankRaw, planRaw] = await Promise.all([
    readFile(path.join(MATH_PROOF_DIR, "question-bank.json"), "utf8"),
    readFile(path.join(MATH_PROOF_DIR, "plan.json"), "utf8"),
  ]);
  const bank = JSON.parse(bankRaw);
  const plan = JSON.parse(planRaw);
  const items = Array.isArray(bank.items) ? bank.items : [];
  const byLesson = new Map();
  for (const item of items) {
    const lessonId = String(item.lessonId || "");
    if (!byLesson.has(lessonId)) byLesson.set(lessonId, []);
    byLesson.get(lessonId).push({
      id: String(item.id || ""),
      title: String(item.title || ""),
      pointIndex: Number(item.pointIndex || 0),
      prompt: String(item.question || ""),
      rubric: Array.isArray(item.rubric) ? item.rubric : [],
      answer: String(item.answer || ""),
      hints: Array.isArray(item.hints) ? item.hints : [],
    });
  }
  const lessonTitleById = planLessonTitleMap(plan);
  let pointsTotal = 0;
  let pointsLearned = 0;
  let lessonsDone = 0;
  let lessonsTotal = 0;
  const stages = (plan.stages || []).map((stage) => {
    const lessons = (stage.lessons || []).map((lesson) => {
      const points = Array.isArray(lesson.points) ? lesson.points : [];
      const learned = normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
        (value) => value >= 1 && value <= points.length,
      );
      pointsTotal += points.length;
      pointsLearned += learned.length;
      lessonsTotal += 1;
      if (lesson.status === "done") lessonsDone += 1;
      const lessonId = String(lesson.id || "");
      return {
        id: lessonId,
        title: String(lesson.title || lessonId),
        outline: String(lesson.outline || ""),
        points,
        pointRefs: Array.isArray(lesson.pointRefs) ? lesson.pointRefs : [],
        sources: Array.isArray(lesson.sources) ? lesson.sources : [],
        status: String(lesson.status || "todo"),
        learnedPoints: learned,
        stageId: String(stage.id || ""),
        stageTitle: String(stage.title || ""),
        requires: (Array.isArray(lesson.requires) ? lesson.requires : []).map(String),
        requiresNames: (Array.isArray(lesson.requires) ? lesson.requires : []).map(
          (id) => lessonTitleById.get(String(id)) || String(id),
        ),
        questions: byLesson.get(lessonId) || [],
      };
    });
    return {
      id: String(stage.id || ""),
      title: String(stage.title || ""),
      shortTitle: String(stage.shortTitle || stage.title || ""),
      summary: String(stage.summary || ""),
      requires: Array.isArray(stage.requires) ? stage.requires.map(String) : [],
      requiresNames: (Array.isArray(stage.requires) ? stage.requires : []).map(
        (id) => lessonTitleById.get(String(id)) || String(id),
      ),
      references: Array.isArray(stage.references) ? stage.references : [],
      lessons,
    };
  });
  const currentLesson = stages
    .flatMap((stage) => stage.lessons)
    .find((lesson) => lesson.status !== "done");
  return {
    subject: String(plan.subject || "math-proof"),
    title: String(plan.title || "数学"),
    goal: String(plan.goal?.summary || ""),
    goalDetail: plan.goal && typeof plan.goal === "object" ? plan.goal : null,
    references: collectPlanReferences(plan),
    revision: plan.revision,
    total: items.length,
    stages,
    progress: {
      lessonsTotal,
      lessonsDone,
      pointsTotal,
      pointsLearned,
      percent: pointsTotal > 0 ? Math.round((pointsLearned / pointsTotal) * 100) : 0,
    },
    currentLessonId: currentLesson ? currentLesson.id : null,
  };
}

function clampInt(value, min, max, fallback = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function addDaysToDay(day, days) {
  const base = Date.parse(`${day}T00:00:00+08:00`);
  const next = new Date(base + days * 86_400_000);
  return beijingDayAt(next);
}

function completionApiKey() {
  return String(
    process.env.DPH_COMPLETION_API_KEY || process.env.OPENAI_API_KEY || "",
  ).trim();
}

async function callCoachModel(messages, options = {}) {
  const apiKey = completionApiKey();
  if (apiKey === "") {
    throw new Error("未配置模型凭据（OPENAI_API_KEY），无法调用 AI 教练");
  }
  const base = COMPLETION_BASE_URL.replace(/\/+$/, "");
  const response = await fetchWithRetry(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: COMPLETION_MODEL,
      messages,
      max_tokens: options.maxTokens || 1400,
      temperature: options.temperature ?? 0.5,
      stream: false,
      enable_thinking: false,
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `AI 教练请求失败（HTTP ${response.status}）${detail ? `：${detail.slice(0, 160)}` : ""}`,
    );
  }
  const payload = await response.json();
  return String(payload?.choices?.[0]?.message?.content ?? "").trim();
}

function escapeJsonControlChars(text) {
  let output = "";
  let inString = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (!inString) {
      if (char === '"') inString = true;
      output += char;
      continue;
    }
    if (char === '"') {
      inString = false;
      output += char;
      continue;
    }
    if (char === "\\") {
      const next = text[index + 1];
      if (next && '"\\/bfnrtu'.includes(next)) {
        output += char + next;
        index += 1;
      } else {
        output += "\\\\";
      }
      continue;
    }
    if (char === "\n") output += "\\n";
    else if (char === "\r") output += "\\r";
    else if (char === "\t") output += "\\t";
    else output += char;
  }
  return output;
}

function parseLooseJson(text) {
  const raw = String(text || "").trim();
  if (raw === "") return null;
  const candidates = [];
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
  if (fenced) candidates.push(fenced[1]);
  candidates.push(raw);
  const first = raw.indexOf("{");
  const last = raw.lastIndexOf("}");
  if (first >= 0 && last > first) candidates.push(raw.slice(first, last + 1));
  for (let start = first; start >= 0 && start < raw.length; start = raw.indexOf("{", start + 1)) {
    let depth = 0;
    let inString = false;
    let escaped = false;
    let end = -1;
    for (let index = start; index < raw.length; index += 1) {
      const char = raw[index];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (char === "\\") {
        escaped = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;
      if (char === "{") depth += 1;
      else if (char === "}") {
        depth -= 1;
        if (depth === 0) {
          end = index;
          break;
        }
      }
    }
    if (end > start) {
      candidates.unshift(raw.slice(start, end + 1));
      break;
    }
  }
  for (const candidate of candidates) {
    const trimmed = candidate.trim();
    for (const variant of [trimmed, escapeJsonControlChars(trimmed)]) {
      try {
        const parsed = JSON.parse(variant);
        if (parsed && typeof parsed === "object") return parsed;
      } catch {
        /* try next shape */
      }
    }
  }
  return null;
}

function emptyStudyStore() {
  return { version: 1, items: {}, daily: {}, updatedAt: null };
}

async function readStudyStore() {
  try {
    const parsed = JSON.parse(await readFile(STUDY_FILE, "utf8"));
    if (parsed && typeof parsed === "object") {
      return {
        version: 1,
        items: parsed.items && typeof parsed.items === "object" ? parsed.items : {},
        daily: parsed.daily && typeof parsed.daily === "object" ? parsed.daily : {},
        updatedAt: parsed.updatedAt || null,
      };
    }
  } catch {
    /* first run */
  }
  return emptyStudyStore();
}

async function mutateStudyStore(mutator) {
  const task = studyQueue.then(async () => {
    const store = await readStudyStore();
    const result = await mutator(store);
    store.updatedAt = new Date().toISOString();
    await mkdir(COACH_DIR, { recursive: true });
    await writeTextAtomic(STUDY_FILE, `${JSON.stringify(store, null, 2)}\n`);
    return result;
  });
  studyQueue = task.catch(() => {});
  return task;
}

function normalizeStudyRecord(key, subject, id, title) {
  return {
    key,
    subject,
    id,
    title: title || id || key,
    status: "todo",
    timeSec: 0,
    visits: 0,
    askCount: 0,
    lastAskAt: null,
    mastery: 0,
    masteryNote: "",
    foundationSignal: "",
    codeQuality: 0,
    codeQualityNote: "",
    notes: [],
    chats: [],
    review: { nextAt: null, intervalDays: 0, streak: 0, lastAt: null, count: 0 },
    createdAt: new Date().toISOString(),
    lastStudiedAt: null,
    updatedAt: null,
  };
}

function ensureStudyRecord(store, input) {
  const subject = String(input?.subject || "");
  if (!STUDY_SUBJECTS.has(subject)) throw new Error("无效的科目");
  const id = cleanText(input?.id, 120);
  if (id === "") throw new Error("缺少题目或小节 id");
  const key = cleanText(input?.key, 200) || `${subject}:${id}`;
  let record = store.items[key];
  if (!record || typeof record !== "object") {
    record = normalizeStudyRecord(key, subject, id, cleanText(input?.title, 300));
    store.items[key] = record;
  } else {
    if (!record.review || typeof record.review !== "object") {
      record.review = { nextAt: null, intervalDays: 0, streak: 0, lastAt: null, count: 0 };
    }
    if (!Array.isArray(record.notes)) record.notes = [];
    if (!Array.isArray(record.chats)) record.chats = [];
  }
  if (input?.title && String(input.title).trim() !== "") {
    record.title = cleanText(input.title, 300);
  }
  record.subject = subject;
  record.id = id;
  return record;
}

function studyNoteFile(record) {
  const safeId = String(record.id || "item").replace(/[^A-Za-z0-9._-]+/g, "_");
  return path.join(PRACTICE_NOTES_DIR, record.subject, `${safeId}.md`);
}

function renderStudyNoteMarkdown(record) {
  const lines = [
    `# ${record.title || record.id}`,
    "",
    `- 科目：${record.subject}`,
    `- 条目：${record.id}`,
    `- 状态：${record.status}`,
    `- 掌握度：${record.mastery}/5`,
    `- 累计用时：${record.timeSec || 0} 秒`,
    `- 提问次数：${record.askCount || 0}`,
    `- 代码质量：${record.codeQuality || 0}/5${record.codeQualityNote ? `（${record.codeQualityNote}）` : ""}`,
    `- 下次复习：${record.review?.nextAt || "未安排"}`,
    `- 更新时间：${record.updatedAt || new Date().toISOString()}`,
    "",
    "## 笔记",
  ];
  for (const note of record.notes || []) {
    lines.push(`- [${note.ts || ""}] [${note.kind || "note"}] ${String(note.text || "").replace(/\n/g, "  \n  ")}`);
  }
  if ((record.chats || []).length) {
    lines.push("", "## 最近问答");
    for (const chat of (record.chats || []).slice(-6)) {
      lines.push("", `### ${chat.ts || ""}`, "", `**问：** ${chat.question || ""}`, "", `**答：**`, "", chat.answer || "");
    }
  }
  return `${lines.join("\n")}\n`;
}

async function syncStudyNoteFile(record) {
  try {
    const file = studyNoteFile(record);
    await mkdir(path.dirname(file), { recursive: true });
    await writeTextAtomic(file, renderStudyNoteMarkdown(record));
  } catch {
    /* markdown export is best-effort */
  }
}

async function studyItem(params) {
  const key = cleanText(params?.key, 200);
  const store = await readStudyStore();
  if (key && store.items[key]) return { record: store.items[key] };
  const subject = String(params?.subject || "");
  const id = cleanText(params?.id, 120);
  if (STUDY_SUBJECTS.has(subject) && id !== "") {
    return {
      record: normalizeStudyRecord(
        key || `${subject}:${id}`,
        subject,
        id,
        cleanText(params?.title, 300),
      ),
    };
  }
  return { record: null };
}

async function studyUpdate(input) {
  const day = beijingDay();
  return mutateStudyStore(async (store) => {
    const record = ensureStudyRecord(store, input);
    const now = new Date().toISOString();
    const addTime = clampInt(input?.addTimeSec, 0, 3600, 0);
    if (addTime > 0) {
      record.timeSec = (Number(record.timeSec) || 0) + addTime;
      record.lastStudiedAt = now;
      const daily = store.daily[day] || { timeSec: 0, asks: 0 };
      daily.timeSec = (Number(daily.timeSec) || 0) + addTime;
      store.daily[day] = daily;
    }
    if (input?.status !== undefined && STUDY_STATUSES.has(String(input.status))) {
      record.status = String(input.status);
      if ((record.status === "solved" || record.status === "mastered") && !record.review.nextAt) {
        const interval = record.status === "mastered" ? 7 : 3;
        record.review.nextAt = addDaysToDay(day, interval);
        record.review.intervalDays = interval;
      }
    }
    if (input?.mastery !== undefined) {
      record.mastery = clampInt(input.mastery, 0, 5, record.mastery || 0);
    }
    if (input?.masteryNote !== undefined) {
      record.masteryNote = cleanText(input.masteryNote, 500);
    }
    if (input?.foundationSignal !== undefined) {
      record.foundationSignal = cleanText(input.foundationSignal, 300);
    }
    if (input?.codeQuality !== undefined) {
      record.codeQuality = clampInt(input.codeQuality, 0, 5, record.codeQuality || 0);
    }
    if (input?.codeQualityNote !== undefined) {
      record.codeQualityNote = cleanText(input.codeQualityNote, 500);
    }
    if (input?.reviewNextAt !== undefined) {
      record.review.nextAt = input.reviewNextAt ? cleanText(input.reviewNextAt, 20) : null;
    }
    if (input?.resetTimer) {
      record.lastStudiedAt = now;
    }
    record.updatedAt = now;
    if (input?.touch) record.visits = (Number(record.visits) || 0) + 1;
    return { record };
  });
}

async function studyNote(input) {
  const text = String(input?.text || "").trim().slice(0, 4000);
  if (text === "") throw new Error("笔记内容不能为空");
  const kind = ["manual", "ask", "code-review"].includes(String(input?.kind))
    ? String(input.kind)
    : "manual";
  const result = await mutateStudyStore(async (store) => {
    const record = ensureStudyRecord(store, input);
    const note = { id: `n-${Date.now()}`, ts: new Date().toISOString(), kind, text };
    record.notes.unshift(note);
    record.notes = record.notes.slice(0, 100);
    record.updatedAt = note.ts;
    return { record, note };
  });
  await syncStudyNoteFile(result.record);
  return result;
}

async function studyReview(input) {
  const rating = ["again", "hard", "good", "easy"].includes(String(input?.rating))
    ? String(input.rating)
    : "good";
  const day = beijingDay();
  const result = await mutateStudyStore(async (store) => {
    const record = ensureStudyRecord(store, input);
    const streak = Number(record.review.streak) || 0;
    const base = { again: 0, hard: 2, good: 4, easy: 7 }[rating];
    const interval =
      rating === "again" ? 1 : Math.min(120, Math.round(base * Math.max(1, 1 + streak)));
    const now = new Date().toISOString();
    record.review = {
      nextAt: addDaysToDay(day, interval),
      intervalDays: interval,
      streak: rating === "again" ? 0 : streak + 1,
      lastAt: day,
      count: (Number(record.review.count) || 0) + 1,
    };
    if (rating === "again") {
      record.mastery = Math.max(0, (Number(record.mastery) || 0) - 1);
      record.status = "review";
    } else if (rating === "hard") {
      record.status = "review";
    } else {
      record.mastery = Math.min(5, (Number(record.mastery) || 0) + 1);
      record.status = record.mastery >= 4 && rating === "easy" ? "mastered" : "solved";
    }
    record.lastStudiedAt = now;
    record.updatedAt = now;
    return { record };
  });
  await syncStudyNoteFile(result.record);
  return result;
}

function studyOverview(params) {
  return memoize(`study:overview:${params?.subject || "all"}`, MEMO_TTL_MS, () =>
    loadStudyOverview(params),
  );
}

async function loadStudyOverview(params) {
  const store = await readStudyStore();
  const today = beijingDay();
  const subject = String(params?.subject || "");
  const filterSubject = STUDY_SUBJECTS.has(subject) ? subject : "";
  const items = Object.values(store.items)
    .filter((record) => !filterSubject || record.subject === filterSubject)
    .sort((left, right) => {
      const a = String(left.lastStudiedAt || left.updatedAt || "");
      const b = String(right.lastStudiedAt || right.updatedAt || "");
      return a < b ? 1 : a > b ? -1 : 0;
    });
  const due = items.filter(
    (record) => record.review?.nextAt && record.review.nextAt <= today && record.status !== "mastered",
  );
  const bySubject = {};
  for (const record of Object.values(store.items)) {
    const entry = bySubject[record.subject] || {
      items: 0,
      timeSec: 0,
      asks: 0,
      mastered: 0,
      solved: 0,
      due: 0,
    };
    entry.items += 1;
    entry.timeSec += Number(record.timeSec) || 0;
    entry.asks += Number(record.askCount) || 0;
    if (record.status === "mastered") entry.mastered += 1;
    if (record.status === "solved" || record.status === "mastered") entry.solved += 1;
    if (record.review?.nextAt && record.review.nextAt <= today && record.status !== "mastered") {
      entry.due += 1;
    }
    bySubject[record.subject] = entry;
  }
  const notes = items
    .flatMap((record) =>
      (record.notes || []).map((note) => ({
        ...note,
        key: record.key,
        subject: record.subject,
        title: record.title,
      })),
    )
    .sort((left, right) => String(right.ts || "").localeCompare(String(left.ts || "")))
    .slice(0, 12);
  return {
    today,
    subject: filterSubject || "all",
    items,
    due,
    notes,
    stats: { bySubject, daily: store.daily || {} },
  };
}

async function coachAsk(input) {
  const question = String(input?.question || "").trim().slice(0, 2000);
  if (question === "") throw new Error("请输入你的问题或卡点");
  const store = await readStudyStore();
  const key = cleanText(input?.key, 200) || `${String(input?.subject || "")}:${cleanText(input?.id, 120)}`;
  const existing = store.items[key];
  const record = existing || normalizeStudyRecord(
    key,
    String(input?.subject || "algo"),
    cleanText(input?.id, 120),
    cleanText(input?.title, 300),
  );
  const history = (record.chats || []).slice(-4).flatMap((chat) => [
    { role: "user", content: String(chat.question || "").slice(0, 1200) },
    { role: "assistant", content: String(chat.answer || "").slice(0, 1200) },
  ]);
  const context = String(input?.context || "").slice(0, 6000);
  const systemPrompt = [
    "你是一位耐心、严谨的一对一学习教练，辅导算法竞赛、CUDA 算子、数学与系统设计。",
    "根据学生的问题质量、追问深度和历史记录判断其真实卡点与基础，不要直接甩出完整答案。",
    "优先用启发式提问和分步提示引导学生；如果学生已经尝试过或明确要求，再给出关键思路和必要的代码/推导。",
    "回答使用中文 Markdown，具体、简洁、可执行。",
    "只输出一个 JSON 对象，不要输出其他文字，格式：",
    '{"answer":"给学生的中文 Markdown 回答","assessment":{"mastery":1,"needsReview":true,"reviewInDays":2,"foundation":"对学生当前基础的简短判断","note":"一句话关键笔记（薄弱点或方法）"}}',
    "mastery 取 1-5 的整数；needsReview 表示是否应该安排复习；reviewInDays 取 1-30；note 必须填写。",
  ].join("\n");
  const userPrompt = [
    `科目：${record.subject}`,
    `条目：${record.title || record.id} (${record.id})`,
    `历史统计：提问 ${record.askCount || 0} 次，掌握度 ${record.mastery || 0}/5，状态 ${record.status}，代码质量 ${record.codeQuality || 0}/5，累计用时 ${record.timeSec || 0} 秒`,
    record.notes?.length
      ? `已有笔记摘录：\n${record.notes.slice(0, 4).map((note) => `- ${String(note.text || "").slice(0, 200)}`).join("\n")}`
      : "已有笔记：无",
    context ? `题目/材料上下文：\n${context}` : "",
    `学生的问题：${question}`,
    "请严格按系统要求只输出 JSON 对象（answer 与 assessment 字段），不要输出 JSON 以外的任何内容。",
  ]
    .filter(Boolean)
    .join("\n\n");
  const raw = await callCoachModel(
    [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: userPrompt },
    ],
    { maxTokens: 1400, temperature: 0.5 },
  );
  const parsed = parseLooseJson(raw);
  const answer = String(parsed?.answer || raw || "").trim() || "（AI 没有返回内容）";
  const assessmentRaw = parsed?.assessment && typeof parsed.assessment === "object" ? parsed.assessment : {};
  const assessment = {
    mastery: clampInt(assessmentRaw.mastery, 1, 5, 0) || null,
    needsReview: Boolean(assessmentRaw.needsReview),
    reviewInDays: clampInt(assessmentRaw.reviewInDays, 1, 30, 2),
    foundation: cleanText(assessmentRaw.foundation, 300),
    note: cleanText(assessmentRaw.note, 500),
  };
  const day = beijingDay();
  const now = new Date().toISOString();
  const result = await mutateStudyStore(async (nextStore) => {
    const rec = ensureStudyRecord(nextStore, {
      key,
      subject: record.subject,
      id: record.id,
      title: record.title,
    });
    rec.askCount = (Number(rec.askCount) || 0) + 1;
    rec.lastAskAt = now;
    rec.lastStudiedAt = now;
    rec.updatedAt = now;
    if (rec.status === "todo") rec.status = "learning";
    if (assessment.mastery) rec.mastery = assessment.mastery;
    if (assessment.foundation) rec.foundationSignal = assessment.foundation;
    if (assessment.needsReview) {
      rec.review.nextAt = addDaysToDay(day, assessment.reviewInDays);
      rec.review.intervalDays = assessment.reviewInDays;
    }
    const note = {
      id: `n-${Date.now()}`,
      ts: now,
      kind: "ask",
      text: `提问：${question.slice(0, 300)}\n${assessment.note || answer.slice(0, 500)}`,
    };
    rec.notes.unshift(note);
    rec.notes = rec.notes.slice(0, 100);
    rec.chats.push({ ts: now, question, answer, assessment });
    rec.chats = rec.chats.slice(-20);
    const daily = nextStore.daily[day] || { timeSec: 0, asks: 0 };
    daily.asks = (Number(daily.asks) || 0) + 1;
    nextStore.daily[day] = daily;
    return { record: rec, note };
  });
  await syncStudyNoteFile(result.record);
  return { answer, assessment, record: result.record, note: result.note };
}

async function coachReviewCode(input) {
  const code = String(input?.code || "").trim();
  if (code === "") throw new Error("编辑器里没有代码可评审");
  const subject = String(input?.subject || "algo") === "cuda" ? "cuda" : "algo";
  const key = cleanText(input?.key, 200) || `${subject}:${cleanText(input?.id, 120)}`;
  const title = cleanText(input?.title, 300);
  const id = cleanText(input?.id, 120);
  const context = String(input?.context || "").slice(0, 4000);
  const raw = await callCoachModel(
    [
      {
        role: "system",
        content: [
          "你是严格的算法竞赛与 CUDA 代码评审教练。",
          "从正确性、边界情况、时间复杂度/空间复杂度、可读性、潜在 bug 五方面点评，给出可执行的改进建议。",
          "只输出一个 JSON 对象，不要输出其他文字：",
          '{"review":"中文 Markdown 代码评审","quality":4,"issues":["..."],"summary":"一句话结论","mastery":3,"needsReview":false,"reviewInDays":3}',
          "quality 与 mastery 取 1-5 的整数。",
        ].join("\n"),
      },
      {
        role: "user",
        content: [
          `科目：${subject}`,
          `题目：${title || id}`,
          context ? `题目上下文：\n${context}` : "",
          `代码：\n\`\`\`${subject === "cuda" ? "cuda" : "cpp"}\n${code.slice(0, 8000)}\n\`\`\``,
          "请严格按系统要求只输出 JSON 对象，不要输出 JSON 以外的任何内容。",
        ]
          .filter(Boolean)
          .join("\n\n"),
      },
    ],
    { maxTokens: 1400, temperature: 0.3 },
  );
  const parsed = parseLooseJson(raw);
  const review = String(parsed?.review || raw || "").trim() || "（AI 没有返回评审）";
  const quality = clampInt(parsed?.quality, 1, 5, 0) || null;
  const mastery = clampInt(parsed?.mastery, 1, 5, 0) || null;
  const issues = Array.isArray(parsed?.issues)
    ? parsed.issues.map((item) => cleanText(item, 300)).filter(Boolean)
    : [];
  const summary = cleanText(parsed?.summary, 500);
  const needsReview = Boolean(parsed?.needsReview);
  const reviewInDays = clampInt(parsed?.reviewInDays, 1, 30, 3);
  const day = beijingDay();
  const now = new Date().toISOString();
  const result = await mutateStudyStore(async (store) => {
    const record = ensureStudyRecord(store, { key, subject, id, title });
    if (quality) record.codeQuality = quality;
    record.codeQualityNote = summary;
    if (mastery) record.mastery = mastery;
    if (record.status === "todo") record.status = "learning";
    if (needsReview) {
      record.review.nextAt = addDaysToDay(day, reviewInDays);
      record.review.intervalDays = reviewInDays;
    }
    const note = {
      id: `n-${Date.now()}`,
      ts: now,
      kind: "code-review",
      text: `代码评审（质量 ${quality || "-"}/5）：${summary || review.slice(0, 400)}`,
    };
    record.notes.unshift(note);
    record.notes = record.notes.slice(0, 100);
    record.lastStudiedAt = now;
    record.updatedAt = now;
    return { record };
  });
  await syncStudyNoteFile(result.record);
  return { review, quality, issues, summary, mastery, assessment: { needsReview, reviewInDays }, record: result.record };
}

const coachPlanBackgroundJobs = new Map();

async function coachPlan(input) {
  const force = Boolean(input?.force);
  const subject = normalizeCoachSubject(input?.subject);
  const subjectLabel =
    { algo: "算法训练", cuda: "CUDA 算子", proof: "数学", system: "系统设计" }[subject] ||
    subject;
  const day = beijingDay();
  const cached = await readCoachPlanCache(subject);
  const currentPlan = await getSubjectPlan(subject).catch(() => null);
  const fingerprint = currentPlan?.fingerprint || "";
  if (!force && cached && cached.date === day && cached.plan) {
    const same = cached.fingerprint === fingerprint;
    const age = Date.now() - Date.parse(cached.generatedAt || 0);
    if (same || age < 120000) {
      return {
        subject,
        date: day,
        generatedAt: cached.generatedAt || null,
        cached: true,
        stale: !same,
        fingerprint,
        plan: cached.plan,
      };
    }
    if (!coachPlanBackgroundJobs.has(subject)) {
      const job = coachPlan({ subject, force: true })
        .catch(() => null)
        .finally(() => {
          coachPlanBackgroundJobs.delete(subject);
        });
      coachPlanBackgroundJobs.set(subject, job);
    }
    return {
      subject,
      date: day,
      generatedAt: cached.generatedAt || null,
      cached: true,
      stale: true,
      refreshing: true,
      fingerprint,
      plan: cached.plan,
    };
  }
  const [progress, study, plan] = await Promise.all([
    progressOverview({ days: 30 }),
    studyOverview({ subject }),
    Promise.resolve(currentPlan),
  ]);
  const summary = progress.summary;
  const weakRecords = study.items
    .filter(
      (record) =>
        record.askCount > 0 ||
        (record.mastery > 0 && record.mastery <= 2) ||
        (record.codeQuality > 0 && record.codeQuality <= 2) ||
        record.status === "review",
    )
    .slice(0, 25)
    .map((record) => ({
      subject: record.subject,
      title: record.title,
      status: record.status,
      mastery: record.mastery,
      codeQuality: record.codeQuality,
      askCount: record.askCount,
      timeSec: record.timeSec,
      foundation: record.foundationSignal,
      due: record.review?.nextAt || null,
      notes: (record.notes || []).slice(0, 2).map((note) => String(note.text || "").slice(0, 160)),
    }));
  const subjectStats = {};
  for (const record of study.items) {
    const entry = subjectStats[record.subject] || { items: 0, timeSec: 0, asks: 0, mastered: 0 };
    entry.items += 1;
    entry.timeSec += Number(record.timeSec) || 0;
    entry.asks += Number(record.askCount) || 0;
    if (record.status === "mastered") entry.mastered += 1;
    subjectStats[record.subject] = entry;
  }
  const planSummary = plan && {
    title: plan.title,
    total: plan.total,
    done: plan.done,
    percent: plan.percent,
    dailyCount: plan.dailyCount,
    dailyMinutes: plan.dailyMinutes,
    focusTopics: plan.focusTopics,
    weakTopics: plan.weakTopics,
    adjustments: plan.adjustments,
    activeMonth: plan.activeMonth,
    activeTheme: plan.months?.[plan.activeMonthIndex]?.theme,
    todayPlan: plan.todayPlan && {
      day: plan.todayPlan.day,
      weekday: plan.todayPlan.weekday,
      topics: (plan.todayPlan.topics || []).map((group) => ({
        topic: group.topic,
        count: group.count,
        problems: (group.problems || []).map((item) => item.pid || item.label || item.id),
      })),
      reviewCount: plan.todayPlan.reviewCount,
    },
    week: (plan.week || []).map((item) => ({
      day: item.day,
      weekday: item.weekday,
      topics: (item.topics || []).map((group) => ({
        topic: group.topic,
        count: group.count,
      })),
      reviewCount: item.reviewCount,
    })),
    roadmap: (plan.roadmap || []).map((phase) => ({
      title: phase.title,
      topics: phase.topics.map((topic) => ({
        name: topic.name,
        unlocked: topic.unlocked,
        requires: topic.requires,
        done: topic.done,
        total: topic.total,
        target: topic.target,
        studied: topic.studies?.studied || 0,
        asks: topic.studies?.asks || 0,
        avgMastery: topic.studies?.avgMastery || 0,
      })),
    })),
    graph: plan.graph
      ? {
          nodes: (plan.graph.nodes || []).map((node) => ({
            id: node.id,
            title: node.shortTitle || node.title,
            level: node.level,
            unlocked: node.unlocked,
            requires: node.requires,
            done: node.done,
            total: node.total,
            percent: node.percent,
          })),
          edges: plan.graph.edges || [],
        }
      : null,
    months: plan.months?.map((month) => ({
      month: month.month,
      theme: month.theme,
      done: month.done,
      total: month.total,
    })),
  };
  const payload = {
    date: day,
    subject,
    subjectLabel,
    plan: planSummary,
    studyStats: subjectStats,
    dueCount: study.due.length,
    records: weakRecords,
  };
  if (subject === "algo") {
    payload.algoProgress = {
      done: summary.algo.done,
      total: summary.algo.total,
      route: summary.algo.route && {
        done: summary.algo.route.done,
        total: summary.algo.route.total,
        next: summary.algo.route.next,
      },
      topics: (summary.algo.topics || []).slice(0, 15),
    };
  }
  const raw = await callCoachModel(
    [
      {
        role: "system",
        content: [
          `你是${subjectLabel}的学习规划教练，负责根据学生的真实学习行为（提问频率与深度、掌握度、代码质量、用时、复习到期）评估基础，并持续调整学习计划：每日做什么 topic、几道题、每周重点、阶段/月份节奏。`,
          "不要只看完成数量：提问很多且掌握度低说明基础薄弱，需要减少新题、补前置和安排复习；提问少且掌握度高可以加速或跳过已掌握主题。",
          "参考输入中的 plan.todayPlan / plan.week / plan.roadmap / plan.graph，严格遵守 topic 之间及模块之间的先修顺序与解锁状态；给出具体的每日/每周调整建议，并明确下一位该学什么、为什么。",
          "只输出一个 JSON 对象，不要输出其他文字：",
          '{"foundation":{"level":"入门|基础|进阶|熟练","score":0,"evidence":["..."]},"weakTopics":["..."],"strengths":["..."],"monthAdjustments":[{"month":"YYYY-MM","suggestion":"..."}],"weeklyAdjustments":[{"day":"YYYY-MM-DD","suggestion":"..."}],"dailyPlan":[{"task":"...","minutes":20}],"reviewAdvice":["..."],"summary":"中文 Markdown 总结与总体建议"}',
          "控制篇幅：evidence 最多 4 条，weakTopics 最多 6 个，strengths 最多 3 个，monthAdjustments 最多 5 条，weeklyAdjustments 最多 7 条（对应未来 7 天），dailyPlan 最多 3 条，reviewAdvice 最多 3 条，summary 300 字以内。",
        ].join("\n"),
      },
      {
        role: "user",
        content: `${JSON.stringify(payload).slice(0, 12000)}\n\n请严格按系统要求只输出 JSON 对象，不要输出 JSON 以外的任何内容。`,
      },
    ],
    { maxTokens: 3000, temperature: 0.3 },
  );
  const parsed = parseLooseJson(raw);
  const foundationRaw = parsed?.foundation;
  const foundationObject =
    foundationRaw && typeof foundationRaw === "object" ? foundationRaw : {};
  const foundationLevel =
    typeof foundationRaw === "string" && foundationRaw.trim() !== ""
      ? foundationRaw.trim()
      : String(foundationObject.level || parsed?.level || "待评估");
  const foundationScore = clampInt(
    foundationObject.score ?? parsed?.score,
    0,
    100,
    0,
  );
  const foundationEvidenceRaw = Array.isArray(foundationObject.evidence)
    ? foundationObject.evidence
    : Array.isArray(parsed?.evidence)
      ? parsed.evidence
      : [];
  const planResult = parsed && typeof parsed === "object"
    ? {
        foundation: {
          level: foundationLevel,
          score: foundationScore,
          evidence: foundationEvidenceRaw
            .map((item) => cleanText(item, 400))
            .filter(Boolean),
        },
        weakTopics: Array.isArray(parsed.weakTopics)
          ? parsed.weakTopics.map((item) => cleanText(item, 200)).filter(Boolean)
          : [],
        strengths: Array.isArray(parsed.strengths)
          ? parsed.strengths.map((item) => cleanText(item, 200)).filter(Boolean)
          : [],
        monthAdjustments: Array.isArray(parsed.monthAdjustments)
          ? parsed.monthAdjustments.map((item) => ({
              month: cleanText(item?.month, 20),
              suggestion: cleanText(item?.suggestion, 500),
            }))
          : [],
        weeklyAdjustments: Array.isArray(parsed.weeklyAdjustments)
          ? parsed.weeklyAdjustments.map((item) => ({
              day: cleanText(item?.day, 20),
              suggestion: cleanText(item?.suggestion, 500),
            }))
          : [],
        dailyPlan: Array.isArray(parsed.dailyPlan)
          ? parsed.dailyPlan.map((item) => ({
              task: cleanText(item?.task, 300),
              minutes: clampInt(item?.minutes, 5, 240, 30),
            }))
          : [],
        reviewAdvice: Array.isArray(parsed.reviewAdvice)
          ? parsed.reviewAdvice.map((item) => cleanText(item, 400)).filter(Boolean)
          : [],
        summary: String(parsed.summary || "").trim() || "（AI 未返回总结）",
      }
    : {
        foundation: { level: "待评估", score: 0, evidence: [] },
        weakTopics: [],
        strengths: [],
        monthAdjustments: [],
        weeklyAdjustments: [],
        dailyPlan: [],
        reviewAdvice: [],
        summary: raw,
      };
  const generatedAt = new Date().toISOString();
  try {
    await mkdir(COACH_DIR, { recursive: true });
    await writeTextAtomic(
      coachPlanFile(subject),
      `${JSON.stringify({ date: day, generatedAt, fingerprint, plan: planResult }, null, 2)}\n`,
    );
  } catch {
    /* cache is best-effort */
  }
  return { subject, date: day, generatedAt, cached: false, stale: false, fingerprint, plan: planResult };
}

function normalizeLearnedPoints(values) {
  return [
    ...new Set(
      (Array.isArray(values) ? values : [])
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value) && value > 0),
    ),
  ].sort((left, right) => left - right);
}

async function writeTextAtomic(filePath, content) {
  const temporary = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temporary, content, "utf8");
  await rename(temporary, filePath);
}

async function appendMathProofLog(entry) {
  try {
    await mkdir(MATH_PROOF_DIR, { recursive: true });
    const logFile = path.join(MATH_PROOF_DIR, "log.jsonl");
    let existing = "";
    try {
      existing = await readFile(logFile, "utf8");
    } catch {
      existing = "";
    }
    const separator = existing === "" || existing.endsWith("\n") ? "" : "\n";
    await writeFile(logFile, `${existing}${separator}${JSON.stringify(entry)}\n`, "utf8");
  } catch {
    /* learning log is best-effort */
  }
}

async function mathProofToggle(input) {
  const lessonId = String(input?.lessonId || "").trim();
  const pointIndex = Number(input?.pointIndex);
  if (lessonId === "") throw new Error("缺少 lessonId");
  if (!Number.isInteger(pointIndex) || pointIndex < 1) {
    throw new Error("学习点序号无效");
  }
  const task = mathProofQueue.then(async () => {
    const planFile = path.join(MATH_PROOF_DIR, "plan.json");
    const plan = JSON.parse(await readFile(planFile, "utf8"));
    let lesson = null;
    for (const stage of plan.stages || []) {
      for (const item of stage.lessons || []) {
        if (String(item.id || "") === lessonId) {
          lesson = item;
          break;
        }
      }
      if (lesson) break;
    }
    if (!lesson) throw new Error(`未找到小节：${lessonId}`);
    const total = Array.isArray(lesson.points) ? lesson.points.length : 0;
    if (pointIndex > total) throw new Error(`学习点序号超出范围：${pointIndex}`);
    const valid = normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
      (value) => value >= 1 && value <= total,
    );
    const has = valid.includes(pointIndex);
    const learned = typeof input?.learned === "boolean" ? input.learned : !has;
    const nextPoints = learned
      ? normalizeLearnedPoints([...valid, pointIndex])
      : valid.filter((value) => value !== pointIndex);
    const status =
      total > 0 && nextPoints.length >= total
        ? "done"
        : nextPoints.length > 0
          ? "in_progress"
          : "todo";
    const now = new Date().toISOString();
    lesson.progress = {
      ...(lesson.progress || {}),
      learnedPoints: nextPoints,
      updatedAt: now,
    };
    lesson.status = status;
    plan.updatedAt = now;
    await writeTextAtomic(planFile, `${JSON.stringify(plan, null, 2)}\n`);
    await appendMathProofLog({
      ts: now,
      subject: String(plan.subject || "math-proof"),
      event: learned ? "point_learned" : "point_unlearned",
      lessonId,
      pointIndex,
      covered: `${lesson.title || lessonId} · 学习点 ${pointIndex}`,
    });
    return {
      lessonId,
      pointIndex,
      learned,
      status,
      learnedPoints: nextPoints,
      total,
    };
  });
  mathProofQueue = task.catch(() => {});
  return task;
}

async function systemDesignToggle(input) {
  const lessonId = String(input?.lessonId || "").trim();
  const pointIndex = Number(input?.pointIndex);
  if (lessonId === "") throw new Error("缺少 lessonId");
  if (!Number.isInteger(pointIndex) || pointIndex < 1) {
    throw new Error("学习点序号无效");
  }
  const task = systemDesignQueue.then(async () => {
    const planFile = path.join(SYSTEM_DESIGN_DIR, "plan.json");
    const plan = JSON.parse(await readFile(planFile, "utf8"));
    let lesson = null;
    for (const stage of plan.stages || []) {
      for (const item of stage.lessons || []) {
        if (String(item.id || "") === lessonId) {
          lesson = item;
          break;
        }
      }
      if (lesson) break;
    }
    if (!lesson) throw new Error(`未找到小节：${lessonId}`);
    const total = Array.isArray(lesson.points) ? lesson.points.length : 0;
    if (pointIndex > total) throw new Error(`学习点序号超出范围：${pointIndex}`);
    const valid = normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
      (value) => value >= 1 && value <= total,
    );
    const has = valid.includes(pointIndex);
    const learned = typeof input?.learned === "boolean" ? input.learned : !has;
    const nextPoints = learned
      ? normalizeLearnedPoints([...valid, pointIndex])
      : valid.filter((value) => value !== pointIndex);
    const status =
      total > 0 && nextPoints.length >= total
        ? "done"
        : nextPoints.length > 0
          ? "in_progress"
          : "todo";
    const now = new Date().toISOString();
    lesson.progress = {
      ...(lesson.progress || {}),
      learnedPoints: nextPoints,
      updatedAt: now,
    };
    lesson.status = status;
    plan.updatedAt = now;
    await writeTextAtomic(planFile, `${JSON.stringify(plan, null, 2)}\n`);
    try {
      await mkdir(SYSTEM_DESIGN_DIR, { recursive: true });
      const logFile = path.join(SYSTEM_DESIGN_DIR, "log.jsonl");
      let existing = "";
      try {
        existing = await readFile(logFile, "utf8");
      } catch {
        existing = "";
      }
      const separator = existing === "" || existing.endsWith("\n") ? "" : "\n";
      await writeFile(
        logFile,
        `${existing}${separator}${JSON.stringify({
          ts: now,
          subject: String(plan.subject || "system-design"),
          event: learned ? "point_learned" : "point_unlearned",
          lessonId,
          pointIndex,
          covered: `${lesson.title || lessonId} · 学习点 ${pointIndex}`,
        })}\n`,
        "utf8",
      );
    } catch {
      /* learning log is best-effort */
    }
    return {
      lessonId,
      pointIndex,
      learned,
      status,
      learnedPoints: nextPoints,
      total,
    };
  });
  systemDesignQueue = task.catch(() => {});
  return task;
}

async function mathProofProgress() {
  let plan = {};
  try {
    plan = JSON.parse(await readFile(path.join(MATH_PROOF_DIR, "plan.json"), "utf8"));
  } catch {
    plan = {};
  }
  const stages = [];
  let pointsTotal = 0;
  let pointsLearned = 0;
  let lessonsTotal = 0;
  let lessonsDone = 0;
  for (const stage of plan.stages || []) {
    const stageLessons = [];
    for (const lesson of stage.lessons || []) {
      const total = Array.isArray(lesson.points) ? lesson.points.length : 0;
      const finished = lesson.status === "done";
      const learned = finished
        ? total
        : normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
            (value) => value >= 1 && value <= total,
          ).length;
      pointsTotal += total;
      pointsLearned += learned;
      lessonsTotal += 1;
      if (finished) lessonsDone += 1;
      stageLessons.push({
        id: String(lesson.id || ""),
        title: String(lesson.title || lesson.id || ""),
        status: String(lesson.status || "todo"),
        pointsTotal: total,
        pointsLearned: learned,
      });
    }
    stages.push({
      id: String(stage.id || ""),
      title: String(stage.title || stage.id || ""),
      lessons: stageLessons,
    });
  }
  const daily = {};
  const recent = [];
  try {
    const raw = await readFile(path.join(MATH_PROOF_DIR, "log.jsonl"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const text = line.trim();
      if (!text) continue;
      let entry;
      try {
        entry = JSON.parse(text);
      } catch {
        continue;
      }
      const day = entry?.ts ? beijingDayAt(entry.ts) : "";
      if (day && /^point_(learned|unlearned)$/.test(String(entry?.event || ""))) {
        daily[day] = (daily[day] || 0) + 1;
      }
      if (/^point_(learned|unlearned)$/.test(String(entry?.event || ""))) {
        recent.push({
          day,
          event: String(entry?.event || ""),
          lessonId: String(entry?.lessonId || ""),
          covered: String(entry?.covered || ""),
        });
      }
    }
  } catch {
    /* no math proof log yet */
  }
  recent.reverse();
  return {
    subject: String(plan.subject || "math-proof"),
    title: String(plan.title || "数学"),
    lessonsTotal,
    lessonsDone,
    pointsTotal,
    pointsLearned,
    percent:
      pointsTotal > 0 ? Math.round((pointsLearned / pointsTotal) * 100) : 0,
    stages,
    daily,
    recent: recent.slice(0, 10),
  };
}

async function loadSystemDesignRoadmap() {
  const plan = JSON.parse(
    await readFile(path.join(SYSTEM_DESIGN_DIR, "plan.json"), "utf8"),
  );
  const tracks = (plan.stages || []).map((stage) => ({
    id: String(stage.id || ""),
    title: String(stage.title || stage.id || ""),
    shortTitle: String(stage.shortTitle || stage.title || stage.id || ""),
    summary: String(stage.summary || ""),
    requires: Array.isArray(stage.requires) ? stage.requires.map(String) : [],
    topics: (stage.lessons || []).map((lesson) => String(lesson.title || lesson.id || "")),
    references: Array.isArray(stage.references) ? stage.references : [],
    lessons: Array.isArray(stage.lessons) ? stage.lessons : [],
  }));
  return {
    title: String(plan.title || "系统设计"),
    subtitle: String(
      plan.subtitle || "从基础到分布式与 AI Infra 的系统专家路线",
    ),
    goal: String(plan.goal?.summary || plan.goal || ""),
    goalDetail: plan.goal && typeof plan.goal === "object" ? plan.goal : null,
    references: collectPlanReferences(plan),
    tracks,
    _plan: plan,
  };
}

function systemDesignTracks(roadmap) {
  const plan = roadmap._plan || { stages: [] };
  const lessonTitleById = planLessonTitleMap(plan);
  return (roadmap.tracks || []).map((track) => {
    const lessons = (track.lessons || []).map((lesson) => {
      const lessonId = String(lesson.id || "");
      const points = Array.isArray(lesson.points) ? lesson.points : [];
      const learned = normalizeLearnedPoints(lesson.progress?.learnedPoints).filter(
        (value) => value >= 1 && value <= points.length,
      );
      const finished = lesson.status === "done" || lesson.status === "skipped";
      const learnedCount = finished ? points.length : learned.length;
      const requires = Array.isArray(lesson.requires)
        ? lesson.requires.map(String)
        : [];
      return {
        id: lessonId,
        title: String(lesson.title || lessonId),
        outline: String(lesson.outline || ""),
        points,
        pointRefs: Array.isArray(lesson.pointRefs) ? lesson.pointRefs : [],
        sources: Array.isArray(lesson.sources) ? lesson.sources : [],
        status: String(lesson.status || "todo"),
        learnedPoints: learned,
        learnedPointCount: learnedCount,
        requires,
        requiresNames: requires.map((id) => lessonTitleById.get(id) || id),
        questions: [],
      };
    });
    const pointsTotal = lessons.reduce((sum, lesson) => sum + lesson.points.length, 0);
    const pointsLearned = lessons.reduce(
      (sum, lesson) => sum + Math.min(lesson.learnedPointCount, lesson.points.length),
      0,
    );
    const lessonsDone = lessons.filter(
      (lesson) => lesson.points.length > 0 && lesson.learnedPointCount >= lesson.points.length,
    ).length;
    const active = lessons.length > 0;
    return {
      id: String(track.id || ""),
      name: String(track.shortTitle || track.title || track.id || ""),
      title: String(track.title || track.id || ""),
      summary: String(track.summary || ""),
      requires: Array.isArray(track.requires) ? track.requires.map(String) : [],
      requiresNames: (Array.isArray(track.requires) ? track.requires : []).map(
        (id) => {
          const target = (roadmap.tracks || []).find((item) => item.id === id);
          return target?.shortTitle || target?.title || id;
        },
      ),
      topics: Array.isArray(track.topics) ? track.topics : [],
      references: Array.isArray(track.references) ? track.references : [],
      active,
      status: active ? "active" : "planned",
      percent: percentOf(pointsLearned, pointsTotal),
      pointsLearned,
      pointsTotal,
      lessonsDone,
      lessonsTotal: lessons.length,
      lessons,
    };
  });
}

function systemDesignOverview() {
  return memoize("system:overview", MEMO_TTL_MS, loadSystemDesignOverview);
}

async function loadSystemDesignOverview() {
  const roadmap = await loadSystemDesignRoadmap();
  const bank = JSON.parse(
    await readFile(path.join(SYSTEM_DESIGN_DIR, "question-bank.json"), "utf8"),
  );
  const questionsByLesson = new Map();
  for (const item of bank.items || []) {
    const lessonId = String(item.lessonId || "");
    if (!questionsByLesson.has(lessonId)) questionsByLesson.set(lessonId, []);
    questionsByLesson.get(lessonId).push({
      id: String(item.id || ""),
      title: String(item.title || ""),
      pointIndex: Number(item.pointIndex || 0),
      prompt: String(item.question || ""),
      rubric: Array.isArray(item.rubric) ? item.rubric : [],
      answer: String(item.answer || ""),
      hints: Array.isArray(item.hints) ? item.hints : [],
    });
  }
  const tracks = systemDesignTracks(roadmap).map((track) => ({
    ...track,
    lessons: track.lessons.map((lesson) => ({
      ...lesson,
      questions: questionsByLesson.get(lesson.id) || [],
    })),
  }));
  const total = tracks.reduce((sum, track) => sum + track.pointsTotal, 0);
  const learned = tracks.reduce((sum, track) => sum + track.pointsLearned, 0);
  const lessonsTotal = tracks.reduce((sum, track) => sum + track.lessonsTotal, 0);
  const lessonsDone = tracks.reduce((sum, track) => sum + track.lessonsDone, 0);
  const graphPhases = tracks.map((track) => ({
    id: track.id,
    title: track.title,
    topics: track.lessons.map((lesson) => ({
      total: lesson.points.length,
      done: Math.min(lesson.learnedPointCount, lesson.points.length),
    })),
  }));
  return {
    title: String(roadmap.title || "系统设计"),
    subtitle: String(roadmap.subtitle || ""),
    goal: String(roadmap.goal || ""),
    goalDetail: roadmap.goalDetail || null,
    references: Array.isArray(roadmap.references) ? roadmap.references : [],
    total,
    progress: {
      lessonsTotal,
      lessonsDone,
      pointsTotal: total,
      pointsLearned: learned,
      percent: percentOf(learned, total),
    },
    tracks,
    graph: buildPlanGraph(roadmap._plan || { stages: [] }, graphPhases),
  };
}

function beijingDayAt(timestamp) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(timestamp));
}

function recentDayKeys(days) {
  const keys = [];
  for (let index = days - 1; index >= 0; index -= 1) {
    keys.push(beijingDayAt(Date.now() - index * 86_400_000));
  }
  return keys;
}

const CUDA_BANK_GROUPS = {
  leetgpu: "基础算子",
  leetcuda: "基础算子",
  xpuoj: "基础算子",
  cutlass: "GEMM / 矩阵",
  triton: "GEMM / 矩阵",
  flashattn: "Attention / 推理",
  flashinfer: "Attention / 推理",
  vllm: "Attention / 推理",
  fla: "状态递推 / 训练",
  quack: "状态递推 / 训练",
};

let luoguTopicMapPromise = null;

function luoguTopicMap() {
  if (!luoguTopicMapPromise) {
    luoguTopicMapPromise = (async () => {
      try {
        const doc = JSON.parse(await readFile(LUOGU_TAGS_PATH, "utf8"));
        const algorithmType =
          (doc.types || []).find((item) => item.type === "Algorithm")?.id ?? 2;
        const tags = (doc.tags || []).filter((item) => item.type === algorithmType);
        const byId = new Map(tags.map((item) => [item.id, item]));
        const clean = (name) => String(name || "").replace(/\ufeff/g, "").trim();
        const map = new Map();
        for (const tag of tags) {
          let current = tag;
          let guard = 0;
          while (
            current &&
            current.parent != null &&
            byId.has(current.parent) &&
            guard < 20
          ) {
            current = byId.get(current.parent);
            guard += 1;
          }
          const top = clean(current?.name);
          if (top) map.set(clean(tag.name), top);
        }
        return map;
      } catch {
        return new Map();
      }
    })();
  }
  return luoguTopicMapPromise;
}

async function algoProgress(dayKeys) {
  const topicMap = await luoguTopicMap();
  return withAlgoDb((db) => {
    const platforms = db
      .prepare(
        `SELECT platform,
                COUNT(*) AS total,
                COALESCE(SUM(CASE WHEN done = 1 THEN 1 ELSE 0 END), 0) AS done
           FROM problems
          WHERE platform = 'luogu'
          GROUP BY platform
          ORDER BY total DESC`,
      )
      .all()
      .map((row) => ({
        platform: String(row.platform),
        total: Number(row.total || 0),
        done: Number(row.done || 0),
      }));
    const dayRows = db
      .prepare(
        `SELECT day, COUNT(*) AS n
           FROM practice_events
          WHERE platform = 'luogu' AND day >= ?
          GROUP BY day`,
      )
      .all(dayKeys[0] || "0000-00-00")
      .map((row) => ({ day: String(row.day), n: Number(row.n || 0) }));
    const allDays = db
      .prepare("SELECT DISTINCT day FROM practice_events WHERE platform = 'luogu'")
      .all()
      .map((row) => String(row.day));
    const recent = db
      .prepare(
        `SELECT day, platform, pid, kind, detail
           FROM practice_events
          WHERE platform = 'luogu'
          ORDER BY day DESC, id DESC
          LIMIT 12`,
      )
      .all()
      .map((row) => ({
        day: String(row.day || ""),
        platform: String(row.platform || ""),
        pid: String(row.pid || ""),
        kind: String(row.kind || ""),
        detail: String(row.detail || ""),
      }));
    const topicCounts = new Map();
    const unclassifiedName = "未分类";
    let classified = 0;
    let unclassified = 0;
    const tagRows = db
      .prepare("SELECT tags, done FROM problems WHERE platform = 'luogu'")
      .all();
    for (const row of tagRows) {
      let tags = [];
      try {
        const parsed = JSON.parse(row.tags || "[]");
        if (Array.isArray(parsed)) tags = parsed;
      } catch {
        tags = [];
      }
      const tops = new Set();
      for (const tag of tags) {
        const top = topicMap.get(String(tag).replace(/\ufeff/g, "").trim());
        if (top) tops.add(top);
      }
      if (tops.size === 0) {
        unclassified += 1;
        tops.add(unclassifiedName);
      } else {
        classified += 1;
      }
      for (const top of tops) {
        const entry = topicCounts.get(top) || { name: top, total: 0, done: 0 };
        entry.total += 1;
        if (row.done) entry.done += 1;
        topicCounts.set(top, entry);
      }
    }
    const topicCoverage = {
      total: tagRows.length,
      classified,
      unclassified,
    };
    const topics = [...topicCounts.values()].sort(
      (left, right) => right.total - left.total || left.name.localeCompare(right.name),
    );
    const route = buildAlgoRoute(db);
    return {
      platforms,
      total: platforms.reduce((sum, item) => sum + item.total, 0),
      done: platforms.reduce((sum, item) => sum + item.done, 0),
      dayRows,
      allDays,
      recent,
      topics,
      topicCoverage,
      route,
    };
  });
}

async function learningProgress() {
  let plan = {};
  try {
    plan = JSON.parse(await readFile(path.join(SYSTEM_DESIGN_DIR, "plan.json"), "utf8"));
  } catch {
    plan = {};
  }

  const stages = [];
  let pointsTotal = 0;
  let pointsLearned = 0;
  let lessonsTotal = 0;
  let lessonsDone = 0;
  for (const stage of plan.stages || []) {
    const stageLessons = [];
    for (const lesson of stage.lessons || []) {
      const points = Array.isArray(lesson.points) ? lesson.points.length : 0;
      const finished = lesson.status === "done" || lesson.status === "skipped";
      const learned = finished
        ? points
        : Array.isArray(lesson.progress?.learnedPoints)
          ? lesson.progress.learnedPoints.length
          : 0;
      pointsTotal += points;
      pointsLearned += learned;
      lessonsTotal += 1;
      if (lesson.status === "done") lessonsDone += 1;
      stageLessons.push({
        id: String(lesson.id || ""),
        title: String(lesson.title || lesson.id || ""),
        status: String(lesson.status || "todo"),
        pointsTotal: points,
        pointsLearned: learned,
      });
    }
    stages.push({
      id: String(stage.id || ""),
      title: String(stage.title || stage.id || ""),
      lessons: stageLessons,
    });
  }

  const daily = {};
  const recent = [];
  try {
    const raw = await readFile(path.join(SYSTEM_DESIGN_DIR, "log.jsonl"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const text = line.trim();
      if (!text) continue;
      let entry;
      try {
        entry = JSON.parse(text);
      } catch {
        continue;
      }
      const day = entry?.ts ? beijingDayAt(entry.ts) : "";
      if (day) daily[day] = (daily[day] || 0) + 1;
      recent.push({
        day,
        event: String(entry?.event || ""),
        lessonId: String(entry?.lessonId || ""),
        covered: String(entry?.covered || ""),
      });
    }
  } catch {
    /* no learning log yet */
  }
  recent.reverse();

  return {
    subject: String(plan.subject || "system-design"),
    title: String(plan.title || "系统设计"),
    goal: String(plan.goal?.summary || ""),
    lessonsTotal,
    lessonsDone,
    pointsTotal,
    pointsLearned,
    percent:
      pointsTotal > 0 ? Math.round((pointsLearned / pointsTotal) * 100) : 0,
    stages,
    daily,
    recent: recent.slice(0, 10),
  };
}

function progressOverview(params) {
  return memoize(`progress:${params?.days || 30}`, MEMO_TTL_MS, () =>
    loadProgressOverview(params),
  );
}

async function loadProgressOverview(params) {
  const requested = Number(params?.days);
  const days = [7, 30, 90].includes(requested) ? requested : 30;
  const dayKeys = recentDayKeys(days);
  const algo = await algoProgress(dayKeys);
  let cuda = null;
  try {
    cuda = await cudaOverview();
  } catch {
    cuda = null;
  }
  const learning = await learningProgress();
  const proof = await mathProofProgress();

  let cudaGroups = [];
  if (cuda) {
    const groupMap = new Map();
    for (const bank of cuda.banks || []) {
      const name = CUDA_BANK_GROUPS[bank.bank] || "其他";
      const entry = groupMap.get(name) || { name, total: 0, done: 0, banks: [] };
      entry.total += bank.total;
      entry.done += bank.done;
      entry.banks.push({
        bank: bank.bank,
        total: bank.total,
        done: bank.done,
      });
      groupMap.set(name, entry);
    }
    cudaGroups = [...groupMap.values()].sort(
      (left, right) => right.total - left.total || left.name.localeCompare(right.name),
    );
  }

  let learningCategories = [];
  try {
    const roadmap = await loadSystemDesignRoadmap();
    learningCategories = systemDesignTracks(roadmap, learning);
  } catch {
    learningCategories = [];
  }

  const daily = dayKeys.map((day) => ({ day, algo: 0, learning: 0, proof: 0 }));
  const byDay = new Map(daily.map((entry) => [entry.day, entry]));
  for (const row of algo.dayRows) {
    const slot = byDay.get(row.day);
    if (slot) slot.algo += row.n;
  }
  for (const [day, count] of Object.entries(learning.daily)) {
    const slot = byDay.get(day);
    if (slot) slot.learning += count;
  }
  for (const [day, count] of Object.entries(proof.daily)) {
    const slot = byDay.get(day);
    if (slot) slot.proof += count;
  }

  const activeDays = new Set(algo.allDays);
  for (const day of Object.keys(learning.daily)) activeDays.add(day);
  for (const day of Object.keys(proof.daily)) activeDays.add(day);
  let streakDays = 0;
  let cursor = Date.now();
  if (!activeDays.has(beijingDayAt(cursor))) cursor -= 86_400_000;
  while (activeDays.has(beijingDayAt(cursor))) {
    streakDays += 1;
    cursor -= 86_400_000;
  }

  return {
    days,
    generatedAt: new Date().toISOString(),
    daily,
    summary: {
      algo: {
        total: algo.total,
        done: algo.done,
        platforms: algo.platforms,
        topics: algo.topics,
        topicCoverage: algo.topicCoverage,
        route: algo.route,
      },
      cuda: cuda
        ? {
            total: cuda.total,
            done: cuda.done,
            banks: cuda.banks,
            groups: cudaGroups,
            stages: cuda.stages,
          }
        : null,
      learning: {
        title: "系统设计",
        lessonsTotal: learning.lessonsTotal,
        lessonsDone: learning.lessonsDone,
        pointsTotal: learning.pointsTotal,
        pointsLearned: learning.pointsLearned,
        percent: learning.percent,
        stages: learning.stages,
        categories: learningCategories,
      },
      mathProof: {
        title: "数学",
        lessonsTotal: proof.lessonsTotal,
        lessonsDone: proof.lessonsDone,
        pointsTotal: proof.pointsTotal,
        pointsLearned: proof.pointsLearned,
        percent: proof.percent,
        stages: proof.stages,
      },
      activeDays: activeDays.size,
      activeInRange: daily.filter(
        (entry) => entry.algo + entry.learning + entry.proof > 0,
      ).length,
      streakDays,
    },
    recent: {
      algo: algo.recent,
      learning: learning.recent,
      proof: proof.recent,
    },
  };
}

async function coachAdvice(input) {
  const force = Boolean(input?.force);
  const day = beijingDay();
  const cacheFile = path.join(COACH_DIR, `coach-${day}.json`);
  if (!force) {
    try {
      const cached = JSON.parse(await readFile(cacheFile, "utf8"));
      if (
        cached &&
        cached.date === day &&
        typeof cached.text === "string" &&
        cached.text.trim() !== ""
      ) {
        return {
          date: day,
          text: cached.text,
          generatedAt: cached.generatedAt || null,
          cached: true,
        };
      }
    } catch {
      /* no cache for today */
    }
  }

  const apiKey = String(
    process.env.DPH_COMPLETION_API_KEY || process.env.OPENAI_API_KEY || "",
  ).trim();
  if (apiKey === "") {
    throw new Error("未配置模型凭据（OPENAI_API_KEY），无法生成学习建议");
  }

  const progress = await progressOverview({ days: 7 });
  const summary = progress.summary;
  const topicLine = (summary.algo.topics || [])
    .slice(0, 12)
    .map((topic) => `${topic.name} ${topic.done}/${topic.total}`)
    .join("，");
  const cudaLine = summary.cuda
    ? `已做 ${summary.cuda.done}/${summary.cuda.total}；分类：${(
        summary.cuda.groups || []
      )
        .map((group) => `${group.name} ${group.done}/${group.total}`)
        .join("，")}`
    : "pro5000 暂不可达";
  const route = summary.algo.route;
  const routeLine = route
    ? `算法路线：${route.done}/${route.total}（${route.percent}%）；当前阶段：${
        route.next?.stageTitle || "已完成"
      }；下一题：${
        route.next
          ? `${route.next.groupTitle} · ${route.next.pid} ${route.next.title}`
          : "无"
      }`
    : "算法路线：暂无";
  const learning = summary.learning;
  const lessonLine = (
    learning.stages || []
  )
    .flatMap((stage) =>
      (stage.lessons || []).map(
        (lesson) => `${lesson.title} ${lesson.pointsLearned}/${lesson.pointsTotal}`,
      ),
    )
    .join("；");
  const systemTracks = (learning.categories || [])
    .map((category) => `${category.name}${category.active ? "（进行中）" : "（待开）"}`)
    .join("、");
  const mathProof = summary.mathProof || null;
  const proofLessons = (mathProof?.stages || []).flatMap(
    (stage) =>
      (stage.lessons || []).map((lesson) => ({
        ...lesson,
        stageTitle: stage.title || "",
      })),
  );
  const currentProofLesson =
    proofLessons.find((lesson) => lesson.status !== "done") || null;
  const proofLine = mathProof
    ? `数学：学习点 ${mathProof.pointsLearned}/${mathProof.pointsTotal}（${mathProof.percent}%），小节 ${mathProof.lessonsDone}/${mathProof.lessonsTotal}；当前：${
        currentProofLesson
          ? `${currentProofLesson.title} ${currentProofLesson.pointsLearned}/${currentProofLesson.pointsTotal}`
          : "已完成"
      }`
    : "数学：暂无";
  const lines = [
    `日期：${day}`,
    `算法：已做 ${summary.algo.done}/${summary.algo.total}`,
    routeLine,
    `洛谷官方分主题进度：${topicLine || "暂无"}`,
    `CUDA 算子：${cudaLine}`,
    `系统设计模块：${systemTracks || "暂无"}`,
    `系统设计整体：学习点 ${learning.pointsLearned}/${learning.pointsTotal}（${learning.percent}%），章节 ${learning.lessonsDone}/${learning.lessonsTotal}`,
    `系统设计章节：${lessonLine || "暂无"}`,
    proofLine,
    `近 7 天活跃 ${summary.activeInRange} 天，连续打卡 ${summary.streakDays} 天`,
  ];

  const prompt = [
    "你是我的学习教练，帮助我规划算法刷题、CUDA 算子练习、数学（证明、微积分、线性代数、概率统计）和系统设计（基础、网络、数据库、缓存、消息、OS、分布式、可靠性、架构案例、AI Infra）学习。",
    "请根据下面今天的进度，用中文 Markdown 给出简洁、具体、可执行的学习建议：",
    "1. 今天最该优先做的 2–3 件事（算法优先沿着既定路线推进，具体到题单、题目、章节或算子主题）；",
    "2. 建议的时间分配（总计 30–60 分钟）；",
    "3. 一个需要留意的薄弱点或提醒。",
    "不要泛泛而谈，不要重复罗列数据，直接给建议。",
    "",
    "## 当前进度",
    ...lines,
  ].join("\n");

  const base = COMPLETION_BASE_URL.replace(/\/+$/, "");
  const response = await fetchWithRetry(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: COMPLETION_MODEL,
      messages: [
        {
          role: "system",
          content:
            "你是一位务实的中文学习教练，擅长根据学习数据给出当天可执行的短计划。",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 900,
      temperature: 0.6,
      stream: false,
      enable_thinking: false,
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `生成学习建议失败（HTTP ${response.status}）${detail ? `：${detail.slice(0, 160)}` : ""}`,
    );
  }
  const payload = await response.json();
  const text = String(payload?.choices?.[0]?.message?.content ?? "").trim();
  if (text === "") throw new Error("模型没有返回学习建议");
  const generatedAt = new Date().toISOString();
  try {
    await mkdir(COACH_DIR, { recursive: true });
    await writeFile(
      cacheFile,
      JSON.stringify({ date: day, text, generatedAt }, null, 2),
      "utf8",
    );
  } catch {
    /* cache is best-effort */
  }
  return { date: day, text, generatedAt, cached: false };
}

async function readJsonBody(req, maxBytes = 32_768) {
  const type = String(req?.headers?.["content-type"] || "");
  if (!/^application\/json(?:\s*;|$)/i.test(type)) {
    throw new Error("Content-Type 必须是 application/json");
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw new Error("请求体过大");
    chunks.push(Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("请求体不是合法 JSON");
  }
}

function normalizeMaterialSubject(subject) {
  const value = String(subject || "").trim();
  if (!MATERIAL_SUBJECTS.has(value)) throw new Error("未知资料科目");
  return value;
}

function normalizeMaterialId(id) {
  const value = String(id || "").trim();
  if (!MATERIAL_ID_RE.test(value)) throw new Error("资料编号无效");
  return value;
}

function materialDir(subject, id) {
  return path.join(MATERIALS_DIR, normalizeMaterialSubject(subject), normalizeMaterialId(id));
}

async function fileExists(file) {
  try {
    await stat(file);
    return true;
  } catch {
    return false;
  }
}

async function readMaterialIndex(subject) {
  const raw = await readFile(
    path.join(MATERIALS_DIR, normalizeMaterialSubject(subject), "index.json"),
    "utf8",
  );
  return JSON.parse(raw);
}

async function materialList(params) {
  const subject = normalizeMaterialSubject(params?.subject);
  const index = await readMaterialIndex(subject);
  const docs = await Promise.all(
    (index.docs || []).map(async (doc) => {
      const zh = await fileExists(path.join(materialDir(subject, doc.id), "zh.md"));
      return { ...doc, hasZh: zh };
    }),
  );
  return {
    subject,
    title: index.title || (subject === "math" ? "数学资料库" : "系统设计资料库"),
    docs,
  };
}

function rewriteMaterialAssets(text, subject, id) {
  const base = `${ROUTE_PREFIX}/materials/asset?subject=${encodeURIComponent(
    subject,
  )}&id=${encodeURIComponent(id)}&path=`;
  const fix = (value) =>
    /^(https?:|data:|\/)/i.test(value) ? value : `${base}${encodeURIComponent(value)}`;
  return String(text || "")
    .replace(/(!\[[^\]]*\]\()([^)\s]+)(\))/g, (_, a, url, b) => `${a}${fix(url)}${b}`)
    .replace(/(<img\b[^>]*\bsrc=["'])([^"']+)(["'])/gi, (_, a, url, b) => `${a}${fix(url)}${b}`);
}

async function materialDoc(params) {
  const subject = normalizeMaterialSubject(params?.subject);
  const id = normalizeMaterialId(params?.id);
  const index = await readMaterialIndex(subject);
  const doc = (index.docs || []).find((item) => item.id === id);
  if (!doc) throw new Error(`未找到资料：${id}`);
  const dir = materialDir(subject, id);
  let source = "";
  let zh = "";
  if (doc.kind === "markdown") {
    source = await readFile(path.join(dir, "source.md"), "utf8");
    source = rewriteMaterialAssets(source, subject, id);
  }
  try {
    zh = await readFile(path.join(dir, "zh.md"), "utf8");
    zh = rewriteMaterialAssets(zh, subject, id);
  } catch {
    zh = "";
  }
  const fileUrl =
    doc.kind === "pdf"
      ? `${ROUTE_PREFIX}/materials/file?subject=${encodeURIComponent(subject)}&id=${encodeURIComponent(id)}`
      : "";
  const extraPath = doc.kind === "markdown" && (await fileExists(path.join(dir, "exercises.md")))
    ? `${ROUTE_PREFIX}/materials/asset?subject=${encodeURIComponent(subject)}&id=${encodeURIComponent(id)}&path=exercises.md`
    : "";
  return {
    subject,
    doc: { ...doc, hasZh: zh !== "" },
    source,
    zh,
    fileUrl,
    extraPath,
  };
}

function splitMarkdownForTranslation(text, maxChars = 4500) {
  const paragraphs = String(text || "").split(/\n{2,}/);
  const chunks = [];
  let current = "";
  for (const para of paragraphs) {
    if (current !== "" && current.length + para.length + 2 > maxChars) {
      chunks.push(current);
      current = para;
    } else {
      current = current === "" ? para : `${current}\n\n${para}`;
    }
  }
  if (current !== "") chunks.push(current);
  return chunks;
}

async function translateMarkdownText(text, title) {
  const chunks = splitMarkdownForTranslation(text);
  const results = new Array(chunks.length);
  let nextIndex = 0;
  const workerCount = Math.min(3, chunks.length);
  const workers = Array.from({ length: workerCount }, async () => {
    while (nextIndex < chunks.length) {
      const index = nextIndex++;
      const chunk = chunks[index];
      const translated = await callCoachModel(
        [
          {
            role: "system",
            content:
              "你是专业技术翻译。把用户给出的英文 Markdown 准确、通顺地翻译成简体中文；保留 Markdown 标题、列表、代码块、链接和图片语法不变，不要添加解释，不要遗漏内容。",
          },
          {
            role: "user",
            content: `书名/文档：${title || ""}\n\n${chunk}`,
          },
        ],
        { maxTokens: 2200, temperature: 0.2 },
      );
      results[index] = translated;
    }
  });
  await Promise.all(workers);
  return results.join("\n\n");
}

async function translatePdfGuide(doc) {
  return callCoachModel(
    [
      {
        role: "system",
        content:
          "你是严谨的中文学习教练。根据书名与简介写一份中文导读，帮助读者决定怎么读、重点读什么、如何配合练习题。",
      },
      {
        role: "user",
        content: [
          `书名：${doc.title}`,
          `作者：${doc.author || "未知"}`,
          `简介：${doc.description || ""}`,
          `来源：${doc.sourceUrl || ""}`,
          "",
          "请用中文 Markdown 输出，包含：",
          "1. 这本书解决什么问题、适合什么阶段；",
          "2. 阅读顺序与重点章节（给出对应主题/关键词，不要编造不存在的章节号）；",
          "3. 3–5 个关键问题，读完应该能回答；",
          "4. 如何配合本学习中心的例题与学习点（每天读多少、如何做笔记）。",
          "控制在 800–1200 字。",
        ].join("\n"),
      },
    ],
    { maxTokens: 1800, temperature: 0.4 },
  );
}

async function translateMaterial(input) {
  const subject = normalizeMaterialSubject(input?.subject);
  const id = normalizeMaterialId(input?.id);
  const force = Boolean(input?.force);
  const index = await readMaterialIndex(subject);
  const doc = (index.docs || []).find((item) => item.id === id);
  if (!doc) throw new Error(`未找到资料：${id}`);
  const dir = materialDir(subject, id);
  const zhPath = path.join(dir, "zh.md");
  const task = materialTranslateQueue.then(async () => {
    if (force || !(await fileExists(zhPath))) {
      let zh = "";
      if (doc.kind === "markdown") {
        const source = await readFile(path.join(dir, "source.md"), "utf8");
        zh = await translateMarkdownText(source, doc.title);
      } else {
        zh = await translatePdfGuide(doc);
      }
      await writeFile(zhPath, `${zh.trim()}\n`, "utf8");
    }
    return materialDoc({ subject, id });
  });
  materialTranslateQueue = task.catch(() => {});
  return task;
}

async function serveMaterialFile(req, res, { asset = false } = {}) {
  const url = new URL(req.url || "/", "http://localhost");
  const subject = normalizeMaterialSubject(url.searchParams.get("subject"));
  const id = normalizeMaterialId(url.searchParams.get("id"));
  const dir = materialDir(subject, id);
  let file;
  if (asset) {
    const rel = String(url.searchParams.get("path") || "");
    if (rel === "" || rel.includes("\0")) throw new Error("资源路径无效");
    file = path.resolve(dir, rel);
    const rootWithSep = `${path.resolve(dir)}${path.sep}`;
    if (!file.startsWith(rootWithSep)) throw new Error("资源路径越界");
  } else {
    const index = await readMaterialIndex(subject);
    const doc = (index.docs || []).find((item) => item.id === id);
    if (!doc) throw new Error(`未找到资料：${id}`);
    file = path.resolve(dir, doc.file || "source.pdf");
    const rootWithSep = `${path.resolve(dir)}${path.sep}`;
    if (!file.startsWith(rootWithSep)) throw new Error("资料路径越界");
  }
  const info = await stat(file);
  if (!info.isFile()) throw new Error("资料不存在");
  const ext = path.extname(file).toLowerCase();
  const type =
    ext === ".pdf"
      ? "application/pdf"
      : ext === ".png"
        ? "image/png"
        : ext === ".jpg" || ext === ".jpeg"
          ? "image/jpeg"
          : ext === ".gif"
            ? "image/gif"
            : ext === ".svg"
              ? "image/svg+xml"
              : ext === ".webp"
                ? "image/webp"
                : ext === ".md"
                  ? "text/markdown; charset=utf-8"
                  : "application/octet-stream";
  const actual = String(req?.method || "GET").toUpperCase();
  const range = actual === "HEAD" ? "" : String(req.headers?.range || "");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match) {
      res.writeHead(416, { "content-range": `bytes */${info.size}` });
      res.end();
      return;
    }
    let start = match[1] === "" ? info.size - Number(match[2]) : Number(match[1]);
    let end = match[1] === "" || match[2] === "" ? info.size - 1 : Number(match[2]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= info.size) {
      res.writeHead(416, { "content-range": `bytes */${info.size}` });
      res.end();
      return;
    }
    end = Math.min(end, info.size - 1);
    res.writeHead(206, {
      "content-type": type,
      "content-length": end - start + 1,
      "accept-ranges": "bytes",
      "content-range": `bytes ${start}-${end}/${info.size}`,
      "cache-control": "private, max-age=300",
    });
    if (actual === "HEAD") {
      res.end();
      return;
    }
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, {
    "content-type": type,
    "content-length": info.size,
    "accept-ranges": "bytes",
    "cache-control": "private, max-age=300",
  });
  if (actual === "HEAD") {
    res.end();
    return;
  }
  createReadStream(file).pipe(res);
}

function createRouteHandlers(connection) {
  const getCache = new Map();
  const inflightGet = new Map();
  const GET_CACHE_TTL_MS = 60_000;
  let lastBust = "";

  function clearGetCache() {
    getCache.clear();
    inflightGet.clear();
  }

  function invalidateAllCaches() {
    clearGetCache();
    clearMemoCache();
    lastBust = "";
  }

  function withRequest(handler, method = "GET") {
    return async (req, res) => {
      const rejection = trustRejection(connection, req);
      if (rejection !== undefined) {
        sendError(
          res,
          rejection,
          rejection === 401
            ? "unauthenticated"
            : rejection === 403
              ? "forbidden"
              : "connection service unavailable",
        );
        return;
      }
      const actual = String(req?.method || "GET").toUpperCase();
      if (actual !== method && !(method === "GET" && actual === "HEAD")) {
        if (typeof res.setHeader === "function") res.setHeader("allow", method);
        sendError(res, 405, `${method} required`);
        return;
      }
      let url;
      let params;
      try {
        url = new URL(req.url || "/", "http://localhost");
        params = Object.fromEntries(url.searchParams.entries());
      } catch (error) {
        sendError(res, 400, error instanceof Error ? error.message : String(error));
        return;
      }
      const bust = params.__dph_b || "";
      delete params.__dph_b;
      if (bust && bust !== lastBust) {
        lastBust = bust;
        clearMemoCache();
      }
      if (method === "GET") {
        const cacheKey = `${url.pathname}${url.search}`;
        const hit = getCache.get(cacheKey);
        if (hit && Date.now() - hit.ts < GET_CACHE_TTL_MS) {
          if (typeof res.setHeader === "function") res.setHeader("x-dph-cache", "hit");
          sendJson(res, 200, { ok: true, ...hit.payload });
          return;
        }
        const existing = inflightGet.get(cacheKey);
        if (existing) {
          try {
            const payload = await existing;
            if (typeof res.setHeader === "function") res.setHeader("x-dph-cache", "shared");
            sendJson(res, 200, { ok: true, ...payload });
          } catch (error) {
            sendError(res, 500, error instanceof Error ? error.message : String(error));
          }
          return;
        }
        const promise = Promise.resolve().then(() => handler(params));
        inflightGet.set(cacheKey, promise);
        try {
          const payload = await promise;
          inflightGet.delete(cacheKey);
          if (getCache.size >= 200) {
            const oldestKey = getCache.keys().next().value;
            if (oldestKey !== undefined) getCache.delete(oldestKey);
          }
          getCache.set(cacheKey, { ts: Date.now(), payload });
          if (typeof res.setHeader === "function") res.setHeader("x-dph-cache", "miss");
          sendJson(res, 200, { ok: true, ...payload });
        } catch (error) {
          inflightGet.delete(cacheKey);
          sendError(res, 500, error instanceof Error ? error.message : String(error));
        }
        return;
      }
      try {
        const payload = await handler(params);
        sendJson(res, 200, { ok: true, ...payload });
      } catch (error) {
        sendError(res, 500, error instanceof Error ? error.message : String(error));
      }
    };
  }

  function withPost(handler, maxBytes = 32_768, invalidate = true) {
    return async (req, res) => {
      const rejection = trustRejection(connection, req);
      if (rejection !== undefined) {
        sendError(
          res,
          rejection,
          rejection === 401
            ? "unauthenticated"
            : rejection === 403
              ? "forbidden"
              : "connection service unavailable",
        );
        return;
      }
      if (String(req?.method || "").toUpperCase() !== "POST") {
        if (typeof res.setHeader === "function") res.setHeader("allow", "POST");
        sendError(res, 405, "POST required");
        return;
      }
      try {
        const body = await readJsonBody(req, maxBytes);
        const payload = await handler(body);
        const shouldInvalidate =
          typeof invalidate === "function" ? Boolean(invalidate(body)) : Boolean(invalidate);
        if (shouldInvalidate) invalidateAllCaches();
        sendJson(res, 200, { ok: true, ...payload });
      } catch (error) {
        sendError(res, 400, error instanceof Error ? error.message : String(error));
      }
    };
  }

  function withRawMaterial(asset) {
    return async (req, res) => {
      const rejection = trustRejection(connection, req);
      if (rejection !== undefined) {
        sendError(
          res,
          rejection,
          rejection === 401 ? "unauthenticated" : rejection === 403 ? "forbidden" : "connection service unavailable",
        );
        return;
      }
      const actual = String(req?.method || "GET").toUpperCase();
      if (actual !== "GET" && actual !== "HEAD") {
        if (typeof res.setHeader === "function") res.setHeader("allow", "GET");
        sendError(res, 405, "GET required");
        return;
      }
      try {
        await serveMaterialFile(req, res, { asset });
      } catch (error) {
        sendError(res, 400, error instanceof Error ? error.message : String(error));
      }
    };
  }

  return {
    algoOverview: withRequest(async () => algoOverview()),
    algoRoute: withRequest(async () => algoRoute()),
    algoPlan: withRequest(async () => algoPlan()),
    algoGroup: withRequest(async (params) => algoGroup(params)),
    algoProblems: withRequest(async (params) => algoProblems(params)),
    algoProblem: withRequest(async (params) => algoProblem(params)),
    algoSource: withPost(algoSource),
    algoEditor: withRequest(async (params) => algoEditor(params)),
    algoSave: withPost(algoSave, EDITOR_MAX_BYTES + 65_536),
    algoToggle: withPost(algoToggle),
    algoTest: withPost(algoTest),
    algoSubmit: withPost(algoSubmit),
    cudaOverview: withRequest(async () => cudaOverview()),
    cudaPlan: withRequest(async () => cudaPlan()),
    cudaProblems: withRequest(async (params) => cudaProblems(params)),
    cudaProblem: withRequest(async (params) => cudaProblem(params)),
    cudaEditor: withRequest(async (params) => cudaEditor(params)),
    cudaSave: withPost(cudaSave, 512 * 1024 + 65_536),
    cudaTest: withPost(cudaTest),
    cudaToggle: withPost(cudaToggle),
    aiInfra: withRequest(async () => aiInfraOverview()),
    mathProof: withRequest(async () => mathProofOverview()),
    mathProofPlan: withRequest(async () => mathProofPlan()),
    mathProofToggle: withPost(mathProofToggle),
    systemDesign: withRequest(async () => systemDesignOverview()),
    systemDesignPlan: withRequest(async () => systemDesignPlan()),
    systemDesignToggle: withPost(systemDesignToggle),
    progress: withRequest(async (params) => progressOverview(params)),
    coach: withPost(coachAdvice, 32_768, false),
    studyOverview: withRequest(async (params) => studyOverview(params)),
    studyItem: withRequest(async (params) => studyItem(params)),
    studyUpdate: withPost(
      studyUpdate,
      32_768,
      (body) =>
        !(
          body &&
          typeof body === "object" &&
          !Object.keys(body).some((key) =>
            ["status", "mastery", "codeQuality", "noteText", "nextReviewAt", "reviewGrade"].includes(key),
          )
        ),
    ),
    studyNote: withPost(studyNote),
    studyReview: withPost(studyReview),
    coachAsk: withPost(coachAsk, 65_536),
    coachCode: withPost(coachReviewCode, 262_144),
    coachPlan: withPost(coachPlan, 32_768, false),
    materialsList: withRequest(async (params) => materialList(params)),
    materialsDoc: withRequest(async (params) => materialDoc(params)),
    materialsTranslate: withPost(translateMaterial, 32_768),
    materialFile: withRawMaterial(false),
    materialAsset: withRawMaterial(true),
    editorAsset: async (req, res) => {
      const rejection = trustRejection(connection, req);
      if (rejection !== undefined) {
        sendError(res, rejection, "unavailable");
        return;
      }
      const actual = String(req?.method || "GET").toUpperCase();
      if (actual !== "GET" && actual !== "HEAD") {
        if (typeof res.setHeader === "function") res.setHeader("allow", "GET");
        sendError(res, 405, "GET required");
        return;
      }
      try {
        const bundle = await readFile(path.join(PLUGIN_DIR, "editor.js"));
        res.writeHead(200, {
          "content-type": "text/javascript; charset=utf-8",
          "cache-control": "no-store",
          "content-length": bundle.length,
        });
        res.end(actual === "HEAD" ? undefined : bundle);
      } catch (error) {
        sendError(res, 500, error instanceof Error ? error.message : String(error));
      }
    },
  };
}

export function apply(ctx) {
  ctx.inject(["webServer", "connection"], (webCtx) => {
    const connection = Reflect.get(webCtx, "connection");
    const handlers = createRouteHandlers(connection);
    const routes = [
      ["/algo/overview", handlers.algoOverview],
      ["/algo/route", handlers.algoRoute],
      ["/algo/plan", handlers.algoPlan],
      ["/algo/group", handlers.algoGroup],
      ["/algo/problems", handlers.algoProblems],
      ["/algo/problem", handlers.algoProblem],
      ["/algo/source", handlers.algoSource],
      ["/algo/editor", handlers.algoEditor],
      ["/algo/save", handlers.algoSave],
      ["/algo/toggle", handlers.algoToggle],
      ["/algo/test", handlers.algoTest],
      ["/algo/submit", handlers.algoSubmit],
      ["/cuda/overview", handlers.cudaOverview],
      ["/cuda/plan", handlers.cudaPlan],
      ["/cuda/problems", handlers.cudaProblems],
      ["/cuda/problem", handlers.cudaProblem],
      ["/cuda/editor", handlers.cudaEditor],
      ["/cuda/save", handlers.cudaSave],
      ["/cuda/test", handlers.cudaTest],
      ["/cuda/toggle", handlers.cudaToggle],
      ["/ai-infra", handlers.aiInfra],
      ["/math-proof", handlers.mathProof],
      ["/math-proof/plan", handlers.mathProofPlan],
      ["/math-proof/toggle", handlers.mathProofToggle],
      ["/system-design", handlers.systemDesign],
      ["/system-design/plan", handlers.systemDesignPlan],
      ["/system-design/toggle", handlers.systemDesignToggle],
      ["/progress", handlers.progress],
      ["/coach", handlers.coach],
      ["/study/overview", handlers.studyOverview],
      ["/study/item", handlers.studyItem],
      ["/study/update", handlers.studyUpdate],
      ["/study/note", handlers.studyNote],
      ["/study/review", handlers.studyReview],
      ["/coach/ask", handlers.coachAsk],
      ["/coach/code", handlers.coachCode],
      ["/coach/plan", handlers.coachPlan],
      ["/materials", handlers.materialsList],
      ["/materials/doc", handlers.materialsDoc],
      ["/materials/translate", handlers.materialsTranslate],
      ["/materials/file", handlers.materialFile],
      ["/materials/asset", handlers.materialAsset],
    ];
    for (const [suffix, handler] of routes) {
      webCtx.effect(
        () =>
          webCtx.webServer.register({
            auth: "required",
            kind: "exact",
            path: `${ROUTE_PREFIX}${suffix}`,
            handler,
          }),
        `dsh-practice-hub: ${suffix}`,
      );
    }
    webCtx.effect(
      () =>
        webCtx.webServer.register({
          auth: "required",
          kind: "exact",
          path: "/dsh-practice-hub/editor.js",
          handler: handlers.editorAsset,
        }),
      "dsh-practice-hub: editor asset",
    );
  });
}

export const __internal = {
  algoOverview,
  algoRoute,
  algoPlan,
  algoGroup,
  algoProblems,
  algoProblem,
  algoEditor,
  algoSave,
  algoToggle,
  cudaOverview,
  cudaPlan,
  cudaProblems,
  cudaProblem,
  cudaEditor,
  cudaSave,
  cudaTest,
  cudaToggle,
  aiInfraOverview,
  mathProofOverview,
  mathProofPlan,
  mathProofToggle,
  mathProofProgress,
  systemDesignOverview,
  systemDesignPlan,
  systemDesignToggle,
  progressOverview,
  coachAdvice,
  studyOverview,
  studyUpdate,
  studyNote,
  studyReview,
  coachAsk,
  coachReviewCode,
  coachPlan,
  materialList,
  materialDoc,
  translateMaterial,
  createRouteHandlers,
};
