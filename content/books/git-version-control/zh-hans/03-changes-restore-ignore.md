---
title: '看差异、恢复与忽略：diff、restore 与 .gitignore'
order: 3
level: 2
minutes: 24
summary: '学会用 git diff 比对修改、用 git restore 恢复与取消暂存、用 .gitignore 排除不需要追踪的文件，并回到旧版本或撤销一次提交。'
---

:::note[📌 本章重点]
本章会练三项每天都在用的基本功：**看差异**（改了些什么？）、**恢复**（改坏了怎么办？）与**忽略文件**（哪些东西不该放进仓库？）。最后学会回到旧版本与撤销提交。这些技能让你在 Git 里可以大胆尝试，因为你随时能回头。
:::

## 3-1 看差异：git diff 与 git diff --staged

上周的你与今天的你想得不一定一样，所以 Git 会帮你「比对」。延续第 2 章的 `git-practice` 文件夹（里面有 `hello.txt`），先把内容改成这三行：

```text
Hello, Git!
This is my second change.
Line three.
```

保存后输入：

```bash
git diff
```

会看到类似：

```diff
diff --git a/hello.txt b/hello.txt
index e69de29..2b1f5c7 100644
--- a/hello.txt
+++ b/hello.txt
@@ -1 +1,3 @@
 Hello, Git!
+This is my second change.
+Line three.
```

怎么读这份差异文件：

| 符号 | 意思 |
| --- | --- |
| `--- a/hello.txt` | 修改前的版本 |
| `+++ b/hello.txt` | 修改后的版本 |
| `@@ -1 +1,3 @@` | 修改前第 1 行起 1 行，修改后第 1 行起 3 行 |
| 开头空白 | 两边都一样的内容（背景） |
| `-` 开头 | 被删除的行 |
| `+` 开头 | 新增的行 |

**`git diff` 默认只显示「还没放进暂存区」的修改。** 如果你先 `git add hello.txt`，再输入 `git diff`，会什么都看不到——因为修改已经进到暂存区了。这时要用：

```bash
git diff --staged
```

（也可以写成 `git diff --cached`，两者相同。）它显示的是「暂存区与最新提交」之间的差异，也就是你下一次 commit 将会包含的内容。

另外三个常用的用法：

- `git diff --stat`：只列出每个文件改了几个 `+`／`-` 行，不显示内容，看总览最方便。
- `git diff HEAD`：把「工作区＋暂存区」全部拿来和最新提交比较，一次看到所有尚未提交的修改。
- `git diff <commit1> <commit2>`：比较两个版本之间的不同，例如 `git diff HEAD~1 HEAD`。

:::tip[💡 小技巧]
commit 之前，先输入 `git diff --staged` 检查一次。这是很多老手都有的习惯：确认暂存区里没有不该提交的内容，再一次送出。
:::

:::warning[⚠️ 常见错误]
`git diff` 没有显示东西，不代表没有修改。可能是因为你已经 `git add` 了。请用 `git diff --staged` 确认；若两者都没有，才真的没有未提交的修改。
:::

:::example[📝 例题 1：读懂一段 diff]
**题目**：`git diff` 显示：

```diff
-price: 100
+price: 120
+note: 特价中
```

这次修改删除了哪一行？新增了哪些内容？

**步骤**：

1. 开头是 `-` 的 `price: 100` 表示被删除的行。
2. 开头是 `+` 的两行表示新增的行。
3. 把两边对照：价格从 100 改成 120，并多了一行说明。

**解答**：删除了 `price: 100`；新增了 `price: 120` 与 `note: 特价中`。
:::

:::example[📝 例题 2：该用哪一个指令？]
**题目**：小美修改了 `notes.txt`，已经执行 `git add notes.txt`。她现在想确认这次 commit 会包含什么内容，应该输入什么？

**步骤**：

1. 修改已经在暂存区，`git diff` 只显示尚未暂存的修改，所以会是空的。
2. 要看暂存区与最新提交的差异，需加 `--staged`。
3. 输入 `git diff --staged`。

**解答**：`git diff --staged`（或 `git diff --cached`）。
:::

:::quiz[🧠 小测 3-1]
**1. `git diff` 默认显示的是什么？**
- [x] 工作区里还没放进暂存区的修改
- [ ] 所有分支的完整历史
- [ ] 远程仓库的内容

