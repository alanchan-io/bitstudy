---
title: 'GitHub API 与自动化'
order: 4
level: 3
minutes: 26
summary: '用程序操作 GitHub：理解 REST API 与个人访问令牌的验证方式、用 gh CLI 完成日常自动化、掌握 GraphQL 与分页及速率限制，并认识 Webhook 与 GitHub App 的事件驱动集成方式。'
---

:::note[📌 本章重点]
网页界面适合人操作，API 适合程序操作。当工作变成“每天检查五十个仓库”“批量创建标签”“把外部系统的事件同步到 Issue”，就该用 API 与自动化工具。这一章依次介绍 REST API 与验证、gh CLI、GraphQL 与速率限制，最后是 Webhook 与 GitHub App 这两种让外部系统与 GitHub 互相通知、互相授权的机制。
:::

## 4-1 REST API 与验证方式（PAT、fine-grained token）

**REST API** 把 GitHub 的资源（仓库、Issue、Pull Request、Release 等）对应到网址，用 HTTP 方法表达操作：`GET` 读取、`POST` 创建、`PATCH` 部分更新、`DELETE` 删除。基础网址是 `https://api.github.com`，例如读取某个仓库：

```bash
curl -H "Accept: application/vnd.github+json" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/repos/OWNER/REPO
```

响应是 JSON，包含名称、描述、星标数、默认分支等字段。两个标头值得养成习惯：`Accept` 指定响应格式，`X-GitHub-Api-Version` 固定 API 版本，避免未来版本变更时程序悄悄坏掉。公开数据可以不验证就读取，但速率限制很低（每小时 60 次，且以 IP 计算）；要读取私有数据或进行写入，就必须验证身份。

**验证方式以令牌（token）为主。** 密码早已不能用于 API。常见的令牌有两种：

| 种类 | 权限模型 | 适用场景 |
| --- | --- | --- |
| 传统 PAT（classic personal access token） | 以 scope 授权，例如 `repo`、`workflow`、`read:org`；范围较粗 | 需要旧有集成兼容、或 fine-grained 尚未支持的操作 |
| Fine-grained token | 逐仓库授权，权限细分到 contents、issues、pull requests 等项目，可设到期日 | 日常自动化的首选，权限最小化 |

使用方式相同：在标头带上 `Authorization: Bearer <令牌>`。令牌本身是机密，实践中应遵守以下纪律：

- **放在环境变量或 secrets 管理中**，不要写进代码、不要 commit、不要贴在 Issue 或 log 里。示例中一律用占位符表示：

```bash
export GITHUB_TOKEN="<your-token>"
curl -H "Accept: application/vnd.github+json" \
     -H "Authorization: Bearer $GITHUB_TOKEN" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/user
```

- **权限最小化**：只读公开数据就不要给写入权限；只需要某个仓库就不要授权全部仓库。fine-grained token 正是为此设计：选定仓库、逐项勾选权限、设置到期日。
- **设置到期日并定期轮换**：令牌泄露时，影响范围由权限与剩余有效期决定。
- **泄露立刻撤销**：在 GitHub 设置中删除该令牌即可使其失效，不需要更改密码。GitHub 也会扫描公开仓库中疑似泄露的令牌并自动撤销，但不能依赖这道防线。

在 GitHub Actions 里，通常不需要自备令牌：每个 job 都有自动生成的 `GITHUB_TOKEN`（第 3 章的 `permissions` 就是控制它的范围），用完即弃。只有跨仓库操作或需要以个人身份行事时，才考虑把 fine-grained token 存入 secrets 使用。

REST API 的操作模式很一致：先查文档找到对应端点（endpoint），确认需要的参数与权限，发送请求，按状态码判断结果——`200` 成功、`201` 创建成功、`401` 未验证、`403` 权限不足或触及速率限制、`404` 不存在（或无权限看见）、`422` 参数验证失败。写自动化程序时，务必处理这些非成功状态，而不是假设永远成功。
:::tip[💡 小技巧]
先用 `gh api`（下一节介绍）或浏览器试调用端点、看清响应结构，再把逻辑写进程序；直接凭想象写解析程序是最常见的浪费时间方式。
:::
:::warning[⚠️ 常见错误]
把令牌写死在脚本里再上传到公开仓库，是最常见的机密泄露来源。即使之后删除该行，令牌仍留在 Git 历史中，必须视为已泄露并立即撤销、重新创建。正确做法是从环境变量读取，并把本机配置文件加入 `.gitignore`。
:::
:::example[📝 例题 1：选择令牌种类]
**题目**：一个定时脚本只需要读取单个私有仓库的 Issue 列表。应该创建哪种令牌、如何设置？

