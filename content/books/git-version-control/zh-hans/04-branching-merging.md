---
title: '分支与合并：并行开发与解决冲突'
order: 4
level: 2
minutes: 25
summary: '认识分支与 HEAD，学会用 git switch 建立、切换、删除分支；理解 fast-forward 与三方合并，并实际处理一次合并冲突。'
---

:::note[📌 本章重点]
分支是 Git 最强大的功能之一：你可以开一条新路线尝试新点子，成功就合并回主线，失败就丢掉，完全不会弄坏原本的程序。本章会从「分支其实只是一个指针」说起，带你建立分支、合并分支，并在遇到冲突时一步一步解决。
:::

## 4-1 分支是什么：HEAD 与指针

用比喻来说：**分支就像一本书的「书签」**，它只是一张纸，记着某个提交的位置。当你在分支上 commit，书签就往前移一格。所以建立分支很快、成本也很低——它不会复制整个项目的文件。

```text
提交历史（每个圈圈是一个 commit）：

    A ─── B ─── C ─── D
                  ▲
                  │
              main 的分支指针

HEAD ──▶ main
```

- **分支（branch）**：一个指向某个 commit 的「可移动指针」。默认分支名叫 `main`。
- **HEAD**：指向「你目前所在的分支」的指针。当 HEAD 指向 `main`，就表示你正在 main 分支上 commit。
- 每次 commit，目前分支的指针会自动往前移到新的 commit，而 HEAD 仍指着这个分支。

切换分支时，Git 会把工作区的文件换成该分支最后一个 commit 的内容，所以你的文件会像「换了一本笔记本」。这也是为什么切换前要确定工作区干净（没有未提交的修改）——否则 Git 会提醒你。

常用的查看指令：

```bash
git branch
git branch -v
git log --oneline --graph --decorate --all
```

`git branch` 列出本机的分支，`*` 号表示目前所在（也就是 HEAD 指向的分支）。`git log --graph --oneline --decorate --all` 会用文字画出分支图，是很实用的指令，记不住可以放进笔记。

:::tip[💡 小技巧]
在 commit 之前，先输入 `git status`，第一行会写 `On branch main`（或你的分支名称），这是最快确认「我现在在哪个分支」的方式。
:::

:::warning[⚠️ 常见错误]
分支不是「文件夹的副本」。切换分支时，**文件内容会跟着变化**——因为 Git 会把那个分支的版本放到工作区。刚开始练习时，常常在切换后以为文件不见了；用 `git status` 与 `git branch` 确认，再切回原来的分支就会回来。
:::

:::example[📝 例题 1：读懂分支图]
**题目**：请看下面的图：

```text
A ─── B ─── C
            ▲
            │
           main
```

现在 HEAD 指向 `main`，如果再做一次 commit 变成 D，图会变成什么？

**步骤**：

1. HEAD 指向 main，所以新的 commit 会接在目前 main 指向的 C 后面。
2. 新提交叫 D，它的父提交是 C。
3. main 指针往前移动到 D。

**解答**：

```text
A ─── B ─── C ─── D
                  ▲
                  │
                 main
```
:::

:::example[📝 例题 2：HEAD 在谁身上？]
**题目**：小华输入 `git status`，看到第一行是 `On branch feature/login`。请问 HEAD 指向哪一个分支？

**步骤**：

1. `git status` 的第一行会显示目前所在的分支。
2. HEAD 指向「目前所在的分支」。
3. 所以 HEAD → `feature/login`。

**解答**：HEAD 指向 `feature/login` 分支。
:::

:::quiz[🧠 小测 4-1]
**1. Git 的分支（branch）本质上是指针，它指向什么？**
- [x] 某个提交（commit）
- [ ] 某个网页网址
- [ ] 某个硬盘分区

> 解析：分支是一个可移动的指针，用来记住某个 commit 的位置。

**2. 下列哪一个指令可以列出本机目前的所有分支？**
- [x] `git branch`
- [ ] `git add`
- [ ] `git push`

