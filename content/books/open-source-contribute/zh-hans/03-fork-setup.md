---
title: 'Fork、Clone 与本地环境'
order: 3
level: 2
minutes: 20
summary: '学会在 GitHub 上 Fork 专案、Clone 到本机、设定 upstream 与 origin 并同步上游更新，建立独立分支、安装相依与执行专案，最后排查常见的环境与权限问题。'
---

:::note[📌 本章重点]
选好议题之后，下一步是把专案安全地搬到自己的电脑。本章沿著「Fork → Clone → 设定远端 → 同步上游 → 建立分支 → 跑起来」这条路线，说明三个储存库（上游、你的 Fork、本机）各自的角色，如何用 `origin` 与 `upstream` 保持同步，怎么在不污染主线的前提下建立工作分支并执行专案，最后学会有条理地排查权限、相依与版本问题。
:::

## 3-1 Fork 与上游仓库的关系

在 GitHub 上按下 **Fork** 按钮，会建立一份**属于你个人帐号**的完整仓库副本。它复制了程式码、commit 历史、分支与标签，但不会复制原专案的 Issue、Pull Request、Actions 纪录、Star 与讨论区——那些是社群互动状态，不属于 Git 资料本身。Fork 之后，你对这份副本拥有完整的管理权限，可以自由建立分支、送出 commit、推送更新；但对原专案（除非受邀成为协作者）仍然没有直接写入的权限。

原作者的仓库称为**上游仓库（upstream repository）**，它是专案的权威版本。全世界的贡献者都不断把修正送进上游，因此你的 Fork 会随著时间落后。理解「上游 → 你的 Fork → 本机」三者之间的关系，是整个开源协作流程的地基：

| 角色 | 所在位置 | 谁能直接 push | 在流程中的定位 |
| --- | --- | --- | --- |
| 上游仓库（upstream） | 原作者或组织的帐号 | 维护者与受邀协作者 | 权威版本，合并 Pull Request 的目标 |
| 你的 Fork（origin） | 你的个人帐号 | 只有你自己 | 工作副本，送出 Pull Request 的来源 |
| 本机储存库（local） | 你的电脑 | 只有你自己 | 实际修改程式、执行测试的地方 |

资料流是单向递进、再以 Pull Request 回馈的封闭回圈：**上游的新 commit 先抓回本机，本机的改动再推到你的 Fork，最后由你的 Fork 向上游提出 Pull Request**。重点在于，上游与你的 Fork 之间**不会自动同步**；两者要保持一致，必须经由本机中转，或是在 GitHub 的 Fork 页面上手动按「Sync fork」。

Fork 之前，建议先花几分钟观察专案健康度：最近一次 commit 是什么时候、有没有 `CONTRIBUTING.md`、授权条款是否清楚、Issue 与 PR 是否有人回复。一个仍在运转、对新手友善的专案，能让你的第一份贡献顺利得多。

| 检查项目 | 为什么重要 |
| --- | --- |
| 最近 commit 时间 | 太久没更新可能已停止维护，PR 容易无人审查 |
| `CONTRIBUTING.md` | 说明环境要求、分支与提交惯例，能少走很多弯路 |
| `LICENSE` | 决定程式码如何被使用与散布，没有授权的专案不宜贡献 |
| Issue 与 PR 回复状况 | 反映维护者是否活跃、对新人是否友善 |
| 是否已有相同 Fork | 同一帐号对同一专案通常只保留一份 Fork，重复 fork 没有好处 |

最后要分辨两个常被混用的词：**Fork 在云端，Clone 在本机**。Fork 是 GitHub 服务器上的副本建立动作，Clone 则是把某个远端仓库下载到你的硬碟。两件事都要做，但它们解决的是不同的问题。

:::tip[💡 小技巧]
Fork 完成后，很快就要把上游仓库登录为第二个远端（下一节的 `upstream`）。也可以在 GitHub 的 Fork 页面使用「Sync fork」按钮手动同步，但学会指令后，任何时候都能精准控制同步的时机与方式。
:::

:::warning[⚠️ 常见错误]
最常见的误解是「Fork 之后会自动跟上上游更新」，以及「改完可以直接 push 到原专案」。Fork 只是建立当下的快照，上游有新 commit 时你的副本不会自己变动；而对上游没有写入权限时，直接 push 只会收到拒绝。正确做法是同步到本机、推到自己的 Fork，再开 Pull Request。
:::

