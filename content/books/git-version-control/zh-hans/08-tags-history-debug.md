---
title: '标签、版本号与追查错误：tag、blame 与 bisect'
order: 8
level: 3
minutes: 25
summary: '用 git tag 与语义化版本标记发布版本，用 git log 与 git blame 找出每个修改的来历，并用 git bisect 以二分搜索找出破坏程序的提交。'
---

:::note[📌 本章重点]
版本控制不只是“存档”，更是一套查找工具。这一章学会三件事：**用标签（tag）记住重要的版本**（例如 v1.0.0）、**查询每个修改的来历**（log、blame），以及在程序突然坏掉时**快速找到是哪一个提交造成的**（bisect）。
:::

## 8-1 版本标签：git tag 与语义化版本

**标签（tag）** 是一个固定在特定提交上的名字，常用来标记发布版本。它和分支不同：分支会随着新提交往前移，标签则永远指在同一个提交。

建立标签有两种方式：

```bash
git tag v1.0.0
```

这是**轻量标签（lightweight tag）**，只是单纯的名字。另一种是**附注标签（annotated tag）**：

```bash
git tag -a v1.0.0 -m "First stable release"
```

它会把建立者、日期与消息一起存进 Git（像一个 commit）。**正式发布建议用附注标签**，信息比较完整。

常用操作：

| 指令 | 作用 |
| --- | --- |
| `git tag` | 列出所有标签 |
| `git tag -l "v1.*"` | 列出符合样式的标签 |
| `git show v1.0.0` | 查看标签的信息与对应的提交 |
| `git tag -d v1.0.0` | 删除本机的标签 |
| `git push origin v1.0.0` | 只推送这个标签到远程 |
| `git push --tags` | 推送所有标签 |
| `git switch --detach v1.0.0` | 暂时切到该版本的文件（分离 HEAD） |

要注意：**`git push` 不会自动推送标签**，要另外执行上述指令。而 `git switch --detach v1.0.0` 会进入“分离 HEAD”状态（HEAD 直接指向提交，不再是分支）；查看完毕后用 `git switch main` 回到分支即可。若想从该版本开分支，可以 `git switch -c hotfix v1.0.0`。

**语义化版本（Semantic Versioning，SemVer）** 是标签的惯例写法，格式为 `主版本.次版本.修订号`：

| 部分 | 何时增加 | 例子 |
| --- | --- | --- |
| 主版本（MAJOR） | 有不兼容的变更 | `1.4.2` → `2.0.0` |
| 次版本（MINOR） | 新增功能，向后兼容 | `1.4.2` → `1.5.0` |
| 修订号（PATCH） | 修正错误，向后兼容 | `1.4.2` → `1.4.3` |

也可以在后面加预发布版本，例如 `v2.0.0-beta.1`。若项目要发版，建议在 `CHANGELOG.md` 也记录一下。

:::tip[💡 小技巧]
常见的标签命名是 `v1.0.0`（前面加 v）。一旦标记了版本并公开，就不要再把同名标签移到别的提交；需要修正错误时，发一个新的版本号（例如 v1.0.1）更清楚。
:::

:::warning[⚠️ 常见错误]
`git push` 之后发现 GitHub 上没有标签？因为标签要另外推：`git push origin v1.0.0` 或 `git push --tags`。另外删除标签默认只删本机，远程要 `git push origin --delete v1.0.0`。
:::

:::example[📝 例题 1：该选哪个版本号？]
**题目**：目前版本是 `1.4.2`。软件新增了一个向后兼容的功能，应该升到哪个版本？

**步骤**：

1. 向后兼容的新功能 → 次版本（MINOR）加一。
2. 主版本不变、修订号归零。
3. 所以是 `1.5.0`。

**解答**：`1.5.0`。
:::

:::example[📝 例题 2：轻量还是附注？]
**题目**：小美要在 GitHub 上发布第一个正式版本 v1.0.0，希望标签里有发布说明、建立者与日期。应该用哪一种标签？

**步骤**：

1. 轻量标签只是名字，没有附加信息。
2. 附注标签会保存建立者、日期与消息。
3. 正式发布建议用 `git tag -a v1.0.0 -m "..."`，再用 `git push origin v1.0.0` 推送。

**解答**：使用附注标签 `git tag -a v1.0.0 -m "First stable release"`，再推送。
:::

:::quiz[🧠 小测 8-1]
**1. 建立附注标签 v1.0.0 的指令是？**
- [x] `git tag -a v1.0.0 -m "发布说明"`
- [ ] `git branch v1.0.0`
- [ ] `git push v1.0.0`

