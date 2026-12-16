---
title: '第一个 Git 项目：init、status、add 与 commit'
order: 2
level: 2
minutes: 24
summary: '在终端里建立练习文件夹，认识工作区、暂存区与仓库，完成 git init、git status、git add、git commit，并用 git log 查看你自己的第一个提交。'
---

:::note[📌 本章重点]
上一章把工具准备好了。这一章要在终端里建立一个练习文件夹，实际做出你的第一个 Git 仓库：先 `git init`，再 `git add`，最后 `git commit`。学完这章，你就能用版本控制保存任何文本文件的修改。
:::

## 2-1 准备项目文件夹：用终端移动与建立文件夹

使用 Git 之前，先要会用终端在文件夹之间移动。你只需要四个指令：

| 目的 | macOS／Linux | Windows（PowerShell） |
| --- | --- | --- |
| 显示目前位置 | `pwd` | `pwd` |
| 列出目前文件夹的内容 | `ls` | `ls`（或 `dir`） |
| 进入某个文件夹 | `cd 文件夹名称` | `cd 文件夹名称` |
| 回到上一层 | `cd ..` | `cd ..` |

另外还有几个常用的指令：`cd ~` 回到主目录；`cd -` 回到刚刚所在的文件夹（PowerShell 要用 `cd -` 也可以）；`mkdir 名称` 建立新文件夹。

现在照着做，建立一个专门用来练习的文件夹：

```bash
cd ~
mkdir git-practice
cd git-practice
pwd
```

第一个 `cd ~` 先回到主目录，接着建立 `git-practice` 并进入。`pwd` 的输出应该会像这样：

```text
C:\Users\alan\git-practice
```

（在 macOS 上会是 `/Users/alan/git-practice`，Linux 上会是 `/home/alan/git-practice`。）

**路径**就是文件或文件夹的位置。有两种写法：

- **绝对路径**：从磁盘最上层写起，例如 `C:\Users\alan\git-practice` 或 `/Users/alan/git-practice`。
- **相对路径**：从目前位置写起，例如 `..` 代表上一层、`. ` 代表目前这一层、`docs/report.md` 代表目前位置下的 `docs` 文件夹里的文件。

如果路径或文件名包含**空格**，要用引号包起来，例如 `cd "My Documents"`。这是很常见的错误来源：没有加引号时，终端会把空格当成「下一个参数」的开始。

接着，在这个文件夹里建立一个文本文件 `hello.txt`。最简单的方式是用你熟悉的编辑器：Windows 可以用记事本，macOS 可以用「文本编辑」，或安装 VS Code 后输入 `code .` 用图形界面建立文件。内容先写这一行：

```text
Hello, Git!
```

存档时若可以选择编码，请选 **UTF-8**，避免中文变成乱码。

:::tip[💡 小技巧]
在终端输入 `code .`（先安装 VS Code），会用 VS Code 打开目前文件夹。VS Code 侧边栏的「源代码管理」图标会显示 Git 状态，后面章节会介绍它对应到哪些指令。
:::

:::warning[⚠️ 常见错误]
`mkdir` 与 `cd` 中间必须有一个空格。打成 `cdgit-practice` 会被当成一个不存在的指令。另外，文件名与文件夹名称的英文大小写在 macOS 与 Windows 通常不分、在 Linux 会分，建议一律使用小写英文与连字符（如 `my-notes`）。
:::

:::example[📝 例题 1：我现在在哪里？]
**题目**：小明在终端依次输入以下指令，最后一行 `pwd` 会显示什么？

```bash
cd ~
mkdir practice
cd practice
mkdir notes
cd notes
cd ..
pwd
```

**步骤**：

1. `cd ~` → 回到主目录（假设是 `/Users/ming`）。
2. `mkdir practice`、`cd practice` → 进入 `/Users/ming/practice`。
3. `mkdir notes`、`cd notes` → 在 `/Users/ming/practice/notes`。
4. `cd ..` → 回到上一层，也就是 `/Users/ming/practice`。
5. 所以 `pwd` 显示的是 `practice` 这一层。

**解答**：`/Users/ming/practice`（Windows 上则是 `C:\Users\ming\practice`）。
:::

:::example[📝 例题 2：路径有空格的困扰]
**题目**：小美想把文件从 `C:\Users\mei\My Notes` 移动到项目里，但输入 `cd C:\Users\mei\My Notes` 时出现错误。为什么？