> 解析：`git branch` 会列出分支，并用 `*` 标示目前所在的分支。

**3. 「HEAD」在 Git 中代表什么？**
- [x] 目前所在分支的指针
- [ ] 文件的最后一行
- [ ] 项目的老板

> 解析：HEAD 指向目前所在的分支；切换分支时 HEAD 也跟着改变。

**4. 每次在分支上 commit，会发生什么事？**
- [x] 产生一个新的提交，该分支的指针往前移
- [ ] 该分支的指针不动，HEAD 被删除
- [ ] 所有分支都合并成一个

> 解析：新的提交接在目前提交之后，所在分支的指针自动跟着前进。

:::

## 4-2 建立与切换分支：git switch 与 git branch

在 `git-practice` 文件夹（目前应该在 `main` 分支）试试看：

```bash
git switch -c feature/greeting
```

`switch` 是「切换」；`-c` 是「create」，所以这一行等于「建立 `feature/greeting` 分支并立刻切换过去」。终端机会显示：

```text
Switched to a new branch 'feature/greeting'
```

接着修改 `hello.txt`，加上一行，然后 commit：

```bash
git add hello.txt
git commit -m "Add greeting line on feature branch"
```

现在切回 main：

```bash
git switch main
```

你会发现 `hello.txt` 又变回原本的内容（因为 main 还没有那次修改）。再切回分支：

```bash
git switch feature/greeting
```

新增的那一行又回来了。

常用的分支指令整理：

| 指令 | 作用 |
| --- | --- |
| `git branch 名稱` | 建立分支，但**不**切换过去 |
| `git switch -c 名稱` | 建立并立刻切换 |
| `git switch 名稱` | 切换到已有的分支 |
| `git switch -` | 切回上一个分支（像 cd -） |
| `git branch -m 新名稱` | 重新命名目前分支 |
| `git branch -d 名稱` | 删除已合并的分支 |
| `git branch -D 名稱` | 强制删除未合并的分支 |

旧教材或网络上的指令常会看到 `git checkout -b 新分支` 与 `git checkout 分支`——`checkout` 在 Git 2.23 以前同时负责切分支与还原文件，容易混淆，所以新版改用 `switch`（切分支）与 `restore`（还原文件）分开。若看到旧写法，知道它们是同一件事即可。

**分支命名惯例**：用英文小写、连字符分隔，并加上类型前缀，例如 `feature/login-page`、`fix/typo-in-readme`。不要有空格与中文，也不要用很长的名字。

:::tip[💡 小技巧]
`git switch -c feature/x main` 可以从 `main` 建立新分支，不管目前在哪里。也可以写成 `git switch -c feature/x 某個hash`，从过去某个提交开分支。
:::

:::warning[⚠️ 常见错误]
切换分支时如果显示：

```text
error: Your local changes to the following files would be overwritten by checkout
```

表示你有尚未提交的修改，换到另一个分支会把它们盖掉。你可以先 commit，或用 `git stash` 暂存起来（第 7 章），再切换分支。
:::

:::example[📝 例题 1：建立分支后，文件会变吗？]
**题目**：小美在 `main` 上输入 `git branch experiment`（没有 `-c`，而是直接用 `git branch`）。她目前在哪个分支？`experiment` 分支上有什么？

**步骤**：

1. `git branch experiment` 只建立分支，不会切换。
2. 所以她仍停在 `main`。
3. 新分支一开始与 `main` 指向同一个提交，内容完全相同。

**解答**：她仍在 `main`；`experiment` 分支与 `main` 指向同一个 commit，内容一样。
:::

:::example[📝 例题 2：该下哪个指令？]
**题目**：大华想从目前的 `main` 开一条名叫 `fix/typo` 的分支并马上开始修改。请写出指令。

**步骤**：

1. 要「建立并切换」→ 使用 `switch -c`。
2. 名称是 `fix/typo`。
3. 指令：`git switch -c fix/typo`。