**步骤**：

1. 需求是单个仓库、只读 → fine-grained token 最合适。
2. 授权范围只选该仓库，权限只给 Issues 的只读（以及必要的 Metadata 只读）。
3. 设置合理的到期日，令牌存入执行环境的 secrets 或环境变量。

**解答**：fine-grained token，限单个仓库、Issues 只读、附到期日。
:::
:::example[📝 例题 2：解读状态码]
**题目**：脚本调用 API 创建 Issue，收到 `422` 响应。代表什么？应该如何处理？

**步骤**：

1. `422` 是参数验证失败，不是权限或网络问题。
2. 读取响应 JSON 中的错误信息，通常会指出哪个字段有问题（例如标题为空、标签不存在）。
3. 修正参数后再发送；不要盲目重试同样的请求。

**解答**：参数有误，按错误信息修正后再发送。
:::
:::quiz[🧠 小测 4-1]
**1. REST API 中，创建新资源通常使用哪个 HTTP 方法？**
- [x] `POST`
- [ ] `GET`
- [ ] `DELETE`

> 解析：`GET` 读取、`POST` 创建、`PATCH` 部分更新、`DELETE` 删除。

**2. fine-grained token 相比传统 PAT 的主要优势是？**
- [x] 可逐仓库授权、权限细分、可设到期日
- [ ] 永远不会过期
- [ ] 不需要验证就能使用

> 解析：fine-grained token 让权限最小化成为默认做法，是日常自动化的首选。

**3. 令牌不小心被 commit 到公开仓库，第一步应该做什么？**
- [x] 立即撤销该令牌，再创建新的
- [ ] 删除那一行代码就好
- [ ] 把仓库改成私有

> 解析：令牌已留在 Git 历史与他人可能取得的副本中，必须视为泄露并撤销。

**4. API 响应 `401` 代表什么？**
- [x] 未验证或令牌无效
- [ ] 参数验证失败
- [ ] 资源创建成功

> 解析：`401` 是验证问题；`422` 才是参数验证失败，`201` 是创建成功。
:::

## 4-2 gh CLI 日常自动化

**gh** 是 GitHub 官方命令行工具，把网页上常见的操作搬到终端，并且天生适合写进脚本。登录一次后（`gh auth login`，令牌由系统钥匙串保管），就能操作仓库、PR、Issue、Release、Actions 等：

```bash
gh repo clone OWNER/REPO
gh issue list --label bug --limit 20
gh pr create --title "修正登录错误" --body "说明……" --draft
gh pr checks 123
gh pr merge 123 --squash
gh run list --limit 5
gh run watch
gh release create v1.2.0 --generate-notes
```

gh 的价值在于三个层次。第一层是**取代网页点击**：开 PR、看检查状态、合并，都不用离开终端。第二层是**脚本化输出**：加上 `--json` 指定字段、再用 `--jq` 过滤，输出就能被其他程序消费：

```bash
# 列出所有未关闭的 PR 的编号与标题
gh pr list --json number,title --jq '.[] | "#\(.number) \(.title)"'

# 找出检查失败的 PR 编号
gh pr list --json number,statusCheckRollup \
  --jq '.[] | select(.statusCheckRollup[]?.conclusion == "FAILURE") | .number'
```

第三层是 **`gh api`**：直接调用任意 REST 或 GraphQL 端点，自动带上验证与正确标头，省去自己处理令牌：

```bash
gh api repos/OWNER/REPO
gh api repos/OWNER/REPO/issues --method POST \
  -f title="自动创建的 Issue" \
  -f body="由脚本创建"
gh api user --jq .login
```

`gh api` 还有 `--paginate` 可以自动翻页抓完所有结果（分页概念在 4-3 节详述），以及 `--cache` 缓存响应。对个人自动化而言，先用 gh 完成八成工作，只在需要复杂逻辑时才写程序调用 API，是最有效率的路径。

日常自动化的典型场景包括：

