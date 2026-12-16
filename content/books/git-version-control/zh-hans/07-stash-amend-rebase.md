---
title: '整理与抢救历史：stash、amend、rebase 与 reflog'
order: 7
level: 3
minutes: 26
summary: '学会把做到一半的工作暂存起来（stash）、修改最后一次提交（amend）、用 rebase 整理出直线历史，以及用 reflog 找回以为已经消失的提交。'
---

:::note[📌 本章重点]
到目前为止，你已经能完成日常工作。这一章进入比较进阶、但也非常实用的技巧：**stash** 解决“做一半要切换分支”的烦恼；**amend** 让你修正刚刚 commit 的小错；**rebase** 把历史整理成一条直线；**reflog** 则像是 Git 的“黑盒子”，能抢救被 reset 掉、看似消失的提交。
:::

## 7-1 暂存未完成的工作：git stash

情境：你正在 `feature/login` 分支改到一半，同事突然说 `main` 有一个紧急错误要你立刻处理。你不想把未完成的程序 commit（那会弄脏历史），也不想用 `git restore` 丢掉它——这时候就是 `git stash` 出场的时候。

**stash** 的意思是“把目前工作区与暂存区的修改先收起来，让工作区回到干净状态”。就像把桌上的文件先放进抽屉，等回来再拿出来。

```bash
git stash
```

基本用法：

| 指令 | 作用 |
| --- | --- |
| `git stash` | 收起来（等同 `git stash push`） |
| `git stash push -m "信息"` | 收起来并加上说明，方便日后辨认 |
| `git stash push -u` | 连**未追踪**的新文件也一起收 |
| `git stash list` | 列出所有暂存的项目 |
| `git stash show -p` | 查看最近一次 stash 的内容 |
| `git stash pop` | 取回最近一次 stash，并从清单删除（默认） |
| `git stash apply` | 取回但不删除，可套用到多个分支 |
| `git stash drop stash@{0}` | 删除指定的 stash 项目 |

`git stash list` 的输出长这样：

```text
stash@{0}: WIP on feature/login: 8f3c2a1 Add login form
stash@{1}: On feature/login: 修正按钮样式
```

`stash@{0}` 是最新的一笔，数字越大越旧。

完整的紧急处理流程：

```bash
git stash push -m "login form in progress"
git switch main
git pull
# 修正紧急错误、commit、push
git switch feature/login
git stash pop
```

:::tip[💡 小技巧]
`git stash` 默认**不会**收进“未追踪的新文件”。如果你新建了好几个文件还没 `git add`，请用 `git stash push -u`（`-u` 代表 untracked），否则切换分支时它们会留在工作区、跟着你跑。
:::

:::warning[⚠️ 常见错误]
`stash` 不是永久保存。`git stash pop` 会把它从清单删掉；如果之后又 `git reset --hard`，内容可能就找不回来了。重要的工作还是尽早 commit；stash 只是一个短期的抽屉。
:::

:::example[📝 例题 1：该用 stash 吗？]
**题目**：小华在 `feature/a` 分支改到一半，需要立刻切到 `main` 处理紧急问题。他有两个选择：commit 一个“做到一半”的提交，或先 stash。哪一个比较适合？为什么？

**步骤**：

1. 工作还没完成，commit 会让历史出现没有意义的提交。
2. 直接切换分支可能被 Git 阻止（未提交的修改会被覆盖）。
3. `git stash push -m "..."` 收起来，切回 main 处理完，再切回 feature 分支 pop。

**解答**：用 stash 比较适合，等事情处理完再取回继续做。
:::

:::example[📝 例题 2：读懂 stash list]
**题目**：`git stash list` 显示：

```text
stash@{0}: On main: 修正说明文字
stash@{1}: WIP on feature/login: Add login form
```

要取回“Add login form”那一笔，应该输入什么？取回后它还在清单里吗？

**步骤**：

1. `stash@{1}` 是比较旧的那笔，消息含有 Add login form。
2. 取回用 `git stash pop stash@{1}` 或 `git stash apply stash@{1}`。
3. `pop` 会一并从清单移除，`apply` 则保留。

**解答**：输入 `git stash pop stash@{1}`（或 `git stash apply stash@{1}`）；用 `pop` 取回后它会从清单消失。
:::