:::example[📝 例题 1：分辨三个储存库的角色]
**题目**：小安在 GitHub 上看到 `alanchan-io/bitstudy`，于是按下 Fork，得到 `xiaonan/bitstudy`，接著把它下载到电脑的 `~/projects/bitstudy`。请指出这三者分别是 upstream、origin 还是 local，并说明小安修改后应该 push 到哪里。

**步骤**：

1. `alanchan-io/bitstudy` 是原作者的仓库，也就是上游（upstream）。
2. `xiaonan/bitstudy` 是小安帐号下的副本，对小安的本机而言是 origin。
3. `~/projects/bitstudy` 在硬碟上，是本机储存库（local）。
4. Push 的目标必须是自己有写入权限的远端，也就是 `xiaonan/bitstudy`（origin）。

**解答**：上游是 `alanchan-io/bitstudy`，origin 是 `xiaonan/bitstudy`，local 是 `~/projects/bitstudy`。小安应把改动 push 到 origin，再从 origin 向上游提出 Pull Request；直接推往上游既无权限，也不符合协作流程。
:::

:::example[📝 例题 2：Fork 之前该不该先检查？]
**题目**：小华找到一个看似合适的专案，但最后一次 commit 是一年多前，仓库里没有 `LICENSE`，Issue 也无人回复。他问：「反正只是先 Fork 来玩，可以直接开始吗？」请给出建议与理由。

**步骤**：

1. 检查活跃度：一年多没有 commit，代表维护者可能已不再处理 PR。
2. 检查授权：没有 `LICENSE` 的专案，法律上预设保留所有权利，贡献与重用都有疑虑。
3. 检查回应：Issue 无人回复，遇到问题时很可能得不到协助。
4. 综合判断：投入时间前应先换一个活跃且有明确授权的专案，或先在 Issue 礼貌询问是否已停止维护。

**解答**：不建议直接投入。少数放了很久的专案仍会复活，但对第一次贡献的人而言，风险太高。较稳妥的作法是优先挑选近几个月有更新、具备 `CONTRIBUTING.md` 与 `LICENSE`、且维护者会回复 Issue 的专案，把心力花在能被审查与合并的贡献上。
:::

:::quiz[🧠 小测 3-1]
**1. 在 GitHub 上按下 Fork 之后，会得到什么？**
- [x] 一份位于自己帐号下、可自由 push 的仓库副本
- [ ] 原专案的共同维护者权限
- [ ] 直接下载到硬碟的工作目录

> 解析：Fork 是在云端建立属于自己的副本，包含程式码与历史，但不授予原专案的写入权限，也不等于本机的 Clone。

**2. 关于上游仓库与你的 Fork，下列叙述何者正确？**
- [x] 上游有新 commit 时，你的 Fork 不会自动更新，需要主动同步
- [ ] 两者会自动保持完全一致
- [ ] 上游的 Issue 与 Star 也会一并复制到 Fork

> 解析：Fork 是建立当下的快照，需经由本机或 GitHub 的 Sync fork 手动同步；Issue、PR、Star 等社群状态不会被复制。

**3. 小美想把修正送回原专案，正确的路径是什么？**
- [x] 先 push 到自己的 Fork，再从 Fork 向原专案提出 Pull Request
- [ ] 直接 push 到上游仓库的 main 分支
- [ ] 只要在本机 commit，原专案就会收到通知

> 解析：贡献者通常没有上游的写入权限，需先把改动推到自己的 Fork，再以 Pull Request 请求上游合并；本机 commit 不会自动通知任何人。
:::

## 3-2 Clone、remote 与同步上游

**Clone** 是把远端仓库完整下载到本机的动作，会同时取得工作目录与 `.git` 里的全部历史。这里有一个关键细节：**`git clone` 的网址要指向你自己的 Fork，而不是上游仓库**。若不小心 clone 了上游，本机虽然能正常读取，但之后 push 时会因没有权限而失败。

Clone 完成后，Git 会自动把「克隆来源」登录为名为 `origin` 的**远端（remote）**。对贡献者而言，`origin` 指自己的 Fork；接著要再手动加入第二个远端 `upstream` 指向原专案。有了这两个别名，本机就能一边从上游取回最新进度，一边把成果推回自己的 Fork。