- **批量维护**：用循环为多个仓库创建相同标签、同步设置、检查默认分支保护。
- **状态巡检**：定时执行 `gh run list` 或 `gh pr list`，把失败的 CI、久未处理的 PR 整理成摘要。
- **发布流程**：打标签、创建 release、附上构建产物，一条命令完成。
- **别名（alias）**：把常用组合存成 `gh alias set`，例如把“列出我负责的 PR”存成短命令。

写脚本时有两个纪律：一是**先只读、后写入**，批量写入前先用只读命令列出将受影响的对象，确认无误再执行；二是**让脚本可重复执行**（idempotent），例如创建标签前先检查是否存在，避免第二次执行就报错中断。
:::tip[💡 小技巧]
`gh pr create --fill` 会用 commit 信息自动填写 PR 标题与内容；配合 `--draft` 先开草稿，检查通过后再 `gh pr ready` 转为正式 PR。
:::
:::warning[⚠️ 常见错误]
在脚本里解析 gh 的人类可读输出（表格文字）非常脆弱，字段宽度或语系一变就坏。凡是要给程序消费的输出，一律加 `--json` 指定字段，必要时再用 `--jq` 过滤。
:::
:::example[📝 例题 1：巡检失败的 CI]
**题目**：写一条命令，列出当前仓库最近 10 次 workflow 执行中失败的那些，显示名称与链接。

**步骤**：

1. 用 `gh run list --limit 10` 取得最近执行。
2. 加 `--json name,conclusion,url` 取得结构化字段。
3. 用 `--jq` 筛选 `conclusion` 为 `failure` 的项目。

**解答**：

```bash
gh run list --limit 10 --json name,conclusion,url \
  --jq '.[] | select(.conclusion == "failure") | "\(.name) \(.url)"'
```
:::
:::example[📝 例题 2：批量创建标签]
**题目**：要在当前仓库创建 `bug`、`enhancement`、`documentation` 三个标签，且脚本重复执行不能报错中断。请写出做法。

**步骤**：

1. 用循环逐一处理每个标签名称。
2. 创建时加上 `--force`，已存在时更新而非报错，让脚本可重复执行。
3. 执行后用 `gh label list` 确认结果。

**解答**：

```bash
for label in bug enhancement documentation; do
  gh label create "$label" --force
done
gh label list
```
:::
:::quiz[🧠 小测 4-2]
**1. 脚本要消费 gh 的输出，应该怎么做？**
- [x] 加 `--json` 指定字段，必要时用 `--jq` 过滤
- [ ] 解析表格文字的字段位置
- [ ] 把输出截图后识别

> 解析：人类可读格式不保证稳定；`--json` 才是给程序用的界面。

**2. `gh api` 相比自己用 curl 调用 API 的便利之处是？**
- [x] 自动带上验证与标头，还能自动翻页
- [ ] 不需要网络连接
- [ ] 可以绕过速率限制

> 解析：`gh api` 处理验证、标头与分页，但速率限制依然适用。

**3. 批量写入脚本的正确顺序是？**
- [x] 先用只读命令列出受影响对象，确认后再写入
- [ ] 直接写入，出错再说
- [ ] 先删除所有数据再重建

> 解析：先只读确认范围，能避免批量操作误伤大量对象。

**4. 让脚本可重复执行（idempotent）的意思是？**
- [x] 执行第二次不会报错或造成重复结果
- [ ] 脚本执行速度很快
- [ ] 脚本不需要权限

> 解析：例如创建标签前先检查存在与否，重跑时得到相同结果而不中断。
:::

## 4-3 GraphQL 与分页、速率限制

REST API 每个端点返回固定结构的数据；需要跨资源的组合信息时，往往要发起多次请求，再自己拼装。**GraphQL API** 换一种方式：只有一个端点 `https://api.github.com/graphql`，由调用端在查询中精准描述“我要哪些字段”，服务器只返回那些字段：

```graphql
query {
  viewer {
    login
    repositories(first: 5, orderBy: {field: UPDATED_AT, direction: DESC}) {
      nodes {
        name
        stargazerCount
        defaultBranchRef {
          name
        }
      }
    }
  }
}
```

用 gh 调用 GraphQL 时，变量用 `-F`（类型化）或 `-f`（字符串）传入：

```bash
gh api graphql -f query='
  query($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      name
      issues(states: OPEN) { totalCount }
      pullRequests(states: OPEN) { totalCount }
    }
  }' -F owner=OWNER -F name=REPO
```