> 解析：`git diff` 默认对照「工作区」与「暂存区」，只显示还没被 `git add` 的修改。

**2. 想查看已经 `git add` 的修改内容，要用哪个指令？**
- [x] `git diff --staged`
- [ ] `git diff`
- [ ] `git show`

> 解析：`git diff --staged`（同义的 `--cached`）显示暂存区与最新提交之间的差异。

**3. diff 中开头是 `+` 的行代表什么？**
- [x] 新增的行
- [ ] 被删除的行
- [ ] 没有改变的背景行

> 解析：`+` 是新增、`-` 是删除、空白开头是没有变动的背景行。

**4. `git diff --stat` 的功能是什么？**
- [x] 只列出每个文件新增与删除的行数，不显示逐行内容
- [ ] 自动 commit 所有修改
- [ ] 把文件改成只读

> 解析：`--stat` 提供精简统计，适合在提交前快速看哪些文件被改动了。

:::

## 3-2 恢复修改：git restore 与取消暂存

改坏了怎么办？Git 提供了 `git restore`。它有两种相反的用途，先分清楚：

**用途一：丢弃工作区的修改，回到最新提交的样子**（谨慎使用，改动会消失）

```bash
git restore hello.txt
```

假设你刚才把 `hello.txt` 改成了三行却还没 commit，执行这个指令之后，文件会变回上一个 commit 的内容（只有 `Hello, Git!`）。**这一步无法恢复**，因为你还没有把修改存进版本历史。

**用途二：把文件移出暂存区，但保留修改**

```bash
git restore --staged hello.txt
```

| 你想做的事 | 指令 | 修改会不会消失 |
| --- | --- | --- |
| 丢掉工作区的修改 | `git restore 文件` | 会消失 |
| 取消暂存（修改还在） | `git restore --staged 文件` | 不会，留在工作区 |
| 取消追踪已提交的文件 | `git rm --cached 文件` | 文件还在，但从 Git 移除 |

`git rm --cached hello.txt` 是把一个已经被追踪的文件从 Git 的管理范围拿掉（但文件本身会留在文件夹里）。这常用在「不小心 commit 了不该提交的文件」的情况。

旧教学里的 `git reset HEAD 文件` 也等于「取消暂存」，现在建议用 `git restore --staged 文件`，语义比较清楚。

:::tip[💡 小技巧]
删掉工作区的修改之前，先看看 `git diff`。如果你不确定该不该留，先用 `git stash`（第 7 章）把它们收起来，而不是直接 `git restore`。
:::

:::warning[⚠️ 常见错误]
`git reset --hard` 和 `git restore` 不一样：`git reset --hard` 会把工作区与暂存区都强制拉回某个提交，**没存进 commit 的修改会永久消失**。在学会它的完整用法之前，不要凭记忆输入这个指令。
:::

:::example[📝 例题 1：该选哪一个 restore？]
**题目**：小华用 `git add report.md` 暂存了修改，之后发现还想再修一段。他不想放弃刚才的修改，只想把文件移出暂存区。应该输入什么？

**步骤**：

1. 他不想失去修改 → 不能用 `git restore report.md`。
2. 修改已进到暂存区 → 需要「取消暂存」。
3. 指令是 `git restore --staged report.md`。

**解答**：`git restore --staged report.md`。执行后修改仍留在工作区，只是不在暂存区了。
:::

:::example[📝 例题 2：改坏了，能救回来吗？]
**题目**：小美把 `hello.txt` 改成一篇长文章，觉得乱七八糟，直接执行 `git restore hello.txt`。她能恢复那篇文章吗？

**步骤**：

1. 她最近一次提交的 `hello.txt` 只有一行。
2. 她从未 commit、也未 stash 过了长文章。
3. `git restore` 会把文件还原成最新提交的内容，覆盖工作区。

**解答**：不能，除非用编辑器本身的撤销（例如 VS Code 的「本地历史」）。这正是「小步骤经常 commit」重要的原因。
:::

:::quiz[🧠 小测 3-2]
**1. 想丢弃工作区对 `notes.txt` 的修改，回到最新提交的版本，应输入？**
- [x] `git restore notes.txt`
- [ ] `git restore --staged notes.txt`
- [ ] `git rm notes.txt`

