---
title: '安全：Dependabot、secret scanning 与权限'
order: 7
level: 3
minutes: 26
summary: '学会管理 GitHub 仓库的安全风险：看懂 Dependabot 警报、设置版本更新、处理泄露的密钥，并以最小权限原则管理 token、Actions 权限与双重验证。'
---

:::note[📌 本章重点]
项目的安全问题大多不是来自自己写的代码，而是来自三个地方：用到的第三方软件包有已知漏洞、密钥不小心被提交进仓库、以及账号与 token 的权限开得太大。这一章介绍 GitHub 内置的三道防线：Dependabot 负责盯住依赖软件包，secret scanning 负责拦截与发现泄露的密钥，最小权限原则则让即使出事，损害也控制在最小范围。
:::

## 7-1 依赖风险与 Dependabot 警报

现代项目很少从零写起。一个网站可能用到数十个直接依赖的软件包，而每个软件包又再依赖其他软件包，称为**传递依赖（transitive dependencies）**。全部加起来，项目实际执行的第三方代码往往远多于自己写的代码。这些软件包只要其中一个被发现安全漏洞，整个项目就可能受影响，这就是**依赖风险**，也称为供应链风险的一部分。

GitHub 为此提供三个互相配合的功能：

- **Dependency graph（依赖图）**：自动解析 `package.json`、`requirements.txt`、`Gemfile.lock` 等清单文件，列出项目用到的所有软件包与版本，位置在仓库的「Insights → Dependency graph」。
- **Dependabot alerts（警报）**：把依赖图与 GitHub 的漏洞数据库（GitHub Advisory Database）比对，发现你用的版本有已知漏洞时，在「Security」标签页发出警报。
- **Dependabot security updates（安全更新）**：开启后，Dependabot 会自动开 Pull Request，把有漏洞的软件包升级到已修复的版本。

每一则警报包含几个重要信息，阅读时要逐项确认：

| 字段 | 含义 | 判断方式 |
| --- | --- | --- |
| Severity（严重程度） | Critical／High／Moderate／Low | 先处理 Critical 与 High |
| Vulnerable versions | 受影响的版本范围 | 确认自己是否落在范围内 |
| Patched version | 已修复的版本 | 升级目标 |
| CVE／GHSA 编号 | 漏洞的公开识别码 | 查阅详情与影响范围 |
| Dependency | 是直接依赖还是传递依赖 | 传递依赖通常要升级上层软件包 |

处理警报的标准流程如下：

1. **先看严重程度与可利用条件**：漏洞描述会说明需要什么条件才会被触发，例如「处理不受信任的输入时」。若你的项目根本没有用到该功能，风险较低，但仍应排入修复计划。
2. **升级到修复版本**：优先合并 Dependabot 开的安全更新 PR；若没有自动 PR，手动更新清单文件并重新生成 lock 文件。
3. **跑测试再合并**：升级可能带来不兼容变更，CI 通过后才合并。
4. **无法立刻升级时先缓解**：例如暂时停用相关功能、限制输入来源，并在警报上留下说明与期限。
5. **Dismiss（忽略）要有理由**：GitHub 允许以「误报」「风险可接受」等理由关闭警报，但应写明理由，不要为了让清单变干净而随手关闭。

还有一种情况要特别留意：**没有修复版本**。这时可能需要换用其他软件包、改用上层软件包的新版本，或在自己代码中避开有问题的用法。警报页面与漏洞公告通常会给出建议做法。

启用方式：在仓库「Settings → Code security」中开启 Dependency graph、Dependabot alerts 与 Dependabot security updates。公开仓库默认启用警报；私有仓库需要手动开启（部分高级功能依方案而定）。

:::tip[💡 小技巧]
把「Security」标签页加入每周例行检查，并开启警报的电子邮件或通知订阅。漏洞公开后往往很快被利用，警报出现的第一天就处理，远比一个月后一次清完安全。
:::

:::warning[⚠️ 常见错误]
看到警报就直接按 Dismiss，或只升级清单文件却没有更新 lock 文件。前者把风险藏起来而不是解决；后者会让实际安装的版本仍然停留在有漏洞的版本，警报也不会消失。
:::

