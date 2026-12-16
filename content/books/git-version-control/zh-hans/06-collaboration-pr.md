---
title: '团队协作：Pull Request、Code Review 与 Issue'
order: 6
level: 2
minutes: 25
summary: '学会团队的协作流程：在小分支上开发、推送分支、开 Pull Request、回复 Code Review、处理分支冲突，并用 Issue 与清楚的 commit 信息管理任务。'
---

:::note[📌 本章重点]
Git 让多人可以「同时改同一个项目」。这一章把前面的指令串成团队实际在用的流程：先开一条小分支做事 → push → 开 Pull Request → 等审查 → 合并 → 更新自己的 main。也会学会用 Issue 追踪任务与写出好懂的 commit 信息。
:::

## 6-1 协作的基本流程：主线保持可用、用小分支

在团队里，`main` 分支通常代表「目前的正式版本」，所以有一个基本规则：**不要直接往 main 推 commit**。每一项工作都开一条新分支，做完再通过 Pull Request 合并回 main。

一个完整的工作循环长这样：

```text
 ① git switch main            站到最新的 main
 ② git pull                   拿到大家的最新变更
 ③ git switch -c fix/typo     开一条新分支做这件事
 ④ 修改 → git add → git commit
 ⑤ git push -u origin fix/typo
 ⑥ 在 GitHub 开 Pull Request
 ⑦ 审查通过后合并
 ⑧ git switch main → git pull → git branch -d fix/typo
```

这个流程有五个好处：

- **main 永远可用**：没做完的程序都留在分支，不会影响别人。
- **小分支好审查**：改动范围小，审查者容易看懂，也容易找到问题。
- **每件事有纪录**：分支名称与 PR 说明告诉未来的自己为什么要改。
- **可讨论**：PR 上可以逐行留言、询问、提出建议。
- **容易回复**：合并后若有问题，整个 PR 的变更是一个明确的范围，可以 revert。

几个实务上的原则：

1. **一条分支只做一件事**：修错字与新增功能请分开，否则审查与回退都会更困难。
2. **经常 commit、勤劳 push**：小步骤的提交让历史清楚，也让电脑出问题时损失更少。
3. **开始每天的工作前先 `git pull`**：减少之后的合并冲突。
4. **合并后删掉分支**：保持分支清单干净。

:::tip[💡 小技巧]
分支名称用「类型／简短描述」的格式，例如 `feature/add-search`、`fix/login-error`、`docs/update-readme`。看得出目的的分支名称，让 PR 清单一目了然。
:::

:::warning[⚠️ 常见错误]
直接在自己的 fork 或本机的 `main` 上开发，之后要开 PR 会很麻烦（因为 main 已累积很多不相关的提交）。请从最新的 main 开新分支，并让你的 main 尽量与远程 main 一致。
:::

:::example[📝 例题 1：流程顺序排一排]
**题目**：小美要帮项目修一个错字。请把下列步骤排成正确顺序：A. `git switch -c fix/typo`、B. `git push -u origin fix/typo`、C. `git switch main`、D. 开 Pull Request、E. `git pull`、F. 修改文件后 commit。

**步骤**：

1. 先站到 main（C），再拿到最新变更（E）。
2. 开分支（A）并修改提交（F）。
3. 推送分支（B），最后开 PR（D）。

**解答**：C → E → A → F → B → D。
:::

:::example[📝 例题 2：这个分支名称好吗？]
**题目**：同事带来了三个分支名称：`test`、`修正`、`feature/add-search-bar`。请评估哪一个最符合团队习惯。

**步骤**：

1. `test` 看不出在做什么。
2. `修正` 没有说明修正什么，且使用中文不易对齐工具。
3. `feature/add-search-bar` 有类型前缀与具体描述，一看就知道是新增搜索框。

**解答**：`feature/add-search-bar` 最好。
:::

:::quiz[🧠 小测 6-1]
**1. 团队协作时，为什么不建议直接往 `main` 推 commit？**
- [x] 没做完的改动会立刻影响 main，别人可能因此出错
- [ ] 因为 Git 不允许在 main 提交
- [ ] 因为 main 不能合并