**解答**：`git switch -c fix/typo`。
:::

:::quiz[🧠 小测 4-2]
**1. 建立并立刻切换到新分支 `feature/a` 的指令是？**
- [x] `git switch -c feature/a`
- [ ] `git switch feature/a`
- [ ] `git branch feature/a`

> 解析：`-c` 代表 create；不加 `-c` 的 `git branch feature/a` 只建立分支，不切换。

**2. `git switch main` 的作用是？**
- [x] 切换到 main 分支
- [ ] 删除 main 分支
- [ ] 建立新的 main 分支

> 解析：`git switch` 不加 `-c` 就是切换到已存在的分支。

**3. 下列哪一个分支名称最符合本书建议的惯例？**
- [x] `feature/login-page`
- [ ] `我的分支 1`
- [ ] `a very long branch name with spaces`

> 解析：惯例是英文小写、用连字符、加上类型前缀（feature／fix 等）。

**4. `git branch -d old-feature` 和 `git branch -D old-feature` 的差别是？**
- [x] `-d` 只删除已合并的分支；`-D` 会强制删除未合并的分支
- [ ] 两者完全相同
- [ ] `-d` 是删除远程分支

> 解析：小写 `-d` 是安全删除（Git 会检查是否已合并），大写 `-D` 是强制删除。

:::

## 4-3 合并分支：fast-forward 与三方合并

分支终究要回到主线。合并的方法是先站到「要接收修改的分支」（通常是 `main`），再执行 `git merge`：

```bash
git switch main
git merge feature/greeting
```

根据两个分支的历史，合并会有两种结果。

**情况一：快进合并（fast-forward）**

如果 `main` 在分岔之后没有任何新的提交，Git 只需要把 `main` 的指针「快进」到 `feature/greeting` 的位置，不需要建立新的提交：

```text
合併前：  A ── B ── C (main)
                     └── D ── E (feature/greeting)

合併後：  A ── B ── C ── D ── E (main, feature/greeting)
```

输出会写 `Fast-forward`。

**情况二：三方合并（3-way merge）**

如果两边都有新的提交，Git 会建立一个**合并提交（merge commit）**，它同时有两个父提交：

```text
合併前：  A ── B ── C (main)
                     └── D ── E (feature/greeting)

合併後：  A ── B ── C ─── M (main)
                     └── D ── E ─┘
```

`M` 就是合并提交，它的消息默认是 `Merge branch 'feature/greeting'`。`git log --graph` 可以看到分岔再合起来的样子。

如果希望即使是快进的情况也留下合并提交，可以加 `--no-ff`：

```bash
git merge --no-ff feature/greeting
```

其他常用选项与确认方式：

- `git merge --abort`：合并冲突时放弃合并、回到合并前的状态。
- `git branch --merged`：列出已经合并目前分支的分支（可以用 `-d` 删除）。
- `git branch --no-merged`：列出尚未合并的分支。

:::tip[💡 小技巧]
合并完成后，如果分支已经没用了，可以 `git branch -d feature/greeting` 删掉它。分支只是指针，删掉分支不会删掉 commit，历史都还在。
:::

:::warning[⚠️ 常见错误]
**合并的方向要正确**：先 `git switch main`（你要把修改放进去的分支），再 `git merge feature/greeting`。如果反过来在 feature 上执行 `git merge main`，就只能把 main 的内容带进 feature，而不是把 feature 合并进 main。
:::

:::example[📝 例题 1：会是哪一种合并？]
**题目**：小华从 `main`（提交 A）开了 `feature/x`，在 feature 上做了两个提交 B、C。这期间 `main` 没有任何新提交。他切回 `main` 后执行 `git merge feature/x`，会发生什么？

**步骤**：

1. main 仍停在 A，feature 往前走到了 C。
2. main 没有分岔出去的新提交，所以可以「快进」。
3. Git 把 main 的指针移到 C，不需要合并提交。

**解答**：快进合并（fast-forward），`main` 指针直接移到 C。
:::

