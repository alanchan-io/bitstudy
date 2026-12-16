---
title: '连上 GitHub：远程仓库的 push、pull 与 clone'
order: 5
level: 2
minutes: 25
summary: '理解本机与远程仓库、origin 与跟踪分支；建立 GitHub 仓库并设置 SSH，用 git push 上传，用 clone、fetch、pull 下载与更新。'
---

:::note[📌 本章重点]
前面的章节都在自己的电脑上操作。现在要把项目放到 GitHub，让它成为“远程仓库”：换一台电脑、和别人合作、甚至公开分享都不成问题。本章会学会 `git remote`、`git push`、`git clone`、`git fetch` 与 `git pull`，也会设置 GitHub 的登录方式。
:::

## 5-1 远程仓库与 origin

到目前为止，所有 commit 都只存在你电脑里的 `.git` 文件夹。**远程仓库（remote repository）** 是放在另一台电脑（例如 GitHub 的服务器）上的同一个仓库，两边可以互相同步。

```text
   你的电脑                         GitHub
 ┌──────────────────┐          ┌──────────────────┐
 │ 本地仓库         │  push →  │ 远端仓库(origin) │
 │ (你的 commits)   │ ← pull   │ (大家的 commits) │
 └──────────────────┘          └──────────────────┘
```

**`origin`** 是 Git 给“远程仓库的位置”取的默认名字。它不是特殊功能，只是一个别名——就像朋友的本名很长，你给他取了个“阿明”。你也可以把 `origin` 改成别的，但大家都习惯用 `origin`。

常用指令：

| 指令 | 作用 |
| --- | --- |
| `git remote -v` | 列出远程仓库的名称与网址 |
| `git remote add origin <网址>` | 新增一个远程位置，叫做 origin |
| `git remote remove origin` | 移除远程连接（不会删掉 GitHub 上的东西） |
| `git remote show origin` | 显示远程的分支与跟踪状况 |

刚建立的项目还没有任何远程，所以 `git remote -v` 会没有任何输出。连上之后则会是像这样：

```text
origin  git@github.com:alan/git-practice.git (fetch)
origin  git@github.com:alan/git-practice.git (push)
```

另外一个重要概念是**跟踪分支（upstream branch）**：本机的 `main` 可以记住“它对应到远程的哪个分支”（通常是 `origin/main`）。设置之后，你在 `main` 上输入 `git push` 或 `git pull` 就不必再写分支名称。

```bash
git branch -vv
```

```text
* main 8f3c2a1 [origin/main] Add first hello file
```

括号里的 `[origin/main]` 就是跟踪目标。

:::tip[💡 小技巧]
一个项目可以同时连到多个远程，例如 `origin` 是你的 fork、`upstream` 是原始项目（第 10 章会用到）。用 `git remote -v` 就能一次看到全部。
:::

:::warning[⚠️ 常见错误]
`git remote remove origin` 只是中断“本机与远程”的连接，**不会删掉 GitHub 上的仓库**。要删除 GitHub 上的项目，必须在 GitHub 网站的 Settings 里操作。
:::

:::example[📝 例题 1：读懂 git remote -v 的输出]
**题目**：小华输入 `git remote -v`，看到：

```text
origin  git@github.com:xiaohua/notes.git (fetch)
origin  git@github.com:xiaohua/notes.git (push)
```

请说明这两行代表什么。

**步骤**：

1. 第一栏 `origin` 是远程的别名。
2. 网址指向 GitHub 上 `xiaohua/notes` 这个仓库。
3. `(fetch)` 与 `(push)` 表示同一位置同时用于抓取（fetch）与推送（push）。

**解答**：本机的 `origin` 远程指向 `github.com:xiaohua/notes.git`，可以从那里下载更新，也可以推上去。
:::

:::example[📝 例题 2：origin 是什么？]
**题目**：小明问：“`origin` 是 GitHub 的官方服务器名称吗？”请回答他。

**步骤**：

1. `origin` 只是你给远程仓库取的名字。
2. Git 默认会用 `origin` 当新增远程的名称，所以大家习惯用它。
3. 它可以改成任何名称，而你甚至可能有多个远程。

**解答**：不是。`origin` 只是一个惯例上的别名，代表“主要的那个远程仓库”。
:::