> 解析：把工作留在分支，main 才能保持随时可用；这也是 Pull Request 流程的用意。

**2. 开始每天工作前，第一个建议的指令是什么？**
- [x] 先 `git switch main` 再 `git pull`
- [ ] 直接 `git push -f`
- [ ] `git init`

> 解析：先切回 main 并 pull，确保从最新的版本开分支，减少后续冲突。

**3. 一条分支最适合包含多少件事？**
- [x] 一件事
- [ ] 十件不相关的事
- [ ] 整个项目所有的修改

> 解析：一条分支只做一件事，审查与回退都最容易。

**4. Pull Request 合并完成后，通常接着做什么？**
- [x] 切回 main、`git pull`、删除已合并的分支
- [ ] 把项目整个删除
- [ ] 重新 `git init`

> 解析：切回 main 拉取最新内容，再删掉已合并的旧分支，让环境保持干净。
:::

## 6-2 开 Pull Request

**Pull Request（PR）** 是「请求把某条分支的修改合并进另一条分支」的机制，也是团队讨论与审查的地方。

**第一步：把分支推到 GitHub。**

```bash
git push -u origin fix/typo
```

**第二步：在 GitHub 上开 PR。** 推送后 GitHub 的仓库页面会出现黄色提示条，写着「fix/typo had recent pushes」与蓝色的「Compare & pull request」按钮；按下去，或从「Pull requests」分页按「New pull request」。要确认：

- **base**：要合并进去的分支，通常是 `main`。
- **compare**：你的分支，例如 `fix/typo`。

**第三步：填写说明。** 一个好的 PR 说明常包含：

```markdown
### 改了什么
修正第 3 章标题的错字，并补上遗漏的引号。

### 为什么
读者回报标题与内文不一致。

### 怎么确认
在 /zh-hans/books/... 页面检查标题显示正确。

Closes #12
```

PR 标题与内容写得清楚，审查者就能快速理解。若还没做完，可以先开 **Draft**（草稿）PR，让大家知道你有在进行，但还不要合并。

**第四步：等待检查与审查。** PR 页面的「Files changed」分页会逐行显示差异（和 `git diff` 一样）；若项目设了自动检查（第 9 章的 GitHub Actions），结果会显示在页面下方。

**第五步：合并。** 审查通过后，按下绿色「Merge pull request」会看到三种合并方式：

| 方式 | 结果 | 适合什么情况 |
| --- | --- | --- |
| Create a merge commit | 保留所有提交，并多一个合并提交 | 想完整保留分支上的每一步 |
| Squash and merge | 把整条分支压缩成一个提交 | 分支上有很多「修一下」的零碎提交 |
| Rebase and merge | 把提交接在 main 之后，没有合并提交 | 想要一条干净的直线历史 |

合并后，GitHub 会出现「Delete branch」按钮，可以删掉远程分支；本机再执行：

```bash
git switch main
git pull
git branch -d fix/typo
```

:::tip[💡 小技巧]
PR 的说明不一定要很长，但「改了什么、为什么、怎么确认」三件事写到，就能让审查者省下大量猜测的时间。
:::

:::warning[⚠️ 常见错误]
PR 里如果夹带了不相关的文件（例如不小心 commit 的备份文件），审查者通常会要求你移掉。开 PR 前先用「Files changed」看一遍自己的差异，就像 `git diff --staged` 的习惯一样。
:::

:::example[📝 例题 1：PR 说明的三个重点]
**题目**：小华的 PR 说明只写了「修好了」。这样好吗？应该补什么？

**步骤**：

1. 「修好了」没有说修了什么、为什么、怎么验证。
2. 好的说明包括：改了什么、为什么要改、怎么确认效果。
3. 若有对应的 Issue，加上 `Closes #编号`。

**解答**：不好。应补上「改了什么、为什么、怎么确认」与相关 Issue 链接。
:::

:::example[📝 例题 2：选哪一种合并？]
**题目**：小美的分支上有 12 个提交，其中 8 个是「修正错字」、「再改一下」这类零碎提交。她想让 main 的历史看起来干净。应该选哪一种合并方式？