:::quiz[🧠 小测 7-1]
**1. `git stash` 的作用是什么？**
- [x] 把工作区未提交的修改暂时收起来，让工作区变干净
- [ ] 把提交上传到 GitHub
- [ ] 永久删除分支

> 解析：stash 把尚未提交的修改收进一个暂存清单，适合临时切换分支时使用。

**2. 想连新建但尚未追踪的文件也一起 stash，要加哪个选项？**
- [x] `-u`
- [ ] `-m`
- [ ] `--oneline`

> 解析：`-u`（untracked）会把未追踪的新文件也一起收起来；`-m` 是加上说明文字。

**3. `git stash pop` 与 `git stash apply` 的差别是？**
- [x] `pop` 取回后会从清单移除；`apply` 不会
- [ ] `pop` 会删除整个项目
- [ ] 两者完全一样

> 解析：`apply` 取回但保留 stash 项目，`pop` 则取回并移除。

**4. `stash@{0}` 代表什么？**
- [x] 最新的一笔 stash
- [ ] 最旧的一笔 stash
- [ ] 第一个分支

> 解析：编号 0 是最新；数字越大越旧。

:::

## 7-2 修改最后一次提交：git commit --amend

情境：你刚 commit 完，马上发现 commit 信息打错字，或忘了把某个文件加进去。不必再补一个“修正上一个提交”的提交——用 `git commit --amend` 可以直接**改写最后一次提交**。

**只改信息：**

```bash
git commit --amend -m "Fix typo in chapter 1 title"
```

**把忘记的文件加进去：**

```bash
git add forgotten.txt
git commit --amend --no-edit
```

`--no-edit` 表示“沿用原本的信息，不要打开编辑器”。

**它的原理**：amend 不是真的“修改”旧提交，而是**建立一个全新的提交**（换了一个新的 hash）来取代最后一个提交。旧提交会留在 reflog 里（7-4 节会提到），但已经从目前分支移除了。

**重要限制**：因为它会改写历史，所以

- **还没 push 的提交**：放心 amend。
- **已经 push 且别人可能已经拉过的提交**：不要 amend，除非你确定只有你在用这个分支。若真的需要更新远程，也只能用 `git push --force-with-lease`（比较安全的强制推送），这在团队合作的 main 分支上几乎是禁止的。

如果最后一次提交已经 push 出去，比较安全的做法是 `git revert` 它，或再补一个修正的提交。

:::tip[💡 小技巧]
`git commit --amend` 也可以顺便改提交的作者信息，但通常不需要。另外，`--amend` 前先输入 `git show` 看一下要改的内容，避免改错。
:::

:::warning[⚠️ 常见错误]
在已 push 的共用分支上 amend 会让远程与本机的历史不同，造成别人 pull 时出现莫名其妙的冲突。原则很简单：**amend 只用在还没推送的提交**。
:::

:::example[📝 例题 1：忘了加文件]
**题目**：小美 commit 后发现忘了把 `style.css` 一起提交，而且还没 push。她应该怎么做？

**步骤**：

1. 先 `git add style.css`，把文件放进暂存区。
2. `git commit --amend --no-edit`，把这个文件并入上一次提交，并沿用原本信息。
3. 这样就少了一个“补文件”的多余提交。

**解答**：`git add style.css`，然后 `git commit --amend --no-edit`。
:::

:::example[📝 例题 2：这样可以 amend 吗？]
**题目**：小华昨天已经把一提交 push 到共用的 main 分支，今天他想用 amend 修正它的信息。这样做会有什么问题？

**步骤**：

1. main 是共用分支，其他人可能已经 pull 了包含该提交的版本。
2. amend 会建立新提交、改写历史，本机与远程的 main 就会分叉。
3. 他必须 force push 才能推上去，这会干扰其他人。

**解答**：不建议。已推送的共用提交不要 amend；若需要修正，应再开一个提交或用 revert。
:::

:::quiz[🧠 小测 7-2]
**1. 想修改最近一次提交的信息，应使用？**
- [x] `git commit --amend -m "新信息"`
- [ ] `git commit --help`
- [ ] `git log -m`

> 解析：`--amend` 会重做最后一次提交；加上 `-m` 可直接给新信息。

