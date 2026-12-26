---
title: 'GitHub Actions：自动检查与部署'
order: 8
level: 2
minutes: 24
summary: '认识 GitHub Actions 的 workflow、job、step 与 runner，学会读懂一份 workflow YAML，并理解免费额度、secrets 与第三方 action 的安全原则。'
---

:::note[📌 本章重点]
GitHub Actions 是 GitHub 内置的自动化服务：当仓库发生某件事（例如有人推送新代码或开 Pull Request），GitHub 就会自动在一台临时电脑上运行你事先写好的步骤。本章会拆解它的四个核心名词、带你逐行读懂一份 workflow 文件，并说明免费额度与安全注意事项。
:::

## 8-1 Actions 是什么：workflow、job、step、runner

想象你请了一位不知疲倦的助手：每次有人把新代码推上来，他就自动把项目下载下来、跑一遍测试、检查链接有没有坏掉，最后把结果贴回来告诉大家。**GitHub Actions** 就是这位助手，而你用一份配置文件告诉他要做什么。

四个核心名词，先一次分清楚：

| 名词 | 是什么 | 比喻 |
| --- | --- | --- |
| **workflow**（工作流程） | 一份自动化配置文件，定义「何时做、做什么」 | 一张完整的任务单 |
| **job**（工作） | workflow 里的一个工作单位，在一台机器上运行 | 任务单里的一个大项目 |
| **step**（步骤） | job 里依序运行的每一个小动作 | 大项目里的每一步 |
| **runner**（运行器） | 实际运行 job 的电脑 | 负责做事的那台机器 |

它们的关系是层层包含：一个 workflow 包含一个或多个 job，每个 job 包含多个 step，job 在 runner 上运行。不同 job 默认会**并行**运行（同时开始），同一个 job 里的 step 则**依序**运行，前一步失败时，后面的步骤通常会停止。

workflow 放在仓库的 `.github/workflows/` 文件夹里，扩展名是 `.yml` 或 `.yaml`。一个仓库可以有多份 workflow，例如一份负责跑测试、一份负责部署网站，互不干扰。

workflow 何时启动，由**触发条件（trigger）**决定，常见的有：

- **`push`**：有人把代码推到指定分支时。
- **`pull_request`**：有人开 Pull Request 或更新 PR 时，适合在合并前先检查。
- **`workflow_dispatch`**：在 GitHub 网页上按按钮手动启动。
- **`schedule`**：按排程定时运行（使用 cron 语法，时间以 UTC 计算）。

运行结果会出现在仓库的 **Actions** 选项卡，也会显示在 Pull Request 页面下方：绿色勾号表示通过，红色叉号表示某个步骤失败，点进去可以看到每一步的完整记录（log）。这让「代码能不能用」不再靠感觉，而是每次变更都有自动验证。

:::tip[💡 小技巧]
先记住一句话就够了：workflow 是任务单、job 是大项目、step 是小步骤、runner 是做事的电脑。之后看到任何配置文件，都能对号入座。
:::

:::warning[⚠️ 常见错误]
把 workflow 文件放在仓库根目录或随意命名的文件夹。GitHub 只会读取 `.github/workflows/` 里的 `.yml`／`.yaml` 文件，放错位置就完全不会运行，也不会报错提醒你。
:::

:::example[📝 例题 1：分清楚四个名词]
**题目**：一份配置文件规定「推送到 main 时，先下载代码、再跑测试、最后上传报告」，并在 Ubuntu 机器上运行。workflow、job、step、runner 各对应什么？

**步骤**：

1. 整份配置文件就是一个 workflow。
2. 「在 Ubuntu 机器上运行的一整组工作」是一个 job，Ubuntu 机器是 runner。
3. 下载代码、跑测试、上传报告，是 job 里依序运行的三个 step。

**解答**：workflow 是配置文件、job 是整组工作、step 是三个小动作、runner 是 Ubuntu 机器。
:::

:::example[📝 例题 2：选哪一种触发？]
**题目**：团队希望「每个 Pull Request 在合并前都自动跑一次测试」，workflow 的触发条件应该选什么？为什么不选 `push`？