> 解析：`-a` 建立附注标签，`-m` 附上消息；分支与标签不同，branch 会移动。

**2. `git push` 会不会自动把标签推上远程？**
- [x] 不会，要用 `git push origin <标签>` 或 `--tags`
- [ ] 会，所有标签都会自动推
- [ ] 只有附注标签会自动推

> 解析：标签需要另外推送；`git push --tags` 可一次推送全部标签。

**3. 根据语义化版本，新增向后兼容的功能应该增加哪个数字？**
- [x] 次版本（MINOR）
- [ ] 主版本（MAJOR）
- [ ] 修订号（PATCH）

> 解析：MINOR 用于向后兼容的功能新增；MAJOR 是不兼容变更；PATCH 是错误修正。

**4. 标签与分支最主要的差别是什么？**
- [x] 标签固定在一个提交上，分支会随新提交移动
- [ ] 标签只能在本机使用
- [ ] 分支不能删除

> 解析：分支是指标会移动，标签则永远指向建立时的那个提交。
:::

## 8-2 翻找历史：git log 的筛选

当项目累积了上百个提交，你需要“查询”而不只是“浏览”。`git log` 有一系列的筛选选项：

```bash
git log --oneline -5                # 只显示最近 5 笔
git log --oneline --since="2 weeks ago"
git log --oneline --author="Alan"
git log --oneline --grep="login"    # 消息含 login
git log --oneline -- docs/          # 只看 docs 文件夹的提交
git log --oneline --all --graph --decorate
```

几个特别好用的组合：

- **看某个文件的修改历史**：

```bash
git log --oneline -- hello.txt
git log -p -- hello.txt      # 连同每一次的差异一起看
```

若文件曾被改名，可加 `--follow` 追踪改名前的记录。

- **找出“某一行文字”何时被加入或移除**（pickaxe）：

```bash
git log -S "旧的函数名称" --oneline
```

`-S` 会列出“包含该字符串的次数有变动”的提交。这招很适合找“这个功能什么时候被删掉的”。`-G` 则是用正则表达式比对差异内容。

- **看某几行的修改史**：

```bash
git log -L 10,20:hello.txt
```

`-L` 会追踪 `hello.txt` 第 10 到 20 行的来龙去脉。

- **范围查询**：

```bash
git log --oneline v1.0.0..main          # v1.0.0 之后到 main 的提交
git log --oneline main..origin/main     # 远程有、本机还没有的
```

:::tip[💡 小技巧]
`git log --oneline --decorate --graph --all` 是最经典的概览画面，可以加进你的笔记本或设置一个 git 别名（例如 `git config --global alias.lg "log --oneline --graph --decorate --all"`），之后输入 `git lg` 就好。
:::

:::warning[⚠️ 常见错误]
`--grep` 是搜索**提交消息**，不是搜索文件内容。想搜索文件内容要用 `git grep "字符串"` 或先前的 `-S` 选项。另外 `git log -- 文件` 的 `--` 不能省略：它把“选项”与“文件路径”分开。
:::

:::example[📝 例题 1：找出谁改了登录功能]
**题目**：项目有很多“修正登录问题”的提交，小华只想看消息包含“登录”的提交，该用哪个指令？

**步骤**：

1. 要从提交消息中搜索关键字 → `--grep`。
2. 加上 `--oneline` 让画面精简。
3. 指令：`git log --oneline --grep="登录"`。

**解答**：`git log --oneline --grep="登录"`。
:::

:::example[📝 例题 2：这个功能什么时候被删的？]
**题目**：小美发现一个叫做 `oldPayment` 的函数不见了，想找出是哪个提交删掉它。她应该用什么？

**步骤**：

1. 要找“包含某字符串的次数有变动”的提交 → `-S`。
2. 指令：`git log -S "oldPayment" --oneline`。
3. 找到提交后用 `git show <hash>` 查看详细差异。

**解答**：`git log -S "oldPayment" --oneline`。
:::

:::quiz[🧠 小测 8-2]
**1. 只想列出最近 5 个提交，应使用？**
- [x] `git log --oneline -5`
- [ ] `git log --all`
- [ ] `git show -5`

> 解析：`-5` 会限制输出笔数；`--oneline` 让每笔一行。

**2. 要搜索“提交消息”中包含 fix 的提交，应加上哪个选项？**
- [x] `--grep="fix"`
- [ ] `--author="fix"`
- [ ] `-p fix`

> 解析：`--grep` 比对提交消息；`--author` 比对作者。

**3. `git log -S "oldFunction"` 的用途是什么？**
- [x] 找出让该字符串出现次数改变的提交
- [ ] 删除含有该字符串的文件
- [ ] 统计项目代码行数