:::quiz[🧠 小测 5-1]
**1. 下列哪一个指令可以查看目前连接的远程仓库？**
- [x] `git remote -v`
- [ ] `git status -v`
- [ ] `git show -v`

> 解析：`git remote -v` 会列出所有远程的名称与网址。

**2. `origin` 在 Git 中代表什么？**
- [x] 远程仓库的默认别名
- [ ] 一种分支的名字，不能更换
- [ ] 原始作者的账号

> 解析：`origin` 只是默认的远程名称；你可以自己命名，或加上其他远程。

**3. `git branch -vv` 输出中的 `[origin/main]` 代表什么？**
- [x] 本机的 main 跟踪远程的 origin/main 分支
- [ ] 这个分支不存在
- [ ] 远程有 3 个 commit

> 解析：中括号里是上游（upstream）分支，表示本机分支对应到的远程分支。

**4. 执行 `git remote remove origin` 会发生什么事？**
- [x] 中断本机与远程的连接，GitHub 上的仓库不受影响
- [ ] 把 GitHub 上的仓库删除
- [ ] 删掉本机所有的 commit

> 解析：移除远程只是删掉本机的远程设置；要删 GitHub 上的项目必须到网站操作。

:::

## 5-2 建立 GitHub 账号与仓库

**第一步：建立账号。** 到 <https://github.com> 点选“Sign up”，依指示填写电子邮件、密码与用户名（username），并完成验证。用户名会出现在网址与 commit 署名里，请挑一个你喜欢的英文名称。

**第二步：建立仓库。** 登录后点右上角的“＋”→“New repository”，填写：

- **Repository name**：英文小写、连字符，例如 `git-practice`。
- **Description**：一句话说明（可留空）。
- **Public／Private**：公开或私人。公开（Public）任何人都能看到；私人（Private）只有你和你加的协作者能看到。练习用的项目选哪个都可以，但**不要公开含有密码、密钥或私人资料的文件**。
- **Initialize this repository with**：如果本机已经有 commit，这里**不要**勾选“Add a README file”等选项（否则两边的历史会不同，第一次 push 时会遇到麻烦）。若是全新、本机没有东西，勾选也可以。

建立完成后，GitHub 会显示一个网址，格式有两种：

```text
https://github.com/你的账号/git-practice.git    （HTTPS）
git@github.com:你的账号/git-practice.git        （SSH）
```

**选哪一种？** HTTPS 第一次 push 时会要求你输入用户名与密码——但 GitHub 早就**不接受一般密码**，必须使用“个人访问令牌（Personal Access Token，PAT）”。SSH 则是用一组密钥文件，设置一次之后不用再输入密码。本书建议使用 SSH；若你装了 GitHub Desktop，也可以透过它的登录按钮自动处理。

**设置 SSH（一次就好）**：在终端输入：

```bash
ssh-keygen -t ed25519 -C "你的@email.com"
```

连续按三次 Enter（使用默认的路径与不设密语）。接着查看并复制公开密钥的内容：

```bash
cat ~/.ssh/id_ed25519.pub
```

Windows PowerShell 也可以用 `type $env:USERPROFILE\.ssh\id_ed25519.pub`，或直接用记事本打开 `C:\Users\你的账号\.ssh\id_ed25519.pub`。复制以 `ssh-ed25519` 开头的那一整行，到 GitHub 的 **Settings → SSH and GPG keys → New SSH key**，贴上并保存。最后测试：

```bash
ssh -T git@github.com
```

出现 `Hi 你的账号! You've successfully authenticated...` 就成功了。

:::tip[💡 小技巧]
如果你完全不想碰密钥或令牌，可以安装 GitHub Desktop：登录后它会自动处理验证，推送上传只要你按一下按钮。本书以终端指令为主，但知道有这个替代方案很好。
:::

:::warning[⚠️ 常见错误]
建立 GitHub 仓库时若勾了“Add a README file”，而你本机已经有 commit，第一次 push 会被拒绝（`Updates were rejected`），因为远程已经有一个你本机没有的提交。解决方式是 `git pull --rebase origin main` 之后再 push，或删掉远程的仓库重来一次。
:::

:::example[📝 例题 1：该选 Public 还是 Private？]
**题目**：小美想练习 Git，项目里只有练习用的文本文件，但她之后可能会放一份写着自己账号密码的 `.env` 文件。她该如何选择公开与私人，还有要注意什么？

