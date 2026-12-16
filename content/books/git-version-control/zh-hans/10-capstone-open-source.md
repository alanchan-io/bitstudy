---
title: '整合项目：从个人项目到开源贡献'
order: 10
level: 3
minutes: 26
summary: '把前九章串成一个完整的实战：从零开始建立项目（README、LICENSE、.gitignore）、为开源项目贡献一笔修改（fork、upstream、PR），并归纳团队工作流与一辈子受用的好习惯。'
---

:::note[📌 本章重点]
最后一章不是新知识，而是把前九章的内容组合起来完成一个真正的流程。你会先从零开始做好一个项目，再学着替别人的开源项目送出第一笔 Pull Request，最后整理一套可以长期使用的工作流程与习惯。
:::

## 10-1 从零开始：README、LICENSE 与 .gitignore

一个“让人愿意使用、也愿意合作”的项目，除了程序代码，还要有三样基本的门面文件。

**1. README.md**：项目的首页说明，是别人认识项目的第一站。常见的内容包括：

```markdown
# 项目名称

一句话说明这个项目做什么。

### 功能
- 功能一
- 功能二

### 安装
```bash
pip install -r requirements.txt
```

### 使用方式
```bash
python app.py
```

### 授权
MIT License
```

**2. LICENSE**：告诉别人“你可以怎么使用我的作品”。没有 LICENSE 的公开项目，在法律上默认为“保留所有权利”——别人不能随意使用。常见的两种：

- **MIT**：宽松授权，可自由使用、修改、商用，只需保留著作权声明。
- **GPL**：使用或修改后若再发布，也必须以 GPL 开源（具“传染性”）。

**3. .gitignore**：在第 3 章学过，一开始就放好，避免把系统文件、缓存与机密资料带进项目。

完整的创建流程（以一个小工具为例）：

```bash
cd ~
mkdir my-tool
cd my-tool
git init
# 用编辑器创建 README.md、LICENSE、.gitignore 与程序文件
git add .
git status
git commit -m "Initial commit: add README, LICENSE and hello script"
```

**第一次 commit 的消息**，常见写法是 `Initial commit`。接着再到 GitHub 建立仓库，依第 5 章的流程 `git remote add origin ...`、`git push -u origin main`，项目就正式上线了。

延续第 2 章的原则：**commit 前用 `git status` 与 `git diff --staged` 确认内容**，尤其确认没有把 `.env` 或私钥提交进去。

:::tip[💡 小技巧]
在 GitHub 创建新仓库时，可以勾选“Add a README”“Add .gitignore 模板”“Choose a license”，让它帮你生成这三个文件。若本机已经有项目，也可以在 GitHub 的“Add file”直接编辑 README。
:::

:::warning[⚠️ 常见错误]
README 里如果写了安装指令或代码块，记得用三个反引号（```` ``` ````）包起来。另外，授权选择要谨慎：团队或公司的项目常常有规定的授权，不确定时请询问，本书不提供法律建议。
:::

:::example[📝 例题 1：README 该写什么？]
**题目**：小美写了一个帮人整理文件的 Python 小工具，想分享到 GitHub。她的 README 应该至少包含哪些部分？

**步骤**：

1. 别人首先要知道这是什么 → 一句话说明。
2. 接着要知道怎么安装、怎么使用 → 安装与使用示例。
3. 最后是授权 → 说明可以用什么方式使用。

**解答**：项目名称与一句话说明、功能、安装方式、使用示例、授权。
:::

:::example[📝 例题 2：没有 LICENSE 可以吗？]
**题目**：小华把项目放在公开的 GitHub，但没有加 LICENSE。别人可以拿他的程序来用吗？

**步骤**：

1. 没有 LICENSE 代表著作权人保留所有权利。
2. 别人依法不能随意使用、修改或散布。
3. 因此想让别人使用，应主动加上 LICENSE（例如 MIT）。

**解答**：没有明确授权时，别人依法不能随意使用；想分享就要加上授权文件。
:::

:::quiz[🧠 小测 10-1]
**1. 项目的 README.md 通常用来说明什么？**
- [x] 项目用途、安装与使用方式
- [ ] 作者的身份证号
- [ ] 学校的课表

> 解析：README 是项目的门面，说明它是什么、怎么安装和使用。

**2. LICENSE 文件的作用是什么？**
- [x] 告诉别人这个项目可以如何被使用与散布
- [ ] 列出项目中所有的机密资料
- [ ] 记录每次提交的历史

> 解析：授权文件明确规定使用、修改与再散布的条件；没有它，别人依法不能随意使用。

**3. 创建新项目时，第一次提交最常见的消息是？**
- [x] `Initial commit`
- [ ] `asdf`
- [ ] `final final v3`

> 解析：项目第一次提交常写 `Initial commit` 或 `Initial commit: add ...`。

**4. 下列哪一个文件应在项目一开始就创建？**
- [x] `.gitignore`
- [ ] `debug.log`
- [ ] 个人密码文件

> 解析：`.gitignore` 应及早创建，避免系统文件、缓存或机密文件被跟踪。
:::

## 10-2 贡献开源：fork → clone → 分支 → PR

想对别人的开源项目贡献一份心力（例如修正文件错字），通常你没有直接修改对方仓库的权限。标准做法是：

```text
 ① 在 GitHub 按「Fork」        → 在自己的账号下复制一份
 ② git clone 自己的 fork       → 下载到电脑
 ③ 加上 upstream 远程           → 指向原作者的仓库
 ④ 开分支、修改、commit          → 在自己的 fork 里改
 ⑤ git push 到自己的 fork
 ⑥ 对原作者的项目开 Pull Request