**步骤**：

1. 路径中有一个空格，终端会把 `Notes` 当成另一个独立参数。
2. 要让终端知道整个是同一段路径，需要用引号包起来。
3. 改成 `cd "C:\Users\mei\My Notes"` 即可。

**解答**：路径含有空格，要用双引号包起来。建议之后建立练习文件夹时避免使用空格。
:::

:::quiz[🧠 小测 2-1]
**1. 下列哪一个指令可以在目前位置建立新文件夹 `git-practice`？**
- [x] `mkdir git-practice`
- [ ] `cd git-practice`
- [ ] `pwd git-practice`

> 解析：`mkdir` 是 make directory 的缩写，用来建立文件夹；`cd` 是进入文件夹，`pwd` 是显示位置。

**2. `cd ..` 的作用是什么？**
- [x] 回到上一层文件夹
- [ ] 回到主目录
- [ ] 删除目前文件夹

> 解析：`..` 代表上一层，所以 `cd ..` 会往上移动一层；主目录的简写是 `~`。

**3. 若文件夹名称是 `My Documents`，要怎么进入它？**
- [x] `cd "My Documents"`
- [ ] `cd My Documents`
- [ ] `cd My( Documents )`

> 解析：名称含有空格时要用引号包住，否则终端会把它拆成两个参数。

**4. 要查看目前所在位置，应该输入？**
- [x] `pwd`
- [ ] `ls`
- [ ] `mkdir`

> 解析：`pwd` 会显示目前的完整路径；`ls` 只列出文件夹内容。

:::

## 2-2 Git 的三个区域：工作区、暂存区、仓库

Git 的操作都绕着三个地方进行：

```text
   ┌──────────┐  git add   ┌──────────┐  git commit  ┌──────────┐
   │ 工作区    │ ─────────▶ │ 暂存区    │ ───────────▶ │ 仓库      │
   │ 你改的文件 │            │ staging  │              │ .git 里的  │
   │          │ ◀───────── │ area     │              │ 历史记录   │
   └──────────┘ git restore └──────────┘              └──────────┘
```

- **工作区（working directory）**：你在文件夹里看到、正在编辑的文件。
- **暂存区（staging area，也称 index）**：已经决定「要放进下一次 commit」的内容，是一个「准备送出的清单」。
- **仓库（repository）**：已经保存的历史，放在隐藏文件夹 `.git` 里。

为什么要多一个「暂存区」？因为现实中的修改常常不只一件事。你可以今天改了三分之一的报告，只想把「修改标题」这部分先提交，剩下的继续改：只要把要的文件 `git add` 进暂存区，其他的留在工作区，就可以组成一个干净、说得清楚的 commit。

文件在 Git 眼里有四种状态：

| 状态 | 意思 | 如何判断 |
| --- | --- | --- |
| 未跟踪（untracked） | 新文件，Git 还没开始管它 | `git status` 显示 `Untracked files` |
| 已修改（modified） | 已跟踪的文件被改了，还没放进暂存区 | `git status` 显示 `Changes not staged` |
| 已暂存（staged） | 修改已放进暂存区，准备 commit | `git status` 显示 `Changes to be committed` |
| 未修改（unmodified） | 和最新 commit 一样 | `git status` 说 `working tree clean` |

可以这样记：**新、改、备、好**——新文件是 untracked；改过是 modified；放进暂存区是 staged；和最新版相同就是 clean。

:::tip[💡 小技巧]
`git status` 是 Git 的「仪表盘」，不知道现在该做什么时，先打 `git status`，它常会直接告诉你下一步（例如它会建议 `git add` 或 `git restore`）。
:::

:::warning[⚠️ 常见错误]
很多人一改完文件就直接 `git commit`，结果出现「nothing to commit」或被提交的内容和想象不同。**commit 只会送出暂存区里的内容**，所以要变成「改文件 → `git add` → `git commit`」的习惯。
:::

:::example[📝 例题 1：这是哪一种状态？]
**题目**：小华在项目里新增了一个 `todo.txt`，还没输入任何 Git 指令。它属于哪一种状态？

**步骤**：

1. 这个文件是全新建立的，Git 还没有记录过它。
2. 尚未 `git add`，所以不在暂存区。
3. `git status` 会把它列在 `Untracked files` 底下。