:::example[📝 例题 1：先处理哪一则警报？]
**题目**：仓库同时出现三则警报：A. High 严重程度，软件包负责处理用户上传的文件；B. Low 严重程度，软件包只用于本地开发工具；C. Critical 严重程度，但受影响的功能在项目中没有启用。应该先处理哪一则？

**步骤**：

1. 先看严重程度：C 是 Critical，A 是 High，B 是 Low。
2. 再看可利用条件：A 处理不受信任的输入，实际暴露风险最高；C 的功能未启用，短期风险较低；B 只在开发环境使用。
3. 因此先修 A，紧接着排期处理 C（避免日后启用功能时忘记），B 随一般更新处理。

**解答**：先处理 A，再处理 C，最后是 B。严重程度与实际暴露面要一起判断。
:::

:::example[📝 例题 2：传递依赖有漏洞怎么办？]
**题目**：警报指出有漏洞的软件包是传递依赖，你的 `package.json` 里根本没有它。应该怎么做？

**步骤**：

1. 在警报页面或依赖图中查看它是由哪个直接依赖引入的。
2. 先检查该直接依赖是否有新版本改用了已修复的传递依赖，有的话升级直接依赖。
3. 若没有，可用软件包管理工具的覆盖机制（例如 npm 的 `overrides`）指定安全版本，并在 PR 说明中记录原因。
4. 升级后重新生成 lock 文件，确认警报消失并跑完测试。

**解答**：通过升级上层软件包或覆盖版本来修复传递依赖，而不是因为「不是我直接装的」就忽略。
:::

:::quiz[🧠 小测 7-1]
**1. Dependabot alerts 的数据来源与比对方式是？**
- [x] 把依赖图中的软件包版本与 GitHub 漏洞数据库比对
- [ ] 扫描代码中的错别字
- [ ] 检查 commit 消息格式

> 解析：Dependabot 先由 dependency graph 得知你用了哪些软件包与版本，再与 Advisory Database 比对，命中已知漏洞就发出警报。

**2. 下列哪一项是传递依赖？**
- [x] 你安装的软件包自己又依赖的软件包
- [ ] 写在 README 里的软件包
- [ ] 只在测试中使用的软件包

> 解析：直接写在清单文件的是直接依赖；由这些软件包再引入的，就是传递依赖，一样会带来风险。

**3. 收到 High 严重程度的警报，较正确的第一步是？**
- [x] 查看受影响版本、修复版本与触发条件，再安排升级
- [ ] 立刻 Dismiss 让清单变干净
- [ ] 删除整个仓库

> 解析：先理解影响范围与修复版本，再升级并测试；Dismiss 只适用于误报或已评估可接受的风险。

**4. 升级软件包后警报仍未消失，最常见的原因是？**
- [x] lock 文件没有更新，实际安装版本仍是有漏洞的版本
- [ ] GitHub 服务器故障
- [ ] 分支名称不正确

> 解析：清单文件写的是版本范围，lock 文件才锁定实际版本；两者都要更新，警报才会解除。
:::

## 7-2 Dependabot 版本更新设置

上一节的安全更新只在「有漏洞」时才开 PR。**Dependabot version updates（版本更新）**则是定期检查所有依赖，主动开 PR 把软件包升级到最新版本，让项目不要落后太多、日后升级更痛苦。配置文件放在仓库的 `.github/dependabot.yml`。

一个基本示例如下：

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

逐项说明：

- **`package-ecosystem`**：软件包生态系统，例如 `npm`、`pip`、`bundler`、`cargo`、`github-actions`。一个项目用了几种，就写几个项目；`github-actions` 能帮忙更新 workflow 里用到的 action 版本，很容易被忘记。
- **`directory`**：清单文件所在目录。monorepo 有多个子项目时，每个目录各写一项。
- **`schedule.interval`**：检查频率，可选 `daily`、`weekly`、`monthly`。大多数项目用 `weekly` 就足够，太频繁只会制造 PR 噪音。
- **`open-pull-requests-limit`**：同时开启的更新 PR 上限，避免一次涌入几十个 PR。
- **`labels`**：自动加上标签，方便筛选与自动化处理。

高级设置能让更新更可控：

```yaml
    groups:
      minor-and-patch:
        update-types:
          - "minor"
          - "patch"
    ignore:
      - dependency-name: "some-package"
        versions: [">= 3.0.0"]
    commit-message:
      prefix: "chore(deps)"
```