**步骤**：

1. 她想把整条分支的努力变成一个清楚的提交。
2. 这正是「Squash and merge」的用途：把分支的所有提交压成一个。
3. Merge commit 会保留 12 个提交，Rebase and merge 也会保留 12 个。

**解答**：Squash and merge（合并压缩）。
:::

:::quiz[🧠 小测 6-2]
**1. Pull Request 的主要用途是什么？**
- [x] 请求把一条分支的修改合并进另一条分支，并让大家审查讨论
- [ ] 把整个仓库下载到电脑
- [ ] 删除 GitHub 账号

> 解析：PR 是合并前让同事看差异、提意见、通过检查的机制。

**2. 开 PR 时，base 与 compare 分别代表什么？**
- [x] base 是要合并进去的分支（通常是 main），compare 是你的分支
- [ ] base 是电脑，compare 是手机
- [ ] base 是网址，compare 是密码

> 解析：GitHub 的 PR 是「compare 要合并到 base」的意思。

**3. 「Squash and merge」会做什么？**
- [x] 把分支上的多个提交压缩成一个提交再合并
- [ ] 把 main 分支删除
- [ ] 只合并文件，不保留任何提交

> 解析：squash 把整条分支压成单一提交，适合有许多零碎提交的分支。

**4. 合并 PR 后，本机的 main 要做什么才能拿到最新内容？**
- [x] `git switch main` 然后 `git pull`
- [ ] 重新 `git init`
- [ ] `git push --force`

> 解析：合并是从 GitHub 网页进行的，本机的 main 还是旧的，要切回 main 并 pull 才会更新。
:::

## 6-3 Code Review 与修改 PR

**Code Review（代码审查）** 是同事在你合并前看你的修改、提供意见的过程。在 GitHub 的 PR 页面，审查者可以逐行留言，或按下「Review changes」选择：

- **Comment**：只是留言，没有结论。
- **Approve**：同意合并。
- **Request changes**：要求修改，修改后再看。

作为作者，收到意见时：

1. **直接在同一条分支上修改**。审查意见说哪一行有问题，就在那个文件改一改，然后：

```bash
git add 文件
git commit -m "Address review feedback: rename variable"
git push
```

PR 会自动更新（因为你的分支已设为追踪远程）。不需要重新开 PR，也不用开新分支。

2. **回复意见**。有疑问可以在留言下讨论；如果是小建议，GitHub 上有「Commit suggestion」可以直接接受作者的建议。

3. **按「Resolve conversation」** 表示这串意见已经处理完毕。

如果在你忙碌期间，`main` 又有新的提交，PR 页面会显示「This branch has conflicts that must be resolved」或「This branch is out-of-date」。处理方式有两种：

- **在 GitHub 按「Update branch」**：GitHub 会把 main 的新提交合并进你的分支（会产生一个 merge commit）。
- **在本机处理**：

```bash
git switch fix/typo
git fetch origin
git merge origin/main
# 解决冲突（第 4 章）
git push
```

也可以改用 `git rebase origin/main` 让历史保持直线，但要注意 force push（`git push --force-with-lease`）会改写远程分支历史，需确认团队允许。

几个让审查顺利的原则：

- **PR 开小一点**：一次改 200 行比一次改 2000 行容易看。
- **自己先看一遍**：送出 PR 前在「Files changed」读一次，常能自己抓到错字。
- **回应要有礼貌**：针对代码，不针对人；不确定时就问。
- **不要按自己的 Approve**：通常至少要有另一位成员同意才能合并。

:::tip[💡 小技巧]
把 `git fetch` 加进每天的例行公事。它不会改你的文件，却能让你早点知道 main 有了新变更，避免星期五下班前才发现大冲突。
:::

:::warning[⚠️ 常见错误]
收到要求修改（Request changes）时，**不要关掉 PR 重开**。在原本的分支上继续 commit 并 `git push`，PR 就会包含新的修改，讨论纪录也才不会消失。
:::

