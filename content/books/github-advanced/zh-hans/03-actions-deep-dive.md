---
title: 'GitHub Actions 深入'
order: 3
level: 3
minutes: 26
summary: '深入设计 GitHub Actions workflow：精准设置触发条件、拆分 job 与 step、用 matrix 与 cache 加速、用 artifact 传递产物、安全管理 secrets 与部署环境，并控制权限、成本与调试流程。'
---

:::note[📌 本章重点]
这一章假设读者已经知道 workflow 文件放在 `.github/workflows/`，也写过最基本的 CI。重点不再是“怎样让它跑起来”，而是“怎样设计得可靠、快速、安全又便宜”：触发条件要精准，job 之间的依赖要清楚，重复工作要用 matrix 与 cache 处理，机密数据要用 secrets 与环境保护，权限要收紧到最小范围，出错时要能从 log 快速定位问题。
:::

## 3-1 Workflow 设计：触发、job 与 step

一个 workflow 由三层组成：**触发（trigger）**决定何时执行，**job** 是在独立虚拟机上执行的一组工作，**step** 是 job 内依次执行的单一步骤。设计时先想清楚这三层，文件就不会越写越乱。

**触发条件要写得精准。** 常见触发包括 `push`、`pull_request`、`workflow_dispatch`（手动触发）与 `schedule`（定时触发，cron 使用 UTC 时间）。可以再用 `branches`、`paths`、`types` 缩小范围，避免改一份文档也触发整套昂贵的测试：

```yaml
name: CI
on:
  push:
    branches: [main]
    paths: ['src/**', 'package.json', '.github/workflows/ci.yml']
  pull_request: {branches: [main]}
  workflow_dispatch:   # 手动触发，可再加 inputs 让操作者选参数
  schedule: [{cron: '0 2 * * 1'}]   # 每周一 UTC 02:00

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: 20, cache: npm}
      - run: npm ci && npm test
```

- `paths` 过滤要小心：如果某个检查被设为分支保护的必需检查（required check），而它因为路径不符没有执行，PR 可能会一直等不到该检查而无法合并。这种情况可以让 workflow 永远触发，在 job 内用条件判断跳过重工作。
- `pull_request` 默认在 PR 开启、推送新提交、重新开启时触发；其他时机（例如加上标签）要用 `types` 明确列出。`schedule` 只在默认分支执行且可能延迟，不适合需要精准到分钟的工作。`workflow_dispatch` 配合 `inputs` 可做成手动操作面板，适合部署、数据修复等需要人决定参数的工作。

**job 之间用 `needs` 表达依赖。** 没有依赖关系的 job 会并行执行；写了 `needs` 的 job 会等前置 job 全部成功才开始。把“测试”与“构建”并行跑、最后才部署，可以大幅缩短总时间：

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm test}]
  deploy:
    needs: [lint, test]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "lint 与 test 都通过，开始部署"}]
```

每个 job 都在全新的虚拟机上执行，彼此不共享文件系统；要传递数据必须用 artifact（3-2 节）或 job outputs。job outputs 适合传少量字符串，例如构建产生的版本号：

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    outputs: {version: "${{ steps.meta.outputs.version }}"}
    steps:
      - id: meta
        run: echo "version=1.2.3" >> "$GITHUB_OUTPUT"
  release:
    needs: build
    runs-on: ubuntu-latest
    steps: [{run: 'echo "发布版本 ${{ needs.build.outputs.version }}"'}]
```

**step 有两种：`uses` 与 `run`。** `uses` 引用现成的 action（例如 `actions/checkout@v4`），`run` 直接执行 shell 命令。step 可以用 `if` 加条件、用 `env` 设置环境变量、用 `working-directory` 指定工作目录。多行命令用 `run: |` 块写法。**表达式与 context**（`${{ github.ref }}`、`${{ github.event_name }}`、`${{ runner.os }}`）可在执行时取得信息；`if:` 后面可省略 `${{ }}`。