:::example[📝 例题 2：为什么多了一个合并提交？]
**题目**：小美在 main 上提交了 F，同时 feature 上也有 D、E 两个提交。她执行 `git merge feature` 后，看到 `git log --graph` 分成两条线再合起来。为什么？

**步骤**：

1. 两边都有新的提交（main 的 F 与 feature 的 D、E）。
2. Git 无法只移动指针（会漏掉另一边的提交）。
3. 因此 Git 会做三方合并，建立一个同时有两个父提交的 merge commit。

**解答**：这是三方合并；两条分支的历史在合并提交处汇合。
:::

:::quiz[🧠 小测 4-3]
**1. 要把 `feature/greeting` 合并回 `main`，正确的指令顺序是？**
- [x] `git switch main` → `git merge feature/greeting`
- [ ] `git switch feature/greeting` → `git merge main`
- [ ] `git merge main` → `git switch main`

> 解析：先站在要接收修改的分支（main），再执行 `git merge <要被合并进来的分支>`。

**2. 什么情况下会发生 fast-forward（快进）合并？**
- [x] 目标分支在分岔后没有新的提交
- [ ] 两边都各自有新提交
- [ ] 分支名称相同时

> 解析：如果 main 没有新的提交，Git 只要把指针往前移就好，不必建立 merge commit。

**3. 三方合并会产生什么？**
- [x] 一个有两个父提交的合并提交
- [ ] 两个分支都被删除
- [ ] 一个新的仓库

> 解析：三方合并会建立 merge commit，它的两个父提交分别来自两个分支。

**4. 合并发生冲突时，想放弃这次合并、回到合并前，该输入？**
- [x] `git merge --abort`
- [ ] `git branch -d`
- [ ] `git commit --amend`

> 解析：`git merge --abort` 会取消合并并把工作区还原到合并前的状态。

:::

## 4-4 解决合并冲突

**冲突**发生在两个分支「改了同一个文件的同一个地方」时。Git 不知道该留哪一份，所以会停下来请你决定。

来实际制造一次冲突。先确定你在 `main`，然后：

1. 在 `main` 上打开 `hello.txt`，把第一行改成 `Hello from main!`，存档、`git add hello.txt`、`git commit -m "Change greeting on main"`。
2. 用 `git switch feature/greeting` 切回分支，把**同一行**改成 `Hello from feature!`，存档、`git add hello.txt`、`git commit -m "Change greeting on feature"`。
3. 切回 `main` 并合并：

```bash
git switch main
git merge feature/greeting
```

你会看到：

```text
Auto-merging hello.txt
CONFLICT (content): Merge conflict in hello.txt
Automatic merge failed; fix conflicts and then commit the result.
```

打开 `hello.txt`，会看到 Git 插入的冲突标记：

```text
<<<<<<< HEAD
Hello from main!
=======
Hello from feature!
>>>>>>> feature/greeting
```

- `<<<<<<< HEAD` 到 `=======` 之间：目前分支（main）的内容。
- `=======` 到 `>>>>>>> feature/greeting` 之间：被合并进来的分支（feature）的内容。

解决的标准步骤：

1. **编辑文件**：决定最后要留什么（可以两者都留、择一、或改写成新的句子），并**删掉冲突标记**。
2. `git add hello.txt`：告诉 Git 这个文件已经处理好了。
3. `git commit`：完成合并（加上 `-m "Resolve conflict in hello.txt"` 也可以）。

例如把文件改成：

```text
Hello from main and feature!
```

完整流程：

```bash
git add hello.txt
git commit -m "Resolve conflict in hello.txt"
```

如果改到一半不确定，随时可以 `git merge --abort` 回到合并前。`git status` 在冲突期间也会提醒你哪些文件仍有冲突（列在 `Unmerged paths`）。

:::tip[💡 小技巧]
冲突不是错误，而是 Git 要求你决定「两边的修改要怎么取舍」。**遇到冲突先别慌**：先看 `git status`，用编辑器打开冲突文件，把标记与不想要的内容删掉即可。
:::