**步骤**：

1. 练习文件可以公开；若要公开，**一定不能**把 `.env` 提交进去。
2. 用 `.gitignore` 把 `.env` 排除，是最基本的保护。
3. 若还不熟悉，先选 Private 更安心。

**解答**：可以选 Private；若要用 Public，务必先把 `.env` 等机密文件写进 `.gitignore`，且确认从未 commit 过。
:::

:::example[📝 例题 2：验证方式二选一]
**题目**：小华不想设置 SSH 密钥，他想用 GitHub 的 HTTPS 网址。他需要准备什么？

**步骤**：

1. GitHub 不再接受账号密码作为 push 的验证方式。
2. HTTPS 需要使用具有 repo 权限的 Personal Access Token。
3. 到 GitHub 的 Settings → Developer settings → Personal access tokens 生成，并在 push 时把 token 当作密码输入。

**解答**：他需要一组 Personal Access Token（PAT），在 push 提示输入密码时输入它，而不是账号密码。
:::

:::quiz[🧠 小测 5-2]
**1. 建立 GitHub 仓库时，若本机已有 commit，下列哪个选项“不要”勾？**
- [x] Add a README file
- [ ] Repository name
- [ ] Description

> 解析：勾选初始化会让远程多出一个本机没有的提交，第一次 push 会被拒绝；保持空白或之后再处理较简单。

**2. 使用 SSH 验证时，要复制到 GitHub 的是哪一个文件？**
- [x] 公开密钥 `id_ed25519.pub`
- [ ] 私钥 `id_ed25519`
- [ ] 你的系统密码

> 解析：公开密钥（`.pub`）可以贴上 GitHub；私钥（没有 `.pub`）必须保密，不可以给任何人。

**3. HTTPS 方式 push 时，GitHub 目前接受的密码是什么？**
- [x] Personal Access Token
- [ ] 你的 GitHub 登录密码
- [ ] 终端的显示密码

> 解析：GitHub 已停用账号密码验证，HTTPS 必须使用具备权限的 Personal Access Token。

**4. 仓库设为 Private 代表什么？**
- [x] 只有你与被加入的协作者能看到
- [ ] 任何人都能搜索到
- [ ] 不用 commit 也能保存

> 解析：Private 限缩可存取的人；无论 Public 或 Private，版本控制的操作方式都相同。

:::

## 5-3 把本机推上 GitHub：git push

假设你已经在自己的 `git-practice` 文件夹（有几个 commit），也在 GitHub 建立了空的 `git-practice` 仓库。把两边连起来、推上去：

```bash
git remote add origin git@github.com:你的账号/git-practice.git
git branch -M main
git push -u origin main
```

逐行说明：

1. `git remote add origin ...`：把 GitHub 的网址记成 `origin`。（如果该远程已存在，会显示 already exists，这时可用 `git remote set-url origin <新网址>` 修改。）
2. `git branch -M main`：把目前分支改名为 `main`（大写 `-M` 表示即使原名已存在也强制改名）。如果你本机的分支已经叫 `main`，这行可省略。
3. `git push -u origin main`：把本机 `main` 推上去；`-u` 是“设置上游分支”，之后在同一分支只要打 `git push` 或 `git pull` 就好。

现在的输出会像：