| 指令 | 用途 |
| --- | --- |
| `git remote -v` | 列出所有远端的名称与 fetch／push 网址 |
| `git remote add upstream <网址>` | 新增指向上游仓库的远端别名 |
| `git remote set-url origin <网址>` | 修正 origin 指向的网址（例如 clone 错时） |
| `git fetch upstream` | 下载上游的新 commit 与分支，不改动工作目录 |
| `git merge upstream/main` | 把已抓取的上游 main 合并进目前分支 |
| `git pull --rebase upstream main` | 抓回上游并将自己的 commit 重新接在最新进度之上 |
| `git branch -vv` | 查看各分支的追踪远端与领先／落后状态 |

同步上游的标准顺序是：**先 `git fetch upstream` 下载新对象，确认目前分支，再合并或 rebase，最后 `git push origin main`**。`fetch` 只更新远端追踪分支（如 `upstream/main`），不会动到你正在编辑的档案，因此非常安全；相对地，`git pull` 等于「fetch 加自动合并」，在工作目录还没清理干净时容易冒出预期外的合并 commit。

下面的指令示范从 Clone、登录 `upstream` 到同步 `main` 的完整流程（请把 `YOUR-NAME`、`ORG`、`PROJECT` 换成实际帐号与专案名称）：

```bash
# Clone your fork, not the upstream repository
git clone https://github.com/YOUR-NAME/PROJECT.git
cd PROJECT

# Register the upstream repository for future syncs
git remote add upstream https://github.com/ORG/PROJECT.git
git remote -v

# Fetch upstream updates and bring main up to date
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

同步的时机同样重要：**每次准备开新分支之前、以及每次送出 Pull Request 之前**，都先同步一次 `main`。上游若在此期间合并了别人的改动，提前同步能让你的分支建立在最新基础上，大幅降低合并冲突的机会。

| 动作 | 是否改动工作目录 | 典型使用时机 |
| --- | --- | --- |
| `git fetch upstream` | 否 | 想先看看上游有什么更新，再决定怎么处理 |
| `git merge upstream/main` | 是（产生合并 commit） | 上游与本机各自有改动，需保留两边历史 |
| `git pull --rebase upstream main` | 是（重放本机 commit） | 本机 commit 还未推送，想维持线性历史 |
| `git push origin main` | 否（更新远端） | 把同步后的 main 推回自己的 Fork |

:::tip[💡 小技巧]
随时用 `git remote -v` 确认 `origin` 指向自己、`upstream` 指向官方。若当初不小心 clone 了上游，不必删掉重来，执行 `git remote set-url origin https://github.com/YOUR-NAME/PROJECT.git` 就能把 origin 改回自己的 Fork，再补上 `upstream` 即可。
:::

:::warning[⚠️ 常见错误]
不要在 `main` 上直接修改档案并当成 PR 的内容，也不要在还有未提交改动时对上游执行 `git pull` 或 `git merge`。前者会让主线与上游分岔、日后难以同步，后者则可能引发非快转冲突或把混杂的改动带进合并。动手前先用 `git status` 确认工作目录干净，再开一条独立分支。
:::

:::example[📝 例题 1：从 git remote -v 找出 clone 错了没]
**题目**：小华照著教学操作后执行 `git remote -v`，看到下面两行：

```text
origin  https://github.com/ORG/PROJECT.git (fetch)
origin  https://github.com/ORG/PROJECT.git (push)
```

他打算改完后 push，请问会发生什么事？该怎么修正？

**步骤**：

1. `origin` 只有一个，且指向 `ORG/PROJECT`，也就是上游仓库，而不是小华自己的 Fork。
2. 小华对 `ORG/PROJECT` 没有写入权限，push 时会收到 `Permission denied` 之类的错误。
3. 用 `git remote set-url origin https://github.com/XIAOHUA/PROJECT.git` 改指向自己的 Fork。
4. 再执行 `git remote add upstream https://github.com/ORG/PROJECT.git`，把官方仓库登录为 upstream。

**解答**：他 clone 到了上游而非自己的 Fork，直接 push 会被拒绝。修正方式是先把 `origin` 的网址改为自己的 Fork，再新增 `upstream` 指向 `ORG/PROJECT`，最后用 `git remote -v` 确认两个远端各自正确。
:::

:::example[📝 例题 2：PR 前如何安全同步上游]
**题目**：小安在两天前同步过 `main`，今天准备送 PR。执行 `git fetch upstream` 后发现 `upstream/main` 多了 3 个 commit，而自己的 `main` 没有任何本机改动。请写出最合适的同步步骤。

**步骤**：

1. 先确认工作目录干净：`git status`。
2. 切到主线：`git checkout main`。
3. 上游已 fetch，直接合并（此时会是快转合并，不会产生合并 commit）：`git merge upstream/main`。
4. 把更新后的 main 推回自己的 Fork：`git push origin main`。
5. 之后再从最新的 main 建立工作分支。