- **`groups`**：把多个软件包的更新合并成一个 PR，例如把所有 minor／patch 更新打包，大幅减少 PR 数量；major 更新则保留独立 PR 逐一审查。
- **`ignore`**：暂时忽略某个软件包或某个版本范围，例如已知新版不兼容时。忽略应附上理由并定期检视，不要永久放着。
- **`commit-message.prefix`**：让 Dependabot 的 commit 符合团队的消息惯例。

处理更新 PR 的原则：

1. **靠 CI 把关**：更新 PR 必须通过测试才合并；没有测试的项目，至少手动启动一次确认主要功能正常。
2. **major 更新逐一审查**：阅读软件包的 release notes，确认有无破坏性变更。
3. **不要长期搁置**：搁置的 PR 会越来越旧、冲突越来越多；不想更新就用 `@dependabot ignore` 指令或设置 `ignore`，并记录原因。
4. **可以在 PR 评论下指令**：例如 `@dependabot rebase` 让它更新分支、`@dependabot recreate` 重新生成 PR。

注意：版本更新与安全更新是两个独立开关。即使没有设置 `dependabot.yml`，只要开启安全更新，有漏洞时仍会收到修复 PR；反之，只设置版本更新而不开警报，就少了漏洞通知。两者应该一起启用。

:::tip[💡 小技巧]
用 `groups` 把 minor 与 patch 更新打包成一个 PR，major 更新分开审查。这样每周通常只多一两个 PR，团队才不会因为噪音而开始忽略 Dependabot。
:::

:::warning[⚠️ 常见错误]
把 `schedule.interval` 设成 `daily` 又不设 `open-pull-requests-limit`，结果 PR 塞爆仓库，团队干脆把 Dependabot 关掉。频率与上限要配合团队实际能审查的速度。
:::

:::example[📝 例题 1：写出 Python 项目的设置]
**题目**：一个 Python 项目的 `requirements.txt` 在根目录，希望每周检查一次更新，同时最多开 3 个 PR。请写出 `dependabot.yml`。

**步骤**：

1. 文件位置固定是 `.github/dependabot.yml`，开头写 `version: 2`。
2. 生态系统填 `pip`，目录填 `/`。
3. 排期填 `weekly`，上限填 `3`。

**解答**：

```yaml
version: 2
updates:
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 3
```
:::

:::example[📝 例题 2：更新 PR 太多怎么办？]
**题目**：团队抱怨每周有十几个 Dependabot PR，看不完。有哪些调整方式？

**步骤**：

1. 用 `groups` 把 minor／patch 更新合并成一个 PR。
2. 把 `schedule.interval` 改为 `weekly` 甚至 `monthly`（安全更新不受影响，仍会即时开 PR）。
3. 设置 `open-pull-requests-limit` 控制同时开启的数量。
4. 对暂时不能升级的软件包用 `ignore` 并记录原因。

**解答**：分组打包、降低频率、设上限、忽略特殊软件包，四者配合即可把噪音降到可管理的程度。
:::

:::quiz[🧠 小测 7-2]
**1. Dependabot 版本更新的配置文件放在哪里？**
- [x] `.github/dependabot.yml`
- [ ] `README.md`
- [ ] `.gitignore`

> 解析：配置文件固定放在 `.github/dependabot.yml`，Dependabot 会自动读取。

**2. `package-ecosystem: "github-actions"` 的用途是？**
- [x] 更新 workflow 中使用的 action 版本
- [ ] 更新 GitHub 账号设置
- [ ] 删除旧的 workflow

> 解析：actions 本身也是依赖，同样会过时或有漏洞，应纳入 Dependabot 管理。

**3. `groups` 设置主要解决什么问题？**
- [x] 把多个更新合并成一个 PR，减少 PR 数量
- [ ] 把团队成员分组
- [ ] 加密软件包清单

> 解析：分组能把同类更新打包，例如所有 minor／patch 更新合成一个 PR 审查。

**4. 版本更新与安全更新的关系是？**
- [x] 两个独立功能，应一起启用
- [ ] 只能二选一
- [ ] 版本更新会自动取代安全更新

