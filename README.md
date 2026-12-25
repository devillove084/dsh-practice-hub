# 学习中心 · DSH Practice Hub

在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 里写代码、跑实验、复习数学，并从同一张能力矩阵找出下一步要练什么。适合在自己的开发机上长期使用。

![学习进度面板，展示经验、六项能力、推荐训练和首领挑战](docs/screenshots/tree.png)

*截图来自独立演示环境。图中的完成记录是示例，CUDA 机器未接入。刚安装时进度从零开始。*

[安装](#安装到-dsh-web) · [跑通 Mini-LSM](#跑通-mini-lsm) · [接入自己的环境](#接入自己的环境) · [论文工作台](https://github.com/devillove084/dsh-paper-workbench)

## 安装到 DSH Web

以下命令适用于 Linux 的 Bash。使用个人账户，准备 Git、Node.js 22.19+、npm 和 pnpm。实测组合为 Node.js 24.22.3、pnpm 12.29.0、DSH 0.3.0-rc.2。已有 DSH 时直接使用原来的命令和账户。

```bash
# 仅在尚未安装时执行
npm install -g @deepseek-ai/dsh@0.3.0-rc.2 pnpm@12.29.0
```

```bash
git clone https://github.com/devillove084/dsh-practice-hub.git
cd dsh-practice-hub
node scripts/init.mjs
pkg=$(npm pack --silent)
dsh plugin --profile web add "$PWD/$pkg"
dsh --profile web --host 127.0.0.1 --no-open
```

如果 Web 已在运行，安装后重启原服务。打开终端显示的登录链接，在侧栏或「更多」中选择 **学习中心**。在远程机器上可用 SSH 本地转发，例如 `ssh -N -L 3080:127.0.0.1:3080 user@your-server`。端口以实际输出为准。不要公开登录链接。

**首次验收**　打开「数学」应看到 5 个模块、39 节。切到「算法训练」可浏览 13 道洛谷练习的索引，选择题目后可写代码、标记完成，再到「进度」检查变化。无需 GPU 或模型。附带的示例只存题号、名称和链接，不分发题面、答案或在线判题服务。

初始化脚本会在 `~/study/learning/math-proof` 和 `~/algorithm-practice-lab` 写入起始数据，已存在的目录会跳过。如果已有空目录，可通过下方环境变量指定新目录，再执行初始化和启动命令。包内带编译好的编辑器，安装时无需编译。

## 跑通 Mini-LSM

![系统设计工作区，左侧是实现和只读测试，中间是 Rust 编辑器，右侧是验收条件和 AI 辅导](docs/screenshots/studio.png)

从 [Mini-LSM 第一天](https://skyzh.github.io/mini-lsm/week1-01-memtable.html) 的内存表开始。先读测试，再实现 get 和 put。遇到问题可以让 AI 只给提示，也可以保存后请求代码评审。练习使用 [skyzh/mini-lsm](https://github.com/skyzh/mini-lsm) 的起始代码和测试，遵循上游许可。

在插件仓库根目录执行以下命令。需要 Git、Rust 1.99.1、Cargo 和系统编译工具。选择一个全新的课程目录，已有课程的用户可以跳过此步。

```bash
export DPH_INFRA_ROOT="$HOME/study/infra-lab"
mkdir -p "$DPH_INFRA_ROOT/upstream"
git clone https://github.com/skyzh/mini-lsm.git "$DPH_INFRA_ROOT/upstream/mini-lsm"
git -C "$DPH_INFRA_ROOT/upstream/mini-lsm" checkout --detach 4c10ba4b173fd3934f481383ea2aac9d07b56284
cp -n scripts/mini-lsm.mjs "$DPH_INFRA_ROOT/project.mjs"
cp -n scripts/digest.mjs "$DPH_INFRA_ROOT/digest.mjs"
cd "$DPH_INFRA_ROOT"
node project.mjs init
node project.mjs test lsm-mem
```

第一次运行会编译依赖。起始代码有 `unimplemented!()`，看到 **6 个失败用例** 说明第一关已跑到测试。若看到 Cargo 缺失或下载失败，先修复工具链。后两关分别运行 `node project.mjs test lsm-12` 和 `node project.mjs test lsm-block`。

在「系统设计」中选择关卡，点「读取报告」。修改源码后在终端重跑同一命令，页面会对照源码摘要判断报告是否过期。网页默认只读，个人实例可在启动 DSH 前设置 `export DPH_INFRA_WRITE=1` 并重启。测试文件保持只读。建议把学习代码保存在自己的私有仓库里。

## 从做过到掌握

![数学讲解与动手推导](docs/screenshots/math.png)

- **数学**覆盖证明、微积分、线性代数、概率统计和进阶应用。先推导，再核对思路，标记已学。
- **能力矩阵**把边界、归并、索引、并发、概率和优化等能力映射到四个方向。每项能力在每个方向的前三个不同训练分别计 10、5、5 XP。
- **首领与复测**要求两个方向有记录。首领答对得 25 XP，三天后开放复测。复测通过且有洛谷 AC、CUDA 测试或系统实验通过记录，再得 15 XP。自评只计覆盖。每 50 XP 升一级，最高 15 级。

## 接入自己的环境

使用服务端环境变量，或编辑 `~/.dsh/practice-hub/config.json`。环境变量优先，修改后重启。目录建议使用绝对路径。

| 环境变量 | JSON 字段 | 用途 |
| --- | --- | --- |
| `DPH_DATA_DIR` | — | 学习档案和默认配置目录，默认 `~/.dsh/practice-hub` |
| `DPH_CONFIG` | — | 指定配置文件 |
| `DPH_ALGO_ROOT` | `algoRoot` | 题库、practice.sh 与练习代码 |
| `DPH_LEARNING_DIR` | `learningDir` | 数学、教材和导出笔记，默认 `~/study/learning` |
| `DPH_INFRA_ROOT` | `infraRoot` | 课程根目录，默认 `~/study/infra-lab` |
| `DPH_INFRA_WRITE` | `infraWrite` | 设为 1 或 true 允许保存限定的实验源码 |
| `DPH_INFRA_REPO_URL` | `infraRepoUrl` | 可选的 HTTPS 课程仓库链接 |
| `DPH_CUDA_HOST`、`DPH_CUDA_ROOT` | `cudaHost`、`cudaRoot` | SSH 目标、远端目录，留空主机时不发起连接 |
| `DPH_COMPLETION_BASE_URL`、`DPH_COMPLETION_MODEL` | `completionBaseUrl`、`completionModel` | 兼容 Chat Completions 的 API 根地址和模型名 |

**AI 辅导**　密钥只通过服务端环境变量 `DPH_COMPLETION_API_KEY` 或 `OPENAI_API_KEY` 提供。发起评审时会把代码与任务上下文发给所选模型，可能产生费用。请先清除代码里的秘密。

**算法与 CUDA**　示例的 `practice.sh` 支持初始化文件、标记完成和切换状态。使用本地判题需要另接支持 `test luogu P1001` 的测试器。洛谷登录需要同源 HTTPS，会话保存在 `~/.dsh/practice-luogu.json`。算子方向可在自己的 GPU 机器部署 [CUDA Operator Lab](https://github.com/devillove084/cuda-operator-lab)，先确认 DSH 账户能通过 SSH 在该目录执行 `./practice.sh list all`，再配置上表的两个变量。

**教材**　同一 profile 安装 [论文工作台](https://github.com/devillove084/dsh-paper-workbench) 后，从「书籍与讲义」访问课程目录。可直接前往原站，或按照页面提示把合法取得的 PDF、Markdown 放在学习目录的 `materials/<math 或 system>/<资料 ID>/`。逐页 AI 辅导还需要按页存放纯文本数组 `reading-pages.json`。PDF 翻译另需配置 dsh-pdf-paper-translator、`DSH_PDF_PYTHON`、`DPH_PDF_PROVIDER` 和 `DPH_PDF_MODEL`。

## 运维与开发

- 每名学习者使用独立系统账户和 DSH 实例。同一实例的访问者共享文件、进度和授权。只在可信的个人环境启用账号、运行代码或远端访问。
- 找不到面板时运行 `dsh plugin --profile web list`，检查服务与安装命令是否使用同一账户及 profile。实验目录为空时检查 `curriculum/projects.json` 和目录权限，使用真实目录，避免符号链接。
- 升级时先备份学习目录、题库和数据目录。执行 `git pull --ff-only` 后重新打包安装并重启。保留安装所用的 tgz。卸载运行 `dsh plugin --profile web remove dsh-practice-hub`，学习文件单独保留。
- `npm test` 验证首次安装、重复初始化、目录和进度。编辑器开发运行 `npm install` 与 `npm run build:editor`。示例课程适配器见 [mini-lsm.mjs](scripts/mini-lsm.mjs)。

插件代码采用 [MIT](LICENSE)。编辑器依赖见 [第三方声明](THIRD_PARTY.txt)，各字体按 [各自许可](fonts/) 分发。题库、教材与外部实验归原作者所有。