:::example[📝 例题 1：审查者要求改名]
**题目**：审查者在 PR 留言：「把 `data2` 这个变量名称改成 `rawData` 比较清楚。」小华应该怎么做？

**步骤**：

1. 在自己的分支上编辑该文件，把 `data2` 改成 `rawData`。
2. `git add` 该文件，`git commit -m "Rename data2 to rawData"`。
3. `git push`，PR 自动更新；他在留言串按「Resolve conversation」。

**解答**：在原本分支修改、commit、push，再在 PR 上回复并标记已解决。
:::

:::example[📝 例题 2：分支落后了]
**题目**：小美的 PR 显示「This branch is out-of-date with the base branch」，但没有冲突。她想在 GitHub 上直接处理，要按哪个按钮？

**步骤**：

1. 没有冲突、只是落后 → GitHub 会提供「Update branch」。
2. 按下后它会把 base 的新提交合并进她的分支。
3. 若要维持直线历史，她也可以在本机用 `git rebase origin/main` 后 force push。

**解答**：按「Update branch」；或用本机 `git rebase origin/main` 后更新远程。
:::

:::quiz[🧠 小测 6-3]
**1. 收到 Code Review 的修改建议后，正确的做法是？**
- [x] 在原本的分支修改、commit、push
- [ ] 关掉 PR，重新开一个
- [ ] 直接忽略

> 解析：只要往原分支推送，PR 就会自动更新，讨论纪录也保留在原处。

**2. GitHub 的「Request changes」是什么意思？**
- [x] 审查者要求先修改，之后再看
- [ ] 审查者同意立刻合并
- [ ] 仓库被删除了

> 解析：Request changes 表示有问题需要修正；Approve 才是同意合并。

**3. PR 显示「This branch has conflicts」时，代表什么？**
- [x] 你的分支和 base 分支修改了同一处，需要人工解决冲突
- [ ] 电脑网络断线
- [ ] PR 已经被合并

> 解析：这是合并冲突；可在本机 merge 或 rebase 后解决并推送。

**4. 下列哪一项是让 PR 容易审查的好习惯？**
- [x] PR 的改动范围小，并且自己在送出前先看过差异
- [ ] 一次 PR 包含整个月的所有修改
- [ ] PR 说明留空

> 解析：小范围、说明清楚、自己先检查，最能节省审查者的时间。
:::

## 6-4 Issue 与 commit 信息惯例

**Issue** 是 GitHub 上追踪任务的地方：一个 bug、一个新想法、一个待办事项，都可以开一个 Issue。每个 Issue 有：

- **标题与内容**：发生什么事、预期的结果、重现步骤。
- **编号**：例如 `#12`。
- **Labels**：例如 `bug`、`enhancement`、`documentation`。
- **Assignee**：由谁负责。
- **Milestone**：属于哪个版本或阶段。

**把 PR 连到 Issue**：在 commit 信息或 PR 说明里写上关键字加编号，例如：

```text
Closes #12
Fixes #12
Resolves #12
```

当 PR 被合并时，GitHub 会自动把对应的 Issue 关闭。这样你在 Issue 与 PR 之间就能彼此对照，不会漏掉。

**commit 信息的惯例：Conventional Commits**

团队常用一种有结构的写法：

```text
<类型>(<范围>): <简短描述>
```

常见的类型有：

| 类型 | 意思 | 例子 |
| --- | --- | --- |
| `feat` | 新增功能 | `feat(search): add keyword filter` |
| `fix` | 修正错误 | `fix(login): handle empty password` |
| `docs` | 文件 | `docs: update README install steps` |
| `refactor` | 重构（不改行为） | `refactor(api): simplify response parsing` |
| `test` | 测试 | `test(cart): add empty-cart case` |
| `chore` | 杂项（工具、设置） | `chore: bump dependencies` |

为什么要这样写？因为它让人与工具都容易读：看类型就知道这是新功能还是修正；也方便工具自动产生版本说明。范围（括号内）可以省略，例如 `docs: fix typo`。若有不兼容的重大变更，可以在类型后加惊叹号，例如 `feat!: drop old API`，或在说明下方补上 `BREAKING CHANGE:` 段落。