> 解析：安全更新针对已知漏洞即时修复；版本更新定期追新。两者互补，缺一不可。
:::

## 7-3 Secret scanning 与泄露处理（撤销、轮换、清历史）

**Secret（密钥）**泛指不该公开的凭据：API key、访问 token、密码、私钥、数据库连接字符串等。一旦密钥被提交进 Git，问题比一般文件大得多，因为 Git 会保存完整历史：即使下一个 commit 把它删掉，任何人都能从旧 commit 把它找回来。公开仓库更要假设密钥在推送的瞬间就已被自动化程序扫描并收集。

GitHub 的防线是 **secret scanning**，分成两个时机：

- **Push protection（推送保护）**：在你 `git push` 的当下检查内容，若检测到已知格式的密钥，直接拒绝推送并提示位置。这是最理想的拦截点，因为密钥根本没有进入远程。
- **Secret scanning alerts（警报）**：持续扫描仓库的全部历史与新提交，发现疑似密钥时在「Security」标签页发出警报，包含密钥类型、出现位置与是否仍有效（部分类型支持有效性检查）。

它能识别许多服务的密钥格式，例如 GitHub token、云端服务密钥、支付服务密钥等。检测不到自定义格式的密码，所以不能只依赖它；预防仍要靠习惯：密钥一律放在环境变量或 GitHub 的 **Actions secrets**／**Codespaces secrets** 中，并把 `.env` 等文件写入 `.gitignore`。

万一密钥已经泄露，处理顺序非常重要，**第一步永远是撤销，而不是删文件**：

1. **撤销（revoke）**：立刻到发行该密钥的服务把旧密钥作废。这一步完成后，泄露的密钥就失去作用，争取到后续处理的时间。
2. **轮换（rotate）**：生成新密钥，更新到所有使用它的地方（本地 `.env`、Actions secrets、服务器设置），确认服务正常。
3. **检查使用记录**：查看该服务的访问日志，确认旧密钥在泄露期间有没有异常使用；若有，依服务的流程通报并扩大检查。
4. **清除历史（purge history）**：用 `git filter-repo` 等工具从所有 commit 中移除密钥，再 force push。这一步是为了避免密钥继续散布、也让警报能关闭，但要注意：它会改写全部 commit 的哈希值，所有协作者必须重新 clone 或仔细同步；已经被 fork 或下载的副本也无法收回。
5. **关闭警报并记录**：在 secret scanning 警报上标记处理结果，写下发生原因与预防措施。

为什么顺序不能颠倒？因为清历史需要时间，而且无法保证副本不存在；只要旧密钥还有效，任何拿到它的人都能使用。撤销是唯一能立刻止血的动作。

另外要分清 **secrets 与 variables**：Actions 的 variables 是明文设置（例如部署环境名称），secrets 才是加密存储、运行时遮罩显示的敏感值。把密钥放进 variables 或直接写在 workflow 文件里，等于公开。

:::tip[💡 小技巧]
新仓库建立时就先写好 `.gitignore`（包含 `.env`、`*.pem`、凭据文件），并在「Settings → Code security」开启 push protection。拦截在推送当下，远比事后清历史轻松。
:::

:::warning[⚠️ 常见错误]
发现密钥泄露后，只做一个新 commit 把它删掉就以为没事。旧 commit 里的密钥依然存在且可能仍有效；正确做法是先撤销与轮换，再视情况清除历史。
:::

:::example[📝 例题 1：API key 被推上公开仓库]
**题目**：你不小心把含有 API key 的 `.env` 提交并推送到公开仓库，五分钟后才发现。请列出处理步骤。

**步骤**：

1. 立刻到该 API 服务的后台撤销这把 key。
2. 生成新 key，更新本地与 Actions secrets，确认程序正常。
3. 查看服务的使用记录，确认有无异常调用。
4. 把 `.env` 加入 `.gitignore`，从仓库移除文件；评估是否需要用 `git filter-repo` 清除历史并通知协作者。
5. 在 secret scanning 警报上记录处理结果。

**解答**：撤销 → 轮换 → 查记录 → 清除文件与历史 → 记录。删除文件排在撤销之后，因为止血最优先。
:::

:::example[📝 例题 2：push protection 挡下推送]
**题目**：`git push` 时 GitHub 拒绝推送，消息指出某个文件含有疑似 token。应该怎么做？