**解答**：依序执行 `git status`、`git checkout main`、`git merge upstream/main`、`git push origin main`。因为 `main` 没有本机 commit，合并会是快转（fast-forward），历史保持干净；接著再开新分支，就能避免基于旧版本开发所带来的冲突。
:::

:::quiz[🧠 小测 3-2]
**1. Clone 开源专案时，`git clone` 的网址应该指向哪里？**
- [x] 自己帐号下的 Fork
- [ ] 上游仓库
- [ ] 任意一位贡献者的本机资料夹

> 解析：Clone 自己的 Fork 才会让 `origin` 指向有写入权限的远端；clone 上游虽然能读取，但之后无法 push 自己的改动。

**2. `git fetch upstream` 与 `git pull` 的关键差别是什么？**
- [x] `fetch` 只下载更新、不改动工作目录；`pull` 会额外自动合并
- [ ] `fetch` 会自动 push 到 origin；`pull` 不会
- [ ] 两者完全一样，只是拼字不同

> 解析：`fetch` 安全地把远端新对象抓回来，让你先检视再决定合并方式；`pull` 则是 fetch 加上合并，可能在未清理的工作目录上造成意外冲突。

**3. 要让本机同时能「取回上游更新」与「推送自己的改动」，远端该如何设定？**
- [x] `origin` 指向自己的 Fork，`upstream` 指向原专案
- [ ] 两个远端都指向原专案
- [ ] 只需要一个 origin，不必设 upstream

> 解析：origin 是 clone 时自动建立、指向自己的 Fork，用于 push；upstream 需手动加入、指向原专案，用于 fetch 同步，两者分工清楚。
:::

## 3-3 建立分支与执行专案

有了干净且与上游同步的 `main`，接著要为这个议题开一条**独立分支（branch）**。分支像是一条平行时光线：你在上面做任何修改、commit、甚至实验失败，都不会影响 `main`，也不会干扰其他同时进行的任务。等改动验证完成，再以这条分支提出 Pull Request，审查者看到的就是干净、聚焦的差异。

分支名称建议简短且能表达目的，常见惯例是用前缀标示类型，必要时带上议题编号：

| 前缀 | 适用情境 | 范例 |
| --- | --- | --- |
| `fix/` | 修正臭虫、错字或错误行为 | `fix/issue-42-typo` |
| `feat/` | 新增功能 | `feat/add-search-filter` |
| `docs/` | 文件、教程或翻译 | `docs/update-readme` |
| `test/` | 补充或调整测试 | `test/parser-edge-cases` |
| `chore/` | 建置设定、相依升级等杂务 | `chore/bump-deps` |

开好分支后，下一个关卡是**让专案在本机跑起来**。第一次接触一个专案，别急著改程式，先读 `README.md` 的「Getting Started／Development」与 `CONTRIBUTING.md` 的环境要求，确认需要哪个语言版本与工具，再依序安装相依、设定环境变数、执行测试。

| 设定档 | 它告诉你的事 |
| --- | --- |
| `README.md` | 专案用途、安装与启动步骤、基本用法 |
| `CONTRIBUTING.md` | 开发环境、分支与提交规范、测试指令 |
| `package.json` | Node.js 的 scripts、相依套件与要求的 Node 版本 |
| `pyproject.toml`／`requirements.txt` | Python 的相依套件与开发工具 |
| `.env.example` | 需要哪些环境变数，复制为 `.env` 后填入本机值 |
| `.gitignore` | 哪些档案不该被版本控制（如 `node_modules`、`.env`） |
| `.nvmrc`／`.python-version` | 建议使用的语言版本，可用 nvm、pyenv 对齐 |

以 BitStudy 仓库本身为例，它使用 Node.js 与 Astro：先执行 `npm install` 安装相依，再执行 `npm run dev` 启动本机服务器（预设 `http://localhost:4321`），教材内容则可用 `python scripts/validate-content.py` 检查。不同的专案有不同的指令，关键是**照著专案文件走，而不是凭印象猜**。

下面的指令示范从同步后的主线开出工作分支，再安装相依并跑过测试与开发服务器（实际指令请依专案的 `README.md` 调整）：

```bash
# Create a topic branch from an up-to-date main
git checkout main
git pull --rebase upstream main
git checkout -b fix/readme-typo

# Install dependencies and run the project's checks
npm install
npm test
npm run dev
```