**Issue 与 PR 模板**：GitHub 的项目可以在 `.github/ISSUE_TEMPLATE/` 放模板，也可以在 `.github/pull_request_template.md` 放 PR 模板，让大家开 Issue 与 PR 时照着填。

:::tip[💡 小技巧]
一个 Issue 就开一条对应的分支，PR 说明写 `Closes #12`。这样从「发现问题 → 修好 → 合并 → 关闭 Issue」是一条完整的线，回顾起来很清楚。
:::

:::warning[⚠️ 常见错误]
`Closes #12` 要写在**会被合并进默认分支的 PR**（或直接写在 commit 说明）才会生效。写在留言里、或写在没被合并的分支上，关闭 Issue 的效果不会自动发生。
:::

:::example[📝 例题 1：这个 commit 属于哪一类？]
**题目**：下列三个 commit 分别适合哪一种 Conventional Commits 类型？
A. 新增「搜索」页面
B. 修正登录页的错字
C. 更新 README 的安装说明

**步骤**：

1. 新增功能 → `feat`。
2. 修正错误（错字会让画面显示错误） → `fix`。
3. 更新文件 → `docs`。

**解答**：A → `feat`；B → `fix`；C → `docs`。
:::

:::example[📝 例题 2：自动关闭 Issue]
**题目**：小美的 PR 修好了 Issue #45。她想在合并 PR 时自动关闭该 Issue。应该在 PR 说明的哪里写什么？

**步骤**：

1. 在 PR 说明（Body）或其中一个 commit 信息加入关键字。
2. 关键字加编号：`Closes #45`（或 `Fixes #45`）。
3. PR 合并后 GitHub 就会自动关闭 Issue #45。

**解答**：在 PR 说明中写 `Closes #45`。
:::

:::quiz[🧠 小测 6-4]
**1. 在 PR 说明写 `Closes #12` 的作用是？**
- [x] PR 合并后自动关闭编号 12 的 Issue
- [ ] 删除编号 12 的分支
- [ ] 开启一个新的仓库

> 解析：`Closes #12` 是链接 Issue 的关键字，合并 PR 时会自动关闭它。

**2. 新增功能用的 Conventional Commits 类型是？**
- [x] `feat`
- [ ] `docs`
- [ ] `chore`

> 解析：`feat` 表示 feature（新功能）；`docs` 是文件、`chore` 是杂项。

**3. 修正错误的提交通常用哪一个类型？**
- [x] `fix`
- [ ] `feat`
- [ ] `test`

> 解析：`fix` 用于修正错误；`test` 是新增或修改测试。

**4. 一个 Issue 里通常包含哪些信息？**
- [x] 标题、内容说明、标签、指派对象等
- [ ] 电脑的序号
- [ ] 使用者的密码

> 解析：Issue 是任务追踪工具，标题、说明、labels、assignee 等都是常见字段。
:::

:::try[🧪 试试看]
1. 在你的 `git-practice` 仓库建立一个 Issue，标题写「删除 hello.txt 的旧行」，内容写你想修改的地方。
2. 从最新的 main 开一条分支 `fix/clean-hello`，修改 `hello.txt`、commit。
3. 推送分支，在 GitHub 开一个 PR，说明里写 `Closes #<你的 Issue 编号>`。
4. 自己当审查者：在 PR 留一则 Comment，改成 Draft 再改回 Ready，最后合并。
5. 本机执行 `git switch main`、`git pull`、`git branch -d fix/clean-hello`，并确认 Issue 已自动关闭。
:::

:::challenge[🔥 挑战题]
1. 再开一个 PR，这次在分支上写 3 个零碎的 commit（例如 `wip`、`fix`、`update`），合并时选「Squash and merge」，观察 main 的 `git log --oneline` 变成什么样子。
2. 在你的仓库加入 `.github/pull_request_template.md`，内容包含「改了什么／为什么／怎么确认」三个标题，并用 `docs:` 前缀提交。
3. 想想看：如果别人开的 PR 修改了你正在改的同一行代码，你应该在什么时候更新自己的分支？为什么？
:::