> 解析：`git restore 文件` 会把工作区的文件还原成最新提交的版本；`--staged` 只是取消暂存。

**2. 想要取消 `git add`，但保留修改，正确的指令是？**
- [x] `git restore --staged 文件`
- [ ] `git restore 文件`
- [ ] `git commit 文件`

> 解析：加 `--staged` 表示只把文件移出暂存区，工作区的修改会保留。

**3. `git rm --cached secret.txt` 的作用是什么？**
- [x] 让 Git 不再追踪这个文件，但文件仍留在文件夹里
- [ ] 把文件从电脑硬盘永久删除
- [ ] 把文件上传到 GitHub

> 解析：`--cached` 是「只从版本控制中移除」的意思，文件本身不会被删除。

**4. 下列哪一个指令「会」让未提交的修改消失？**
- [x] `git restore 文件`
- [ ] `git restore --staged 文件`
- [ ] `git status`

> 解析：`git restore 文件` 会用最新提交的内容覆盖工作区，未提交的修改会消失；`--staged` 只取消暂存。

:::

## 3-3 忽略文件：.gitignore

有些文件不应该被放进版本控制。常见的有三类：

| 类型 | 例子 | 原因 |
| --- | --- | --- |
| 私人数据与密钥 | `.env`、`*.key`、`passwords.txt` | 一旦 push 就公开了 |
| 系统与编辑器产生的文件 | `.DS_Store`、`Thumbs.db`、`.vscode/` | 每台电脑不同，不是项目内容 |
| 自动产生的文件 | `dist/`、`build/`、`node_modules/`、`*.log` | 可以随时重建，不需要放进历史 |

做法是在**项目最上层**建立一个名叫 `.gitignore` 的文本文件（注意开头有一个点），把不想追踪的名称写进去，一行一个：

```gitignore
# 操作系统产生的文件
.DS_Store
Thumbs.db

# 编辑器设置
.vscode/
.idea/

# 日志文件
*.log

# 自动产生的文件夹
node_modules/
dist/

# 环境变量与密钥（绝对不能提交）
.env
*.key
```

`.gitignore` 的几个常用规则：

- `#` 开头是注释。
- `*.log` 表示项目里任何位置、任何名称的 `.log` 文件都忽略。
- `文件夹名称/` 结尾加斜线，代表忽略整个文件夹。
- `!重要.log` 开头的惊叹号表示「不要忽略」，可以从规则中开例外。
- `doc/doc1.md` 这种含斜线的写法表示相对路径。

有两个常见陷阱要留意：

1. **`.gitignore` 只对「还没被追踪」的文件有效。** 如果某个文件已经被 commit 过，之后再把它写进 `.gitignore`，Git 依然会追踪它。解法是先 `git rm --cached 文件`，把它从版本控制移除，再 commit。
2. **`.gitignore` 本身要 commit。** 它也是项目的一部分，这样别人 clone 之后也会有相同的忽略规则。

可以用 `git status --ignored` 确认哪些文件被忽略了；用 `git check-ignore -v 文件` 查出是哪一条规则忽略它。如果你想在「所有项目」都忽略某些文件（例如 `.DS_Store`），可以设置全局忽略文件：

```bash
git config --global core.excludesfile ~/.gitignore_global
```

然后把 `.DS_Store` 写进 `~/.gitignore_global`。

:::tip[💡 小技巧]
在 GitHub 建立新仓库时，可以勾选「Add a .gitignore」模板（例如 Node、Python）。它会帮你准备好该语言常用的忽略项目，之后再依需求修改。
:::

:::warning[⚠️ 常见错误]
**绝对不要把 `.env`、密钥文件、数据库密码 commit 进去。** 只要 push 到 GitHub，即使之后删除，历史记录里仍然看得到；正确处理是被泄露的密钥要立刻更换（第 9 章会详细说明）。
:::

:::example[📝 例题 1：哪些文件会被忽略？]
**题目**：项目的 `.gitignore` 内容如下：

```gitignore
*.log
temp/
!final.log
```

下列哪些文件会被忽略？`app.log`、`final.log`、`temp/data.txt`、`data.txt`

**步骤**：