:::warning[⚠️ 常见错误]
解决完冲突却忘了删掉 `<<<<<<<`、`=======`、`>>>>>>>` 这些符号，就把文件 commit 了，程序或文件里会留下奇怪的文字。用「在文件中搜索 `<<<<<<<`」检查一次，再提交。
:::

:::example[📝 例题 1：该留哪一行？]
**题目**：合并时 `hello.txt` 出现：

```text
<<<<<<< HEAD
Hello, world!
=======
Hello, Git!
>>>>>>> feature/greeting
```

小美想采用 feature 分支的版本。她应该把文件改成什么？

**步骤**：

1. 保留 `=======` 与 `>>>>>>> feature/greeting` 之间的 `Hello, Git!`。
2. 删掉 `Hello, world!` 与三行标记。
3. 存档后 `git add hello.txt`，再 `git commit`。

**解答**：文件只留 `Hello, Git!` 这一行，然后 `git add hello.txt`、`git commit`。
:::

:::example[📝 例题 2：冲突时该做什么？]
**题目**：合并时出现 `CONFLICT (content): Merge conflict in app.py`。小华不想合并了，该输入什么让一切回到合并前？

**步骤**：

1. 合并还停在冲突中（尚未产生 merge commit）。
2. 想取消整个合并 → `git merge --abort`。

**解答**：`git merge --abort`，它会把工作区与分支指针还原到合并前的状态。
:::

:::quiz[🧠 小测 4-4]
**1. 合并冲突时的文件中，`<<<<<<< HEAD` 与 `=======` 之间是哪个分支的内容？**
- [x] 目前所在分支（HEAD）的内容
- [ ] 被合并进来的分支的内容
- [ ] 网络上的内容

> 解析：`<<<<<<<` 到 `=======` 之间是 HEAD（目前分支）的版本，`=======` 之下才是被合并分支的版本。

**2. 解决冲突并手动编辑文件之后，下一步是？**
- [x] `git add` 该文件，再 `git commit`
- [ ] 直接 `git switch`
- [ ] 输入 `git init`

> 解析：编辑完成后要 `git add` 标记冲突已解决，再 `git commit` 完成合并。

**3. 发生冲突时，Git 会怎么做？**
- [x] 停下来，把两边的内容与标记都放进文件，等用户决定
- [ ] 自动选最新的那一边，不会告知
- [ ] 删除整个项目

> 解析：Git 不会猜测你的意图，而是把冲突标记放进文件，让你自己决定保留什么。

**4. 下列哪一项「不是」解决冲突的正确作法？**
- [x] 保留 `<<<<<<<`、`=======`、`>>>>>>>` 三种标记一起提交
- [ ] 编辑文件留下正确内容后 `git add`
- [ ] 用 `git merge --abort` 放弃合并

> 解析：冲突标记必须删除，否则会留在文件里；另外两个选项都是正确处理方式。

:::

:::try[🧪 试试看]
在 `git-practice` 文件夹里完成一次完整的「分支 → 合并」：

1. `git switch -c feature/poem` 建分支，在 `hello.txt` 加一行诗，commit。
2. `git switch main`，确认 `hello.txt` 没有那行诗。
3. `git merge feature/poem`，观察是 fast-forward 还是 merge commit（用 `git log --oneline --graph` 看）。
4. 照 4-4 的步骤故意制造一次冲突，自行解决后完成合并。
5. 用 `git branch -d feature/poem` 删除已合并的分支。
:::

:::challenge[🔥 挑战题]
1. 建立两个分支 `feature/a` 与 `feature/b`，各自修改 `hello.txt` 的**不同行**。把它们都合并回 `main`，观察会不会冲突（提示：不同行时 Git 可以自动合并）。
2. 刻意修改**同一行**，再合并，体会冲突；用 `git merge --abort` 取消。
3. 用 `git log --oneline --graph --decorate --all` 画出合并后的文字历史图，试着向同学说明图中每个点与线代表什么。
:::