:::key[🔑 名词卡]
**Pull Request（PR）**：请求把一条分支合并进另一条分支，并在其中讨论与审查。**Code Review**：在合并前检查他人修改的过程。**Approve／Request changes**：审查者的同意／要求修改。**Draft PR**：尚未完成的草稿式 PR。**Squash and merge**：把分支的所有提交压成一个再合并。**Rebase and merge**：把分支提交接在目标分支之后合并。**Update branch**：GitHub 提供的一键更新分支功能。**Issue**：追踪任务、bug 与想法的工具。**`Closes #编号`**：合并时自动关闭 Issue 的关键字。**Conventional Commits**：`type(scope): 描述` 的 commit 信息格式。**`feat`／`fix`／`docs`／`refactor`／`test`／`chore`**：常见的提交类型。
:::

:::exam[🏆 大测：第 6 章]
**1. 团队协作中，开发新功能的正确起点是？**
- [x] 从最新的 main 开一条新分支
- [ ] 直接改 main 并 push
- [ ] 删除 main 再重建

> 解析：先更新 main，再从它开新分支，这样不会影响主线，也容易合并。

**2. PR 开好之后，GitHub 的「Files changed」分页显示什么？**
- [x] 这个 PR 的逐行差异
- [ ] 使用者的密码
- [ ] 网站的流量统计

> 解析：「Files changed」就是 PR 带来的差异（类似 `git diff`），方便审查。

**3. 分支上有许多零碎的提交，想合并成一个，应选哪种方式？**
- [x] Squash and merge
- [ ] Create a merge commit
- [ ] Rebase and merge

> 解析：Squash 会把分支的所有提交压缩成一个再合并。

**4. 审查者在 PR 上按「Approve」代表什么？**
- [x] 同意合并这个 PR
- [ ] 要求作者删除仓库
- [ ] 表示这是一个 draft

> 解析：Approve 是审查通过的表示；Request changes 才是要求修改。

**5. 在 PR 收到修改意见后，作者应该怎么做？**
- [x] 在原分支修改、commit 后 push，PR 会自动更新
- [ ] 关掉 PR 重开一个
- [ ] 删除所有历史记录

> 解析：在同一个分支上继续提交并推送，PR 内容与讨论串都会自动同步更新。

**6. PR 显示「This branch has conflicts that must be resolved」，下一步是？**
- [x] 在本机更新 main 后合并或 rebase 到分支，解决冲突再推送
- [ ] 关闭电脑
- [ ] 把 main 分支删除

> 解析：这是合并冲突；更新分支、解决冲突后 push 就能让 PR 可合并。

**7. 用来在合并 PR 时自动关闭 Issue 的写法是？**
- [x] `Closes #12`
- [ ] `delete 12`
- [ ] `issue=12`

> 解析：`Closes`、`Fixes`、`Resolves` 加上 `#编号` 都是链接并自动关闭 Issue 的关键字。

**8. 下列哪一个 Conventional Commits 类型用于「更新文件」？**
- [x] `docs`
- [ ] `feat`
- [ ] `fix`

> 解析：`docs` 代表文件相关修改；`feat` 是功能、`fix` 是修正。

**9. `feat(search): add keyword filter` 这则 commit 信息中，`(search)` 是什么？**
- [x] 范围（scope），表示修改的模块
- [ ] 作者的账号
- [ ] 分支名称

> 解析：括号中的 scope 说明影响范围（这里是搜索功能），可省略。

**10. 哪一种做法最能提高 Code Review 的质量与效率？**
- [x] 把 PR 拆小、说明清楚，并在送出前先自己看过一次差异
- [ ] 一次送出整个月的所有改动
- [ ] PR 说明留空让审查者自己猜

> 解析：小范围、说明清楚、自己先看，能省下审查者大量时间，也更容易发现问题。

**11. GitHub 上「Update branch」按钮的作用是？**
- [x] 把 base 分支的最新提交合并进你的 PR 分支
- [ ] 把你的分支合并回 base
- [ ] 删除 base 分支

> 解析：当 base 有新提交而 PR 落后时，Update branch 会把最新内容带进分支。
:::