> 解析：`-S`（pickaxe）适合找出某段文字何时被加入或移除。

**4. `git log --oneline v1.0.0..main` 显示什么？**
- [x] 在 v1.0.0 之后、main 之前的提交
- [ ] v1.0.0 与 main 的文件内容
- [ ] 所有分支的全部提交

> 解析：两个范围的写法 `A..B` 表示 B 有、A 没有的提交。
:::

## 8-3 git blame：这一行的来历

`git blame` 会在一行行的文件旁边标示“这一行是哪个提交、谁、什么时候改的”。它不是用来追究责任（名字只是个比喻），而是用来**理解一行代码为什么会这样写**。

```bash
git blame hello.txt
```

输出大致如下：

```text
8f3c2a1 (Alan Chen 2026-12-16 10:12:03 +0800 1) Hello, Git!
1a2b3c4 (Mei Chen  2026-12-16 11:03:45 +0800 2) This is my second change.
1a2b3c4 (Mei Chen  2026-12-16 11:03:45 +0800 3) Line three.
```

字段依次是：短 hash、作者、日期、行号、内容。

常用选项：

```bash
git blame -L 5,10 hello.txt     # 只看第 5 到 10 行
git blame -w hello.txt          # 忽略空白变更
git log -p -L 5,10:hello.txt    # 看那几行的完整修改历史
```

看到某一行有问题时，下一步通常是：

```bash
git show 1a2b3c4
```

看那个提交的完整消息与差异，常常会发现消息里写了原因或链接到 Issue。`git blame` 是起点，不是终点。

:::tip[💡 小技巧]
`git blame` 适合在代码里看到一行“看不懂为什么这样写”时使用；它常能带你找到当初的 commit 消息或 Issue 讨论。请把重点放在代码，不要用来责怪同事。
:::

:::warning[⚠️ 常见错误]
`git blame` 默认会把“格式化、空白调整”也算成最后一次修改，导致真正的改动被覆盖。加上 `-w` 忽略空白，可以把焦点放在内容变更。
:::

:::example[📝 例题 1：读懂 blame 输出]
**题目**：`git blame` 显示：

```text
9d8e7f6 (Hua Wang 2026-12-15 09:00:00 +0800 12) retry_count = 3
```

这一行是哪一个提交、谁、什么时候修改的？

**步骤**：

1. `9d8e7f6` 是提交的短 hash。
2. `Hua Wang` 是作者，时间是 2026-12-15 09:00。
3. 行号 12，内容是 `retry_count = 3`。

**解答**：提交 `9d8e7f6`，作者 Hua Wang，于 2026-12-15 09:00 修改，是文件第 12 行。
:::

:::example[📝 例题 2：下一步要查什么？]
**题目**：小美用 `git blame` 发现一行奇怪的代码来自提交 `abc1234`。她想了解为什么要这样写，下一步该输入什么？

**步骤**：

1. 用 `git show abc1234` 查看该提交的消息与差异。
2. 如果消息里有 `Closes #12`，到 GitHub 看 Issue #12 的讨论。
3. 也可以 `git log -p -L 行号,行号:文件` 看那行代码的完整演变。

**解答**：执行 `git show abc1234`，并依消息中的 Issue 编号查阅讨论。
:::

:::quiz[🧠 小测 8-3]
**1. `git blame hello.txt` 会显示什么？**
- [x] 文件的每一行是由哪个提交、谁、何时修改的
- [ ] 文件的所有内容差异
- [ ] 文件的建立时间

> 解析：blame 会逐行标示最后一次修改该行的提交与作者信息。

**2. 想只看文件第 5 到 10 行的 blame，应使用？**
- [x] `git blame -L 5,10 hello.txt`
- [ ] `git blame -5 hello.txt`
- [ ] `git blame hello.txt --all`

> 解析：`-L` 指定行数范围，格式为 `起始,结束`。

**3. `git blame -w` 的用途是？**
- [x] 忽略空白变更
- [ ] 只显示警告
- [ ] 写入后不保存

> 解析：`-w` 会忽略纯空白（缩进、空格）造成的差异，让 blame 聚焦在真正的内容变更。

**4. 发现某一行有问题，接着最适合做什么？**
- [x] 用 `git show <hash>` 查看该提交的消息与差异
- [ ] 立刻删除整个项目
- [ ] 更改同事的密码

> 解析：`git show` 能揭示当初修改的内容与说明，是理解该行代码的好方法。
:::

## 8-4 git bisect：二分搜索找出坏掉的提交