**解答**：未跟踪（untracked）。
:::

:::example[📝 例题 2：只提交一部分？]
**题目**：小美今天改了 `index.html` 与 `notes.txt`，但她只想先提交 `index.html` 的修改，`notes.txt` 留到明天。她应该怎么做？

**步骤**：

1. 用 `git add index.html` 只把 index.html 放进暂存区。
2. `notes.txt` 仍留在工作区（modified），不会被这次 commit 带进去。
3. 执行 `git commit -m "..."`，就只有 `index.html` 被留下记录。

**解答**：只 `git add index.html`，再 `git commit`；不要使用 `git add .`，否则两个文件都会被放进暂存区。
:::

:::quiz[🧠 小测 2-2]
**1. 虚线图中，修改的内容要先经过哪个指令才会进入暂存区？**
- [x] `git add`
- [ ] `git commit`
- [ ] `git init`

> 解析：`git add` 把工作区的修改放进暂存区；`git commit` 则是把暂存区的内容存进仓库。

**2. 「暂存区（staging area）」的主要用途是什么？**
- [x] 挑选接下来要一起提交的修改
- [ ] 永久备份电脑里的所有文件
- [ ] 把文件上传到网络

> 解析：暂存区让你决定「这次 commit 要包含哪些修改」，可以做到只提交一部分。

**3. 已经 `git add` 但还没 commit 的修改，`git status` 会显示在哪一类？**
- [x] Changes to be committed
- [ ] Untracked files
- [ ] Nothing to commit

> 解析：已暂存的修改会列在 `Changes to be committed`；尚在工作区的是 `Changes not staged`。

**4. 已跟踪的文件被修改、但还没加进暂存区，是什么状态？**
- [x] modified
- [ ] untracked
- [ ] unmodified

> 解析：这是 `modified` 状态：Git 知道这个文件，但修改尚未被暂存。

:::

## 2-3 git init 与 git status

确认你在练习文件夹（`pwd` 显示结尾是 `git-practice`）之后，输入：

```bash
git init
```

终端会显示类似：

```text
Initialized empty Git repository in /Users/alan/git-practice/.git/
```

这一行表示 Git 已经在目前文件夹建立了一个**仓库**。它其实是在里面多了一个隐藏的 `.git` 文件夹，所有版本历史都放在里面。可以用 `ls -a`（macOS／Linux）或 `dir /a`（Windows 命令提示符）看到 `.git` 这个名称。

**注意：不要手动修改 `.git` 文件夹里的东西。** 那里是 Git 的「心脏」；删除它，就会失去这个项目全部的版本历史。

接下来看状态：

```bash
git status
```

因为刚刚建立了 `hello.txt` 文件，输出会像这样：

```text
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        hello.txt

nothing added to commit but untracked files present
```

逐行解读：

- `On branch main`：目前在 `main` 分支上。
- `No commits yet`：这个仓库还没有任何 commit。
- `Untracked files`：`hello.txt` 还没被 Git 跟踪。
- 最后一行：目前暂存区没有东西，但有未跟踪的文件。

如果你在错误的位置执行了 `git init`（例如不小心在主目录），怎么办？只要删掉那个文件夹里的 `.git` 即可（Windows 用 `dir /a` 确认、macOS／Linux 用 `ls -a`）。不过删除指令 `rm -rf .git` 很危险，一定要先用 `pwd` 确认自己就在那个文件夹里。

:::tip[💡 小技巧]
`git init` 只需要在每个项目做一次。如果你想把项目里原本就有的文件交给 Git 管理（例如已经写好的报告文件夹），一样是在那个文件夹执行 `git init`，然后 `git add` 全部文件，再 commit 一次。
:::

:::warning[⚠️ 常见错误]
**不要在桌面、主目录、磁盘根目录（`C:\`、`/`）执行 `git init`。** 这会让整个主目录的所有文件都被同一个 Git 仓库管理，又慢又乱。请养成「先 `pwd` 或 `cd` 到项目文件夹，再 `git init`」的习惯。
:::

:::example[📝 例题 1：读懂 git status 的输出]
**题目**：大华执行 `git status` 后看到：

```text
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
        modified:   report.md