GraphQL 的优势是一次请求取得嵌套的组合数据、不多拿不需要的字段；代价是查询语法较复杂、错误信息结构不同，而且某些操作只有 REST 有、某些只有 GraphQL 有。选择原则：简单的单个资源操作用 REST 或 gh 命令；需要跨资源汇总、或 REST 要发起很多次请求才能拼出的数据，用 GraphQL。

**分页是两种 API 都必须面对的课题。** 列表类端点不会一次返回全部结果：

- **REST** 用 `per_page`（每页条数，上限 100）与 `page` 参数，并在响应的 `Link` 标头提供下一页网址。写程序时应跟随 `Link` 标头，而不是自己猜页数。
- **GraphQL** 用游标（cursor）分页：查询时要求 `pageInfo { hasNextPage endCursor }`，下一页把 `endCursor` 作为 `after` 参数传入，直到 `hasNextPage` 为 `false`。

```graphql
query($cursor: String) {
  viewer {
    repositories(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { name }
    }
  }
}
```

只读第一页就假设拿到了全部数据，是自动化程序最常见的隐形错误：数据量小的时候看似正常，项目规模增长后就开始漏数据。用 `gh api --paginate` 可以自动处理 REST 分页；自己写程序时务必把分页循环写完整并测试多页场景。

**速率限制（rate limit）保护平台不被滥用。** 已验证的 REST 请求上限为每小时 5,000 次（以令牌计算）；未验证请求每小时只有 60 次。GraphQL 则以点数（points）计算，每小时 5,000 点，查询越复杂扣点越多。响应标头会告诉你目前状态：`x-ratelimit-limit`（上限）、`x-ratelimit-remaining`（剩余）、`x-ratelimit-reset`（重置时间）。也可以随时查询：

```bash
gh api rate_limit --jq '.resources.core'
```

除了主要限制，还有**次要速率限制**（secondary rate limit）：短时间内大量请求、或大量写入操作，可能收到 `403` 或 `429` 响应，并附带 `retry-after` 标头指示等待秒数。正确的应对方式是：读取标头、按指示等待后再重试（指数退避），而不是立刻疯狂重试——那只会让限制更严格，严重时令牌可能被暂时封锁。

减少请求量的实用技巧：只请求需要的字段（GraphQL）或每页条数开到上限减少往返次数；使用条件请求（conditional request）——带上先前响应的 `ETag` 以 `If-None-Match` 标头询问，数据未变时服务器返回 `304` 且不消耗速率额度；把不常变的数据缓存在本机；批量工作分散在时间上执行，不要集中在同一分钟爆发。
:::tip[💡 小技巧]
在 GraphQL 查询中加入 `rateLimit { cost remaining resetAt }` 字段，就能直接看到这次查询花了多少点数，方便调整查询复杂度。
:::
:::warning[⚠️ 常见错误]
收到 `403` 就假设是权限不足、换一个权限更大的令牌重新发送，常常是误判：`403` 也可能是速率限制。先检查响应内容与 `x-ratelimit-remaining`、`retry-after` 标头，确认是限制问题就等待，而不是扩大权限。
:::
:::example[📝 例题 1：REST 还是 GraphQL？]
**题目**：需要一份报告：某组织下每个仓库的名称、未关闭的 Issue 数、未关闭的 PR 数、最近一次 Release 的标签。用哪种 API 较合适？为什么？

**步骤**：

1. 数据跨越仓库、Issue、PR、Release 四种资源。
2. REST 需要对每个仓库发起多次请求再拼装，请求数随仓库数量线性增长。
3. GraphQL 可以在一次查询中以嵌套结构取得全部字段。

**解答**：用 GraphQL，一次查询取得组合数据，请求数与点数都较省。
:::
:::example[📝 例题 2：处理速率限制]
**题目**：批量脚本执行到一半收到 `429` 响应，标头带有 `retry-after: 60`。脚本应该怎么做？

**步骤**：

1. `429` 表示请求过于频繁，`retry-after` 指示等待 60 秒。
2. 脚本应暂停至少 60 秒后再重试该请求，并降低后续请求速度。
3. 同时记录进度，让脚本中断后能从断点续跑，而不是从头再来。

**解答**：按 `retry-after` 等待后重试并放慢速度，同时保存进度以便续跑。
:::
:::quiz[🧠 小测 4-3]
**1. GraphQL 相比 REST 的主要差异是？**
- [x] 单一端点，由调用端描述要取得的字段
- [ ] 不需要验证
- [ ] 响应格式是 XML