1. `app.log` 符合 `*.log`，又没有例外 → 忽略。
2. `final.log` 符合 `*.log`，但有 `!final.log` 例外 → 不忽略。
3. `temp/data.txt` 在 `temp/` 文件夹里 → 忽略。
4. `data.txt` 不符合任何规则 → 不忽略。

**解答**：`app.log` 与 `temp/data.txt` 会被忽略；`final.log` 与 `data.txt` 不会。
:::

:::example[📝 例题 2：为什么忽略了还是出现？]
**题目**：小美在上周就把 `debug.log` commit 过了。今天她把 `*.log` 加进 `.gitignore`，但 `git status` 还是显示 `debug.log` 有修改。为什么？

**步骤**：

1. `.gitignore` 只会让「未追踪」的文件不出现。
2. `debug.log` 已经被追踪了，所以规则不生效。
3. 解法：先 `git rm --cached debug.log` 取消追踪，再 `git commit`。

**解答**：因为 `debug.log` 已经被追踪。要先执行 `git rm --cached debug.log` 把它移出版本控制，`.gitignore` 才会生效。
:::

:::quiz[🧠 小测 3-3]
**1. `.gitignore` 文件应该放在哪里？**
- [x] 项目的最上层文件夹
- [ ] `.git` 文件夹里面
- [ ] 桌面上，与项目无关

> 解析：`.gitignore` 放在项目根目录，它的规则会应用到整个项目（包含子文件夹）。

**2. 想忽略项目里所有的 `.log` 文件，`.gitignore` 要写什么？**
- [x] `*.log`
- [ ] `log`
- [ ] `gitignore .log`

> 解析：`*` 是通配符，`*.log` 表示所有以 `.log` 结尾的文件。

**3. 下列哪一个文件最应该放进 `.gitignore`？**
- [x] `.env`（存放 API 密钥的文件）
- [ ] 项目的 `README.md`
- [ ] 主程序的 `.py` 源代码

> 解析：`.env` 常含密码与密钥，不应进版本控制；README 与源代码则是项目内容，应该追踪。

**4. 已经被 commit 过的文件，加入 `.gitignore` 之后还会被追踪吗？**
- [x] 会，必须先用 `git rm --cached` 移除追踪
- [ ] 不会，`.gitignore` 会自动清除它的记录
- [ ] 会自动变成只读

> 解析：`.gitignore` 只影响尚未追踪的文件；已追踪的文件要先 `git rm --cached` 再提交。

:::

## 3-4 回到过去：查看旧版本与撤销提交

Git 的历史记录让你能够「时间旅行」。三个最常用、也最安全的操作如下。

**一、查看某个提交的内容**

```bash
git log --oneline
git show 8f3c2a1
```

`git show` 会显示那个 commit 的信息、作者、时间与逐行差异。只想看当时某个文件的样子：

```bash
git show 8f3c2a1:hello.txt
```

**二、把某个文件恢复成旧版本的内容**

```bash
git restore --source=8f3c2a1 -- hello.txt
git status
git commit -m "Restore hello.txt to earlier version"
```

`--source=` 后面接的是想取回的提交 hash；`--` 后面的文件是目标。这只会改变工作区的那个文件，其他文件不受影响；要记得再 commit，这个变更才会存进历史。

**三、撤销某一次提交：git revert**

```bash
git revert 8f3c2a1
```

`git revert` 会建立一个**新的提交**，内容是「把指定 commit 的修改反向抵消」。例如你 commit 了一笔错误的设置，`git revert` 之后就会多一个「还原该设置」的提交。Git 会打开编辑器请你确认信息，你可以在确认后保存离开（或加上 `--no-edit` 直接使用默认信息）。

为什么不直接删掉那个 commit？因为如果那个 commit 已经 push 到 GitHub、别人已经抓下来了，改写历史会让大家的分支混乱。`git revert` 的优点是**不改历史**，只是再加上一笔新的修改，非常安全。若 commit 还没推出去、也确定没有别人拿到，则可以用 `git reset --soft HEAD~1` 把最后一次提交退回暂存区，再重新做一次（第 7 章会更详细）。