程序昨天还好好的，今天突然坏了，而且这中间可能有几十个提交。一个一个试太慢——**git bisect** 用“二分搜索法”帮你找：每次检查中间的提交，把可能范围缩小一半。

基本流程：

```bash
git bisect start
git bisect bad                 # 目前这个提交是坏的
git bisect good v1.0.0         # 这个标签（或 hash）是好的
```

Git 会自动切换到中间的提交，请你测试。测试完后告诉 Git：

```bash
git bisect good   # 这个提交是好的
# 或
git bisect bad    # 这个提交是坏的
```

持续这个过程，Git 最后会印出：

```text
abc1234 is the first bad commit
```

那就是第一个引入问题的提交。最后记得退出 bisect 模式：

```bash
git bisect reset
```

如果你能写一个自动测试的指令（返回值 0 表示通过、非 0 表示失败），可以让 bisect 全自动：

```bash
git bisect run python3 test_all.py
```

Git 会替你重复“切换、跑测试、缩小范围”直到找出问题提交。

小算盘：如果有 64 个候选提交，bisect 最多只需要约 6 次检查（2⁶ = 64）；有 1000 个提交也只要约 10 次。

:::tip[💡 小技巧]
在执行 bisect 之前，先确认“坏掉的状态是稳定可重现的”。如果问题只是偶尔发生，bisect 的结果就不可靠。
:::

:::warning[⚠️ 常见错误]
bisect 期间 Git 会切换到不同的提交（分离 HEAD 状态），工作区的文件会跟着改变——记得先 `git stash` 保存未提交的修改，或在干净的仓库上操作。测试完毕别忘了 `git bisect reset` 回到原本的分支。
:::

:::example[📝 例题 1：需要几次？]
**题目**：在 100 个提交的范围内用二分搜索找坏掉的提交，最坏情况下需要检查几次？

**步骤**：

1. 二分搜索每次把范围缩小一半。
2. 100 → 50 → 25 → 12 → 6 → 3 → 1。
3. 大约 7 次。

**解答**：约 7 次（每次缩小一半）。
:::

:::example[📝 例题 2：bisect 的指令顺序]
**题目**：小华知道目前 `main` 坏了，而三个月前的标签 `v1.0.0` 是好的。请写出 bisect 的开始指令与结束指令。

**步骤**：

1. 开始：`git bisect start`。
2. 标示目前是坏的：`git bisect bad`。
3. 标示好版本：`git bisect good v1.0.0`。
4. 依 Git 的提示测试并回报 good／bad，找到后 `git bisect reset` 退出。

**解答**：

```bash
git bisect start
git bisect bad
git bisect good v1.0.0
# 依提示测试并回报 good / bad
git bisect reset
```
:::

:::quiz[🧠 小测 8-4]
**1. `git bisect` 用什么方法找出有问题的提交？**
- [x] 二分搜索法，每次把范围缩小一半
- [ ] 随机挑选一个提交
- [ ] 一次检查所有提交

> 解析：bisect 是用二分搜索法：每次检查中间的提交，逐步锁定第一个坏的提交。

**2. 开始 bisect 时，要标示目前是坏的，应输入？**
- [x] `git bisect bad`
- [ ] `git bisect reset`
- [ ] `git bisect good`

> 解析：`git bisect bad` 标示目前这个提交有问题；`good` 则标示正常。

**3. 找到第一个坏的提交后，要怎么退出 bisect 模式？**
- [x] `git bisect reset`
- [ ] `git bisect start`
- [ ] `git rebase --abort`

> 解析：`git bisect reset` 会结束 bisect 并把 HEAD 带回原本的分支。

**4. `git bisect run ./test.sh` 的作用是什么？**
- [x] 自动执行测试脚本并依结果判断 good／bad，直到找出问题提交
- [ ] 执行一次测试就结束
- [ ] 删除测试脚本

> 解析：`bisect run` 让 Git 自动重复切换与执行脚本；返回 0 代表好、非 0 代表坏。
:::

:::try[🧪 试试看]
1. 在 `git-practice` 里做一个标签：`git tag -a v0.1.0 -m "first tag"`，输入 `git tag` 确认。
2. 用 `git log --oneline --grep="..."` 搜索你先前写过的 commit 消息。
3. 输入 `git blame hello.txt`，找出每一行分别是哪些提交所写。
4. 建议做一个练习项目：写一个小程序（例如加总 1 到 10 的函数），在好几个提交中故意在某一次改坏它，然后用 `git bisect` 找出那一次（或用 `git bisect run` 自动化）。
5. 最后输入 `git bisect reset` 离开 bisect。
:::