```text
Enumerating objects: 8, done.
...
To github.com:alan/git-practice.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

到 GitHub 网页重新整理，就能看到你的文件与 commit 历史了。

之后只要做了新的 commit，在 `main` 上输入：

```bash
git push
```

就完成了。如果是新的分支，第一次推送还是要指定：

```bash
git push -u origin feature/greeting
```

推送完后，GitHub 页面会出现“Compare & pull request”的提示，下一章会介绍 Pull Request。

**推送被拒绝怎么办？** 常见原因有三种：

| 消息 | 原因 | 解法 |
| --- | --- | --- |
| `rejected ... (fetch first)` | 远程有新提交，你本机没有 | `git pull` 先合并，再 `git push` |
| `remote contains work that you do not have` | 同上 | 同上 |
| `Permission denied (publickey)` | SSH 密钥没设置好 | 回头检查 5-2 的 SSH 设置 |

:::tip[💡 小技巧]
`git push` 之后可以输入 `git status`，它会显示 `Your branch is up to date with 'origin/main'.`，表示本机与远程同步。
:::

:::warning[⚠️ 常见错误]
**建议先把 push 当作“公开”的动作。** 一旦 push 到公开仓库，任何人都能看到所有 commit（包含被删掉的内容）。push 前请用 `git log` 与 `git status` 确认没有机密资料。
:::

:::example[📝 例题 1：`-u` 是什么？]
**题目**：小芳第一次推送 `main` 时输入 `git push -u origin main`；第二次她只输入 `git push`，为什么可以？`-u` 做了什么？

**步骤**：

1. `git push -u origin main` 除了推送，还把本机 main 的“上游”设为 origin/main。
2. 有了跟踪关系，之后在 main 分支只输入 `git push`，Git 就知道要推到 origin/main。
3. 所以第二行不用再写 `remote` 与分支名称。

**解答**：`-u` 设置跟踪（upstream）关系，之后在该分支输入 `git push` 就会自动推到 origin/main。
:::

:::example[📝 例题 2：推不上去？]
**题目**：小华输入 `git push` 后看到：

```text
! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:xiaohua/git-practice.git'
```

提示写 `fetch first`，他应该怎么做？

**步骤**：

1. 这表示远程有本机没有的新提交（例如在 GitHub 网页上直接修改过文件）。
2. 先 `git pull` 把远程的新提交抓下来并合并。
3. 合并成功后再 `git push`。

**解答**：先 `git pull`（若出现冲突就解决），再 `git push`。
:::

:::quiz[🧠 小测 5-3]
**1. 第一次把本机 main 推上 GitHub 并设置跟踪，应输入？**
- [x] `git push -u origin main`
- [ ] `git pull origin main`
- [ ] `git remote add main`

> 解析：`git push -u origin main` 推送并设置上游；`-u` 让之后可只打 `git push`。

**2. `git remote add origin git@github.com:alan/git-practice.git` 的作用是？**
- [x] 把这个 GitHub 网址注册为远程别名 origin
- [ ] 下载 GitHub 上的仓库
- [ ] 把项目设为公开

> 解析：这是“新增远程”：把网址与别名 origin 连起来；下载要用 `git clone`。

**3. 推送被拒绝、消息提到 `fetch first`，最常见的处理方式是？**
- [x] 先 `git pull` 再 `git push`
- [ ] 把文件全部删除重来
- [ ] 输入 `git init` 重新开始

> 解析：远程有本机没有的提交，要先 pull 合并，才能把本机的提交推上去。

**4. 要把新分支 `feature/greeting` 第一次推到 GitHub，指令是？**
- [x] `git push -u origin feature/greeting`
- [ ] `git switch feature/greeting`
- [ ] `git branch feature/greeting`

> 解析：推送分支到远程要用 `git push -u origin <分支名称>`。

:::

## 5-4 抓取与更新：clone、fetch、pull

前面学会了把本机的内容推上去。反过来，怎么把 GitHub 上的内容拿下来、以及更新本机？有三个指令要分清楚：

| 指令 | 做什么 | 会不会改到你的文件 |
| --- | --- | --- |
| `git clone <网址>` | 把整个仓库（含历史）复制到新文件夹 | 会建立新的文件夹 |
| `git fetch` | 下载远程的新提交，但不合并进目前分支 | 不会 |
| `git pull` | 先 fetch，再合并（或重排）远程的新提交 | 会更新工作区 |

**clone：换一台电脑或第一次下载**

```bash
cd ~
git clone git@github.com:你的账号/git-practice.git
cd git-practice
```

`clone` 会建立一个名为 `git-practice` 的文件夹，里面已包含所有 commit、分支与 `origin` 的设置，你不需要再 `git init` 或 `git remote add`。想换文件夹名称可以加在后面：`git clone <网址> my-folder`。

**fetch：先看看远程有什么改变**

```bash
git fetch
git log --oneline HEAD..origin/main
```

`fetch` 只更新“远程的信息”（例如 `origin/main`），你自己的工作区完全不会变。上面第二行会列出“远程有、但你还没有”的提交。确认没问题后，可以：

```bash
git merge origin/main
```

或用 `git pull` 一次做完。

**pull：抓取并合并**

```bash
git pull
```

它等于 `git fetch` 加上 `git merge origin/main`。如果本机没有新提交，`pull` 通常会是 fast-forward；若两边都有新提交，可能会合并或需要解冲突（跟第 4 章一样）。

想让 `pull` 用最干净的直线历史，可以设置成 rebase：

```bash
git pull --rebase
git config --global pull.rebase true
```

**一个好习惯**：每天开始工作前先 `git pull`，结束工作后 `git push`。这样不但能拿到别人的更新，也让其他人看得到你的成果。

:::tip[💡 小技巧]
`git fetch` 很安全——它不会动到你的文件，适合“先看看远程有什么，再决定要不要合并”的情境。不确定要不要 `git pull` 时，先 `git fetch` 再说。
:::

:::warning[⚠️ 常见错误]
`git clone` 跟“下载 ZIP”不一样：ZIP 只有文件内容，没有 `.git` 历史，你无法查看 commit 或推回 GitHub。要参与开发，请用 `git clone`，不要下载 ZIP。
:::

:::example[📝 例题 1：该用哪个指令？]
**题目**：小美想把公司 GitHub 上的项目拿到家里的新电脑继续做。她应该用 `git clone`、`git fetch` 还是 `git pull`？

**步骤**：

1. 新电脑上还没有这个项目 → 需要完整下载。
2. `fetch` 与 `pull` 必须在已有仓库的文件夹里才有效。
3. 在没有项目的地方用 `git clone <网址>` 即可。

**解答**：`git clone <网址>`，它会建立文件夹并包含完整历史。
:::

:::example[📝 例题 2：fetch 与 pull 的差别]
**题目**：小华在公司电脑上 `push` 了一个提交。回到家里的电脑，他想先看看远程多了什么，不想马上改动文件。应该用哪个指令？

**步骤**：

1. 只想下载信息、不改工作区 → `git fetch`。
2. 用 `git log --oneline HEAD..origin/main` 可以看到远程多出来的提交。
3. 决定好再 `git merge` 或 `git pull`。

**解答**：先 `git fetch`；确认后再用 `git merge origin/main` 合并。
:::

:::quiz[🧠 小测 5-4]
**1. 把 GitHub 上的仓库完整复制到本机新文件夹，应使用？**
- [x] `git clone <网址>`
- [ ] `git fetch <网址>`
- [ ] `git push <网址>`

> 解析：`git clone` 会建立新文件夹、下载所有历史并设置好 origin。

**2. `git fetch` 与 `git pull` 最关键的差别是？**
- [x] `fetch` 只下载信息、不改工作区；`pull` 会 fetch 并合并
- [ ] `fetch` 会上传；`pull` 会下载
- [ ] 两者完全相同

> 解析：`pull` 等于 `fetch` 加上合并（或 rebase）；`fetch` 本身不会改动你的文件。

**3. 执行 `git clone <网址>` 之后，还需要做 `git init` 吗？**
- [x] 不需要，clone 已经建立了完整的仓库
- [ ] 需要，而且要做两次
- [ ] 需要，否则不能 push

> 解析：clone 会直接把整个仓库（含 `.git` 与远程设置）建好，不必再 init。

**4. 用 `git pull` 后，本机文件会被如何处理？**
- [x] 远程新的提交会被合并进目前分支，工作区文件跟着更新
- [ ] 所有本机 commit 都会消失
- [ ] 文件只会下载到桌面上

> 解析：pull 会把远程的新提交合并进目前分支，所以工作区的文件会变成最新版本。
:::

:::try[🧪 试试看]
1. 到 GitHub 建立一个新的仓库 `git-practice`（不要勾选 README 等初始化选项），依照 5-2 设置好 SSH（如果还没有设置）。
2. 在 `git-practice` 文件夹执行 `git remote add origin <网址>`、`git branch -M main`、`git push -u origin main`。
3. 在 GitHub 网页上确认文件与 commit 都出现了。
4. 用 `cd ~` 回到上一层，执行 `git clone <网址> git-practice-copy`，打开 `git-practice-copy` 里的 `hello.txt` 看看内容。
5. 在原本的文件夹改一个文件、commit、`git push`；再到 `git-practice-copy` 输入 `git pull`，说出你观察到什么。
:::

:::challenge[🔥 挑战题]
1. 在 GitHub 网页上直接编辑 `hello.txt` 并提交，然后在本机输入 `git fetch` 与 `git log --oneline HEAD..origin/main`，看看能不能看到那个提交。
2. 在两边各自对同一个文件做不同的修改（一边在本机 commit、一边在 GitHub 网页改），试着 `git pull`，观察会发生什么事，并照第 4 章的步骤解决冲突。
3. 用 `git remote show origin` 查看远程的分支状况，试着说明 `Local ref`、`Local branch` 等栏位的意义。
:::

:::key[🔑 名词卡]
**远程仓库（remote repository）**：放在其他电脑或服务上的仓库。**origin**：远程仓库的默认别名。**`git remote -v`**：列出远程与网址。**`git remote add`**：新增远程。**跟踪分支（upstream）**：本机分支对应到的远程分支，例如 `origin/main`。**`git push`**：把本机提交送到远程。**`git push -u`**：推送并设置跟踪关系。**`git clone`**：完整复制远程仓库。**`git fetch`**：下载远程更新，不合并。**`git pull`**：fetch 加上合并。**SSH 密钥**：一组免密码验证的公开／私有密钥。**Personal Access Token**：HTTPS 验证用的个人令牌。
:::

:::exam[🏆 大测：第 5 章]
**1. 下列哪一个指令会显示远程仓库的网址？**
- [x] `git remote -v`
- [ ] `git push -v`
- [ ] `git branch -v`

> 解析：`git remote -v` 会列出每个远程名称以及 fetch／push 的网址。

**2. 要把本机的新提交送到 GitHub，应使用？**
- [x] `git push`
- [ ] `git pull`
- [ ] `git clone`

> 解析：`push` 是把本机的提交送到远程；`pull` 与 `clone` 是下载类的指令。

**3. `git push -u origin main` 中的 `-u` 是做什么的？**
- [x] 设置本机 main 跟踪 origin/main，之后可直接 `git push`
- [ ] 删除远程的分支
- [ ] 把项目设为 Public

> 解析：`-u`（upstream）建立跟踪关系，让之后的 push／pull 省略远程与分支名称。

**4. GitHub 上已有一个仓库，想把它的内容下载到新的文件夹，正确指令是？**
- [x] `git clone <网址>`
- [ ] `git init`
- [ ] `git push <网址>`

> 解析：`git clone` 建立新文件夹并复制完整历史与远程设置。

**5. `git fetch` 的特点是什么？**
- [x] 下载远程的新提交，但不会改动目前的工作区
- [ ] 上传本机提交
- [ ] 删除目前的分支

> 解析：fetch 只更新远程跟踪信息，要合并需再执行 merge 或直接用 pull。

**6. 关于 `git pull` 的组成，下列何者最正确？**
- [x] `fetch` 加上合并（或 rebase）
- [ ] 只有 `push`
- [ ] `clone` 加上 `init`

> 解析：pull 会先抓取远程更新，再把它们合并进目前分支。

**7. 建立 GitHub 仓库时，若本机已经有 commit，不该勾选什么？**
- [x] Add a README file
- [ ] Repository name
- [ ] Private

> 解析：勾了会让远程多出一个本机没有的提交，第一次 push 必须先合并才能成功。

**8. HTTPS 推送时，GitHub 目前要求的“密码”是什么？**
- [x] Personal Access Token
- [ ] 系统开机密码
- [ ] GitHub 登录密码

> 解析：GitHub 已停用密码验证，需使用具有 repo 权限的个人访问令牌。

**9. 推送时出现 `Permission denied (publickey)`，最可能的原因是？**
- [x] SSH 密钥尚未加入 GitHub，或密钥没有正确生成
- [ ] 电脑没有安装终端
- [ ] 项目文件夹名称错误

> 解析：这表示 GitHub 不认识你的 SSH 密钥；请检查公开密钥是否贴到 GitHub 并测试 `ssh -T git@github.com`。

**10. 在 GitHub 的仓库中，一个 Public repo 代表？**
- [x] 所有人都能看到里面的文件与历史
- [ ] 只有自己能看到
- [ ] 任何人都能修改你的分支而不需要权限

> 解析：Public 仓库对所有人可读；要修改仍需权限或透过 fork 与 Pull Request。
:::