```

**第一步：Fork。** 在原本的项目页面按右上角的“Fork”，GitHub 会在你的账号下建立同名仓库，例如 `你的账号/项目名`。

**第二步：Clone 自己的 fork。**

```bash
git clone git@github.com:你的账号/项目名.git
cd 项目名
```

**第三步：加上 upstream（上游）。** `origin` 指向你自己的 fork；`upstream` 指向原作者的项目。这样你就能随时把原作者的新更新抓下来：

```bash
git remote add upstream https://github.com/原作者/项目名.git
git remote -v
```

你应该看到：

```text
origin    git@github.com:你的账号/项目名.git (fetch/push)
upstream  https://github.com/原作者/项目名.git (fetch/push)
```

**第四步：开分支修改。**

```bash
git switch -c fix/typo-in-readme
# 修改文件
git add README.md
git commit -m "docs: fix typo in installation section"
```

**第五步：推送到自己的 fork。**

```bash
git push -u origin fix/typo-in-readme
```

**第六步：开 PR。** 到你 fork 的 GitHub 页面，会出现“Compare & pull request”；开 PR 时要注意：

- **base repository** 选原作者的项目，**base branch** 通常是 `main`。
- **head repository** 是你的 fork，**compare branch** 是你的 `fix/typo-in-readme`。
- PR 说明写清楚“改了什么、为什么”，并依该项目的贡献指南（`CONTRIBUTING.md`）的要求。

开源项目通常有贡献规范：先读 `CONTRIBUTING.md`、在 Issue 讨论后再动工、遵守 commit 消息格式、不要一次改太多。这些礼貌与流程，能让你的 PR 更快被接受。

:::tip[💡 小技巧]
送 PR 前，先 **同步一次 upstream**（下一节），并用 `git log --oneline upstream/main..HEAD` 确认你的分支只有你这次的修改。
:::

:::warning[⚠️ 常见错误]
很多人 fork 后只设了 `origin`，忘了加 `upstream`。这样之后无法取得原作者的最新更新，PR 很容易有冲突或落后。此外，请**从自己的 feature 分支**发 PR，不要从你的 main 发——你的 main 会随着同步上游而变动，容易夹带无关的提交。
:::

:::example[📝 例题 1：origin 与 upstream 的区别]
**题目**：小美 fork 了一个项目后，加上了 `upstream` 远程。请问 `origin` 与 `upstream` 各指向谁？

**步骤**：

1. `origin` 是她 clone 的来源，也就是她自己的 fork：`你的账号/项目名`。
2. `upstream` 是她新增的远程，指向原作者的项目。
3. 两者都可以用来 fetch；但她通常只能 push 到自己的 `origin`。

**解答**：`origin` 指向自己的 fork；`upstream` 指向原作者的项目。
:::

:::example[📝 例题 2：PR 的 base 与 compare]
**题目**：小华要对原作者的项目开 PR，他的分支是 fork 里的 `fix/typo-in-readme`。GitHub 的 base 与 compare 应该分别选什么？

**步骤**：

1. 要被合并进去的是原作者的项目 → base 选原作者的 repository 的 `main`。
2. 提供变更的是小华的 fork → head/compare 选自己的 fork 与 `fix/typo-in-readme`。
3. 这时 PR 会显示两边的差异，送出后等待审查。

**解答**：base 是原作者项目的 `main`，compare（head）是小华 fork 的 `fix/typo-in-readme`。
:::

:::quiz[🧠 小测 10-2]
**1. Fork 的动作做了什么？**
- [x] 在你自己 GitHub 账号下建立一份项目的副本
- [ ] 把原作者项目删除
- [ ] 直接把你的修改合并进原项目

> 解析：Fork 会在你的账号下建立一份副本，之后你才能在自己的副本上修改。

**2. 贡献开源项目时，`upstream` 远程通常指向哪里？**
- [x] 原作者的项目
- [ ] 自己的 fork
- [ ] 自己的电脑硬盘

> 解析：`upstream` 让你抓取原项目的最新变更；`origin` 通常指向自己的 fork。

**3. 贡献程序时，最好从哪里创建分支？**
- [x] 从最新的 `upstream/main` 开一条 feature 分支
- [ ] 直接在自己的 `main` 改，不开分支
- [ ] 从别人的分支 fork 出来

> 解析：先同步 upstream，再开短期分支，PR 的范围才干净、不夹带无关提交。

**4. 为什么开 PR 前应先阅读 `CONTRIBUTING.md`？**
- [x] 它说明项目的贡献规范、流程与格式要求
- [ ] 它是作者的私人日记
- [ ] 里面有 GitHub 的账号密码

> 解析：每个项目可能有自己的贡献流程与 commit 格式，先读才不会白费功夫。
:::

## 10-3 保持 fork 同步与处理 PR 冲突

开 PR 之后，原作者的 `main` 可能又有新的提交。若你的 PR 显示有冲突或落后，就需要把 upstream 的最新内容接到你的分支上。

**同步自己的 main（让 fork 跟上原项目）**

```bash
git switch main
git fetch upstream
git merge upstream/main        # 或 git rebase upstream/main
git push origin main
```

**更新 PR 分支并解决冲突**

```bash
git switch fix/typo-in-readme
git fetch upstream
git rebase upstream/main
# 若出现冲突：编辑文件 → git add 文件 → git rebase --continue
git push --force-with-lease
```

最后那一步的 `--force-with-lease` 是因为 rebase 改写了分支历史，必须覆盖远程的分支；它会先确认远程没有人抢先更新，比 `--force` 安全。如果你不想改写历史，也可以用 `git merge upstream/main`，这样会产生一个合并提交，不需要强制推送。

**审查意见回来之后**：持续在同一个分支上修改、commit、push，PR 会自动更新；不要关掉 PR 重开，也尽量不要按“Update branch”然后又 rebase，避免历史变得混乱。

**重大贡献的协作流程**：如果任务比较大，最好先在 Issue 提出你的计划，说明你打算怎么做，得到维护者同意后再动手。这可以避免你花了一周写完，对方却告诉你“这个功能我们不打算加”。

:::tip[💡 小技巧]
PR 卡住时，先看 PR 页面最下方有没有“This branch has conflicts”。若有，就用上面的 rebase 流程；处理完再留言说“已解决冲突，请再确认”。维护者通常很乐意看到你主动修好。
:::

:::warning[⚠️ 常见错误]
`git push --force-with-lease` 只能用在**你自己的分支**（例如自己的 fork 或个人的 feature 分支）。如果你是用别人给你的权限直接推到共享分支，强制推送可能会覆盖掉同事的提交，这是绝对要避免的。
:::

:::example[📝 例题 1：该用 merge 还是 rebase？]
**题目**：小美的 PR 显示分支落后 upstream main，她想让 PR 的历史保持干净的一条线，且这个分支只有她自己在用。她应该用 merge 还是 rebase？

**步骤**：

1. 分支只有她在用，不会影响别人。
2. 要让历史保持直线 → 用 `git rebase upstream/main`。
3. rebase 后用 `git push --force-with-lease` 更新远程分支。

**解答**：使用 rebase：`git fetch upstream` → `git rebase upstream/main` → `git push --force-with-lease`。
:::

:::example[📝 例题 2：为什么要用 --force-with-lease？]
**题目**：小华要强制更新 PR 分支，有人建议用 `git push --force`，也有人建议 `git push --force-with-lease`。两者差异是什么？

**步骤**：

1. `--force` 会无条件覆盖远程分支。
2. `--force-with-lease` 会先检查远程分支是否仍是你最后看到的状态，若不是就拒绝推送。
3. 在团队合作中，后者能避免不小心覆盖别人刚刚推送的提交。

**解答**：`--force-with-lease` 较安全，它会确认远程没有别人新推的提交才覆盖。
:::

:::quiz[🧠 小测 10-3]
**1. 更新 fork 的 main 并保持与原项目同步，应该从哪个远程 fetch？**
- [x] `upstream`
- [ ] 自己电脑上的备份
- [ ] 网页浏览器缓存

> 解析：`fetch upstream` 取得原作者的最新提交，再合并进本机 main 并推到 origin。

**2. rebase 之后要更新自己的远程分支，应使用？**
- [x] `git push --force-with-lease`
- [ ] `git push -u`
- [ ] `git push --tags`

> 解析：rebase 改写历史，一般 push 会被拒绝；`--force-with-lease` 是较安全的强制推送方式。

**3. PR 收到审查意见后，应该？**
- [x] 在原分支继续修改、commit、push，PR 会自动更新
- [ ] 关掉 PR 重开
- [ ] 把整个 fork 删掉

> 解析：原分支的更新会自动反映到 PR，讨论记录也能保留。

**4. 较大的功能贡献，比较好的做法是？**
- [x] 先在 Issue 说明计划，取得维护者同意后再动手
- [ ] 直接写完再送，对方不接受就算了
- [ ] 每天开一个新 PR

> 解析：先讨论可以确认方向，避免花时间做白工，也是尊重维护者的方式。
:::

## 10-4 团队工作流与一辈子的好习惯

### 三种常见的工作流程

| 名称 | 做法 | 适合 |
| --- | --- | --- |
| **GitHub Flow** | 只有 `main`；每项工作开短期分支，开 PR，审查后合并，合并后立刻部署 | 小型团队、持续部署的网站 |
| **Git Flow** | `main`、`develop`、`feature/*`、`release/*`、`hotfix/*` 多条长期分支 | 有明确版本发布周期的软件 |
| **Trunk-based Development** | 所有人直接往 `main`（主干）提交，分支寿命很短，用功能开关控制未完成的功能 | 成熟团队、频繁部署 |

对刚开始的团队，**GitHub Flow** 通常最简单也最实用：一切以 `main` 为准，分支寿命短、勤于合并。复杂的分支策略等遇到“需要同时维护多个版本”时再考虑。

### 一辈子的好习惯（带走这份清单）

1. **工作前 `git pull`，工作后 `git push`**：让你和大家的版本保持同步。
2. **常 commit、小 commit**：每个提交只做一件事、说一个故事。
3. **写清楚 commit 消息**：祈使句、说原因，必要时用 Conventional Commits。
4. **主线不动手**：在 `main` 上不直接开发，开分支、开 PR。
5. **推送前检查**：`git status` → `git diff --staged` → 再 commit。
6. **永远不放机密**：`.gitignore` 挡住 `.env`、密钥；外泄时先换密钥。
7. **写好 .gitignore 与 README**：让项目干净、让人看得懂。
8. **合并后删除分支**：保持清单清爽。
9. **重要版本打标签**：`git tag -a v1.0.0 -m "..."`。
10. **搞砸时先 `git reflog`**：别急着手忙脚乱。

### 常用指令速查表

| 目的 | 指令 |
| --- | --- |
| 复制远程仓库 | `git clone <网址>` |
| 建立仓库 | `git init` |
| 查看状态 | `git status` |
| 加入暂存区 | `git add <文件>` |
| 提交 | `git commit -m "消息"` |
| 查看差异 | `git diff`／`git diff --staged` |
| 查看历史 | `git log --oneline --graph --all` |
| 创建并切换分支 | `git switch -c <名称>` |
| 合并分支 | `git merge <名称>` |
| 推送 | `git push` |
| 抓取并合并 | `git pull` |
| 暂存未完成的修改 | `git stash`／`git stash pop` |
| 改写最后一个提交 | `git commit --amend` |
| 整理历史 | `git rebase -i HEAD~3` |
| 找出坏掉的提交 | `git bisect` |
| 抢救提交 | `git reflog` |
| 打标签 | `git tag -a v1.0.0 -m "消息"` |

:::tip[💡 小技巧]
把这份速查表存到你的笔记里，前几周照着用；不需要一次背完所有指令——常用的五个（`status`、`add`、`commit`、`switch`、`push`）每天用到自然就会了。
:::

:::warning[⚠️ 常见错误]
不要因为“团队用某个流程”就照抄所有细节。流程是为了解决问题（例如版本多、部署频繁）才存在的；小团队硬套复杂的 Git Flow，反而会增加负担。从简单的 GitHub Flow 开始，遇到痛点再调整。
:::

:::example[📝 例题 1：选哪一个流程？]
**题目**：小美和三个同学要一起做期末项目，一周后要交，没有什么版本发布流程。他们适合哪一种工作流程？

**步骤**：

1. 人数少、时间短、只有一个要交的版本。
2. 需要简单、快速、容易学的流程。
3. GitHub Flow：main 为主、每人开分支、开 PR、审查后合并。

**解答**：GitHub Flow。
:::

:::example[📝 例题 2：使用速查表]
**题目**：小华要做的四件事：(a) 把别人的项目下载到新电脑；(b) 查看目前已修改了什么；(c) 开新分支 `fix/error` 并切换；(d) 把提交推上 GitHub。请写出对应的指令。

**步骤**：

1. 下载整份项目 → `git clone <网址>`。
2. 查看修改 → `git status`（要看内容用 `git diff`）。
3. 开分支并切换 → `git switch -c fix/error`。
4. 推送 → `git push`。

**解答**：(a) `git clone <网址>`；(b) `git status`／`git diff`；(c) `git switch -c fix/error`；(d) `git push`。
:::

:::quiz[🧠 小测 10-4]
**1. “只有 main 一条主线、每项工作开短期分支、开 PR 审查后合并”是哪一种工作流程？**
- [x] GitHub Flow
- [ ] Git Flow
- [ ] Trunk-based Development

> 解析：GitHub Flow 的特色是简单、以 main 为主、短期分支搭配 PR；Git Flow 则有多条长期分支。

**2. Git Flow 比 GitHub Flow 多出哪几种长期分支？**
- [x] `develop`、`release/*`、`hotfix/*` 等
- [ ] `README` 与 `LICENSE`
- [ ] `origin` 与 `upstream`

> 解析：Git Flow 以 develop 为开发主线，并有 release 与 hotfix 分支处理发布与紧急修正。

**3. 下列哪一项是本书强调的一辈子的好习惯？**
- [x] 工作前 pull、工作后 push，并经常做小 commit
- [ ] 把密码 commit 进去方便同事使用
- [ ] 每次都直接把 main 删掉重建

> 解析：保持同步、小步提交、不提交机密，是长期最有效的习惯。

**4. Trunk-based Development 的特色是什么？**
- [x] 大家频繁直接往主干提交，分支寿命极短，未完成的功能用开关控制
- [ ] 每个功能都要开好几个月的分支
- [ ] 不使用版本控制

> 解析：trunk-based 强调短周期整合，减少长期分支的分歧；需要良好的自动化测试搭配。
:::

:::try[🧪 试试看]
这是一个完整的收尾练习：

1. 用 `mkdir`、`git init` 从零创建一个新项目 `my-portfolio`，创建 `README.md`、`LICENSE`（MIT 文本可上网查询）、`.gitignore`，做第一次 commit。
2. 推到 GitHub，确认网页显示正常。
3. 在 GitHub 上找一个你可以改的小错字（例如文件的错字）。依照 10-2：Fork → clone → 加 `upstream` → 开分支 → 修改 → push → 开 PR。
4. 用 `git remote -v` 确认 `origin` 与 `upstream` 都正确。
5. 如果 PR 上出现冲突或落后，照 10-3 的步骤用 `rebase upstream/main` 处理，并用 `git push --force-with-lease` 更新。
:::

:::challenge[🔥 挑战题]
1. 在你自己的项目中创建一条分支 `feature/tagline`，在 README 加一句标语、开 PR、请朋友或自己写 review 意见、修改后合并。
2. 按照 `CONTRIBUTING.md` 的风格写一个自己的贡献指南，放在 `.github/CONTRIBUTING.md`，并用 `docs:` 提交。
3. 用 `git log --oneline --graph --all --decorate` 产出你整个练习项目的历史图，拍照或存下来留作纪念——你已经从 `git init` 一路走到与开源社群协作了！
:::

:::key[🔑 名词卡]
**Fork**：在 GitHub 上把别人的仓库复制一份到自己账号下。**upstream**：指向原项目的远程别名。**GitHub Flow**：以 main 为主、短期分支搭配 PR 的简洁流程。**Git Flow**：包含 develop、release、hotfix 等多条长期分支的流程。**Trunk-based Development**：频繁直接整合到主干的开发方式。**CONTRIBUTING.md**：项目给贡献者的规范说明。**`--force-with-lease`**：较安全的强制推送。**`Initial commit`**：项目第一次提交的常见消息。**README.md**：项目的门面说明。**LICENSE**：项目的授权条款。
:::

:::exam[🏆 大测：第 10 章]
**1. 想要让别人可以使用你的公开项目，应该加上哪个文件？**
- [x] LICENSE
- [ ] `.gitattributes`
- [ ] `debug.log`

> 解析：没有 LICENSE 代表保留所有权利；加上授权文件才能明确让别人使用与修改。

**2. Fork 之后，你自己的仓库位在哪里？**
- [x] 你的 GitHub 账号下
- [ ] 原作者的硬盘里
- [ ] 网页浏览器缓存中

> 解析：Fork 是在自己账号下建立的副本，你可以自由推送；要合并回原项目则需通过 PR。

**3. 把原项目的最新提交抓到自己电脑，应从哪个远程 fetch？**
- [x] `upstream`
- [ ] `origin`（自己的 fork）
- [ ] 任一国家／地区的服务器

> 解析：`upstream` 指向原作者的项目；`origin` 指向自己的 fork。

**4. 你的 PR 分支落后于 upstream/main，且只有你在使用这个分支，想保持直线历史。建议？**
- [x] `git fetch upstream` → `git rebase upstream/main` → `git push --force-with-lease`
- [ ] 删除 fork 重新开始
- [ ] `git push --force` 到 upstream/main

> 解析：rebase 可把分支接到最新上游；更新远程分支需要 force-with-lease。

**5. 为什么鼓励先开 Issue 讨论再动工？**
- [x] 可以确认方向与需求，避免做白工，也尊重维护者
- [ ] 这样就不需要 commit
- [ ] 这是 GitHub 的强制规定

> 解析：大型贡献先讨论可以节省彼此时间，是最基本也最重要的协作礼仪。

**6. 哪一种工作流程最适合刚开始的小团队？**
- [x] GitHub Flow
- [ ] 完全没有流程
- [ ] 每个功能都开一个月以上的分支

> 解析：GitHub Flow 简单清楚，以 main 为主搭配短期分支与 PR，适合刚起步的团队。

**7. Git Flow 中的 `hotfix/*` 分支是用来做什么？**
- [x] 紧急修正正式版本的问题
- [ ] 存储用户的密码
- [ ] 添加项目的首页说明

> 解析：hotfix 分支从正式版本的 main 开出来，修完后合并回 main 与 develop。

**8. `git push --force-with-lease` 比 `--force` 安全的原因是什么？**
- [x] 它会确认远程没有别人新推送的提交，才覆盖
- [ ] 它会自动备份所有文件
- [ ] 它会把分支设为只读

> 解析：force-with-lease 比对远程的跟踪状态，避免覆盖掉别人的新提交。

**9. 在新项目 `my-tool` 中，下列哪个顺序是正确的？**
- [x] 创建文件夹 → `git init` → 创建 README 等 → `git add .` → `git commit`
- [ ] `git commit` → `git init` → 创建文件夹
- [ ] `git push` → 创建 README → `git init`

> 解析：先初始化再创建文件，接着 add 与 commit，之后才是 remote 与 push。

**10. 关于 Trunk-based Development，下列叙述何者正确？**
- [x] 分支寿命短、频繁整合，靠自动化测试与功能开关维持质量
- [ ] 每个功能都要开一条存在半年的分支
- [ ] 不需要任何提交历史

> 解析：trunk-based 强调高频整合与小批量，需要自动化检查搭配。

**11. 下列哪一句最能代表本书的核心？**
- [x] 小步提交、频繁同步、清楚的消息，加上不怕失败的复原工具
- [ ] 一次改一百个文件再一次提交
- [ ] 把密码和密钥一起 commit 方便别人使用

> 解析：Git 的价值在于让你能安全地改变与协作——这就是本书从头到尾的主题。
:::