设计原则有三：**一个 workflow 只做一件事**（CI、部署、定时清理分开）；**快速失败**，便宜的检查放前面或并行执行；**可重现**，action 版本要固定（严格时固定到 commit SHA），不依赖未声明的预装工具版本。
:::tip[💡 小技巧]
把常用的 step 组合抽成 composite action（放在 `.github/actions/` 下），或把整个 workflow 抽成 reusable workflow（用 `workflow_call` 触发），多个仓库就能共用同一套 CI 逻辑，修改时只改一处。
:::
:::warning[⚠️ 常见错误]
在 `if` 条件里把字符串写错或忘记引号，是 workflow“静默不执行”的常见原因。例如 `if: github.ref == 'refs/heads/main'` 才正确；写成 `refs/head/main` 或漏掉 `refs/heads/` 前缀，条件永远不成立，job 会被跳过而不会报错。排查时先到 Actions 页面看 job 是否显示为 skipped。
:::
:::example[📝 例题 1：设计触发条件]
**题目**：某项目希望：推送到 `main` 时跑 CI；开 PR 时跑 CI；每晚 UTC 18:00 跑一次完整回归测试；维护者也能手动触发。请写出 `on` 块。

**步骤**：

1. `push` 与 `pull_request` 都限定 `branches: [main]`。
2. `schedule` 用 cron 表达每天 18:00 UTC：`'0 18 * * *'`，再加上 `workflow_dispatch` 提供手动触发。

**解答**：

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 18 * * *'
  workflow_dispatch:
```
:::
:::example[📝 例题 2：并行与依赖]
**题目**：workflow 有 `lint`、`test`、`build`、`deploy` 四个 job。要求：前三者并行执行，`deploy` 必须等三者全部成功，且只在 `main` 分支执行。请写出 job 骨架。

**步骤**：

1. `lint`、`test`、`build` 不写 `needs`，自然并行。
2. `deploy` 写 `needs: [lint, test, build]`，并加上 `if: github.ref == 'refs/heads/main'`。

**解答**：

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm test}]
  build:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run build}]
  deploy:
    needs: [lint, test, build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "deploy"}]
```
:::
:::quiz[🧠 小测 3-1]
**1. 两个 job 之间没有写 `needs` 时，执行方式是？**
- [x] 并行执行，各自在独立的虚拟机上
- [ ] 按文件中出现的顺序依次执行
- [ ] 只会执行第一个

> 解析：job 默认并行执行；要用 `needs` 明确声明依赖，才会等待前置 job 成功。

**2. `schedule` 触发的 cron 时间使用哪个时区？**
- [x] UTC
- [ ] 仓库拥有者的本地时区
- [ ] 虚拟机所在地区的时区

> 解析：GitHub Actions 的定时任务一律以 UTC 计算，换算本地时间时要注意时差。

**3. job 之间要传递一个版本号字符串，最适合用什么？**
- [x] job outputs 搭配 `$GITHUB_OUTPUT`
- [ ] 直接读取另一个 job 的文件系统
- [ ] 把版本号写进 commit 信息再解析

> 解析：每个 job 在全新虚拟机上执行，不共享文件；少量字符串用 outputs，大量文件用 artifact。

**4. 某个必需检查因为 `paths` 过滤没有执行，PR 可能发生什么事？**
- [x] 一直等不到该检查，无法合并
- [ ] GitHub 会自动把该检查标记为通过
- [ ] PR 会被自动关闭

> 解析：分支保护要求的检查若未执行会处于等待状态；解法是让 workflow 永远触发、在 job 内条件跳过。
:::

## 3-2 Matrix、cache 与 artifact

当同一套测试要在多个版本、多个操作系统上跑，逐一复制 job 是最差的做法。**matrix** 让你用一份定义展开成多个 job 组合：

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      max-parallel: 4
      matrix:  # 以下组合相乘展开
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [18, 20, 22]
        exclude: [{os: macos-latest, node: 18}]
        include: [{os: ubuntu-latest, node: 22, experimental: true}]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: "${{ matrix.node }}", cache: npm}
      - run: npm ci && npm test