:::tip[💡 小技巧]
`HEAD~1` 的意思要看清楚：`HEAD` 是现在的位置，`~1` 是「往前一个提交」。所以 `HEAD~1` 是倒数第二个、`HEAD~2` 是再往前一个。任何地方看到 `<hash>`，都可以用 `HEAD`、`HEAD~1` 代替，不需要背长串的 hash。
:::

:::warning[⚠️ 常见错误]
`git revert` 是在做「反向提交」，不是把文件删掉。而且一次只能撤销「指定提交的修改」。若你想撤销的是「某个文件在好久以前的样子」，请用 `git restore --source=<hash> -- <file>`，而不是 revert。
:::

:::example[📝 例题 1：看旧版本]
**题目**：小华想知道两天前的 `hello.txt` 写了什么。他知道那次提交的 hash 是 `a1b2c3d`。应该输入什么指令？

**步骤**：

1. 不可以直接 `git show a1b2c3d:hello.txt` 吗？可以，这会印出当时的内容。
2. 他只想看内容，不想改动文件 → 用 `git show a1b2c3d:hello.txt`。
3. 如果想真的取回旧版本，才用 `git restore --source=a1b2c3d -- hello.txt`。

**解答**：`git show a1b2c3d:hello.txt`。
:::

:::example[📝 例题 2：撤销一次提交]
**题目**：小美已经把一笔叫做「add debug print」的提交 push 到 GitHub，之后想移除那段调试输出。应该使用 `git reset` 还是 `git revert`？

**步骤**：

1. 那个提交已经 push 到远程，别人可能已经 pull 过去了。
2. `git reset` 会改写历史，造成其他协作者的困扰。
3. `git revert` 会建立新的提交来抵消，不改动历史。

**解答**：使用 `git revert <该提交的 hash>`。
:::

:::quiz[🧠 小测 3-4]
**1. 想查看提交 `a1b2c3d` 当时的 `hello.txt` 内容，哪个指令正确？**
- [x] `git show a1b2c3d:hello.txt`
- [ ] `git diff hello.txt`
- [ ] `git log hello.txt`

> 解析：`git show <hash>:<文件>` 会印出那一次提交时文件的样子。

**2. `git revert` 实际做了什么？**
- [x] 建立一个新的提交，把指定提交的修改反向抵消
- [ ] 把所有后来的提交都删除
- [ ] 把文件从电脑删除

> 解析：revert 是「反向再提交一次」，不会改写已经存在的历史。

**3. `HEAD~1` 代表什么？**
- [x] 目前位置往前一个提交
- [ ] 下一个分支
- [ ] 远程仓库

> 解析：`HEAD` 是目前所在，`~1` 表示往前数一个提交（父提交）。

**4. 想把 `hello.txt` 恢复成两个提交前的内容，哪个指令正确？**
- [x] `git restore --source=HEAD~2 -- hello.txt`
- [ ] `git revert hello.txt`
- [ ] `git commit --source=HEAD~2`

> 解析：`git restore --source=<提交> -- <文件>` 会从指定的提交取出文件内容；还需要 commit 才会存入历史。

:::

:::try[🧪 试试看]
在 `git-practice` 文件夹里练习：

1. 修改 `hello.txt` 并保存，输入 `git diff` 观察差异。
2. 输入 `git add hello.txt`，再输入 `git diff`（会是空的），接着输入 `git diff --staged` 看差异。
3. 输入 `git restore --staged hello.txt` 取消暂存，再输入 `git status` 确认。
4. 新增 `.gitignore`，写入 `*.log`，建立 `debug.log`，用 `git status` 确认 `debug.log` 没有出现。
5. 输入 `git log --oneline`，挑一个较早的 commit，用 `git show <hash>:hello.txt` 看它当时的内容。
:::

:::challenge[🔥 挑战题]
1. 在 `git-practice` 里故意把 `hello.txt` 改成 `Hello, Mars!`，commit 一次，再用 `git revert` 撤销它；最后用 `git log --oneline` 查看历史，数数看现在有几个提交。
2. 建立一个 `notes/` 文件夹并放入 `a.txt`，让 `.gitignore` 忽略 `notes/`。用 `git status` 确认，再用 `git status --ignored` 看它被列在哪里。
3. 想一想：如果你的 `.gitignore` 写了 `*.log`，但你想追踪一个叫 `keep.log` 的文件，应该加哪一行？（提示：惊叹号。）
:::

