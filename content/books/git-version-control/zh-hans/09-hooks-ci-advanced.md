---
title: '自动化与进阶：hooks、GitHub Actions、大文件与密钥安全'
order: 9
level: 3
minutes: 25
summary: '用 Git hooks 在提交前自动检查、用 GitHub Actions 在云端跑测试、用 Git LFS 与 submodule 处理大文件和外部项目，并学会避免把机密资料推上 GitHub。'
---

:::note[📌 本章重点]
到目前为止，所有动作都是你手动执行的。这一章要看 Git 如何“自动化”：**hooks** 在你 commit 前自动检查、**GitHub Actions** 在云端帮每次推送跑测试；再认识处理大文件的 **Git LFS** 与引入其他项目的 **submodule**，最后学会最重要的安全习惯——不让密码与密钥进入版本控制。
:::

## 9-1 Git hooks：在关键时刻自动执行的脚本

**hook（钩子）** 是一段放在 `.git/hooks/` 里的脚本，Git 会在特定事件发生时自动执行它。常见的 hook：

| hook | 什么时候执行 | 常见用途 |
| --- | --- | --- |
| `pre-commit` | `git commit` 执行前 | 执行检查，发现问题就阻止提交 |
| `commit-msg` | 输入完 commit 信息后 | 检查信息格式是否符合惯例 |
| `pre-push` | `git push` 执行前 | 推送前先跑测试 |
| `post-commit` | commit 完成后 | 通知、记录等 |

例如，你想防止不小心把含有 `API_KEY` 的文件 commit 进去，可以建立 `.git/hooks/pre-commit`：

```bash
#!/bin/sh
if grep -rn "API_KEY=" --include="*.py" .; then
  echo "错误：文件中出现 API_KEY，请移除后再提交"
  exit 1
fi
exit 0
```

`exit 1`（非 0）表示失败，Git 会中止 commit。macOS／Linux 上要给执行权限：

```bash
chmod +x .git/hooks/pre-commit
```

Windows 上使用 Git for Windows 内建的 Git Bash 也可执行 shell 脚本。`.git/hooks/` 里的文件**不会被版本控制追踪**，所以不能直接分享给队友。团队通常会：

- 把 hook 放在项目的 `.githooks/` 文件夹并 commit，再请每人设置 `git config core.hooksPath .githooks`；或
- 使用 Node 生态的 Husky、Python 的 pre-commit 等工具管理。

:::tip[💡 小技巧]
hooks 只在本机有效——它“防止你犯错”，不是“保护服务器”的机制。真正的质量关卡还是要靠 GitHub Actions 等服务器端检查（下一节）。
:::

:::warning[⚠️ 常见错误]
`pre-commit` 脚本的换行与编码要正确，且要有执行权限；否则 Git 会忽略它而且不会告诉你。如果发现 hook 没有生效，先确认文件位于 `.git/hooks/`、名称完全一致、而且 `chmod +x` 过。
:::

:::example[📝 例题 1：该用哪一个 hook？]
**题目**：小华想确保每次 commit 的信息都符合 `type: 描述` 的格式。应该用哪一种 hook？

**步骤**：

1. 要检查的是 commit 信息，而不是文件内容。
2. 信息在 `commit-msg` 阶段已经产生。
3. 所以使用 `commit-msg` hook，读取信息文件并验证格式。

**解答**：`commit-msg` hook。
:::

:::example[📝 例题 2：hook 挡下 commit 了]
**题目**：小美执行 `git commit` 时看到“错误：文件中出现 API_KEY，请移除后再提交”，commit 没有成功。她应该怎么做？

**步骤**：

1. 这是 `pre-commit` hook 阻止了提交。
2. 她需要把文件中的 `API_KEY` 改成从环境变量读取，或把该文件加进 `.gitignore`。
3. 修改后重新 `git add`、`git commit`。

**解答**：移除文件中的密钥（改用环境变量或加入 `.gitignore`），重新 `git add` 并 commit。
:::

:::quiz[🧠 小测 9-1]
**1. `pre-commit` hook 什么时候执行？**
- [x] 执行 `git commit` 写入提交之前
- [ ] 执行 `git push` 之后
- [ ] 打开电脑时