若专案提供 `.env.example`，请复制成 `.env` 并填入本机设定；`.env` 通常已列在 `.gitignore` 中，用来存放 API 金钥或资料库密码，绝对不能提交。为了让结果与 CI 一致，尽量使用与 `CONTRIBUTING.md` 相同的语言版本与测试指令；本机所有检查都通过，才值得继续往下修改。

:::tip[💡 小技巧]
在分支名称带上 Issue 编号（例如 `fix/issue-42-typo`），日后对照讨论、回头补充或撰写 PR 描述时都很好查。工作到一半需要处理别的事，只要先 commit 或 stash，再 `git checkout main`，之后切回原分支就能无缝接续。
:::

:::warning[⚠️ 常见错误]
把 `.env`、API token、`node_modules` 或建置输出目录 commit 进仓库，是新手最常犯的错误之一。若不小心提交了机密资讯，**光删掉档案并不够**，因为它仍留在 commit 历史里；正确做法是立刻到服务端撤换（rotate）金钥，再依专案流程清理历史。
:::

:::example[📝 例题 1：为「修正 README 错字」建立分支并跑起来]
**题目**：小安认领了「修正 README 一个错字」的议题，已经完成 Fork、Clone 与同步。请写出他从开分支到确认本机可执行的完整步骤。

**步骤**：

1. 切到已同步的 `main`：`git checkout main`。
2. 从 main 建立并切换到新分支：`git checkout -b fix/issue-42-typo`。
3. 依 README 安装相依：`npm install`。
4. 执行测试确认起点是绿灯：`npm test`。
5. 启动开发服务器，浏览 `http://localhost:4321` 确认页面正常：`npm run dev`。

**解答**：先确认 main 为最新，再用 `git checkout -b fix/issue-42-typo` 开分支，接著 `npm install`、`npm test`、`npm run dev`。先让干净的起点跑通，之后才改错字，就能确定任何新出现的错误都来自自己的改动，而不是原本的环境问题。
:::

:::example[📝 例题 2：读懂陌生专案的设定档]
**题目**：小华第一次Clone 一个 Python 专案，目录里有 `README.md`、`pyproject.toml`、`.env.example` 与 `.gitignore`，但没有 `package.json`。请问他该如何著手安装与设定？

**步骤**：

1. 先读 `README.md` 与 `CONTRIBUTING.md`，找出建议的 Python 版本与安装指令。
2. 看到 `pyproject.toml` 而非 `package.json`，判断这是 Python 专案，应使用 `pip` 或 `uv` 等工具，而非 `npm`。
3. 复制 `.env.example` 为 `.env`，填入本机所需变数。
4. 对照 `.gitignore` 确认 `.env` 已被忽略，再依文件执行测试（例如 `pytest`）。

**解答**：这是 Python 专案，不是 Node.js 专案。应依 `README.md` 指示以 `pip install -e ".[dev]"`（或文件指定的方式）安装相依，复制 `.env.example` 为 `.env` 并确认它被 `.gitignore` 忽略，最后执行 `pytest` 验证。遇到不同生态系时，以专案设定档与文件为准，不要套用固定模板。
:::

:::quiz[🧠 小测 3-3]
**1. 为什么建议为每个议题建立独立分支，而不是直接在 main 上修改？**
- [x] 能隔离改动，让 main 随时与上游一致，PR 也只显示本次变更
- [ ] 因为 Git 不允许在 main 上 commit
- [ ] 分支会自动帮你通过 CI 检查

> 解析：分支把工作与主线分开，方便并行处理多个议题、随时同步 main，并让 Pull Request 的差异范围清楚可控。

**2. 看到专案里有 `.env.example`，正确的处理方式是什么？**
- [x] 复制为 `.env` 填入本机设定，并确认 `.env` 被 `.gitignore` 忽略
- [ ] 直接把 `.env.example` 改名并 commit 上传
- [ ] 把真实 API 金钥填进 `.env.example` 再提交

> 解析：`.env.example` 是范本，只放变数名称；实际值放进本机的 `.env`，且不得提交，以免泄漏机密。

**3. 第一次接手陌生专案，最可靠的起步方式是什么？**
- [x] 先读 `README.md` 与 `CONTRIBUTING.md`，依文件安装相依并执行测试
- [ ] 直接到处试跑 `npm install` 与 `npm run dev`
- [ ] 先随便改一行程式，看看会不会坏