:::key[🔑 名词卡]
**`git diff`**：显示工作区与暂存区的差异。**`git diff --staged`**：显示暂存区与最新提交的差异。**`git diff --stat`**：只显示每个文件的变更行数统计。**`git restore`**：把工作区的文件还原成最新提交的内容。**`git restore --staged`**：取消暂存（保留修改）。**`git rm --cached`**：停止追踪文件（文件保留在工作区）。**`.gitignore`**：列出不想被 Git 追踪的文件名样式。**`git status --ignored`**：显示被忽略的文件。**`git check-ignore -v`**：查询是哪一条规则忽略了文件。**`git show <hash>`**：显示某个提交的内容。**`git revert`**：建立新提交来抵消某次提交的修改。**`HEAD~1`**：目前位置的前一个提交。
:::

:::exam[🏆 大测：第 3 章]
**1. 你修改了文件但还没 `git add`，想看改了什么，应输入？**
- [x] `git diff`
- [ ] `git log`
- [ ] `git init`

> 解析：`git diff` 显示工作区中尚未暂存的修改。

**2. 执行 `git add` 后，`git diff` 为什么可能是空的？**
- [x] 因为 `git diff` 默认只显示尚未暂存的修改
- [ ] 因为修改被永久删除了
- [ ] 因为电脑坏了

> 解析：修改已进暂存区，要用 `git diff --staged` 才看得到。

**3. 要「丢弃」工作区对 `a.txt` 的修改，应使用？**
- [x] `git restore a.txt`
- [ ] `git restore --staged a.txt`
- [ ] `git status a.txt`

> 解析：没加 `--staged` 的 `git restore` 会用最新提交的内容覆盖工作区文件。

**4. 想把 `a.txt` 从暂存区拿出来（但保留修改），正确的做法是？**
- [x] `git restore --staged a.txt`
- [ ] `git restore a.txt`
- [ ] `git rm a.txt`

> 解析：`--staged` 只取消暂存，修改会回到工作区；`git rm a.txt` 则是删除文件并列入暂存。

**5. 下列哪一项应该写进 `.gitignore`？**
- [x] `*.log` 与 `.env`
- [ ] `README.md`
- [ ] 项目的源代码

> 解析：日志文件可以重建、`.env` 含机密信息，都不该提交；README 与源代码是项目的一部分。

**6. `.gitignore` 中的 `!important.log` 代表什么？**
- [x] 不要忽略 `important.log`
- [ ] 只忽略 `important.log`
- [ ] 把 `important.log` 删除

> 解析：惊叹号是「例外」规则，用来把某个文件从先前的忽略规则中排除。

**7. 某文件已 commit 过，之后想让 `.gitignore` 生效，必须先做什么？**
- [x] `git rm --cached <文件>` 取消追踪
- [ ] 重新开机
- [ ] 把文件改成只读

> 解析：`.gitignore` 只处理尚未追踪的文件，所以要先 `git rm --cached` 让它变回未追踪。

**8. 要查看某个提交时某文件内容，正确指令是？**
- [x] `git show <hash>:<文件>`
- [ ] `git log <文件>`
- [ ] `git status <文件>`

> 解析：`git show <hash>:<文件>` 会印出那个版本中该文件的内容。

**9. 已 push 到远程的提交，想撤销它的修改，最安全的做法是？**
- [x] `git revert <hash>`
- [ ] 把 `.git` 文件夹删掉
- [ ] 强制 push 一个空的提交

> 解析：`git revert` 以新的提交抵消旧修改，不改写已公开的历史，适合已推送的提交。

**10. `git reset --hard` 最大的风险是什么？**
- [x] 未提交的修改会被强制丢弃且无法从历史取回
- [ ] 会把项目上传到互联网
- [ ] 会自动安装 Git

> 解析：`--hard` 会一次重置暂存区与工作区，没有 commit 的修改就会丢失。

**11. 想比对两个提交之间差异，指令写法为何？**
- [x] `git diff <第一个 hash> <第二个 hash>`
- [ ] `git diff --staged`
- [ ] `git show --stat`

> 解析：`git diff A B` 会列出 A 与 B 两个版本之间的差异。
:::