**步骤**：

1. 需求的时机是「开 PR 或更新 PR 时」，对应 `pull_request` 触发。
2. 若用 `push`，只会在代码推到分支时运行；来自 fork 的 PR 分支不在本仓库，检查可能不会如预期发生。
3. 用 `pull_request`，检查结果会直接显示在 PR 页面上，方便审查者判断能否合并。

**解答**：选 `pull_request`，让检查跟着 PR 走并显示在 PR 页面。
:::

:::quiz[🧠 小测 8-1]
**1. workflow 文件应该放在哪里？**
- [x] `.github/workflows/` 文件夹
- [ ] 仓库根目录
- [ ] 个人主页的简介里

> 解析：GitHub 只读取 `.github/workflows/` 中的 `.yml`／`.yaml` 文件。

**2. runner 是什么？**
- [x] 实际运行 job 的电脑
- [ ] 一种编程语言
- [ ] Pull Request 的审查者

> 解析：job 在 runner 上运行，GitHub 提供 Linux、Windows、macOS 等环境。

**3. 同一个 job 里的 step 如何运行？**
- [x] 依序运行，前一步失败时后面通常停止
- [ ] 全部同时运行
- [ ] 随机挑一个运行

> 解析：step 有先后顺序；不同 job 之间才默认并行运行。

**4. 想在 GitHub 网页上按按钮手动启动 workflow，要用哪种触发？**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> 解析：`workflow_dispatch` 会在 Actions 选项卡提供手动运行按钮。
:::

## 8-2 读懂一个 workflow YAML

workflow 用 **YAML** 格式编写：靠缩进表示层级，`键: 值` 表示设置。缩进必须用空格（不能用 Tab），同一层级要对齐。以下是一份最小但完整的示例，逐行看懂它：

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
      - name: 下载代码
        uses: actions/checkout@v4
      - name: 设置 Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: 跑测试
        run: python -m pytest