```

请说明这代表什么意思。

**步骤**：

1. `On branch main` → 目前在 main 分支。
2. `Changes to be committed` → 有修改已放进暂存区。
3. `modified: report.md` → 被暂存的文件是 `report.md`，状态是「修改」。

**解答**：`report.md` 的修改已被 `git add` 放进暂存区，正准备送进下一次 commit。
:::

:::example[📝 例题 2：是不是仓库？]
**题目**：小美在某个文件夹输入 `git status`，却看到「fatal: not a git repository (or any of the parent directories): .git」。原因可能是什么？

**步骤**：

1. 错误消息说「不是一个 Git 仓库」。
2. 常见原因：这个文件夹没有执行过 `git init`，或者目前位置在仓库的上一层或外面。
3. 解法：用 `pwd` 确认位置，切换到项目文件夹；若是新项目，先执行 `git init`。

**解答**：目前文件夹（以及它的上层）没有 `.git` 仓库。请 `cd` 到项目文件夹，或先执行 `git init`。
:::

:::quiz[🧠 小测 2-3]
**1. `git init` 实际上做了什么？**
- [x] 在目前文件夹建立 `.git` 隐藏文件夹，开始管理版本历史
- [ ] 把所有文件上传到 GitHub
- [ ] 删除文件夹里的所有文件

> 解析：`git init` 只在目前文件夹建立仓库的数据结构（`.git` 文件夹），并不会上传或删除文件。

**2. 执行 `git init` 之后，`hello.txt` 的状态是？**
- [x] Untracked（未跟踪）
- [ ] staged（已暂存）
- [ ] clean（已提交）

> 解析：新建立文件还没被 `git add`，所以是未跟踪状态，会列在 `Untracked files`。

**3. 看到「fatal: not a git repository」，最常见的原因是？**
- [x] 目前位置不在任何 Git 仓库里
- [ ] 电脑没有安装终端
- [ ] 网络断线

> 解析：这表示目前文件夹与上层都没有 `.git`；请确认位置或执行 `git init`。

**4. 下列哪个做法「不建议」？**
- [x] 在主目录（`~`）执行 `git init`
- [ ] 在项目文件夹执行 `git init`
- [ ] 用 `pwd` 确认位置后再 `git init`

> 解析：在主目录初始化会把整个主目录都纳入版本控制，运作混乱又缓慢；只在项目文件夹内执行。

:::

## 2-4 git add 与第一个 commit

现在让 Git 开始跟踪 `hello.txt`，并做出第一个提交：

```bash
git add hello.txt
git status
```

`git status` 会显示：

```text
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   hello.txt
```

`hello.txt` 已经在暂存区了。接着：

```bash
git commit -m "Add first hello file"
```

你会看到类似下面的输出：

```text
[main (root-commit) 8f3c2a1] Add first hello file
 1 file changed, 1 insertion(+)
 create mode 100644 hello.txt
```

拆开看：

- `[main (root-commit) 8f3c2a1]`：分支是 `main`、这是第一个提交（root-commit）、提交的短 hash 是 `8f3c2a1`。
- `Add first hello file`：我们在 `-m` 后面写的消息。
- `1 file changed, 1 insertion(+)`：这次提交包含 1 个文件，新增 1 行。
- `create mode 100644 hello.txt`：建立了一个文件。

**commit 消息怎么写？** 它是给「未来的自己与队友」看的，可以用三句口诀：

1. **用祈使句**：像是「加了什么／改了什么」，例如 `Add README file`、`Fix login bug`。
2. **一行说清楚**：50 个字符内，重点放在动词开头。
3. **说明原因更好**：在标题下方空一行，可以补上「为什么」，例如：

```text
Fix typo in chapter title