:::key[🔑 名词卡]
**分支（branch）**：指向某个提交的可移动指针。**HEAD**：指向目前所在分支的指针。**`git branch`**：列出、建立或删除分支。**`git switch`**：切换分支；`-c` 同时建立新分支。**`git checkout`**：旧版指令，可切分支或还原文件。**fast-forward**：当目标分支没有新提交时，直接快进指针的合并。**三方合并**：两边都有新提交时建立的合并提交。**合并提交（merge commit）**：有两个父提交的提交。**`git merge`**：把指定分支合并进目前分支。**`git merge --abort`**：取消冲突中的合并。**冲突（conflict）**：两边修改同一处，需要人工决定。**冲突标记**：`<<<<<<<`、`=======`、`>>>>>>>`。
:::

:::exam[🏆 大测：第 4 章]
**1. 下列哪一个指令会建立 `feature/x` 分支并切换过去？**
- [x] `git switch -c feature/x`
- [ ] `git branch feature/x`
- [ ] `git merge feature/x`

> 解析：`git branch` 只建立不切换；`-c` 才会建立后立刻切换。

**2. `git branch` 输出中，前面有 `*` 的分支代表什么？**
- [x] 目前所在的分支
- [ ] 已合并的分支
- [ ] 远程分支

> 解析：星号标示目前 HEAD 所在的分支。

**3. 刚用 `git switch -c demo` 建立新分支，它和原本的 `main` 有什么不同？**
- [x] 一开始完全一样，指向同一个提交
- [ ] 文件数量少一半
- [ ] 不能提交内容

> 解析：新分支的指针从原分支的目前提交开始，所以内容完全相同，之后才会各自分歧。

**4. 合并两个分支时，如果目标分支没有新提交，会得到哪一种合并？**
- [x] fast-forward
- [ ] 三方合并
- [ ] 冲突

> 解析：目标分支没有新提交时，Git 直接前移指针，称为 fast-forward。

**5. 想把分支 `feature/a` 合并进 `main`，第一步通常是？**
- [x] 先 `git switch main`
- [ ] 先 `git branch -d feature/a`
- [ ] 先 `git init`

> 解析：先站在接收修改的分支，再执行 `git merge feature/a`。

**6. merge commit 有什么特征？**
- [x] 它同时有两个父提交
- [ ] 它没有消息
- [ ] 它只能存在于远程

> 解析：合并提交汇合两条分支的历史，所以有两个父提交。

**7. 合并时看到 `CONFLICT (content)` 表示什么？**
- [x] 两个分支修改了同一处，需要人工决定
- [ ] 文件被病毒攻击
- [ ] 仓库必须整个重建

> 解析：冲突是因为 Git 无法自动判断该保留哪边的修改。

**8. 冲突标记中，`=======` 的作用是？**
- [x] 分隔目前分支与被合并分支的内容
- [ ] 表示文件结束
- [ ] 删除后面的所有内容

> 解析：`<<<<<<< HEAD` 到 `=======` 是目前分支版本；`=======` 到 `>>>>>>>` 是被合并分支版本。

**9. 解决冲突后，正确的完成顺序是？**
- [x] 编辑文件 → `git add` → `git commit`
- [ ] `git commit` → 编辑文件 → `git add`
- [ ] 直接 `git push`

> 解析：编辑并删除标记后，用 `git add` 表示已解决，再 commit 完成合并。

**10. 合并冲突到一半想放弃，应使用哪个指令？**
- [x] `git merge --abort`
- [ ] `git branch -D`
- [ ] `git revert --hard`

> 解析：`git merge --abort` 会取消合并并还原到合并前状态。

**11. 下列哪一个指令最适合查看分支的图形化历史？**
- [x] `git log --oneline --graph --all`
- [ ] `git status`
- [ ] `git add --graph`

> 解析：`--graph` 把历史画成文字图，`--all` 显示所有分支；`--oneline` 让输出更精简。
:::