```

逐段解释：

- **`name: CI`**：workflow 的显示名称，会出现在 Actions 选项卡；省略时用文件名。
- **`on:`**：触发条件。这里是「推送到 `main` 分支」或「任何 Pull Request」时启动。
- **`jobs:`**：底下定义工作单位。`test` 是这个 job 的代号（自己取名）。
- **`runs-on: ubuntu-latest`**：指定 runner 操作系统。这里用 GitHub 提供的最新 Ubuntu；也可以选 `windows-latest` 或 `macos-latest`。
- **`steps:`**：步骤列表，每个 `-` 是一个 step，依序运行。
- **`uses:`**：引用别人写好的现成动作，称为 **action**。`actions/checkout@v4` 负责把仓库代码下载到 runner——几乎每个 workflow 的第一步都是它，否则 runner 上是空的。`@v4` 是版本号。
- **`with:`**：传给 action 的参数，这里指定 Python 版本。
- **`run:`**：直接在 runner 上运行命令，就像在终端打字一样。

所以这份 workflow 的意思是：有人推送到 main 或开 PR 时，GitHub 开一台 Ubuntu 电脑，下载代码、安装 Python 3.12、跑测试；全部通过就显示绿色勾号，任何一步失败就显示红色叉号并留下记录。

读 YAML 时最常见的绊脚石是缩进：多两个空格或少两个空格，意思就完全不同，甚至直接报错。修改 workflow 后若没有运行，先检查缩进与冒号后的空格。

:::tip[💡 小技巧]
在 GitHub 网页上编辑 workflow 文件时，界面会提供语法提示；也可以先从 Actions 选项卡的模板开始，改几个地方就好，不必从零写起。
:::

:::warning[⚠️ 常见错误]
忘记第一步 `actions/checkout` 就直接跑测试，结果 runner 上根本没有你的代码，命令当然失败。runner 是一台全新的空机器，每次运行都要重新下载代码。
:::

:::example[📝 例题 1：这份 workflow 何时运行？]
**题目**：某 workflow 的触发设置是 `on: push: branches: [main]`。同事把代码推到 `feature/login` 分支，并开了一个 PR。workflow 会运行吗？

**步骤**：

1. 触发条件只有「推送到 main」。
2. 推送到 `feature/login` 不符合分支条件。
3. 开 PR 也不在触发列表中（没有 `pull_request`）。

**解答**：不会运行。若想在 PR 时检查，需加上 `pull_request:` 触发。
:::

:::example[📝 例题 2：`uses` 与 `run` 的差别]
**题目**：以下两步有什么不同？
A. `uses: actions/setup-python@v5`
B. `run: python -m pytest`

**步骤**：

1. `uses` 引用别人写好的 action，帮你完成一整件事（安装 Python）。
2. `run` 是直接在 runner 上运行你写的命令（跑测试）。
3. 实际工作中常混用：用 action 准备环境，用 `run` 运行自己的命令。

**解答**：A 是借用现成动作，B 是自己下命令。
:::

:::quiz[🧠 小测 8-2]
**1. YAML 靠什么表示层级关系？**
- [x] 缩进（空格）
- [ ] 大括号
- [ ] 句号

> 解析：YAML 用缩进表示层级，缩进错误是 workflow 失败的常见原因。

**2. `actions/checkout@v4` 的作用是？**
- [x] 把仓库的代码下载到 runner
- [ ] 删除仓库
- [ ] 寄出通知信

> 解析：runner 是全新空机器，必须先下载代码才能测试或构建。

**3. `runs-on: ubuntu-latest` 指定了什么？**
- [x] job 运行的操作系统环境
- [ ] 仓库的分支
- [ ] 运行时间

> 解析：`runs-on` 决定 runner 的操作系统，如 Ubuntu、Windows 或 macOS。

**4. step 中 `run:` 后面写的是什么？**
- [x] 直接在 runner 上运行的命令
- [ ] 审查者的名字
- [ ] 网站网址

> 解析：`run` 运行命令，`uses` 则引用现成的 action。
:::

## 8-3 常见用途：跑测试、检查链接、自动部署 Pages

Actions 的用途很广，但入门阶段最常见的是三种，正好对应「检查质量」与「自动发布」。

**一、跑测试（CI）。** 每次推送或开 PR 就自动运行测试套件，确保新代码没有弄坏旧功能。这种「频繁整合、自动验证」的做法称为**持续集成（Continuous Integration，CI）**。第 6 章提过 PR 页面下方的检查结果，多半就是 Actions 跑出来的。把测试设为合并前的必要检查，可以避免坏掉的代码进入 `main`。

**二、检查链接与格式。** 文档站与博客最怕链接失效。可以排程或在每次推送时，用现成的链接检查 action 扫描所有 Markdown 文件，发现死链接就让 workflow 失败并通知维护者。同理也能自动检查代码格式、拼写或文件结构，让「规则」由机器运行，而不是靠人记得。

**三、自动部署 GitHub Pages。** 第 7 章介绍的 Pages 有两种发布来源，其中「GitHub Actions」适合需要先构建的网站：workflow 先把原始文件构建成最终网站（例如用静态网站生成器），再把成品部署到 Pages。流程大致是：

```yaml
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: 构建网站
        run: ./build.sh
      - name: 部署到 Pages
        uses: actions/deploy-pages@v4