The title said “Git 入门” but should be “版本控制与 Git”.
```

避免写「update」、「改一下」、「asdf」这类看不出内容的消息。

要查看刚刚留下的历史：

```bash
git log
```

会显示 commit hash、作者、日期与消息。若想一眼看完整历史，用 `--oneline`：

```bash
git log --oneline
```

```text
8f3c2a1 (HEAD -> main) Add first hello file
```

其中 `HEAD -> main` 表示目前的位置（HEAD）在 `main` 分支的最新提交上。想看某一个 commit 到底改了什么，用 `git show`：

```bash
git show 8f3c2a1
```

`git add` 也可以一次加入多个文件，例如 `git add hello.txt README.md`。`git add .` 会加入「目前文件夹及其子文件夹」里所有文件（包含新文件）。这个指令很方便，但要先看过 `git status`，确定没有把不该提交的文件（例如含有密码的配置文件）放进去。

:::tip[💡 小技巧]
commit 的 hash（像 `8f3c2a1`）只要前 7 码通常就有效，不需要输入完整的一长串。本书示范出现的 hash 都是示意，实际值会和你的不同。
:::

:::warning[⚠️ 常见错误]
在 Windows 的旧版命令提示符中执行 `git commit -m "中文消息"` 若出现乱码，请改用 Windows 终端（PowerShell）或把终端编码设为 UTF-8。另外，`git commit` 没有加 `-m` 时会打开编辑器让你输入消息；若不知道怎么操作编辑器，就先加上 `-m`。
:::

:::example[📝 例题 1：解读 commit 的输出]
**题目**：小华执行 commit 后看到：

```text
[main 1b2c3d4] Add chapter one notes
 2 files changed, 15 insertions(+), 3 deletions(-)