**2. 忘了把一个文件并入上次提交（尚未 push），正确做法是？**
- [x] `git add 檔案` 後 `git commit --amend --no-edit`
- [ ] 重新执行 `git init`
- [ ] 删掉整个仓库

> 解析：`--amend` 会把现在暂存区的内容一并加入上一次提交。

**3. `git commit --amend` 的本质是？**
- [x] 建立一个新的提交，取代最后一次提交（hash 会改变）
- [ ] 直接把旧提交的内容改掉而不变 hash
- [ ] 同时删除所有先前的提交

> 解析：amend 其实是换了一个新提交，因此 hash 不同，历史被改写。

**4. 下列哪一种情况最不适合使用 amend？**
- [x] 提交已经 push，其他成员也已拉取
- [ ] 提交还在本机、尚未 push
- [ ] 只是想改 commit 信息，且还没 push

> 解析：已推送且共用的提交一旦 amend，会使团队成员的历史分叉，需要 force push。
:::

## 7-3 Rebase：把历史整理成直线

`git merge` 保留分叉再汇合的历史；`git rebase`（重排基准）则是把你的提交**逐一“搬到”目标分支的最新位置上**，让历史变成一条直线。

```text
合併前：

  main:    A ── B ── C
                  └── D ── E (feature)

執行 rebase 後：

  main:    A ── B ── C
                    └── D' ── E' (feature)
```

注意 `D'` 与 `E'` 是新的提交（内容相同但 hash 不同），所以 rebase 也会改写历史。

**基本用法**：在我们想更新的那条分支上，把它接到最新的 main：

```bash
git switch feature/x
git fetch origin
git rebase origin/main
```

若有冲突：打开文件解决 → `git add 檔案` → `git rebase --continue`。想放弃：`git rebase --abort`。想跳过目前这个提交：`git rebase --skip`。

**交互式 rebase：整理提交**（最常被使用的技巧）

```bash
git rebase -i HEAD~3
```

这会打开编辑器（默认用 vim 或你设置的 core.editor），列出最近三个提交，每行前面是动作：

```text
pick 8f3c2a1 Add login form
pick 1a2b3c4 fix form
pick 9d8e7f6 update form again

# 指令：
# pick   保留这个提交
# reword 保留但修改信息
# edit   暂停下来修改提交内容
# squash 并入上一个提交并合并信息
# fixup  并入上一个提交，但不保留信息
# drop   删除这个提交
```

想合并成一个提交，就把后面的 `pick` 改成 `squash` 或 `fixup`：

```text
pick 8f3c2a1 Add login form
squash 1a2b3c4 fix form
fixup 9d8e7f6 update form again
```

保存离开后，Git 会依序重放并请你确认合并后的信息。这就是把零碎提交整理成一个干净提交的方法。

**黄金法则**：**只 rebase 自己的、尚未被别人使用（尚未 push）的提交。** 如果你 rebase 了共享分支，别人的历史会与你的不一致。已推送的分支若必须 rebase，需要 `git push --force-with-lease`（会改写远程历史），只有在自己的分支且确定没人使用时才做。

什么时候用 merge、什么时候用 rebase？

| 情况 | 建议 |
| --- | --- |
| 把 feature 分支合并回 main（通过 PR） | merge 或 squash |
| 同步主线的最新变更到自己的 feature 分支 | rebase 或 merge 都可以 |
| 整理自己尚未 push 的零碎提交 | 交互式 rebase |
| 已推送到共用分支 | 不要 rebase |

:::tip[💡 小技巧]
`git config --global pull.rebase true` 会让 `git pull` 默认用 rebase 的方式更新分支，得到直线历史。许多团队偏好这个设置；但也有团队偏好 merge，可依团队习惯决定。
:::

:::warning[⚠️ 常见错误]
rebase 中途遇到冲突时，不要直接 `git push`，也不用重新开分支。照指示：解决冲突 → `git add` → `git rebase --continue`；如果完全不想继续，`git rebase --abort` 会回到 rebase 之前的状态。
:::

:::example[📝 例题 1：rebase 后 hash 为什么变了？]
**题目**：小华在自己的分支上执行 `git rebase origin/main` 后，发现原本的提交 `D` 变成了一个新 hash `D'`。为什么？