> 解析：pre-commit 在 commit 实际发生前执行，可用 `exit 1` 阻止有问题的提交。

**2. 下列哪一个 hook 适合用来检查 commit 信息格式？**
- [x] `commit-msg`
- [ ] `pre-push`
- [ ] `post-commit`

> 解析：`commit-msg` 在信息输入完成后执行，正好可以验证信息格式。

**3. 为什么 `.git/hooks/` 里的脚本不适合直接分享给团队？**
- [x] 它们不会被版本控制追踪
- [ ] 因为 Git 禁止多人使用 hooks
- [ ] 因为它们只能执行一次

> 解析：`.git` 文件夹不会被 commit，因此团队需把 hook 放在项目文件夹并设置 `core.hooksPath`，或用 Husky／pre-commit 等工具。

**4. 在 hook 脚本中要阻止这次操作继续，应该怎么做？**
- [x] 以非 0 的状态码结束（例如 `exit 1`）
- [ ] 删除 `.git` 文件夹
- [ ] 输出空白信息

> 解析：Git 依 exit code 判断成功或失败；非 0 表示失败，会中止该次操作。
:::

## 9-2 GitHub Actions：在云端自动跑测试

**GitHub Actions** 是 GitHub 提供的自动化服务：你可以设置“文件被推送时、或有人开 PR 时，自动在云端的电脑上执行某些指令”。最常见的用途是**持续集成（CI）**：自动执行测试、代码检查与构建。

Action 的设置文件放在项目里的 `.github/workflows/` 文件夹，扩展名为 `.yml`。例如 `.github/workflows/ci.yml`：

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: 取得代码
        uses: actions/checkout@v4
      - name: 安装 Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: 安装依赖
        run: pip install -r requirements.txt
      - name: 运行测试
        run: python -m pytest