```

- `fail-fast: false` 表示某个组合失败时其他组合继续跑完（默认 `true` 会取消其余组合）；`max-parallel` 限制同时执行的组合数；`exclude` 移除不需要的组合，`include` 新增或补充组合的额外字段。
- 组合数会相乘：3 个操作系统 × 3 个版本 = 9 个 job。设计时要克制，只测真正支持的组合，否则成本与等待时间都会膨胀。

**cache 用来加速重复下载。** 每次执行都是全新虚拟机，重新下载依赖包往往是最慢的一步。许多 `setup-*` action 内置 cache 选项，例如 `actions/setup-node` 的 `cache: npm`；需要更细控制时用 `actions/cache`：

```yaml
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: "${{ runner.os }}-npm-${{ hashFiles('package-lock.json') }}"
          restore-keys: "${{ runner.os }}-npm-"
      - run: npm ci
```

`key` 是缓存的标识字符串，常用 `hashFiles` 把锁定文件内容纳入：锁定文件不变就命中完整缓存；锁定文件改变时 key 不同，会退而用 `restore-keys` 的前缀找最近的旧缓存，再补齐差异。要注意三件事：第一，cache 是**加速手段而非正确性保证**，缓存不存在时 workflow 仍必须能正确执行；第二，缓存有容量上限与淘汰机制，久未使用的缓存会被清除；第三，**不要把机密数据放进 cache**，因为能触发 workflow 的人就可能读到它。

**artifact 用来保存与传递文件。** 构建产物、测试报告、覆盖率报告这类“执行后想留下来看或交给下一个 job”的文件，用 `actions/upload-artifact` 上传、`actions/download-artifact` 下载：

```yaml
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/, retention-days: 7}
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/}
      - run: echo "部署 dist/ 的内容"
```

cache 与 artifact 很容易混淆，记住分工：**cache 是给下一次执行加速用的（依赖包），artifact 是这一次执行的产物（构建结果、报告）**。artifact 也可以设置 `if: always()` 让测试失败时仍上传报告，方便事后排查；`retention-days` 控制保留天数，避免无限制累积。
:::tip[💡 小技巧]
测试失败时自动上传 log 与截图：给 upload-artifact 的 step 加上 `if: failure()`，平常不占空间，出事时证据齐全。
:::
:::warning[⚠️ 常见错误]
把 `key` 写死成固定字符串（例如 `key: npm-cache`）会让缓存永远停留在第一次的内容，之后依赖包更新了也读不到新版本，出现“本机正常、CI 怪异”的问题。key 必须包含能反映内容变化的成分，例如锁定文件的 `hashFiles`。
:::
:::example[📝 例题 1：计算 matrix 组合数]
**题目**：matrix 定义 `os: [ubuntu-latest, windows-latest]`、`python: ['3.11', '3.12', '3.13']`，并 `exclude` 掉 `windows-latest` + `3.11` 一组。总共会产生几个 job？

**步骤**：

1. 基本组合：2 × 3 = 6。
2. `exclude` 移除 1 组，6 − 1 = 5。

**解答**：5 个 job。
:::
:::example[📝 例题 2：cache 还是 artifact？]
**题目**：以下三种文件各适合用 cache 还是 artifact？A. 下载好的 npm 包缓存；B. 构建完成的 `dist/`，要交给 deploy job；C. 测试失败时的截图报告。

**步骤**：

1. A 是为了下一次执行加速 → cache。
2. B、C 是这次执行的产物与证据，要跨 job 传递或保留查看 → artifact（C 可加 `if: failure()`）。

**解答**：A 用 cache，B 与 C 用 artifact。
:::
:::quiz[🧠 小测 3-2]
**1. `fail-fast: false` 的作用是？**
- [x] 某个 matrix 组合失败时，其他组合继续执行完
- [ ] 让所有组合执行得更快
- [ ] 失败时自动重跑一次

> 解析：默认 fail-fast 会取消其余组合；设为 false 可以一次看清所有组合的结果。

**2. cache 的 `key` 为什么要包含 `hashFiles('package-lock.json')`？**
- [x] 锁定文件改变时产生新 key，避免读到过期的依赖包缓存
- [ ] 为了让 key 看起来比较专业
- [ ] 因为 key 不能包含固定字符串

> 解析：key 必须反映内容变化；锁定文件一变就用新缓存，配合 restore-keys 还能部分命中旧缓存。

**3. 构建产物要交给下一个 job 部署，应该用什么？**
- [x] `actions/upload-artifact` 与 `actions/download-artifact`
- [ ] cache，因为它比较快
- [ ] 把产物 commit 回仓库

> 解析：artifact 是跨 job 传递本次产物的机制；cache 是给未来执行加速用的。

**4. 下列哪一项不应该放进 cache？**
- [x] 部署用的访问令牌
- [ ] 下载好的依赖包
- [ ] 编译器的中间产物

> 解析：cache 可能被能触发 workflow 的人读取，机密数据应放在 secrets，不要进 cache。
:::

## 3-3 Secrets、环境与部署审批

部署需要令牌、密码、签名密钥这类机密数据。**secrets** 是 GitHub 提供的加密存储：在仓库（或组织、环境）设置中创建，workflow 里用 `${{ secrets.名称 }}` 引用，执行 log 中会自动掩码（mask）其值。

```yaml
    steps:
      - name: 部署
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