```

（实际部署还需要上传成品等步骤与权限设置，GitHub 在 Pages 设置页提供现成模板，照着选即可。）这种「推送后自动构建并上线」的做法称为**持续部署（Continuous Deployment，CD）**，CI 与 CD 合称 CI/CD。

选择用途时记得：Actions 适合「每次变更都要做、步骤固定」的工作。需要人工判断的事（例如决定文章写得好不好）不要硬塞给自动化；自动化负责检查与发布，人负责决策。

:::tip[💡 小技巧]
从一个最小的 workflow 开始：只跑测试、只检查一件事，确认它稳定通过后再慢慢加步骤。一次塞太多功能，失败时很难找出是哪一步出问题。
:::

:::warning[⚠️ 常见错误]
workflow 失败就直接忽略、照样合并 PR。红色叉号代表某项检查没通过，应该先点进记录看错误信息、修正后再合并，否则自动检查就失去意义。
:::

:::example[📝 例题 1：这属于 CI 还是 CD？]
**题目**：以下两个 workflow 分别属于 CI 还是 CD？
A. 开 PR 时自动跑全部测试
B. 合并到 main 后自动构建并部署网站

**步骤**：

1. A 的目的是验证代码质量，是持续集成（CI）。
2. B 的目的是把成品自动发布上线，是持续部署（CD）。

**解答**：A 是 CI，B 是 CD。
:::

:::example[📝 例题 2：文档站的自动检查]
**题目**：一个文档站经常出现失效链接，维护者希望每次有人推送文档时就自动检查，发现死链接就标记失败。应该如何设计 workflow？

**步骤**：

1. 触发条件选 `push`（可限制在 main 分支），也可以加上 `pull_request` 在合并前先检查。
2. step 先 `actions/checkout` 下载文档，再用链接检查 action 扫描 Markdown 文件。
3. 检查失败时 workflow 显示红色叉号，维护者从记录中看到是哪个链接失效。

**解答**：以 push／PR 触发，checkout 后运行链接检查，让死链接在合并前就被发现。
:::

:::quiz[🧠 小测 8-3]
**1. CI（持续集成）的核心想法是？**
- [x] 每次变更都自动验证，及早发现问题
- [ ] 一年才整合一次代码
- [ ] 不写测试也能保证质量

> 解析：CI 靠频繁整合与自动测试，让问题在出现当下就被发现。

**2. PR 页面下方显示的检查结果，通常来自？**
- [x] GitHub Actions 运行的 workflow
- [ ] 访客的留言
- [ ] 浏览器的书签

> 解析：以 `pull_request` 触发的 workflow，结果会显示在 PR 页面。

**3. 什么情况下 Pages 适合用 Actions 部署？**
- [x] 网站需要先构建（例如用静态网站生成器）再发布
- [ ] 网站只有一个现成的 HTML 文件
- [ ] 不想让任何人看到网站

> 解析：需要构建步骤时，用 Actions 构建后部署；现成文件直接从分支发布即可。

**4. workflow 显示红色叉号时，正确做法是？**
- [x] 点进记录看错误信息，修正后再合并
- [ ] 忽略它直接合并
- [ ] 删除仓库

> 解析：红色叉号代表检查失败，先看记录找出原因并修正。
:::

## 8-4 免费额度、安全与 secrets

Actions 好用，但有两个方面必须先理解：**额度**与**安全**。

**免费额度。** 对公开仓库，GitHub 提供的标准 runner 通常免费且不计分钟数；私有仓库则有每月免费分钟数，超过后按方案计费（实际数字以 GitHub 官方定价页为准，方案会调整）。不同操作系统的分钟消耗倍率不同，macOS runner 通常最贵。另外，workflow 运行有时间上限，卡住的流程会被自动中止；也可以自己设置 `timeout-minutes`，避免失控的流程浪费额度。

**secrets（密钥管理）。** 有些自动化需要密钥，例如部署到其他服务的令牌、调用外部 API 的密码。这些值**绝对不能直接写进 workflow 文件或任何仓库文件**，因为仓库内容可能被任何人看到（公开仓库更是如此），而且写进版本历史后，即使删掉文件，旧记录里仍然找得到。

正确做法是使用 **secrets**：到仓库 **Settings → Secrets and variables → Actions** 新增一笔 secret（名称加值），workflow 里用 `${{ secrets.名称 }}` 引用：

```yaml
      - name: 部署
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
        run: ./deploy.sh