**步骤**：

1. 先不要急着绕过保护；打开消息指出的文件与行号确认。
2. 若真的是密钥：从文件中移除，改用环境变量或 secrets，并修正相关 commit（例如用 `git commit --amend` 或交互式 rebase），再重新推送。同时考虑这把密钥是否曾出现在其他地方，必要时直接轮换。
3. 若确定是误报（例如示例用的假字符串），才依提示链接说明理由并允许推送。

**解答**：先确认、移除密钥并改用 secrets；只有确认误报时才绕过保护，不要养成无条件略过的习惯。
:::

:::quiz[🧠 小测 7-3]
**1. 密钥泄露后，第一件要做的事是？**
- [x] 到发行服务撤销旧密钥
- [ ] 删除含有密钥的文件再 commit
- [ ] 把仓库改成私有

> 解析：撤销能立刻让泄露密钥失效；删文件或改私有设置都无法阻止已取得密钥的人使用它。

**2. 为什么只删除文件无法解决密钥泄露？**
- [x] Git 历史的旧 commit 中仍保存着密钥
- [ ] 文件会自动复原
- [ ] GitHub 不允许删除文件

> 解析：Git 保存完整历史，任何人都能从旧 commit 取回密钥；必须撤销轮换，必要时再清除历史。

**3. Push protection 的作用时机是？**
- [x] 在 `git push` 当下检查并拦截含有密钥的推送
- [ ] 每个月扫描一次
- [ ] 只在合并 PR 时检查

> 解析：Push protection 在密钥进入远程之前就拦截，是成本最低的防线。

**4. Actions secrets 与 variables 的差别是？**
- [x] secrets 加密存储并遮罩显示，variables 是明文设置
- [ ] 两者完全相同
- [ ] variables 比较安全

> 解析：密钥必须放 secrets；variables 适合放非敏感的设置值，放密钥等于公开。
:::

## 7-4 权限最小化：token、Actions 权限与双重验证

**最小权限原则（principle of least privilege）**是整章的总结：每个账号、token 与自动化流程，只给完成工作所必需的最小权限。这样即使某个凭据泄露或某个流程出错，损害也被限制在小范围内。

**Personal access token（PAT）**是程序访问 GitHub 的凭据，有两种：

| 类型 | 特点 | 建议 |
| --- | --- | --- |
| Fine-grained PAT | 可限定仓库范围与逐项权限（只读／读写），必须设到期日 | 优先使用 |
| Classic PAT | 以 scope 为单位，范围较粗（例如 `repo` 涵盖所有仓库） | 只在工具不支持 fine-grained 时使用 |

建立 token 时的原则：只选需要的仓库、权限能只读就不要给读写、到期日设短一点（例如 30 至 90 天）、每个用途各建一个 token 方便个别撤销。token 只在建立时显示一次，应存放在密码管理器或 secrets 中，绝不写进代码。长期不用或用途结束的 token 立刻删除。

**GitHub Actions 的 `GITHUB_TOKEN`** 是每个 workflow 运行时自动生成的临时 token，结束即失效。它的默认权限可能偏宽，应在 workflow 中明确声明：

```yaml
permissions:
  contents: read
  pull-requests: write
```

只列出需要的权限，其余自动为 `none`。例如只跑测试的 workflow 给 `contents: read` 就够了；需要评论 PR 的才加 `pull-requests: write`。也可以在仓库「Settings → Actions → General」把默认权限改为只读，让每个 workflow 必须主动申请写入权限。另外注意：来自 fork 的 PR 默认拿不到 secrets，`GITHUB_TOKEN` 也是只读，这是保护仓库的设计，不要为了方便而放宽。

**账号层面的防护**同样重要，因为账号被入侵等于所有仓库一起出事：

- **双重验证（2FA）**：在「Settings → Password and authentication」启用，优先使用验证器 app 或通行密钥（passkey），并妥善保存恢复码。组织可以强制要求所有成员启用 2FA（下一章介绍）。
- **定期检视授权**：检查已授权的 OAuth apps 与 GitHub Apps，移除不再使用的；安装新 app 前先看它要求的权限是否合理。
- **SSH 密钥管理**：每台设备用独立密钥，设备遗失或停用时逐一移除；私钥设置密码保护。
- **提交签名（commit signing）**：用 GPG 或 SSH 密钥签署 commit，让 GitHub 显示 Verified，证明提交确实来自你。