- **永远不要把机密写进代码或 workflow 文件**，也不要用 `echo` 输出来测试；掩码不是万无一失，编码或拆分后的值可能绕过掩码。通过 `env` 传给命令，不要直接内嵌在 `run` 字符串里。
- 区分 **secrets**（机密）与 **vars**（非机密设置，如部署区域、功能开关，用 `${{ vars.名称 }}`，可公开查看）。来自 fork 的 PR **拿不到 secrets**，这是刻意的安全设计，不要设计成“fork PR 也必须部署”的流程。

**环境（environment）把部署目标变成一等公民。** 在仓库设置中创建 `staging`、`production` 等环境后，job 可以声明 `environment: production`，并获得三种保护：

1. **必需审批者（required reviewers）**：job 执行前必须有人批准，适合正式环境部署。
2. **等待时间（wait timer）**与**部署分支限制**：批准后再等一段时间才执行（留出取消窗口），且只允许特定分支或标签部署到该环境。

环境也有自己专属的 secrets 与 vars，`production` 的令牌不会被 `staging` 的 job 读到；环境还可以设置 URL，部署完成后在 PR 与仓库页面显示链接：

```yaml
  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: {name: production, url: https://example.com}
    steps:
      - uses: actions/download-artifact@v4
        with: {name: dist}
      - name: 部署到正式环境
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

同名 secret 的优先顺序：环境层级覆盖仓库层级，仓库层级覆盖组织层级。

更进阶的做法是 **OIDC（OpenID Connect）**：workflow 向 GitHub 取得短效身份令牌，再向云服务商换取临时凭据，完全不需要长期保存的云端密钥。启用方式是在 job 的 `permissions` 中加上 `id-token: write`，再使用云服务商提供的登录 action。能用 OIDC 时优先用它，因为没有长期密钥就没有密钥泄露与轮换的烦恼。
:::tip[💡 小技巧]
把“构建”与“部署”拆成两个 job，中间用 artifact 传递产物。这样部署审批等待期间不需要重新构建，而且审批者看到的正是即将部署的那一份产物。
:::
:::warning[⚠️ 常见错误]
为了调试而在 step 里输出 secrets（哪怕只输出一部分）是非常危险的习惯。正确做法是检查“有没有设置”而不是“值是什么”，例如输出长度或只输出是否为空；真的怀疑值错误时，直接到设置页重新填入。
:::
:::example[📝 例题 1：secrets 还是 vars？]
**题目**：以下设置各应放在 secrets 还是 vars？A. 部署令牌；B. 部署区域 `ap-east-1`；C. 数据库密码；D. 是否启用新版界面的开关。

**步骤**：

1. A、C 是机密凭据 → secrets；B、D 是非机密设置，公开也无妨 → vars。

**解答**：A、C 用 secrets；B、D 用 vars。
:::
:::example[📝 例题 2：设计正式环境保护]
**题目**：团队要求：只有 `main` 分支能部署到正式环境，部署前必须有一位维护者批准，且正式环境的令牌不能被其他 job 读到。请说明设置方式。

**步骤**：

1. 创建 `production` environment，部署分支只允许 `main`，required reviewers 设为维护者。
2. 把令牌存为 `production` 环境专属 secret，部署 job 声明 `environment: production`。

**解答**：用 environment 的分支限制＋必需审批者＋环境专属 secret 三者组合达成。
:::
:::quiz[🧠 小测 3-3]
**1. 来自 fork 的 PR 触发的 workflow，为什么拿不到 secrets？**
- [x] 避免陌生人借 PR 取得仓库的机密凭据
- [ ] 因为 fork 的网络比较慢
- [ ] 因为 secrets 只能用在定时触发

> 解析：这是刻意的安全设计；fork PR 的代码未经信任，不能接触机密。

**2. 非机密的设置值（例如部署区域）应该放在哪里？**
- [x] vars，用 `${{ vars.名称 }}` 引用
- [ ] secrets，因为比较安全
- [ ] 直接写死在每一条命令里

> 解析：vars 专为非机密设置设计，可公开查看；secrets 应只放真正的机密。

**3. environment 的 required reviewers 有什么作用？**
- [x] job 执行前必须有人批准，适合正式环境部署
- [ ] 自动审查代码质量
- [ ] 让 job 执行得更快

> 解析：必需审批者是部署审批机制，job 会暂停等待指定人员批准。

**4. OIDC 相比长期保存的云端密钥，优势是什么？**
- [x] 使用短效令牌换取临时凭据，不需保存与轮换长期密钥
- [ ] 执行速度比较快
- [ ] 不需要网络连接

> 解析：OIDC 让 workflow 以短效身份换取临时凭据，消除了长期密钥泄露的风险。
:::

## 3-4 权限、成本与调试

**权限要收紧到最小范围。** 每个 job 都会拿到一个自动生成的 `GITHUB_TOKEN`，默认权限可能比需要的多。在 workflow 或 job 层级声明 `permissions`，只给必要的权限：

```yaml
permissions: {contents: read}