```

请问这次提交了几个文件？代表什么？

**步骤**：

1. `[main 1b2c3d4]` 是分支与短 hash。
2. `Add chapter one notes` 是 commit 消息。
3. `2 files changed` 表示 2 个文件有变更；`15 insertions(+), 3 deletions(-)` 表示总共新增 15 行、删除 3 行。

**解答**：提交了 2 个文件，合计新增 15 行、删除 3 行。
:::

:::example[📝 例题 2：哪个 commit 消息比较好？]
**题目**：以下四个消息，哪一个最能说明修改内容？

- A. `update`
- B. `Fix typo in README title`
- C. `修改`
- D. `一些东西`

**步骤**：

1. 好的消息要能让没看过代码的人知道发生什么事。
2. A、C、D 都看不出改了什么。
3. B 用祈使句开头，说明了改了哪个文件的什么地方。

**解答**：B。它明确指出「修正 README 标题的错字」。
:::

:::quiz[🧠 小测 2-4]
**1. 把 `hello.txt` 放进暂存区的指令是？**
- [x] `git add hello.txt`
- [ ] `git commit hello.txt`
- [ ] `git status hello.txt`

> 解析：`git add` 把文件的修改或新文件放进暂存区；`git commit` 是之后才执行的动作。

**2. 执行 `git commit -m "Add first hello file"` 的作用是？**
- [x] 把暂存区的内容存成一个新的提交，消息是 Add first hello file
- [ ] 把文件传到 GitHub
- [ ] 删除之前的提交

> 解析：`-m` 后面接的就是 commit 消息；commit 会把暂存区内容写入本机的仓库。

**3. 下列哪一个 commit 消息最令人一看就懂？**
- [x] `Fix typo in chapter 1 title`
- [ ] `update`
- [ ] `更改`

> 解析：好的 commit 消息用动词开头、说明改了什么；模糊的 update 或「更改」没说重点。

**4. `git log --oneline` 的输出会有什么？**
- [x] 每个 commit 一行，包含短 hash 和消息
- [ ] 所有文件的内容
- [ ] 网站的搜索结果

> 解析：`--oneline` 把每个 commit 精简成一行（hash 与消息），适合快速看历史。

:::

:::try[🧪 试试看]
在练习文件夹里完成以下步骤：

1. 用编辑器把 `hello.txt` 的内容改成 `Hello, Git again!`，存档。
2. 输入 `git status`，观察它显示 `modified: hello.txt`。
3. 输入 `git add hello.txt`，再输入 `git commit -m "Update greeting message"`。
4. 输入 `git log --oneline`，确认现在有两个 commit。
5. 再用 `git status` 确认显示 `nothing to commit, working tree clean`。
:::

:::challenge[🔥 挑战题]
1. 在 `git-practice` 里再建立两个文件 `notes.txt` 与 `todo.txt`，先用 `git add notes.txt` 只暂存一个，再用 `git status` 观察两个文件的状态有何不同。
2. 写一个 commit 消息，包含标题与「为什么」的说明（两行之间空一行），然后用 `git log` 查看它显示的样子。
3. 想一想：如果 `git add .` 不小心把一个含有个人数据的文件放进了暂存区，但还没 commit，要用什么指令把它移出暂存区？（第 3 章会学到。）
:::

:::key[🔑 名词卡]
**工作区（working directory）**：你正在编辑的文件所在的地方。**暂存区（staging area）**：准备好要放入下一次 commit 的清单。**仓库（repository）**：储存提交历史的地方，位于隐藏的 `.git` 文件夹。**`git init`**：在目前文件夹建立仓库。**`git status`**：显示工作区与暂存区的状态。**`git add`**：把修改放进暂存区。**`git commit`**：把暂存区的内容存成一次提交。**commit 消息**：这是一次提交的说明文字。**root-commit**：仓库的第一个提交。**hash**：提交的唯一识别码，前几码就足够辨认。**`git log`**：列出提交历史。**`git show`**：显示某个提交的详细内容。**`HEAD`**：目前所在的位置。
:::

:::exam[🏆 大测：第 2 章]
**1. 在项目文件夹中执行 `git init` 后，会多出什么？**
- [x] 一个隐藏的 `.git` 文件夹
- [ ] 一个 `README.md` 文件
- [ ] 一个 GitHub 账号

> 解析：`git init` 会建立 `.git` 文件夹，所有版本历史都存在里面。

**2. 想把 `report.md` 的修改放进暂存区，应输入哪一个指令？**
- [x] `git add report.md`
- [ ] `git commit report.md`
- [ ] `git log report.md`

> 解析：`git add` 负责把修改放进暂存区；`git commit` 之后才把暂存区存成提交。

**3. 新增但从未 `git add` 过的文件，在 `git status` 中显示为？**
- [x] Untracked files
- [ ] Changes to be committed
- [ ] nothing to commit

> 解析：未跟踪的文件会列在 `Untracked files` 底下。

**4. 下列哪一组顺序是建立一个提交的正确流程？**
- [x] `git init` → `git add` → `git commit`
- [ ] `git commit` → `git init` → `git add`
- [ ] `git push` → `git commit` → `git add`

> 解析：先建立仓库，再把内容放进暂存区，最后才提交；`git push` 是上传到远程，之后才学。

**5. commit 消息的最佳写法原则是？**
- [x] 用祈使句简洁说明改了什么，必要时再补上原因
- [ ] 越短越好，写一个字就可以
- [ ] 写上今天的日期就好

> 解析：祈使句、简洁、说清楚是 commit 消息的三个原则；日期 Git 会自动记录。

**6. 执行 `git commit` 时若只写 `git commit`（没有 `-m`）会怎样？**
- [x] 会打开编辑器让你输入 commit 消息
- [ ] 会自动删掉未保存的文件
- [ ] 会直接上传到 GitHub

> 解析：没有 `-m` 时 Git 会打开编辑器请你输入消息；不熟悉编辑器就先使用 `-m`。

**7. `git log --oneline` 最适合用来做什么？**
- [x] 快速看一下整个提交历史
- [ ] 编辑文件内容
- [ ] 安装 Git

> 解析：`--oneline` 把每次 commit 压缩成一行，方便快速总览历史。

**8. 在错误的位置（例如主目录）执行了 `git init`，要如何取消？**
- [x] 确认位置后，删除该文件夹里的 `.git` 文件夹
- [ ] 重新开机
- [ ] 执行 `git commit`

> 解析：`.git` 文件夹就是仓库本身；移除它就能取消这个仓库（但要先用 `pwd` 确认位置，避免删错）。

**9. 关于暂存区的叙述，下列哪项正确？**
- [x] 可以只把部分文件的修改放进暂存区，决定这次 commit 包含哪些变更
- [ ] 暂存区会自动把文件上传到 GitHub
- [ ] 暂存区里的文件会被永久删除

> 解析：暂存区让你可以挑选这次要提交的修改，是 Git 的重要设计。

**10. 刚建立好的新仓库，第一次 commit 的输出中会出现什么字样？**
- [x] `root-commit`
- [ ] `merge conflict`
- [ ] `remote origin`

> 解析：第一个 commit 没有父层，所以 Git 标示为 `(root-commit)`。

**11. 执行 `git status` 显示 `nothing to commit, working tree clean` 代表？**
- [x] 工作区与最新提交完全一致，没有待提交的修改
- [ ] 仓库被删除了
- [ ] 文件全部遗失

> 解析：`working tree clean` 表示目前没有任何未记录的修改，这是正常且安心的状态。
:::