**步骤**：

1. rebase 会把提交“重新套用”在新的基准上。
2. 每个新提交的内容相同，但父提交不同（接在 origin/main 的最新提交后面）。
3. 提交的 hash 由内容与父提交等信息计算，因此 hash 一定会改变。

**解答**：因为提交被重新套用到新的基准上，父提交改变，hash 也就不同。
:::

:::example[📝 例题 2：把三个提交合并成一个]
**题目**：小美有三个提交：`Add form`、`fix`、`再修改`，想把它们变成一个提交。她执行 `git rebase -i HEAD~3` 后，应如何编辑？

**步骤**：

1. 编辑器中的三行都默认为 `pick`。
2. 把第二、三行的 `pick` 改成 `squash`（保留信息）或 `fixup`（丢掉信息）。
3. 保存离开，Git 会请她确认合并后的新信息。

**解答**：

```text
pick 8f3c2a1 Add form
squash 1a2b3c4 fix
squash 9d8e7f6 再修改
```

保存后依指示写好最终信息即可。
:::

:::quiz[🧠 小测 7-3]
**1. `git rebase origin/main` 的作用是什么？**
- [x] 把自己分支的提交重新套用到 origin/main 的最新位置上
- [ ] 删除 origin/main
- [ ] 把整个项目上传

> 解析：rebase 是“重排基准”，让自己的分支像是从最新 main 开始的一样。

**2. rebase 过程发生冲突时，解决后要执行什么？**
- [x] `git rebase --continue`
- [ ] `git init`
- [ ] `git push --force`

> 解析：解决冲突、`git add` 之后，用 `git rebase --continue` 继续；也可以 `--abort` 放弃。

**3. `git rebase -i HEAD~3` 的作用是？**
- [x] 对最近三个提交进行交互式整理（合并、改信息、删除等）
- [ ] 建立三个新分支
- [ ] 删除最后三个提交

> 解析：`-i` 是交互模式，可以在编辑器选择 pick、squash、reword 等动作。

**4. 下列哪一种情况“不应该”使用 rebase？**
- [x] 已经 push 且团队其他成员正在使用该分支
- [ ] 整理自己尚未 push 的提交
- [ ] 把 main 的最新变更带到自己的 feature 分支

> 解析：rebase 会改写历史，已共享的分支一旦 rebase，别人的历史就会与你不一致。
:::

## 7-4 抢救失踪的提交：git reflog

**reflog（reference log）** 是 Git 的“黑盒子”：它记录了 HEAD 与分支指标每一次的移动。即使你 `git reset --hard` 了一个提交，commit 本身通常还留在 Git 的数据库里，reflog 能帮你找到它。

```bash
git reflog
```

```text
8f3c2a1 (HEAD -> main) HEAD@{0}: commit: Add chapter notes
b2c3d4e HEAD@{1}: reset: moving to HEAD~1
7a8b9c0 HEAD@{2}: commit: Add chapter draft
```

每行代表一次操作，`HEAD@{0}` 是最近一次，数字越大越早。假设你不小心执行了 `git reset --hard HEAD~1` 而失去了一个提交，可以这样救回来：

```bash
git reflog
git switch -c rescue b2c3d4e   # 用 reflog 看到的 hash 开一条新分支
```

或直接：

```bash
git reset --hard b2c3d4e       # 把目前分支拉回那个提交
```

顺便复习一下 **git reset 的三种模式**（都是移动分支指标，但影响范围不同）：

| 模式 | 分支指标 | 暂存区 | 工作区 | 用途 |
| --- | --- | --- | --- | --- |
| `--soft` | 移回去 | 保留 | 保留 | 撤销提交但保留内容，准备重新提交 |
| `--mixed`（默认） | 移回去 | 清空 | 保留 | 撤销提交与暂存，内容留在工作区 |
| `--hard` | 移回去 | 清空 | 清空 | 完全回到那个提交的状态（最危险） |

例：想撤销最后一次提交，但保留修改以便重新提交：

```bash
git reset --soft HEAD~1
```

想恢复到某次 `reset --hard` 之前的状态，就用 reflog 找到那个 hash 再 reset 回去。这种情况能救回来的前提是：该提交仍然在 reflog 的保留范围内（默认保留 90 天，且没有被 `git gc` 清除）。