> 解析：每个专案的语言、版本与指令都不同；先读文件再照做，才能用正确工具与版本把环境建立起来。
:::

## 3-4 常见环境问题排查

即使照著文件操作，第一次设定环境仍可能卡在权限、版本或相依套件上。排查的关键不是背下所有错误讯息，而是**建立稳定的顺序**：先完整读懂错误讯息，再依「位置 → 版本 → 相依 → 设定 → 权限」逐层检查。大多数问题都能在这个流程里被定位。

| 症状或错误讯息 | 可能原因 | 排查指令 | 处理方向 |
| --- | --- | --- | --- |
| `Permission denied (publickey)` | SSH 金钥未设定或未加入 GitHub | `ssh -T git@github.com` | 设定 SSH key 并加入 GitHub，或改用 HTTPS 网址 |
| `remote: Permission to ORG/PROJECT denied` | push 到了上游，或 clone 错网址 | `git remote -v` | 确认 `origin` 是自己的 Fork，改推 `origin` |
| `fatal: not a git repository` | 目前不在专案根目录 | `pwd`、`ls -a` | `cd` 到含有 `.git` 的目录再操作 |
| `command not found: npm`／`node` | 执行环境未安装或 PATH 未设定 | `node -v`、`npm -v` | 安装对应版本、用 nvm 管理，或重开终端机 |
| `Cannot find module`／`ModuleNotFoundError` | 相依未安装或版本不符 | `npm install`／`pip install -e ".[dev]"` | 在专案根目录依文件重装，必要时清掉快取再来 |
| `failed to push some refs` | 远端有本机没有的新 commit | `git fetch upstream`、`git status` | 先同步并 rebase／merge，再重新 push |
| `CONFLICT (content)` | 同一档案同一处被两边修改 | `git status` | 手动解冲突、删掉冲突标记，再 add 与 commit |
| 本机测试通过但 CI 红灯 | 语言版本、作业系统差异或漏提交档案 | `git status`、`node -v` | 对齐 CI 设定档，补上漏掉的 commit |

开始求助之前，先用下面这组指令收集环境资讯，能让你自己更快找到线索，也让别人一眼看懂现场状况：

```bash
# Gather diagnostics before asking for help
pwd
git status
git remote -v
git log --oneline -5
node -v
npm -v

# Test SSH authentication to GitHub
ssh -T git@github.com
```

对开源社群提问时，**把资讯给足**是一种礼貌，也直接影响你多快得到帮助。与其只说「跑不起来」，不如贴出「执行的指令、完整的错误讯息、作业系统与工具版本、以及已经试过哪些方法」。同时务必检查输出内容有没有包含 token、密码或私密 `.env` 值，张贴前先遮罩。

| 回报时应附的资讯 | 范例 |
| --- | --- |
| 完整指令 | `git push origin main` |
| 错误原文（不要只截一行） | `remote: Permission to ORG/PROJECT.git denied to xiaohua` |
| 作业系统与版本 | Windows 11、Node.js 22.11、Git 2.47 |
| 已尝试的步骤 | 已确认 `git remote -v`，origin 指向自己的 Fork |
| 相关设定或分支状态 | `git status` 与 `git branch -vv` 的输出 |

:::tip[💡 小技巧]
养成「先跑 `git status`」的反射动作。新手最常见的困惑——站错目录、分支切错、有未提交的改动、档案忘了加入追踪——几乎都能从这一行输出立刻看明白，比急著重装环境有效得多。
:::

:::warning[⚠️ 常见错误]
把终端机输出直接贴到公开 Issue，却没检查里头是否含有存取 token、私密网址或 `.env` 内容，可能让机密外泄。另一个常见错误是不读错误讯息就反复重试同一条指令；先停下来读懂第一行错误，通常比再试五次更快解决。
:::

:::example[📝 例题 1：排查 Permission denied (publickey)]
**题目**：小安执行 `git clone git@github.com:XIAOHUA/PROJECT.git` 时出现 `Permission denied (publickey)`。请依序写出他的排查与解决步骤。

**步骤**：

1. 先确认是否为 SSH 认证问题：`ssh -T git@github.com`，若仍失败代表本机金钥未被 GitHub 接受。
2. 检查本机是否已有金钥：`ls ~/.ssh`，若没有则用 `ssh-keygen -t ed25519` 产生。
3. 把公钥（`~/.ssh/id_ed25519.pub`）加入 GitHub 帐号的 SSH keys 设定。
4. 再跑一次 `ssh -T git@github.com` 确认出现欢迎讯息，然后重新 clone。
5. 若短期内不便设定 SSH，可改用 HTTPS 网址 clone，并依 GitHub 指引设定个人存取权杖（token）。