jobs:
  release:
    runs-on: ubuntu-latest
    permissions: {contents: write, pull-requests: write}  # 建 release、评论
    steps: [{uses: actions/checkout@v4}, {run: echo "创建 release"}]
```

只读的 CI 只给 `contents: read`；需要评论、建 release、推送软件包时才在该 job 额外开通。权限越小，万一某个第三方 action 出问题或被入侵，损害范围越有限。同理，第三方 action 应固定版本，严格时固定到完整 commit SHA，避免标签被移动时悄悄换上别的代码。

**concurrency 避免互相踩踏。** 同一个 PR 连续推送多次时，旧的 CI 还没跑完、新的又开始，既浪费资源也可能让部署互相覆盖。用 `concurrency` 把同一组的执行串行化或取消旧的：

```yaml
concurrency: {group: "ci-${{ github.ref }}", cancel-in-progress: true}
```

`group` 是分组键：同一分支的执行归同一组。`cancel-in-progress: true` 表示新执行开始时取消同组的旧执行，适合 CI；部署则通常设为 `false`，让进行中的部署跑完、新的排队等待，避免部署到一半被砍断。
**timeout 防止无限等待。** job 默认最长可跑 6 小时，一个卡住的命令可能白白烧掉大量分钟数。给 job 与关键 step 设置 `timeout-minutes`，让异常及早失败：
```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - {run: npm test, timeout-minutes: 10}
```

**成本主要来自执行分钟数。** 私有仓库的 Actions 分钟数有配额与计费，不同操作系统的倍率不同（Linux 最便宜，Windows 与 macOS 依次更贵），因此：能用 Linux 跑的就不要用 macOS；matrix 组合要克制；用 `paths` 过滤跳过无关变更；用 cache 缩短每一次执行；用 concurrency 取消过时的执行。公开仓库使用标准 runner 通常免费，但仍应避免无意义的浪费，因为等待时间本身就是成本。

**调试从 log 开始。** Actions 页面可以逐 step 展开 log，失败的 step 会标红。实用的调试手法包括：

- **重新执行失败的 job**（Re-run failed jobs）：只重跑失败部分，适合网络暂时故障；但若每次靠重跑才过，代表测试不稳定，要修测试而非养成重跑习惯。
- **开启调试 log 与检查 context**：在 secrets 或 vars 加入 `ACTIONS_STEP_DEBUG: true` 取得详细 log；暂时加 step 输出 `github.event_name`、`github.ref` 等非机密 context，确认条件判断符合预期。
- **在本机重现并先验证 YAML**：把 step 命令逐一在本机执行，区分命令错误与环境差异；缩进错误是 workflow 无法启动的常见原因，推送前用编辑器 YAML 扩展或 `actionlint` 检查。
:::tip[💡 小技巧]
给每个 step 取一个清楚的 `name`。log 里看到“执行单元测试”比看到一长串命令更容易定位失败位置，团队成员也更容易看懂流程。
:::
:::warning[⚠️ 常见错误]
把 `permissions` 设成 `write-all` 或完全不声明，是最常见的权限过宽问题。尤其是会处理外部输入的 workflow（例如按 Issue 内容自动评论），过宽的权限可能被利用来篡改仓库。原则是：默认只读，需要写入的 job 才逐项开通。
:::
:::example[📝 例题 1：选择 concurrency 设置]
**题目**：A 是 PR 的 CI，B 是正式环境部署。两者各适合怎样的 `concurrency` 设置？

**步骤**：

1. CI 只关心最新提交，旧执行可取消 → `group` 用分支或 PR 编号，`cancel-in-progress: true`；部署不可中断 → `group` 用环境名称，`cancel-in-progress: false`。

**解答**：CI 用取消旧执行；部署用排队等待。
:::
:::example[📝 例题 2：CI 跑了 5 小时才失败]
**题目**：某 job 偶尔会卡住数小时才超时失败，浪费大量分钟数。应该如何改善？

**步骤**：

1. 按正常执行时间（例如 8 分钟）给 job 设置 `timeout-minutes: 15`，可疑 step 设置更短超时。
2. 开启调试 log 或上传失败时的 log artifact，找出卡住的命令并修复根源。

**解答**：先用 timeout 止血，再从 log 找出卡住的原因。
:::
:::quiz[🧠 小测 3-4]
**1. `permissions: contents: read` 的用意是？**
- [x] 把 GITHUB_TOKEN 收紧为只读，降低第三方 action 出问题时的损害
- [ ] 让 workflow 执行得更快
- [ ] 让仓库变成只读，谁都不能推送

> 解析：permissions 控制的是该次执行所用令牌的权限；最小权限是基本安全原则。

**2. 正式环境部署的 concurrency 为什么通常设 `cancel-in-progress: false`？**
- [x] 避免部署进行到一半被取消，新的部署排队等待
- [ ] 因为部署不能使用 concurrency
- [ ] 为了让部署跑得更快

> 解析：CI 可以取消旧执行，部署中断却可能留下不一致的状态，因此应排队。

**3. `timeout-minutes` 主要解决什么问题？**
- [x] 命令卡住时及早失败，避免白白消耗数小时的分钟数
- [ ] 网络太慢时自动加速
- [ ] 让定时任务更准时

> 解析：job 默认可跑长达 6 小时；设置合理的超时能及早暴露异常并控制成本。

**4. workflow 完全没有启动、Actions 页面也找不到记录，最先怀疑什么？**
- [x] YAML 语法或缩进错误，文件无法被解析
- [ ] 仓库的星标数太少
- [ ] 电脑的时区设置错误

> 解析：YAML 解析失败时 workflow 不会被注册；推送前用编辑器扩展或 actionlint 检查可避免。
:::
:::try[🧪 试试看]
1. 在一个练习用仓库创建 CI workflow：`push` 到 `main` 与 `pull_request` 时触发，包含 lint 与 test 两个并行 job。
2. 把 test job 改成 matrix，至少涵盖两个版本，并设置 `fail-fast: false`。
3. 为依赖包加上 cache，key 包含锁定文件的 `hashFiles`，比较两次执行的时间差异。
4. 创建 `staging` environment 并设置 required reviewers 为自己，再加一个部署 job 声明该 environment，推送后到 Actions 页面完成审批流程。
5. 给 workflow 加上 `permissions: contents: read`、`concurrency` 与 `timeout-minutes`，连续推送两次，观察旧执行是否被取消。
:::
:::challenge[🔥 挑战题]
1. 把 CI 的共同步骤抽成 composite action 或 reusable workflow，让两个仓库共用，并思考版本如何管理。
2. 设计一个“只在标签推送时执行”的发布 workflow：构建、产生 artifact、创建 release，并说明权限要开通哪些项目。
3. 估算一个 matrix 为 3 个操作系统 × 4 个版本的 workflow 每次触发会产生几个 job；若每个 job 平均 5 分钟，讨论如何用组合删减与 cache 降低成本。
:::
:::key[🔑 名词卡]
**workflow**：一份自动化流程定义，放在 `.github/workflows/`。**trigger**：触发 workflow 的事件，如 `push`、`pull_request`、`schedule`。**job**：在独立虚拟机上执行的一组工作，可用 `needs` 声明依赖。**step**：job 内依次执行的单一步骤，分 `uses` 与 `run` 两种。**matrix**：用一份定义展开多个版本／操作系统组合的机制。**cache**：保存依赖包等内容以加速下一次执行。**artifact**：本次执行的产物文件，可跨 job 传递与下载查看。**secrets**：加密保存的机密值，log 中自动掩码。**vars**：非机密的设置值。**environment**：部署目标，可设置审批、等待时间与分支限制。**OIDC**：以短效身份令牌换取云端临时凭据，免保存长期密钥。**permissions**：限制 `GITHUB_TOKEN` 权限范围的声明。**concurrency**：控制同组执行串行化或取消旧执行的机制。**timeout-minutes**：job 或 step 的最长执行时间。
:::
:::exam[🏆 大测：第 3 章]
**1. 下列哪一个触发适合“维护者手动按下按钮才部署”？**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> 解析：`workflow_dispatch` 提供手动触发，还可搭配 inputs 让操作者选参数。

**2. job A 必须等 job B 成功后才执行，应该怎么写？**
- [x] 在 A 中声明 `needs: B`
- [ ] 把 A 写在 B 的后面就好
- [ ] 在 A 中声明 `after: B`

> 解析：job 默认并行；依赖关系必须用 `needs` 明确声明。

**3. matrix 为 2 个操作系统 × 3 个版本，未做删减时产生几个 job？**
- [x] 6 个
- [ ] 5 个
- [ ] 3 个

> 解析：matrix 组合数相乘：2 × 3 = 6。

**4. cache 与 artifact 的分工是？**
- [x] cache 加速下一次执行，artifact 保存本次产物
- [ ] cache 保存产物，artifact 加速下一次执行
- [ ] 两者完全相同，只是名称不同

> 解析：依赖包放 cache；构建结果与报告放 artifact。

**5. 机密令牌在 workflow 中最安全的传递方式是？**
- [x] 通过 `env` 传入命令，不输出、不写进文件
- [ ] 直接写在 `run` 命令字符串里
- [ ] 写进代码再用 `.gitignore` 排除

> 解析：通过环境变量传递可避免被 shell 展开或出现在进程列表；机密永远不进版本控制。

**6. 正式环境部署前需要人工批准，应该使用什么？**
- [x] environment 的 required reviewers
- [ ] 在命令里加 `sleep` 等待
- [ ] 把部署 job 写成两个

> 解析：environment 的必需审批者会让 job 暂停等待批准，是标准的部署审批机制。

**7. 只读 CI 的 `permissions` 建议设置为？**
- [x] `contents: read`
- [ ] `write-all`
- [ ] 不声明，默认最安全

> 解析：最小权限原则：默认只读，需要写入时才在该 job 逐项开通。

**8. 同一 PR 连续推送，旧 CI 还没跑完，最适合的处理是？**
- [x] 用 `concurrency` 分组并 `cancel-in-progress: true`
- [ ] 等旧 CI 跑完再说
- [ ] 删除 PR 重新开

> 解析：CI 只关心最新提交，取消过时执行可省时间与分钟数。

**9. 下列哪一项最能降低私有仓库的 Actions 成本？**
- [x] 用 Linux runner、克制 matrix 组合、善用 cache 与路径过滤
- [ ] 全部改用 macOS runner
- [ ] 把所有 job 合并成一个超长 job

> 解析：分钟数乘上操作系统倍率是主要成本；减少组合、缩短时间、跳过无关触发最有效。

**10. 测试偶尔失败、重跑就通过，正确的态度是？**
- [x] 视为不稳定测试，找出根源并修复
- [ ] 养成每次重跑的习惯即可
- [ ] 把该测试删除

> 解析：重跑只能处理偶发的基础设施故障；反复不稳定代表测试或程序有问题，必须修复。
:::