:::tip[💡 小技巧]
把事情搞砸时，**先不要慌、也不要再乱打指令**。第一步永远是 `git reflog`，它会告诉你刚刚到底发生了什么、可以回到哪里。
:::

:::warning[⚠️ 常见错误]
reflog 只记录“HEAD 与分支指标的移动”，它不能救回你从未 commit、也没 stash 的文件内容（加上被编辑器覆盖的修改）。另外，如果已经 push 到远程，别忘了 push 之后的纪录只有本机有，reflog 也只在本机有效。
:::

:::example[📝 例题 1：找回被 reset 的提交]
**题目**：小美误输入 `git reset --hard HEAD~1`，失去了一个还不错的提交。她输入 `git reflog` 看到：

```text
a1a1a1a (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
b2b2b2b HEAD@{1}: commit: Add helpful notes
```

接下来该怎么做？

**步骤**：

1. `HEAD@{1}` 的提交 `b2b2b2b` 就是被 reset 掉的那一个。
2. 想把目前 main 拉回去：`git reset --hard b2b2b2b`。
3. 或开一条新分支保留它：`git switch -c recover b2b2b2b`。

**解答**：执行 `git reset --hard b2b2b2b`（或 `git switch -c recover b2b2b2b`），即可恢复该提交。
:::

:::example[📝 例题 2：soft 还是 hard？]
**题目**：小华不小心把两个文件也 commit 进去了，但想保留这些修改、只是重新整理后再提交。他应该用 `git reset --soft HEAD~1`、`--mixed` 还是 `--hard`？

**步骤**：

1. 他不想丢掉任何修改 → 不能用 `--hard`。
2. 他想让内容回到暂存区（或工作区）再重新 commit。
3. `--soft` 会把提交撤销但把内容留在暂存区，最适合。

**解答**：`git reset --soft HEAD~1`，然后重新整理暂存区再 commit。
:::

:::quiz[🧠 小测 7-4]
**1. `git reflog` 记录了什么？**
- [x] HEAD 与分支指标的移动历史
- [ ] 文件的所有内容
- [ ] 远程服务器的密码

> 解析：reflog 记录每一次 HEAD 的移动，包括 commit、reset、checkout 等操作。

**2. 不慎执行了 `git reset --hard HEAD~1`，要找回被移除的提交，第一步应该做什么？**
- [x] 输入 `git reflog` 找到被 reset 前的提交 hash
- [ ] 重开机
- [ ] 重新 `git init`

> 解析：reflog 会显示 reset 前的位置（例如 `HEAD@{1}`），再用该 hash 恢复。

**3. `git reset --soft HEAD~1` 会造成什么结果？**
- [x] 撤销最后一个提交，内容保留在暂存区
- [ ] 连工作区的修改也一起删除
- [ ] 改写所有分支的历史

> 解析：`--soft` 只移动分支指标，暂存区与工作区都保留，适合想重新提交的情境。

**4. 下列哪一种文件“无法”靠 reflog 救回？**
- [x] 你修改了但从未 commit、也未 stash 的文件内容
- [ ] 你用 `git reset --hard` 移除的已提交内容
- [ ] 你 rebase 前的提交

> 解析：reflog 只能找回曾经存在过於 Git 历史中的提交；未提交的内容没有记录在 Git 中。
:::

:::try[🧪 试试看]
在 `git-practice` 文件夹里练功：

1. 修改 `hello.txt`（先不要 commit），输入 `git stash -m "experiment"`，看看 `git status` 变成干净。
2. 输入 `git stash list`，再用 `git stash pop` 取回修改。
3. 做一个小 commit，然后输入 `git commit --amend -m "修正后的信息"`，用 `git log --oneline` 确认信息已改。
4. 做三个小 commit，执行 `git rebase -i HEAD~3`，把后两个改成 `squash`，合成一个。
5. 记下现在的 hash，故意 `git reset --hard HEAD~1`，再用 `git reflog` 找回来并 `git reset --hard <hash>`。
:::