:::challenge[🔥 挑战题]
1. 建立一个 `calc.py`，先写一个能运作的加法函数并 commit、打上 `v1.0.0` 标签；之后做 5 个小修改，其中第 3 个故意写错。用 `git bisect` 找出它。
2. 用 `git log -S "某个字符串" --oneline` 找找看你的练习项目里，哪个提交删掉了哪一行。
3. 用 `git tag` 建立 `v1.0.0`，再用 `git push origin v1.0.0` 推到 GitHub，并在 GitHub 的“Releases”页面看看它出现的样子。
:::

:::key[🔑 名词卡]
**标签（tag）**：固定在某一个提交上的名字，用于标记版本。**轻量标签**：只是名字的标签。**附注标签**：带有作者、日期与消息的标签（`git tag -a`）。**语义化版本（SemVer）**：`主版本.次版本.修订号` 的版本号惯例。**`git push origin v1.0.0`**：推送单一标签。**`git log --grep`**：依提交消息搜索。**`git log -S`**：pickaxe，找字符串次数改变的提交。**`git log -L`**：追踪特定行的历史。**`git blame`**：逐行显示最后修改的提交与作者。**`git bisect`**：二分搜索找出坏掉的提交。**`git bisect run`**：自动化 bisect。**`git bisect reset`**：退出 bisect 模式。
:::

:::exam[🏆 大测：第 8 章]
**1. 建立包含消息、作者与日期的标签，应使用？**
- [x] `git tag -a v1.0.0 -m "Release"`
- [ ] `git tag v1.0.0`
- [ ] `git branch v1.0.0`

> 解析：`-a` 表示附注标签，会保存作者、日期与消息；不加 `-a` 只是轻量标签。

**2. 把单一标签推上 GitHub，指令为？**
- [x] `git push origin v1.0.0`
- [ ] `git push`（会自动推所有标签）
- [ ] `git tag push v1.0.0`

> 解析：标签要另外推送；`git push --tags` 可推送全部标签。

**3. 版本从 1.2.3 变成 2.0.0，代表发生什么？**
- [x] 有向后不兼容的重大变更
- [ ] 只修了一个错字
- [ ] 新增了一个小功能

> 解析：主版本（MAJOR）增加表示有不兼容变更；小功能是 MINOR，修错是 PATCH。

**4. `git log --author="Alan"` 的作用是？**
- [x] 只显示作者是 Alan 的提交
- [ ] 把提交作者改成 Alan
- [ ] 搜索文件中 Alan 的字符串

> 解析：`--author` 会依作者名称过滤提交记录。

**5. 想找出某段文字是在哪个提交被删掉的，最直接的工具是？**
- [x] `git log -S "那段文字" --oneline`
- [ ] `git status`
- [ ] `git branch -d`

> 解析：`-S`（pickaxe）会列出该字符串出现次数有变动的提交，适合追踪新增或删除。

**6. `git blame` 输出中每一行包含哪些信息？**
- [x] 提交 hash、作者、日期、行号与内容
- [ ] 只有内容
- [ ] 只有文件名

> 解析：blame 会在每一行前面标上最后修改该行的提交、作者与时间。

**7. `git blame -w` 为什么有用？**
- [x] 忽略空白变更，避免只看得到格式化的修改
- [ ] 把文件转成 Word 格式
- [ ] 只显示警告消息

> 解析：空白调整常造成“不是真正的变更”，`-w` 可忽略它们。

**8. `git bisect` 的效率优势是什么？**
- [x] 每次把候选范围缩小一半
- [ ] 一次列出所有提交的内容
- [ ] 把仓库压缩成一半大小

> 解析：bisect 是二分搜索，范围 100 个提交只需约 7 次检查。

**9. 开始 bisect 时，标示“好的”版本的指令是？**
- [x] `git bisect good <hash 或标签>`
- [ ] `git bisect bad`
- [ ] `git bisect reset`

> 解析：`git bisect good` 标示已知正常的提交，`bad` 标示目前坏的提交。

**10. 要自动化 bisect，通常使用哪个指令？**
- [x] `git bisect run <指令>`
- [ ] `git bisect start --auto`
- [ ] `git bisect reset --all`

> 解析：`git bisect run` 会自动执行测试指令，依返回值判断 good 或 bad。

**11. 在 bisect 进行中，为什么建议先 stash 修改？**
- [x] bisect 会切换提交，未提交的修改可能被影响
- [ ] bisect 会删除未提交的文件
- [ ] stash 会加速二分搜索

> 解析：bisect 会切换到不同提交的版本，stash 能保护你尚未提交的工作。
:::