**解答**：这是 SSH 金钥尚未设定或未加入 GitHub 所致。依序检查并加入公钥后再验证连线即可；若不想处理 SSH，改用 HTTPS 搭配凭证也是可行替代方案。重点是先看错误类型（publickey），不要误以为是专案网址写错。
:::

:::example[📝 例题 2：本机绿灯、CI 却红灯]
**题目**：小华本机 `npm test` 全部通过，送出 PR 后 CI 却在测试步骤失败。他该如何有条理地找出原因？

**步骤**：

1. 先读 CI 的错误日志，确认是安装、型别检查、Lint 还是测试失败。
2. 用 `git status` 与 `git diff` 检查是否漏提交了某个档案（例如刚新增的测试或设定）。
3. 比对版本：查看 CI 设定档（如 `.github/workflows/ci.yml`）指定的 Node.js 版本，与本机 `node -v` 是否一致。
4. 比对作业系统与环境变数差异，必要时用 `nvm use` 切到与 CI 相同的版本重跑。
5. 在本机重现失败后修正，确认再次通过才推送更新。

**解答**：先从 CI 日志定位失败阶段，再依次检查「漏提交档案 → 语言版本不一致 → 作业系统或环境差异」。最常见的原因是本机与 CI 的 Node.js 版本不同，或新增档案忘记 `git add`；把环境对齐、重现红灯后修正，而不是反复推送赌运气。
:::

:::quiz[🧠 小测 3-4]
**1. 出现 `Permission denied (publickey)` 时，最适合先执行哪个指令确认问题？**
- [x] `ssh -T git@github.com`
- [ ] `git log --oneline`
- [ ] `npm install`

> 解析：这个错误与 SSH 认证有关，`ssh -T git@github.com` 可直接测试本机金钥是否被 GitHub 接受，快速分辨是金钥问题还是网址问题。

**2. 遇到 `remote: Permission to ORG/PROJECT denied`，最可能的原因是什么？**
- [x] 试图 push 到没有写入权限的上游，或 origin 指向了上游
- [ ] 本机硬碟空间不足
- [ ] 分支名称太长

> 解析：这类权限拒绝代表目前推送的远端不是自己的 Fork；用 `git remote -v` 确认 origin 并改推自己的 Fork 即可。

**3. 在公开 Issue 张贴错误讯息前，应该先做什么？**
- [x] 检查并遮罩输出中的 token、密码与私密环境变数
- [ ] 把整个 `.env` 档内容贴上，方便别人分析
- [ ] 只贴一行简短描述，不用附错误原文

> 解析：公开张贴机密会造成外泄风险，必须先遮罩；同时应附上完整错误原文与环境资讯，才能让协助者有效判断。
:::

:::try[🧪 试试看]
挑一个你真正感兴趣的开源专案，完整走一遍本周期：按下 Fork → 复制自己 Fork 的网址执行 `git clone` → 加入 `upstream` 远端 → 用 `git remote -v` 确认两个远端 → 从同步后的 `main` 开一条 `docs/` 或 `fix/` 分支 → 依 `README.md` 安装相依并跑过测试。把 `git remote -v` 与测试结果记下来，作为往后送 PR 的基准。
:::

:::challenge[🔥 挑战题]
模拟一次「上游落后」的情境：先在工作分支上做一个不影响主线的小改动并 commit，再切回 `main`，执行 `git fetch upstream` 观察 `upstream/main` 是否有新进度，并比较 `git merge` 与 `git pull --rebase` 在历史图形上的差异（可用 `git log --oneline --graph` 查看）。接著故意重现一个本机环境错误（例如在不存在的目录执行 `git status`，或故意用错远端 push），不看解答，依「位置 → 版本 → 相依 → 设定 → 权限」的顺序自行排查并写下诊断过程。
:::

:::key[🔑 名词卡]
**Fork**：在 GitHub 上建立一份属于自己帐号的远端仓库副本。**上游仓库（upstream）**：原专案的权威仓库，是Pull Request 的合并目标。**origin**：clone 时自动建立的远端别名，对贡献者而言指向自己的 Fork。**Clone**：把远端仓库下载到本机，取得工作目录与完整历史。**remote**：本机记录的远端仓库别名。**fetch**：只下载远端更新、不改动工作目录。**pull**：fetch 加上自动合并。**rebase**：将本机 commit 重新接在另一个分支的最新进度之上。**分支（branch）**：隔离改动的平行开发线。**相依套件（dependency）**：专案执行所需的外部函式库。**`.env.example`／`.env`**：环境变数范本与本机实际设定档。**SSH key**：以金钥对向 GitHub 验证身分的方式。**non-fast-forward**：远端有本机缺少的 commit，需先同步才能推送。
:::