把这些做法串起来，就是一套完整的防护：账号有 2FA、token 范围小且会到期、Actions 权限逐项声明、密钥不进仓库、依赖漏洞有人盯。任何一层被突破，其他层仍能限制损害。

:::tip[💡 小技巧]
在每个 workflow 文件最上方就写 `permissions:` 区块，先给只读、需要时再逐项加。写在文件里的好处是权限变更会经过 code review，不会有人默默放宽。
:::

:::warning[⚠️ 常见错误]
为了省事建立一个永不过期、拥有全部权限的 classic PAT，到处共用。一旦泄露，等于交出整个账号；而且共用 token 无法判断是哪个用途出问题，也无法只撤销其中一个。
:::

:::example[📝 例题 1：帮部署脚本建立 token]
**题目**：一支部署脚本需要读取某个私有仓库的内容并建立 release。应该如何建立 token？

**步骤**：

1. 选择 fine-grained PAT。
2. 仓库范围只选该仓库。
3. 权限只给 Contents 的读写（建立 release 需要），其余不给。
4. 到期日设 90 天，并在日历记录轮换时间。
5. 把 token 存入部署环境的 secrets，不写进脚本。

**解答**：用限定仓库、限定权限、有限期限的 fine-grained PAT，并存放在 secrets 中。
:::

:::example[📝 例题 2：workflow 权限该给多少？]
**题目**：一个 workflow 只负责在 PR 上跑测试，另一个负责在合并后自动建立 release tag 并推送。两者的 `permissions` 应如何设置？

**步骤**：

1. 测试 workflow 只需读取代码：`contents: read`。
2. 发布 workflow 需要推送 tag：`contents: write`。
3. 两者都不需要其他权限，未列出的自动为 `none`。

**解答**：测试给 `contents: read`，发布给 `contents: write`；依工作内容逐项给权限，而不是全部给写入。
:::

:::quiz[🧠 小测 7-4]
**1. 最小权限原则的意思是？**
- [x] 只给完成工作必需的最小权限
- [ ] 所有人都给管理员权限比较方便
- [ ] 权限越大越安全

> 解析：权限越小，凭据泄露或流程出错时的损害范围越小。

**2. Fine-grained PAT 相较于 classic PAT 的优点是？**
- [x] 可限定仓库与逐项权限，并设置到期日
- [ ] 永远不会过期
- [ ] 不需要保管

> 解析：fine-grained PAT 能把范围缩到单一仓库与必要权限，是目前建议的选择。

**3. workflow 中声明 `permissions: contents: read` 后，其他未列出的权限会？**
- [x] 自动变成 none
- [ ] 维持默认的写入权限
- [ ] 全部变成管理员

> 解析：只要声明了 permissions 区块，未列出的权限一律为 none，必须逐项申请。

**4. 下列哪一项是账号层面的基本防护？**
- [x] 启用双重验证（2FA）并保存恢复码
- [ ] 把密码写在 README 里方便查询
- [ ] 所有设备共用同一把 SSH 私钥

> 解析：2FA 让即使密码泄露，攻击者仍难以登录；恢复码则保障自己不会被锁在门外。
:::

:::try[🧪 试试看]
1. 打开一个自己的仓库，到「Settings → Code security」确认 dependency graph、Dependabot alerts、secret scanning 与 push protection 是否已开启。
2. 新增 `.github/dependabot.yml`，为项目的生态系统设置每周更新，并加上 `github-actions`。
3. 检查账号的「Settings → Developer settings」，删除不再使用的 token，把长期 token 改成 fine-grained 并设到期日。
4. 为一个 workflow 加上 `permissions:` 区块，只保留它真正需要的权限。
5. 确认账号已启用双重验证，并把恢复码存放在安全的地方。
:::

:::challenge[🔥 挑战题]
1. 为 Dependabot 设置 `groups`，把 minor／patch 更新打包、major 更新分开，并观察一周后 PR 数量的变化。
2. 盘点仓库的 Actions secrets 与 variables，确认没有密钥误放在 variables，workflow 文件中也没有写死的凭据。
3. 想想看：如果一个拥有 `contents: write` 的 workflow 会执行来自 PR 的代码，可能有什么风险？可以用哪些设置降低风险？
:::