> 解析：GraphQL 用查询语言精准指定字段，一次取得嵌套的组合数据。

**2. GraphQL 分页如何取得下一页？**
- [x] 把上一页的 `endCursor` 作为 `after` 参数传入
- [ ] 把 `page` 参数加一
- [ ] 重新执行同一查询就会自动给下一页

> 解析：GraphQL 用游标分页，按 `pageInfo` 的 `hasNextPage` 与 `endCursor` 逐页取得。

**3. 已验证的 REST API 速率上限大约是？**
- [x] 每小时 5,000 次
- [ ] 每小时 60 次
- [ ] 没有上限

> 解析：已验证为每小时 5,000 次；未验证只有 60 次。

**4. 条件请求（带 `If-None-Match`）收到 `304` 代表什么？**
- [x] 数据未变更，可使用本机缓存，且不消耗速率额度
- [ ] 服务器故障
- [ ] 令牌已过期

> 解析：`304 Not Modified` 表示数据没变，是节省速率额度的标准手法。
:::

## 4-4 Webhook 与 GitHub App 概念

前面三节都是“你的程序主动去问 GitHub”。**Webhook** 反过来：GitHub 在事件发生时主动通知你的服务器。设置时指定一个接收网址（payload URL）、要订阅的事件（例如 `push`、`pull_request`、`issues`）与一个密钥（secret）；事件发生时，GitHub 向该网址发送 HTTP POST，内容是描述事件的 JSON。

典型用途包括：PR 合并后通知聊天工具、Issue 创建时同步到外部工单系统、推送标签时触发外部部署流程。接收端有三件必须做好的事：

1. **验证签名**：GitHub 用密钥对内容计算 HMAC-SHA256，放在 `X-Hub-Signature-256` 标头。接收端必须用同一密钥重新计算并比对，确认请求真的来自 GitHub，而不是任何人伪造的：

```python
import hashlib
import hmac

def verify(secret: bytes, payload: bytes, signature: str) -> bool:
    expected = "sha256=" + hmac.new(
        secret, payload, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
```

注意使用 `hmac.compare_digest` 做常数时间比对，避免时序攻击；密钥只用占位符示意，实际值存放在服务器的 secrets 管理中，绝不写进代码。

2. **快速响应、异步处理**：先返回 `2xx` 表示收到，再把耗时工作放进队列慢慢做。响应太慢或失败时 GitHub 会标记投递失败，事件可能遗失；设置页面可以查看投递记录（deliveries）并手动重新投递（redeliver），调试时非常有用。
3. **处理重复与乱序**：同一个事件可能被投递多次，处理逻辑要能重复执行而不出错（idempotent）；也不要假设事件一定按发生顺序到达，必要时以事件内容中的时间与状态为准。

**GitHub App 是正式集成的标准方式。** 它与个人令牌的差别在于身份与授权模型：

| 面向 | 个人令牌（PAT） | GitHub App |
| --- | --- | --- |
| 身份 | 代表某位用户本人 | 独立的机器人身份（`名称[bot]`） |
| 安装范围 | 绑定个人账号 | 可安装到特定组织／仓库，逐一授权 |
| 权限 | 以 scope 或按仓库的权限设置 | 声明所需权限，安装者批准 |
| 令牌 | 长期有效，需自行保管轮换 | 用私钥换取短效的 installation token（约 1 小时） |
| 事件 | 需另外设置 webhook | 内置 webhook 订阅，随安装自动生效 |

GitHub App 的运行流程是：开发者注册 App 并声明权限与订阅事件；用户把 App 安装到自己的组织或仓库并批准权限；App 用自己的私钥签署 JWT，向 GitHub 换取该安装专属的短效令牌，再以该令牌调用 API；事件发生时，GitHub 通过 App 的 webhook 通知 App 的服务器。

什么时候该用哪一种？个人脚本与一次性自动化用 fine-grained token 或 gh 就够了；要提供给其他人或团队长期使用、需要独立身份与精细授权、或要实时响应事件时，应该做成 GitHub App。把个人令牌分享给整个团队共用是最差的做法：权限过大、无法审计是谁做的、人离职时还要到处换令牌。