:::challenge[🔥 挑战题]
1. 在分支上做三个提交，然后用 `git rebase -i HEAD~3` 分别练习 `reword`（改信息）、`squash`（合并）与 `drop`（删除）。
2. 故意让 rebase 遇到冲突（两个分支改了同一行），体会 `git rebase --continue` 与 `git rebase --abort` 的差别。
3. 用 `git reflog` 与 `git log -g` 比较两者的输出，并解释 `HEAD@{}` 的数字代表什么。
:::

:::key[🔑 名词卡]
**stash**：把未提交的修改暂时收起来。**`git stash push -m`**：收起来并附上说明。**`git stash pop`／`apply`**：取回修改（pop 会移除、apply 保留）。**`git commit --amend`**：改写最后一次提交。**`--no-edit`**：amend 时沿用原信息。**rebase**：把提交重新套用到新的基准上。**`git rebase -i`**：交互式整理提交（pick／reword／squash／fixup／drop）。**`git rebase --continue`／`--abort`**：冲突时继续／放弃 rebase。**`--force-with-lease`**：较安全的强制推送。**reflog**：HEAD 移动的纪录，用于抢救提交。**`git reset --soft／--mixed／--hard`**：三种 reset 模式。**`HEAD@{n}`**：reflog 中的第 n 笔历史。
:::

:::exam[🏆 大测：第 7 章]
**1. 想暂时收起目前的未提交修改，以便切换分支，应使用？**
- [x] `git stash`
- [ ] `git commit --amend`
- [ ] `git rebase -i`

> 解析：`git stash` 把工作区与暂存区的修改收起来，工作区变回干净状态。

**2. `git stash push -u` 与 `git stash` 的差别是？**
- [x] `-u` 会连未追踪的新文件一起收
- [ ] `-u` 会把 stash 上传到 GitHub
- [ ] 两者没有差别

> 解析：默认 stash 只处理已追踪文件的修改，`-u` 才会包含 untracked 文件。

**3. 取回 stash 并移除该项目，指令是？**
- [x] `git stash pop`
- [ ] `git stash apply`
- [ ] `git stash list`

> 解析：`pop` 取回并移除；`apply` 取回但保留。

**4. 想修改还没 push 的最后一次提交信息，应输入？**
- [x] `git commit --amend -m "新信息"`
- [ ] `git revert HEAD`
- [ ] `git stash pop`

> 解析：`--amend` 可改写最后一次提交的信息；尚未 push 最安全。

**5. amend 之后，该提交的 hash 会如何？**
- [x] 变成一个新的 hash
- [ ] 保持完全相同
- [ ] 变成 0

> 解析：amend 等于建立一个新提交取代旧提交，所以 hash 一定会改变。

**6. 下列哪一个指令可以把 feature 分支接到最新的 origin/main 上，形成直线历史？**
- [x] `git rebase origin/main`
- [ ] `git init`
- [ ] `git push --tags`

> 解析：rebase 会把分支上的提交重新套用到 origin/main 的最新位置上。

**7. rebase 冲突解决后，要执行哪个指令继续？**
- [x] `git rebase --continue`
- [ ] `git rebase --abort`
- [ ] `git merge --continue`

> 解析：解决冲突并 `git add` 后，用 `git rebase --continue` 继续；`--abort` 是放弃。

**8. `git rebase -i HEAD~3` 编辑器中，想合并提交并保留全部信息，应使用哪个字？**
- [x] `squash`
- [ ] `pick`
- [ ] `drop`

> 解析：`squash` 并入上一个提交并合并信息；`fixup` 是不保留信息。

**9. 已 push 且被多人使用的分支，下列哪一件事最不该做？**
- [x] rebase 或 amend 已共享的提交
- [ ] 开一条新分支做事
- [ ] 先 pull 再开分支

> 解析：改写共享历史会让其他人的历史分叉，是团队协作的大忌。

**10. `git reflog` 最适合用来做什么？**
- [x] 查看 HEAD 移动纪录并找回被 reset 掉的提交
- [ ] 删除远程分支
- [ ] 压缩图片

> 解析：reflog 记录了 HEAD 的每次移动，是抢救误操作的重要工具。

**11. `git reset --soft HEAD~1` 后，原本提交的修改在哪里？**
- [x] 留在暂存区（可以重新 commit）
- [ ] 完全消失
- [ ] 被自动推到 GitHub

> 解析：`--soft` 只把分支指标往回移，修改仍留在暂存区。
:::