:::key[🔑 名词卡]
**依赖风险**：第三方软件包的漏洞连带影响项目。**Dependency graph**：GitHub 自动整理的软件包清单。**Dependabot alerts**：发现已知漏洞时的警报。**Security updates**：自动开 PR 修复有漏洞的软件包。**Version updates**：依 `dependabot.yml` 定期追新版本。**传递依赖**：软件包再引入的软件包。**Secret scanning**：扫描仓库中的泄露密钥。**Push protection**：推送当下拦截密钥。**撤销／轮换**：作废旧密钥并换发新密钥。**最小权限原则**：只给必需的最小权限。**Fine-grained PAT**：可限定范围与期限的个人访问 token。**`GITHUB_TOKEN`**：Actions 运行时的临时 token。**双重验证（2FA）**：密码之外再加一层验证。
:::

:::exam[🏆 大测：第 7 章]
**1. 项目依赖风险主要来自哪里？**
- [x] 第三方软件包（包含传递依赖）存在已知漏洞
- [ ] commit 数量太多
- [ ] 分支名称太长

> 解析：项目执行的第三方代码往往多于自己写的，任一软件包的漏洞都可能影响整个项目。

**2. Dependabot security updates 的作用是？**
- [x] 自动开 PR 把有漏洞的软件包升级到修复版本
- [ ] 自动删除有漏洞的文件
- [ ] 封锁所有 PR

> 解析：安全更新针对警报自动生成修复 PR，审查与测试通过后合并即可。

**3. 警报显示严重程度 Critical，但受影响功能未启用，较正确的处理是？**
- [x] 排期升级并记录原因，而不是直接忽略
- [ ] 立刻 Dismiss 且不留说明
- [ ] 删除仓库

> 解析：功能未启用只是短期风险较低；日后启用或升级其他软件包时仍可能暴露，应排期修复。

**4. `dependabot.yml` 中 `open-pull-requests-limit` 的用途是？**
- [x] 限制同时开启的更新 PR 数量
- [ ] 限制仓库成员人数
- [ ] 限制 commit 大小

> 解析：控制 PR 数量能避免更新噪音塞爆仓库，让团队愿意持续审查。

**5. 想把 minor／patch 更新合并成一个 PR，应使用哪个设置？**
- [x] `groups`
- [ ] `ignore`
- [ ] `schedule`

> 解析：`groups` 能把同类更新打包；`ignore` 是忽略、`schedule` 是频率。

**6. 密钥泄露后，正确的处理顺序是？**
- [x] 撤销 → 轮换 → 查记录 → 清除历史
- [ ] 清除历史 → 撤销 → 轮换
- [ ] 删除文件 → 什么都不用做

> 解析：撤销先止血，轮换恢复服务，查记录确认影响，最后才清除历史避免继续散布。

**7. 为什么清除 Git 历史无法完全收回泄露的密钥？**
- [x] 已被 fork 或下载的副本无法收回
- [ ] GitHub 不允许 force push
- [ ] 历史清除会删除整个仓库

> 解析：副本一旦散布就无法回收，所以撤销密钥本身才是关键，清历史只是辅助。

**8. Push protection 拦截推送时，第一步应该？**
- [x] 确认被指出的内容是否真的是密钥
- [ ] 无条件绕过保护
- [ ] 关闭 secret scanning

> 解析：先确认真伪；是密钥就移除并改用 secrets，确认误报才说明理由后允许推送。

**9. 建立 personal access token 时，较安全的做法是？**
- [x] 使用 fine-grained PAT，限定仓库、权限与到期日
- [ ] 建立永不过期的 classic PAT 共用到所有工具
- [ ] 把 token 写进代码方便使用

> 解析：限定范围与期限能把泄露损害降到最低；共用且永不过期的 token 风险最高。

**10. 只跑测试的 workflow，`permissions` 应如何设置？**
- [x] `contents: read` 即可
- [ ] 给予全部写入权限
- [ ] 不需要设置，默认最安全

> 解析：测试只需读取代码；明确声明只读能避免默认权限过宽。
:::