最后把本章的工具放在一起看：**REST／GraphQL 是主动查询与操作的界面，gh 是它们的命令行封装，Webhook 是事件通知通道，GitHub App 是把身份、权限与事件打包好的正式集成方式。** 设计自动化时先问三个问题：谁的身份在操作？是主动查询还是被动通知？权限最小范围是什么？答案自然会指向合适的工具。
:::tip[💡 小技巧]
开发 webhook 时，用投递记录页面的 redeliver 功能重新发送真实事件来调试，比自己手工伪造 JSON 更接近真实场景；也可以先把接收网址指向一个请求检查工具，确认事件内容结构再写处理逻辑。
:::
:::warning[⚠️ 常见错误]
不验证 webhook 签名就直接处理内容，等于把接收网址变成任何人都能调用的公开界面：伪造的“PR 已合并”事件可能触发部署。签名验证是必要步骤，不是可选的最佳实践。
:::
:::example[📝 例题 1：选择集成方式]
**题目**：以下场景各适合哪种方式？A. 个人每周整理自己仓库的过期 Issue；B. 提供给多个团队安装、自动为 PR 加标签的服务；C. PR 合并后实时通知外部聊天工具。

**步骤**：

1. A 是个人主动查询与操作 → fine-grained token 或 gh 脚本。
2. B 要给他人安装、独立身份、长期运行 → GitHub App。
3. C 需要事件发生时实时通知 → Webhook（可由 GitHub App 内置提供）。

**解答**：A 用个人令牌／gh，B 用 GitHub App，C 用 Webhook。
:::
:::example[📝 例题 2：webhook 处理流程]
**题目**：某服务收到 webhook 后直接执行长达 5 分钟的部署才响应，结果 GitHub 显示投递失败，部署还被重复触发。问题出在哪里？如何修正？

**步骤**：

1. 响应太慢导致 GitHub 判定投递失败，之后重新投递造成重复触发。
2. 修正：收到请求先验证签名，立刻返回 `2xx`，把部署放进后台队列执行。
3. 部署逻辑做成可重复执行，并以事件标识码去重，避免重复投递造成重复部署。

**解答**：快速响应＋异步处理＋去重，才能正确处理 webhook。
:::
:::quiz[🧠 小测 4-4]
**1. Webhook 的工作方式是？**
- [x] 事件发生时，GitHub 主动向你的服务器发送 POST 通知
- [ ] 你的程序定时轮询 GitHub 有没有新事件
- [ ] 用户在网页上按下按钮才发送

> 解析：Webhook 是事件驱动的推送机制，不需要轮询。

**2. 验证 webhook 签名的目的是？**
- [x] 确认请求真的来自 GitHub，而非伪造
- [ ] 让传输速度更快
- [ ] 压缩 JSON 内容

> 解析：用密钥计算 HMAC 并常数时间比对，才能信任事件内容。

**3. GitHub App 相比个人令牌的关键差异是？**
- [x] 独立机器人身份、可按仓库安装授权、使用短效令牌
- [ ] 不需要任何权限就能操作
- [ ] 只能读取公开数据

> 解析：App 的身份、授权与短效令牌模型，适合正式的团队集成。

**4. webhook 接收端正确的处理顺序是？**
- [x] 验证签名 → 快速返回 2xx → 异步处理耗时工作
- [ ] 先做完所有工作 → 最后才响应
- [ ] 不验证直接处理，速度最快