:::exam[🏆 大测：第 3 章]
**1. 关于 Fork，下列叙述何者正确？**
- [x] 它会在个人帐号下建立一份含程式码与历史的远端副本
- [ ] 它会自动授予原专案的 push 权限
- [ ] 它会把原专案的 Issue 与 Star 一并复制

> 解析：Fork 建立的是云端副本，含程式码与 commit 历史，但不给予上游写入权限，也不复制 Issue、PR、Star 等社群状态。

**2. 上游仓库、你的 Fork 与本机三者之间，改动要回到上游的正确路径为何？**
- [x] 本机 push 到你的 Fork，再由你的 Fork 提出 Pull Request 给上游
- [ ] 本机直接 push 到上游
- [ ] 你的 Fork 会自动把 commit 同步到上游

> 解析：Fork 与上游不会自动同步；贡献者把改动推到自己的 Fork，再以 Pull Request 请求上游合并。

**3. `git clone` 的网址应该指向哪一个仓库，才能顺利 push 自己的改动？**
- [x] 自己帐号下的 Fork
- [ ] 上游仓库
- [ ] 任一位协作者的本机资料夹

> 解析：Clone 自己的 Fork 会让 `origin` 指向具写入权限的远端；clone 上游会导致后续 push 被拒绝。

**4. 在本机要同时能抓取上游更新与推送自己的成果，远端别名通常如何配置？**
- [x] `origin` 指向自己的 Fork，`upstream` 指向原专案
- [ ] `origin` 指向原专案，`upstream` 指向自己的 Fork
- [ ] 只需一个远端，指向原专案即可

> 解析：`origin` 由 clone 自动建立并指向自己的 Fork，用来 push；`upstream` 手动加入并指向原专案，用来 fetch 同步。

**5. 下列哪一个指令只会下载上游更新，而不改动目前的工作目录？**
- [x] `git fetch upstream`
- [ ] `git pull upstream main`
- [ ] `git merge upstream/main`

> 解析：`fetch` 只更新远端追踪分支，安全工作；`pull` 与 `merge` 都会改动目前分支与工作目录。

**6. 若不小心 clone 了上游仓库，最简便的补救方式是什么？**
- [x] 用 `git remote set-url origin` 改指向自己的 Fork，再新增 `upstream`
- [ ] 删除本机磁碟并重灌系统
- [ ] 上游仓库本身改网址

> 解析：远端别名只是可修改的设定，用 `git remote set-url` 改 origin 并补上 upstream 即可，无须重来。

**7. 送出 Pull Request 之前，为什么建议先同步 `main`？**
- [x] 让改动基于上游最新进度，减少合并冲突
- [ ] 让 CI 自动跳过测试
- [ ] 因为 Git 禁止在旧版 main 上开分支

> 解析：提前同步可避免基于过期程式码开发，降低与其他已合并改动发生冲突的机会。

**8. 为议题建立独立分支的主要好处是什么？**
- [x] 隔离改动、保持 main 与上游一致，并让 PR 差异聚焦
- [ ] 分支会自动合并到上游
- [ ] 分支可以取代测试

> 解析：分支让每个任务互不干扰，主线随时干净可同步，审查者也能清楚看见本次变更。

**9. 专案提供 `.env.example`，下列哪个做法是安全的？**
- [x] 复制为 `.env` 填本机值，并确认 `.env` 已列在 `.gitignore`
- [ ] 把真实金钥填进 `.env.example` 后 commit
- [ ] 把 `.env` 强制加入版本控制以便团队共用

> 解析：`.env.example` 只放变数名称，实际机密放本机 `.env` 且不提交；提交机密需立刻撤换金钥。

**10. 本机测试通过但 CI 红灯，最合理的第一步是什么？**
- [x] 读 CI 错误日志定位失败阶段，再检查漏提交档案与版本差异
- [ ] 不加查看就不断重新推送，碰碰运气
- [ ] 直接关闭 CI 检查

> 解析：先从日志判断是安装、Lint 还是测试失败，再比对 `git status`、语言版本与作业系统差异，才能有根据地修正。
:::