```

secret 的值在运行记录中会被自动遮蔽（显示为 `***`），仓库浏览者也看不到原文。来自 fork 的 Pull Request 默认拿不到 secrets，这是为了防止陌生人用你的密钥做坏事，不要为了方便就放宽这个保护。

**第三方 action 的风险。** `uses:` 引用的 action 是别人写的程序，会在你的 runner 上运行、能接触你的代码与 secrets。使用前注意：

1. **优先选官方或知名维护者**的 action（例如 `actions/` 开头的官方 action），并看它的仓库是否持续维护。
2. **锁定版本**：写 `@v4` 这类版本号；要求更高时可锁定到完整的 commit SHA，避免上游被篡改时自动跟进。
3. **最小权限**：在 workflow 加上 `permissions: contents: read` 等设置，只给必要的权限，不要默认全开。
4. **小心危险触发**：`pull_request_target` 等触发会在「有权限」的情境运行外来代码，初学者应避免使用，或先完全理解风险再用。

:::warning[⚠️ 常见错误]
把 API 密钥直接写在 workflow 文件里，想说「之后再删掉就好」。只要推送过，密钥就进入版本历史，公开仓库等于把密钥公开给全世界；正确做法是放进 secrets，已经泄露的密钥则要立刻作废换新。
:::

:::try[🧪 试试看]
1. 在一个练习用仓库建立 `.github/workflows/ci.yml`，内容使用 8-2 的示例（把测试命令换成 `echo "Hello, Actions"` 也可以）。
2. 推送后到 Actions 选项卡，观察 workflow 运行过程，点开每个 step 看记录。
3. 故意把命令改成一个会失败的命令（例如 `exit 1`），推送后观察红色叉号与错误记录。
4. 把 workflow 改回正确版本，并试着用 `workflow_dispatch` 在网页上手动启动一次。
:::

:::challenge[🔥 挑战题]
1. 为你的 workflow 加上 `permissions: contents: read`，确认它仍能正常运行；想想看，哪些工作会需要更高的权限？
2. 新增一个排程触发（`schedule`），让 workflow 每周自动运行一次链接检查或测试，并注意 cron 时间以 UTC 计算，换算成你所在时区是几点。
3. 检查你用过的第三方 action：维护者是谁、最近是否更新、版本是否锁定？列出一份你愿意信任的清单与理由。
:::

:::key[🔑 名词卡]
**GitHub Actions**：GitHub 内置的自动化服务。**workflow**：一份自动化配置文件，放在 `.github/workflows/`。**job**：workflow 中的工作单位，在一台机器上运行。**step**：job 中依序运行的每个小动作。**runner**：实际运行 job 的电脑。**触发条件（trigger）**：决定 workflow 何时启动的事件，如 `push`、`pull_request`。**action**：别人写好、可被 `uses:` 引用的现成动作。**YAML**：workflow 使用的配置格式，靠缩进表示层级。**CI**：持续集成，每次变更自动验证。**CD**：持续部署，自动构建并发布。**secrets**：安全存放密钥的机制，用 `${{ secrets.名称 }}` 引用。**`permissions`**：限制 workflow 权限范围的设置。**`workflow_dispatch`**：手动启动 workflow 的触发方式。
:::

:::example[📝 例题 1：密钥应该放哪里？]
**题目**：小华的部署 workflow 需要一组 API 密钥。他把密钥直接写在 `.yml` 文件里并推送到公开仓库。这样做有什么问题？应该怎么改？

**步骤**：

1. 公开仓库的文件任何人都能看，密钥等于直接公开。
2. 即使事后删除，密钥仍留在版本历史中，必须立刻作废并换新。
3. 正确做法：把新密钥存入 Settings → Secrets and variables → Actions，workflow 用 `${{ secrets.名称 }}` 引用。

**解答**：密钥已泄露，要作废换新，并改用 secrets 存放。
:::

:::example[📝 例题 2：评估第三方 action]
**题目**：小美找到两个功能相同的 action：A 由官方 `actions` 组织维护、每月更新；B 由个人账号发布、两年没更新、说明文档简略。她应该选哪个？还要注意什么？

**步骤**：

1. A 维护活跃且来源可信，风险较低。
2. B 长期未更新，可能有未修复的安全问题，也难以确认程序内容。
3. 无论选哪个，都应锁定版本，并用 `permissions` 限制 workflow 权限。

**解答**：选 A，并锁定版本、设置最小权限。
:::

:::quiz[🧠 小测 8-4]
**1. API 密钥应该存放在哪里？**
- [x] 仓库的 secrets（Settings → Secrets and variables → Actions）
- [ ] workflow 文件里直接写明
- [ ] README 的最下方

> 解析：secrets 会遮蔽密钥原文；写进文件等于公开并留在版本历史中。

**2. 在 workflow 中引用 secret 的写法是？**
- [x] `${{ secrets.名称 }}`
- [ ] 直接贴上密钥原文
- [ ] 用文件名代替

> 解析：用 `${{ secrets.名称 }}` 引用，运行记录中会自动遮蔽实际值。

**3. 关于免费额度，下列叙述何者正确？**
- [x] 公开仓库的标准 runner 通常免费，私有仓库有每月免费分钟数
- [ ] 所有仓库都完全免费无上限
- [ ] Actions 必须付费才能使用

> 解析：公开与私有仓库的计费方式不同，实际数字以官方定价页为准。

**4. 使用第三方 action 前，下列哪一项是正确的安全习惯？**
- [x] 选可信维护者、锁定版本、设置最小权限
- [ ] 随便选一个能跑的就好
- [ ] 把所有 secrets 都开放给它

> 解析：第三方 action 会在你的 runner 上运行，来源、版本与权限都要把关。
:::

:::exam[🏆 大测：第 8 章]
**1. GitHub Actions 的 workflow 文件放在哪里？**
- [x] `.github/workflows/`
- [ ] 仓库根目录
- [ ] 个人主页

> 解析：GitHub 只读取 `.github/workflows/` 中的 YAML 文件。

**2. 下列哪一组对应正确？**
- [x] workflow 包含 job，job 包含 step，job 在 runner 上运行
- [ ] step 包含 workflow，workflow 在 job 上运行
- [ ] runner 包含 step，step 包含 job

> 解析：层级关系是 workflow → job → step，runner 是运行 job 的电脑。

**3. 哪种触发会在开 Pull Request 时运行 workflow？**
- [x] `pull_request`
- [ ] `schedule`
- [ ] `workflow_dispatch`

> 解析：`pull_request` 在开 PR 或更新 PR 时触发，结果显示在 PR 页面。

**4. YAML 格式靠什么表示层级？**
- [x] 缩进
- [ ] 大括号
- [ ] 分号

> 解析：YAML 用空格缩进表示层级，缩进错误是常见失败原因。

**5. 几乎每个 workflow 第一步都要做的事是？**
- [x] 用 `actions/checkout` 下载代码到 runner
- [ ] 删除 main 分支
- [ ] 寄信通知所有人

> 解析：runner 是全新空机器，必须先下载代码。

**6. `uses:` 与 `run:` 的差别是？**
- [x] `uses` 引用现成 action，`run` 直接运行命令
- [ ] 两者完全相同
- [ ] `run` 只能用在 Windows

> 解析：`uses` 借用别人写好的动作，`run` 运行自己写的命令。

**7. CI 的意思是？**
- [x] 持续集成：每次变更自动验证
- [ ] 取消所有测试
- [ ] 把代码印出来

> 解析：CI 靠频繁整合与自动测试及早发现问题。

**8. 密钥泄露到公开仓库后，正确处理是？**
- [x] 立刻作废该密钥并换新，之后改用 secrets
- [ ] 删掉文件就没事了
- [ ] 把仓库改名

> 解析：密钥已进入版本历史并公开，必须作废换新。

**9. 引用 secret 的正确写法是？**
- [x] `${{ secrets.名称 }}`
- [ ] 把密钥写在注释里
- [ ] 用自己的密码代替

> 解析：secrets 通过 `${{ secrets.名称 }}` 引用，记录中会遮蔽原文。

**10. 使用第三方 action 的安全原则不包括下列哪一项？**
- [x] 给它所有权限以免出错
- [ ] 优先选官方或知名维护者
- [ ] 锁定版本并设置最小权限

> 解析：权限应最小化；来源可信与版本锁定才是正确原则。
:::