> 解析：快速响应避免投递失败与重复触发，签名验证则不可省略。
:::
:::try[🧪 试试看]
1. 用 `gh api user --jq .login` 确认自己的登录身份，再用 `gh api rate_limit` 查看目前速率额度。
2. 用 `gh pr list --json number,title` 列出某个仓库未关闭的 PR，再练习用 `--jq` 只留下标题。
3. 创建一个 fine-grained token，只授权单个练习用仓库的 Issues 只读，用 curl 读取该仓库的 Issue 列表，确认完成后删除令牌。
4. 用 `gh api graphql` 查询自己的账号与最近更新的 5 个仓库名称，比较与 REST 取得相同数据所需的请求次数。
5. 在练习用仓库设置一个 webhook，把接收网址指向请求检查工具，创建一个 Issue 观察送达的 JSON 结构，再到投递记录页面练习 redeliver。
:::
:::challenge[🔥 挑战题]
1. 写一个脚本，巡检多个仓库的未关闭的 PR 数量与失败的 CI，输出成一份 Markdown 摘要；要求正确处理分页与速率限制。
2. 设计一个接收 `pull_request` webhook 的服务：验证签名、只处理合并事件、快速响应并异步记录，说明如何去重。
3. 比较“团队共用一个传统 PAT”与“创建 GitHub App”在权限、审计、人员异动三方面的差异，写出你的建议。
:::
:::key[🔑 名词卡]
**REST API**：以网址对应资源、HTTP 方法表达操作的界面。**PAT**：个人访问令牌，分传统（scope 授权）与 fine-grained（按仓库细分权限）两种。**scope**：传统 PAT 的权限范围标签，如 `repo`、`workflow`。**gh CLI**：GitHub 官方命令行工具，可脚本化操作 PR、Issue、Release 与 API。**`--json`／`--jq`**：gh 输出结构化数据并过滤的选项。**GraphQL**：单一端点、由调用端描述所需字段的查询界面。**分页（pagination）**：列表结果分批取得；REST 用页码与 Link 标头，GraphQL 用游标。**速率限制**：单位时间内的请求上限，REST 以次数、GraphQL 以点数计算。**ETag／条件请求**：以 `If-None-Match` 询问数据是否变更，未变更回 `304` 且不耗额度。**Webhook**：事件发生时 GitHub 主动 POST 通知外部服务器的机制。**签名验证**：以密钥计算 HMAC 比对 `X-Hub-Signature-256`，确认请求来源。**GitHub App**：具有独立身份、可安装授权、使用短效令牌的正式集成方式。
:::
:::exam[🏆 大测：第 4 章]
**1. 读取私有仓库数据调用 REST API 时，验证标头应如何写？**
- [x] `Authorization: Bearer <令牌>`
- [ ] 把密码放在网址参数里
- [ ] 不需要任何验证

> 解析：API 一律用令牌验证，密码不能用于 API。

**2. 只需要单个仓库只读权限时，最合适的令牌是？**
- [x] fine-grained token，限该仓库、只读、附到期日
- [ ] 传统 PAT，勾选全部 scope
- [ ] 把账号密码交给脚本

> 解析：权限最小化是基本原则，fine-grained token 正为此设计。

**3. `gh pr list --json number,title` 的用途是？**
- [x] 以结构化 JSON 输出 PR 编号与标题，供脚本消费
- [ ] 把 PR 转换成图片
- [ ] 删除所有 PR

> 解析：`--json` 指定字段输出，配合 `--jq` 可进一步过滤。

**4. 下列哪个场景最适合用 GraphQL？**
- [x] 一次取得多个仓库及其 Issue、PR 数量的组合报告
- [ ] 创建单个 Issue
- [ ] 下载单个文件

> 解析：跨资源嵌套汇总是 GraphQL 的强项；单个资源操作用 REST 或 gh 即可。

**5. REST 列表端点只返回第一页时，正确做法是？**
- [x] 跟随 `Link` 标头逐页取得，或用 `gh api --paginate`
- [ ] 假设第一页就是全部
- [ ] 把 `per_page` 设成一万

> 解析：`per_page` 上限 100；必须完整处理分页，否则数据成长后会漏数据。

**6. 收到 `429` 与 `retry-after` 标头时应该？**
- [x] 等待指示的秒数后再重试，并放慢请求速度
- [ ] 立刻连续重试直到成功
- [ ] 换一个权限更大的令牌

> 解析：这是速率限制信号；按指示等待与退避才是正确应对。

**7. 节省速率额度的有效方法是？**
- [x] 使用 ETag 条件请求与本机缓存
- [ ] 同时开更多线程并行请求
- [ ] 每秒查询一次剩余额度

> 解析：数据未变更时 `304` 不耗额度；并行爆发反而容易触发次要限制。

**8. Webhook 接收端必须验证签名的原因是？**
- [x] 确认请求来自 GitHub，避免伪造事件触发后续动作
- [ ] 让 JSON 更容易解析
- [ ] 减少网络流量

> 解析：未验证的接收端等于公开界面，任何人都能伪造事件。

**9. GitHub App 使用的令牌特性是？**
- [x] 短效的 installation token，约一小时失效
- [ ] 永久有效、不需保管
- [ ] 与用户密码相同

> 解析：App 以私钥换取短效令牌，降低泄露影响。

**10. 团队长期共用的自动化集成，应该选择？**
- [x] GitHub App，具有独立身份与按仓库授权
- [ ] 共用某位成员的个人令牌
- [ ] 共用管理员账号密码

> 解析：共用个人凭据无法审计、权限过大、人员异动时难以收尾；App 是正式做法。
:::