```

逐段看：

- `on:`：什么时候触发。这里设置“推到 main 时”与“任何 PR”。
- `jobs:`：要做的工作，每个 job 在独立的云端主机上执行。
- `runs-on: ubuntu-latest`：使用的操作系统。
- `steps:`：依序执行的步骤；`uses:` 表示使用现成的 action，`run:` 表示执行指令。

推送后到 GitHub 仓库的 **Actions** 标签页，就能看到每次执行的纪录与结果（绿色勾勾或红色叉叉）。若在分支保护规则中把这项检查设为“Required”，检查失败时 PR 就无法合并——这是最有效的质量关卡。

:::tip[💡 小技巧]
从搜索引擎或 GitHub 上的其他项目找到适合的 workflow 范例，修改名称与指令就能用。常见的 `uses` 套件官方都在 GitHub Actions 的 Marketplace 说明页有范例。
:::

:::warning[⚠️ 常见错误]
Actions 的隐藏成本是“用量”：免费账户每月有分钟数上限（公开仓库通常免费）。另外，**不要把密码或密钥写在 yml 里**；需要机密时，使用仓库的 Settings → Secrets and variables 设置 Secrets，并在 workflow 用 `${{ secrets.名称 }}` 读取。
:::

:::example[📝 例题 1：什么时候会跑？]
**题目**：小美的 workflow 设置了 `on: [push, pull_request]`。她在分支上 commit 并 push，Actions 会执行吗？

**步骤**：

1. `on:` 列出的事件包含 `push` 与 `pull_request`。
2. 她 push 到分支，符合 `push` 事件。
3. 所以会执行一次；之后开 PR 时又会因为 `pull_request` 再执行一次。

**解答**：会。一次因为 push、一次因为 PR 事件。
:::

:::example[📝 例题 2：测试失败了]
**题目**：小华的 PR 上显示红色叉叉，写着“CI / test failed”。他该怎么找原因？

**步骤**：

1. 点进 Actions 标签页或 PR 页面的“Details”。
2. 展开失败的 job 与步骤，查看错误信息。
3. 到本机执行相同的指令（例如 `python -m pytest`），重现问题、修正、commit 后 push。

**解答**：点进失败的 job 查看日志，在本机重现并修正后重新推送。
:::

:::quiz[🧠 小测 9-2]
**1. GitHub Actions 的设置文件应放在哪里？**
- [x] `.github/workflows/` 文件夹
- [ ] `docs/` 文件夹
- [ ] `.git/hooks/` 而且命名为 workflow

> 解析：Actions 的 workflow 文件放在 `.github/workflows/*.yml`，push 后 GitHub 才会读到。

**2. workflow 文件中 `on:` 这一段的用途是？**
- [x] 设置什么事件会触发这个 workflow
- [ ] 打开哪一个编辑器
- [ ] 指定作者的名字

> 解析：`on:` 列出触发事件（例如 push、pull_request）；触发后才会执行 jobs。

**3. 为什么要在 PR 上设置“检查通过才能合并”？**
- [x] 确保测试失败的变更不会进入 main
- [ ] 让 PR 的速度变慢
- [ ] 这样就不需要 commit

> 解析：把 CI 检查设为 Required，就能在质量把关上挡住有问题的代码。

**4. workflow 需要用到密钥时，正确的做法是？**
- [x] 把密钥存在 GitHub 的 Secrets 中，在 yml 里用 `${{ secrets.名称 }}` 引用
- [ ] 直接把密钥写在 yml 文件里并 commit
- [ ] 把密钥贴在 PR 说明中

> 解析：Secrets 会被安全保存，不会出现在日志中；把密钥写进 repo 会公开外泄。
:::

## 9-3 大文件、子模块与 .gitattributes

**Git LFS（Large File Storage）**：Git 擅长管理文本文件。图片、视频、设计文件、数据文件等二进制文件很大，每次修改都存一份会让仓库迅速膨胀。Git LFS 把大文件的内容另外存放，仓库里只留下指针，可以妥善管理大文件。

使用方式：

```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
git commit -m "Configure Git LFS for PSD files"
```

第三行很重要：`.gitattributes` 会记录哪些文件由 LFS 管理，必须一起 commit。之后正常 `git add`、`git commit`、`git push` 即可；`git lfs ls-files` 可以查看目前被管理的文件。

**Submodule（子模块）**：让你的项目“引用”另一个 Git 仓库，例如共用的组件库或文档。

```bash
git submodule add https://github.com/example/shared-lib.git libs/shared-lib
git commit -m "Add shared-lib as a submodule"
```

它会在项目里产生 `.gitmodules`，记录子模块的网址与路径。别人 clone 时要加 `--recurse-submodules` 才会把子模块一起下载：

```bash
git clone --recurse-submodules <网址>
# 已经 clone 过的项目：
git submodule update --init --recursive
```

**`.gitattributes` 与换行符号**：Windows 用 CRLF 换行、macOS／Linux 用 LF，混用会让 Git 以为每行都改了。`.gitattributes` 可以统一：

```gitattributes
* text=auto
*.sh text eol=lf
*.bat text eol=crlf
```

`* text=auto` 让 Git 自动判断文本文件并标准化换行。

:::tip[💡 小技巧]
上传大文件前先问：**这个文件需要进版本控制吗？** 如果它可以从别处重新下载（例如视频、套件的压缩包、数据库转储），通常适合放到云盘或发布页，而不是放进 repo。
:::

:::warning[⚠️ 常见错误]
如果不小心先把大文件 commit 了才设置 LFS，LFS 不会自动把历史上的文件转过去，需要额外工具转换。另外，submodule 对新手较容易困惑（clone 后少了子模块的内容），除非真的需要共用另一个 repo，否则用复制文件或包管理工具更简单。
:::

:::example[📝 例题 1：该用 LFS 吗？]
**题目**：小美的项目要放进 20 张高分辨率的 PSD 设计文件，每张 50 MB。她应该用一般的 Git 还是 Git LFS？

**步骤**：

1. 这些是二进制的大型文件，每次修改版本都会重新存储。
2. 一般 Git 会让仓库快速膨胀。
3. Git LFS 会把内容另存，只在 repo 留指针。

**解答**：使用 Git LFS：`git lfs track "*.psd"`，并 commit `.gitattributes`。
:::

:::example[📝 例题 2：为什么换行变了？]
**题目**：小华在 Windows 上改了一个只有一行内容的程序文件，`git diff` 却显示整个文件每一行都被修改。可能的原因是什么？

**步骤**：

1. Windows 的编辑器可能把 LF 换成 CRLF。
2. Git 看到每一行的换行符号都不同，就显示全部修改。
3. 设置 `.gitattributes` 的 `* text=auto`，并统一编辑器换行设置，可以改善。

**解答**：换行符号（CRLF／LF）不一致；用 `.gitattributes` 的 `* text=auto` 标准化。
:::

:::quiz[🧠 小测 9-3]
**1. Git LFS 的主要用途是？**
- [x] 管理大型二进制文件，避免仓库膨胀
- [ ] 加速网络下载
- [ ] 检查 commit 信息格式

> 解析：Git LFS 会把大文件内容分开存放，repo 只留指针，适合图片、视频等文件。

**2. 使用 Git LFS 之后，必须一起 commit 的文件是？**
- [x] `.gitattributes`
- [ ] `node_modules`
- [ ] `README.md`

> 解析：`.gitattributes` 记录哪些文件类型由 LFS 管理，要一起进版本控制。

**3. 别人要取得含有 submodule 的项目，clone 时应该加什么选项？**
- [x] `--recurse-submodules`
- [ ] `--all-tags`
- [ ] `--force`

> 解析：加上 `--recurse-submodules` 才会把子模块的内容一并下载；已 clone 的可用 `git submodule update --init`。

**4. `.gitattributes` 中的 `* text=auto` 是做什么的？**
- [x] 让 Git 自动判断文本文件并标准化换行符号
- [ ] 把所有文件改成二进制
- [ ] 自动建立新的分支

> 解析：`text=auto` 告诉 Git 自动处理文本文件的换行，避免 CRLF 与 LF 混用造成假差异。
:::

## 9-4 安全使用 Git：不要把机密推上 GitHub

这一节是最重要的安全习惯。**commit 不是私人的**：一旦 push 到 GitHub（尤其是公开仓库），任何人都能看到你的所有文件与每一次修改的历史。

**绝对不能进版本控制的东西：**

- `.env`、设置文件中的密码、API 密钥、Token
- 私钥文件（例如 `id_rsa`、`id_ed25519`、`.pem`、`.p12`）
- 数据库备份、客户个人资料
- 内部网址或主机登录信息

**事先预防**（比事后补救容易得多）：

1. 项目一开始就把这些文件写进 `.gitignore`。
2. 用 `git status` 与 `git diff --staged` 检查后再 commit。
3. 程序里不要把密钥写死，改从环境变量读取：

```python
import os
api_key = os.environ["API_KEY"]
```

4. 加上 `pre-commit` hook 或 GitHub 的 Secret scanning / Push protection，在推送前阻挡。

**如果不小心 commit 了怎办？** 依这个顺序处理：

1. **立刻到该服务的后台撤销（revoke）并更换那把密钥**。这是最重要的一步——即使你删了文件，密钥仍然可能被别人使用。密钥一旦外泄，就当它已经不安全了。
2. **把文件从最近的提交移除**（若尚未 push）。若已 push，则需要**改写历史**：

```bash
# 需要先安装 git-filter-repo（https://github.com/newren/git-filter-repo）
git filter-repo --path .env --invert-paths
git push --force
```

3. **通知团队与平台**：让大家知道要重新拉取，并确认是否有异常使用纪录。
4. **加上 `.gitignore`**，避免再次发生。

GitHub 也提供 **secret scanning** 与 **push protection**（在公开仓库免费），能在你推送前侦测到常见格式的密钥并阻止。另外，像 `git rm secret.txt` 再加一个新提交，只是把文件从“最新版”移除，**旧的提交里依然看得到内容**，所以第 1 步（更换密钥）永远是首要动作。

:::tip[💡 小技巧]
外泄时的优先顺序请记住：**先更换密钥，再清理历史。** 即使清理失败、历史仍留着，只要密钥已经失效，别人也无法再使用它。
:::

:::warning[⚠️ 常见错误]
把密钥 commit 后立刻 `git rm` 再 push，然后就放心了——这很危险。旧 commit 里的密钥依然存在。删除文件不等于删除历史，也不等于密钥失效。
:::

:::example[📝 例题 1：第一步做什么？]
**题目**：小华不小心把含有数据库密码的 `.env` 推上公开的 GitHub 仓库。他第一步应该做什么？

**步骤**：

1. 密钥已经公开，任何看到的人都可能使用它。
2. 第一步必须立刻到数据库服务后台更换密码（让旧密码失效）。
3. 之后再清理 Git 历史并加上 `.gitignore`。

**解答**：立刻更换该密码／密钥，让旧密码失效；然后才处理清理历史。
:::

:::example[📝 例题 2：删了文件就安全了吗？]
**题目**：小美把 `secret.txt` commit 并 push 后，随即 `git rm secret.txt`、commit、push。她说“文件已经删了，里面的大写密钥没事了”。这样说对吗？

**步骤**：

1. `git rm` 只是建立一个新提交把它删除。
2. 旧的提交仍在历史中，任何人都能用 `git log` 或 `git show` 看到原本的内容。
3. 因此必须把该密钥视为已外泄并更换它。

**解答**：不对。历史里还有原始文件，必须立即更换密钥，再用工具改写历史。
:::

:::quiz[🧠 小测 9-4]
**1. 下列哪一种文件最不该被 commit？**
- [x] 含有 API 密钥的 `.env`
- [ ] 项目的 `README.md`
- [ ] 程序的源代码

> 解析：`.env` 等设置文件常含有密码和密钥，一旦推送就公开外泄。

**2. 不小心把密钥 push 到公开仓库，第一步应该做什么？**
- [x] 立刻到服务后台撤销（revoke）密钥并更换新的
- [ ] 假装没发生
- [ ] 把仓库改名

> 解析：撤销密钥是最重要也最有效的补救；清理历史是之后的事。

**3. 用 `git rm secret.txt` 再 commit，是否就能让旧密钥从历史消失？**
- [x] 不行，旧提交仍保留文件内容
- [ ] 可以，Git 会自动清除所有纪录
- [ ] 只有私有仓库可以

> 解析：`git rm` 只影响最新版本；历史中的提交仍看得到内容，需要用 filter-repo 等工具改写历史。

**4. 避免把机密写进项目，最好的做法是？**
- [x] 把密码放在环境变量，并将相关文件加入 `.gitignore`
- [ ] 把密码写在代码注释里
- [ ] 把密码放在 README 最后一行

> 解析：用环境变量存储机密，搭配 `.gitignore` 与检查工具，才能从源头避免外泄。
:::

:::try[🧪 试试看]
1. 在你的仓库建立 `.git/hooks/pre-commit`，内容印出一行“检查中……”并 `exit 0`，执行 commit 观察它是否被触发（记得 `chmod +x`）。
2. 在 GitHub 仓库新增 `.github/workflows/hello.yml`，`on: [push]`，用 `actions/checkout@v4` 后 `run: echo "Hello Actions"`，push 后到 Actions 标签页看结果。
3. 在你的项目加入 `.gitattributes`，写 `* text=auto` 并 commit。
4. 检查你的项目是否已有 `.gitignore` 包含 `.env`、`*.key` 等规则。
:::

:::challenge[🔥 挑战题]
1. 写一个 `pre-commit` hook，如果暂存区的文件中出现 `TODO` 就先印出提示（但不阻止提交），并尝试在 `.githooks` 版本控制文件夹保存它、以 `git config core.hooksPath .githooks` 启用。
2. 在 GitHub Actions workflow 加一个步骤自动执行你的程序（例如 `python3 hello.py`），看看 log 的输出。
3. 上 GitHub 的 Settings → Code security，看看 secret scanning 与 push protection 的选项，并讨论为什么“事前阻止”比“事后清理”容易。
:::

:::key[🔑 名词卡]
**hook（钩子）**：Git 在特定事件时自动执行的脚本。**`pre-commit`**：commit 前执行的 hook，可阻挡有问题的提交。**`commit-msg`**：检查提交信息的 hook。**`git config core.hooksPath`**：指定自定义 hooks 文件夹。**GitHub Actions**：GitHub 提供的自动化服务。**workflow**：放在 `.github/workflows/` 的 yml 设置。**持续集成（CI）**：每次推送自动执行测试与检查。**Secrets**：GitHub 存储敏感信息的机制。**Git LFS**：管理大文件的工具。**submodule**：在项目中引用另一个 Git 仓库。**`.gitattributes`**：设置文件属性的文件，例如换行符号。**`git filter-repo`**：改写历史、移除敏感文件的工具。**secret scanning／push protection**：GitHub 侦测并阻止密钥外泄的功能。
:::

:::exam[🏆 大测：第 9 章]
**1. `pre-commit` hook 的用途是什么？**
- [x] 在 commit 之前执行检查，可阻止有问题的提交
- [ ] 在 push 之后送出通知
- [ ] 自动建立新的仓库

> 解析：pre-commit 在提交前执行，常用来自动检查格式、防止机密资料被提交。

**2. 想把 hook 分享给团队，较好的做法是？**
- [x] 放在项目的文件夹（例如 `.githooks`）并设置 `core.hooksPath`
- [ ] 直接放在 `.git/hooks`，因为它会自动同步
- [ ] 用电子邮件寄给每个人手动复制

> 解析：`.git/hooks` 不会被版本控制，团队需把脚本纳入 repo 并设置 hooks 路径。

**3. GitHub Actions 的设置文件放在哪个文件夹？**
- [x] `.github/workflows/`
- [ ] `.git/hooks/`
- [ ] `docs/`

> 解析：workflow 文件需放在 `.github/workflows/`，扩展名为 `.yml`。

**4. workflow 中的 `on: pull_request` 表示什么？**
- [x] 有人开或更新 PR 时触发执行
- [ ] 有人点赞时触发
- [ ] 只在用户手动按下按钮时触发

> 解析：`on:` 设置触发事件，`pull_request` 表示 PR 相关动作时执行。

**5. 为什么大型二进制文件适合用 Git LFS？**
- [x] 避免每次修改都把整份大文件存进历史，让仓库膨胀
- [ ] 因为 Git 不支持文本文件
- [ ] 因为 LFS 可以自动加密

> 解析：LFS 把大文件内容另外存储，repo 只留指针，可控制仓库大小。

**6. submodule 的使用情境是什么？**
- [x] 在项目中引用另一个 Git 仓库
- [ ] 把项目备份到 USB 随身碟
- [ ] 自动产生文档

> 解析：submodule 让项目可以指向另一个 repo 的特定提交，常用于共用组件或文档。

**7. `.gitattributes` 的 `*.sh text eol=lf` 代表什么？**
- [x] 强制 `.sh` 文件使用 LF 换行
- [ ] 删除所有的 `.sh` 文件
- [ ] 把 `.sh` 文件设为二进制

> 解析：`eol=lf` 指定该类文件使用 LF 换行符号，避免跨平台造出假的差异。

**8. 下列哪一项最不应该出现在 Git 仓库里？**
- [x] 自己的私钥文件
- [ ] 项目的构建设置文件
- [ ] 项目的 README

> 解析：私钥必须保密；一旦推送就应视为外泄并立即更换。

**9. 不小心把 API 密钥推到公开 repo，处理的优先顺序是？**
- [x] 先撤销并更换密钥，再清理 Git 历史
- [ ] 先清理历史，密钥不必换
- [ ] 等别人发现再说

> 解析：撤销密钥才是阻止损害的关键；清理历史避免未来被翻出来，但两者不能颠倒。

**10. 用 `git filter-repo` 改写历史后，为什么需要强制 push？**
- [x] 因为历史被改写，本机与远端的历史不一致
- [ ] 因为 filter-repo 会自动删除远端
- [ ] 因为要清除所有标签

> 解析：改写历史会产生新的提交 id，必须强制推送才能覆盖远端的旧历史；也要通知团队重新拉取。

**11. GitHub 的 push protection 功能是什么？**
- [x] 在你推送前侦测到机密密钥就阻止推送
- [ ] 自动帮你写 commit 信息
- [ ] 自动产生分支

> 解析：secret scanning 与 push protection 会在推送前检查是否含有外泄的密钥，从源头阻挡。
:::
