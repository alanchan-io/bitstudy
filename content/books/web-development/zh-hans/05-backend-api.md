---
title: '后端入门：API 与服务器'
order: 5
level: 3
minutes: 24
summary: '从前端需求出发，看懂后端在服务器上扮演的角色，接著学习以 RESTful 原则设计资源与 HTTP 方法，动手撰写路由、中介层与资料验证，最后用一致的错误格式与状态码让 API 清楚、可靠且易于除错。'
---

:::note[📌 本章重点]
第 4 章的 JavaScript 已经能透过 fetch 向 `/api/users` 要资料，但那个网址背后究竟是谁在回应？本章带你走进服务器，认识后端如何接收请求、执行商业逻辑、守护资料并回传结果。你会学到把功能整理成一套 RESTful API、用路由分配处理程序、以中介层串接共用工作、在后端落实验证，并用正确的状态码与错误格式，让前端与后端之间的对话清楚又稳健。这也是第 6 章串接资料库、第 7 章实作登入权限的基础。
:::

## 5-1 后端在做什么

前端负责呈现与互动，但有些事不能交给它：验证帐号密码、检查库存、计算金额、保存资料、隐藏金钥。这些工作都由**后端**在服务器上完成，再透过 HTTP 把结果回给前端。后端程式常驻在服务器上，监听某个埠号（port），等待请求进来。

以 Node.js 搭配常用的 Express 框架为例，一个最小服务器是这样：

```javascript
import express from 'express';

const app = express();
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(3000, () => console.log('服务器监听 3000 埠'));
```

一次请求—回应往返，双方交换的资讯如下：

| 项目 | 出现在 | 说明 |
| --- | --- | --- |
| 方法（method） | 请求 | GET、POST、PUT、DELETE 等，表示想做的动作 |
| 路径（path） | 请求 | 例如 `/api/articles/12`，指出目标资源 |
| 标头（headers） | 请求／回应 | 内容格式、语系、验证凭证等中继资讯 |
| 查询字串（query） | 请求 | 例如 `?page=2&sort=new`，用于筛选与分页 |
| 请求主体（body） | 请求 | POST／PUT 时携带的 JSON 资料 |
| 状态码（status） | 回应 | 200、404、500 等，说明处理结果 |
| 回应主体（body） | 回应 | 多半是 JSON 格式的资料或错误讯息 |

:::tip[💡 小技巧]
把后端想成「店家的后厨」：前端是菜单与服务生，API 是出餐口。设计时先问「前端需要哪些资料、会做哪些操作」，再据此定义出餐口（API），而不是先写程式再勉强凑界面。先定契约、后写实作，前后端才能并行开发。
:::

:::warning[⚠️ 常见错误]
把商业规则只写在前端，例如「折扣不得超过五折」或「只有管理员能删文」。第 1 章提过前端不可信任，任何人都能跳过页面直接打 API；因此涉及金钱、权限与资料正确性的规则，后端必须自己再验一次。另一个失误是把资料库密码、第三方金钥写进程式码，应改用环境变数（第 9 章会详谈）。
:::

:::example[📝 例题 1：替一个功能分派前后端职责]
**题目**：一个「线上投票」功能让使用者选一个选项并送出。请列出前端与后端各自该负责哪些事，并说明哪些检查两边都要做。

**步骤**：

1. 前端：显示选项、收集点击、即时提示「请先选择」、送出请求并显示结果。
2. 后端：确认该使用者是否已投过票、检查选项编号是否存在、把票数写入资料库、回传最新票数。
3. 两边都要验：是否选了选项、选项是否合法；但「是否已投过票」这类涉及资料与公平性的规则，只有后端能可靠把关。

**解答**：前端给体验、后端给保障。前端的检查能让画面即时回馈，却挡不住直接呼叫 API 的请求；重复投票、票数计算与资料写入都必须由后端负责。
:::

:::example[📝 例题 2：解读一次 API 往返]
**题目**：前端送出 `POST /api/votes`，标头含 `Content-Type: application/json`，主体为 `{"optionId": 3}`；后端回传状态码 `201` 与 `{"optionId": 3, "count": 17}`。请说明这段往返代表的意义。

**步骤**：

1. 方法 POST 表示「新增一笔资料」，路径 `/api/votes` 指出投票资源。
2. 标头 `Content-Type: application/json` 告知后端主体是 JSON，主体带著使用者选的选项编号 3。
3. 状态码 201 代表「已成功建立资源」，回应主体回传该选项的最新票数 17。

**解答**：这是一次典型的建立资源流程：前端以 JSON 描述意图，后端处理后以 201 回报建立成功，并附上可供画面更新的结果资料。
:::

:::quiz[🧠 小测 5-1]
**1. 下列哪一项工作「不适合」交给前端负责？**
- [x] 检查使用者是否已投过票并将票数写入资料库
- [ ] 在表单旁即时提示「请选择选项」
- [ ] 依后端回传的票数更新画面

> 解析：涉及资料正确性与公平性的规则及写入，必须由后端执行；前端只负责呈现与立即回馈。

**2. 请求中 `?page=2&sort=new` 属于哪一部分？**
- [x] 查询字串（query）
- [ ] 请求主体（body）
- [ ] 状态码（status）

> 解析：接在路径问号后的键值对是查询字串，常用于分页、筛选与排序；主体承载 POST／PUT 的资料，状态码则出现在回应。

**3. 回传状态码 201 代表什么？**
- [x] 请求成功并已建立新资源
- [ ] 请求成功但没有内容
- [ ] 服务器内部错误

> 解析：201（Created）表示新资源已建立；204 才是成功但无回应主体，500 为服务器内部错误。
:::

## 5-2 设计 RESTful API

**RESTful API** 是一种设计风格：把网站功能整理成一个个「资源」（名词），再用 HTTP 方法（动词）表达对资源的操作。如此一来，网址好读、行为一致，前端与其他系统都能直观地理解与使用。

| HTTP 方法 | 语意 | 范例路径 | 典型用途 |
| --- | --- | --- | --- |
| GET | 读取 | `GET /api/articles` | 取得文章清单 |
| GET | 读取单笔 | `GET /api/articles/12` | 取得第 12 篇文章 |
| POST | 建立 | `POST /api/articles` | 新增一篇文章 |
| PUT | 整体更新 | `PUT /api/articles/12` | 以完整资料取代第 12 篇 |
| PATCH | 部分更新 | `PATCH /api/articles/12` | 只改第 12 篇的标题 |
| DELETE | 删除 | `DELETE /api/articles/12` | 删除第 12 篇文章 |

设计时有几个实用原则：路径用**复数名词**（`/articles` 而非 `/getArticle`）、用网址层级表达关联（`/api/articles/12/comments` 表示第 12 篇文章的留言）、把版本号放在前缀（`/api/v1/articles`），便于日后升级而不破坏旧用户端。

回应格式也保持一致，让前端能稳定解析：

```javascript
// 成功：直接回传资源，或包在 data 栏位
res.status(200).json({ id: 12, title: '认识 DOM' });

// 清单搭配分页资讯
res.json({ data: articles, page: 2, totalPages: 8 });

// 失败：一致的错误结构
res.status(404).json({ error: { code: 'NOT_FOUND', message: '找不到这篇文章' } });
```

RESTful 还强调**无状态（stateless）**：每个请求都自带足够资讯，服务器不必记得「上一次请求是谁」，这让系统更容易水平扩充与缓存。

:::tip[💡 小技巧]
判断方法怎么选，问「这次要不要改服务器上的资料」：只读取用 GET；新增用 POST；要改既有资源，整份替换用 PUT、只改部分栏位用 PATCH；移除用 DELETE。另外 GET 与 PUT、DELETE 具有「幂等性」——重复呼叫多次效果与一次相同，前端于网路重试时较安全，POST 则可能因重试而建立多笔。
:::

:::warning[⚠️ 常见错误]
把动作写进路径，例如 `/api/deleteArticle?id=12` 或 `/api/getUser`，这违背「资源用名词、动作用方法」的原则，会让网址越长越乱、也难以对应 HTTP 语意。另一个常见问题是用 GET 去改资料（如 `/api/like?id=3`）：GET 应只读取，可能被浏览器缓存或预先载入，导致按一次却触发两次点赞；会修改资料的操作应改用 POST 或 PATCH。
:::

:::example[📝 例题 1：把功能转成 RESTful 路径]
**题目**：一个读书心得站需要「浏览所有心得、看单篇、新增心得、修改单篇标题、删除单篇」。请为这五个操作设计方法及路径。

**步骤**：

1. 先找出资源：心得（notes），路径统一用复数 `/api/v1/notes`。
2. 依动作挑方法：浏览清单用 GET、看单篇用 `GET /api/v1/notes/:id`、新增用 POST。
3. 修改标题只动部分栏位，用 PATCH `PATCH /api/v1/notes/:id`；删除用 DELETE `DELETE /api/v1/notes/:id`。

**解答**：五个操作分别为 `GET /api/v1/notes`、`GET /api/v1/notes/:id`、`POST /api/v1/notes`、`PATCH /api/v1/notes/:id`、`DELETE /api/v1/notes/:id`。资源名词一致、动词交给 HTTP 方法，清楚且易于维护。
:::

:::example[📝 例题 2：修正不合 RESTful 的设计]
**题目**：某 API 有这两个端点：`GET /api/createOrder`（建立订单）与 `POST /api/order/delete`（删除订单）。请指出问题并改写。

**步骤**：

1. `GET /api/createOrder` 有两处错误：用 GET 修改了资料，且把动词 create 放进路径。应改为 `POST /api/orders`。
2. `POST /api/order/delete` 同样把动词放进路径，且资源名词宜用复数。删除应改为 `DELETE /api/orders/:id`。
3. 补上读取单笔的 `GET /api/orders/:id`，让资源操作完整。

**解答**：改写为 `POST /api/orders`（建立）与 `DELETE /api/orders/:id`（删除）。核心原则是「路径只有名词、动作由 HTTP 方法表达」，如此一来端点语意一致、也易于维护并方便缓存与权限控管。
:::

:::quiz[🧠 小测 5-2]
**1. 只修改一篇文章的标题，最合适的方法与路径是？**
- [x] `PATCH /api/articles/12`
- [ ] `GET /api/articles/12`
- [ ] `POST /api/updateTitle`

> 解析：PATCH 用于部分更新既有资源，搭配资源路径 `/api/articles/12`；GET 只读取，把动词放进路径也不符合 RESTful。

**2. 下列哪一个 HTTP 方法具有幂等性（重复呼叫效果相同）？**
- [x] `DELETE`
- [ ] `POST`
- [ ] 以上都没有幂等性

> 解析：GET、PUT、DELETE 皆为幂等；POST 通常用于建立新资源，重复送出可能产生多笔，故不幂等。

**3. 在路径中加入 `/api/v1/` 的主要目的为何？**
- [x] 标示 API 版本，便于日后升级而不破坏既有用户端
- [ ] 让请求变得比较快
- [ ] 取代 HTTP 方法的功能

> 解析：版本前缀让新旧版本并存，用户端可逐步迁移；它不影响速度，也不取代方法语意。
:::

## 5-3 路由、中介层与验证

收到请求后，后端要决定「交给谁处理」，这靠**路由（route）**完成。Express 以 `app.get()`、`app.post()` 等方法比对「HTTP 方法＋路径」，并从中取出参数：

| 来源 | 范例 | 读取方式 |
| --- | --- | --- |
| 路径参数 | `/api/articles/12` | `req.params.id` → `'12'` |
| 查询字串 | `?page=2` | `req.query.page` → `'2'` |
| 请求主体 | `{"title": "..."}` | `req.body.title`（需先用 `express.json()` 解析） |

**中介层（middleware）**是路由之前（或之间）执行的函式，签章为 `(req, res, next)`：可以修改请求、记录、检查权限，再呼叫 `next()` 把控制权交给下一站；若直接回应，就不必呼叫 `next()`。多个中介层依注册顺序组成一条管线：

```javascript
app.use(express.json()); // 解析 JSON 请求主体

function logRequest(req, res, next) {
  console.log(`${req.method} ${req.path}`);
  next(); // 交给下一站
}

app.get('/api/articles/:id', logRequest, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: { message: '文章编号必须是整数' } });
  }
  res.json({ id, title: '认识 DOM' });
});
```

**验证（validation）** 确认资料符合预期格式，是后端不可省略的一关：必填栏位是否缺席、型别是否正确、字串长度与格式是否合法、是否含有不允许的栏位。验证失败通常回传 `400` 或 `422`，并指出哪个栏位有问题。

:::tip[💡 小技巧]
把验证写成可重用的中介层，例如 `validateArticle`，再挂到需要它的路由上：`app.post('/api/articles', validateArticle, handler)`。如此一来验证逻辑集中在一处，新增路由时直接复用，也比较容易测试。切记先 `app.use(express.json())`，否则 `req.body` 会是 `undefined`。
:::

:::warning[⚠️ 常见错误]
忘了呼叫 `next()`，请求卡在中介层、永远得不到回应，前端 fetch 便一直悬著。另一个高风险失误是信任 `req.body` 直接写入资料库，没有检查型别与必填栏位，可能让缺失栏位或恶意资料混进来；也别忘了路径参数是字串，要转成数字并确认转换成功，避免 `Number('abc')` 得到 `NaN` 仍继续处理。
:::

:::example[📝 例题 1：为新增文章路由加上验证]
**题目**：`POST /api/articles` 的请求主体应含 `title`（必填、至少 3 字）与 `content`（必填）。请写一个验证中介层，不合格时回传 `400` 并说明栏位。

**步骤**：

1. 从 `req.body` 取出 `title` 与 `content`。
2. 逐一检查：是否为字串、是否非空、标题是否达 3 字。
3. 有问题就 `res.status(400).json(...)` 并 `return`，不呼叫 `next()`；全部通过才呼叫 `next()`。

```javascript
function validateArticle(req, res, next) {
  const { title, content } = req.body ?? {};
  if (typeof title !== 'string' || title.trim().length < 3) {
    return res.status(400).json({ error: { field: 'title', message: '标题至少 3 个字' } });
  }
  if (typeof content !== 'string' || content.trim() === '') {
    return res.status(400).json({ error: { field: 'content', message: '内容不得为空' } });
  }
  next();
}
app.post('/api/articles', validateArticle, (req, res) => {
  res.status(201).json({ title: req.body.title, content: req.body.content });
});
```

**解答**：验证集中于 `validateArticle`，不合格即提早回传 400并指出栏位，避免脏资料进入后续处理；只有通过检查才呼叫 `next()` 进入建立逻辑。
:::

:::example[📝 例题 2：路由顺序与 404 兜底]
**题目**：某服务器先注册 `app.get('/api/articles/:id', ...)`，再注册 `app.get('/api/articles/latest', ...)`。为什么 `/api/articles/latest` 永远不会命中第二条路由？该如何修正？

**步骤**：

1. Express 依注册顺序比对，`:id` 是动态参数，会把 `latest` 当成 `id` 比对成功。
2. 因此请求在第一条就被处理，永远到不了第二条。
3. 修正方式是将更具体的固定路径 `/api/articles/latest` 放在 `/api/articles/:id` 之前；并在最后加一条 404 中介层处理所有未匹配请求。

```javascript
app.get('/api/articles/latest', (req, res) => res.json({ latest: true }));
app.get('/api/articles/:id', (req, res) => res.json({ id: req.params.id }));
app.use((req, res) => res.status(404).json({ error: { message: '找不到此路径' } }));
```

**解答**：路由比对「先注册先赢」，具体路径要排在动态参数之前；末尾的 404 兜底则能一致地回应所有不存在的网址，而不是让浏览器显示预设的 Cannot GET 页面。
:::

:::quiz[🧠 小测 5-3]
**1. 中介层函式要将控制权交给下一站，必须呼叫哪个函式？**
- [x] `next()`
- [ ] `continue()`
- [ ] `res.end()`

> 解析：Express 中介层以 `next()` 触发下一站；不呼叫会让请求悬而未决，`res.end()` 则是直接结束回应。

**2. 读取 `POST /api/articles` 的 JSON 主体前，应先注册哪个中介层？**
- [x] `express.json()`
- [ ] `express.static()`
- [ ] `express.route()`

> 解析：`express.json()` 会解析 JSON 主体并填入 `req.body`；缺少它时 `req.body` 为 `undefined`。

**3. 为什么 `/api/articles/:id` 应排在 `/api/articles/latest` 之后？**
- [x] 因为 `:id` 会比对到 `latest`，前者先注册会让后者永远不被命中
- [ ] 因为 `:id` 只能出现在路径最前面
- [ ] 因为 Express 会依路径长度排序

> 解析：路由依注册顺序比对，动态参数会吞掉固定字串，故具体路径必须先注册。
:::

## 5-4 错误处理与状态码

**状态码**是服务器对处理结果的简短标记，前端据此决定要更新画面、提示重试或显示错误。依首位数字分为五类：

| 范围 | 意义 | 常见代码 |
| --- | --- | --- |
| 2xx | 成功 | 200 OK、201 Created、204 No Content |
| 3xx | 重新导向 | 301 永久搬移、302 暂时导向 |
| 4xx | 用户端错误 | 400 请求错误、401 未登入、403 无权限、404 找不到、409 冲突、422 验证失败、429 请求过于频繁 |
| 5xx | 服务器错误 | 500 内部错误、502 闸道错误、503 服务暂时不可用 |

分清楚 `401` 与 `403` 很重要：**401（Unauthorized）**是「你是谁？请先登入」，**403（Forbidden）**是「我知道你是谁，但你没权限做这件事」。同样地，`400` 多半是请求格式或参数错误，`422` 更强调语意上的验证失败，两者都应附上可供前端显示的栏位讯息。

异步处理出错时，别忘了交给 Express 的错误中介层。框架约定错误中介层有四个参数 `(err, req, res, next)`，且最好放在所有路由之后：

```javascript
function errorHandler(err, req, res, next) {
  console.error(err); // 服务器端留下完整纪录供除错
  const status = err.status || 500;
  res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: status === 500 ? '服务器发生错误，请稍后再试' : err.message,
    },
  });
}
app.use(errorHandler);
```

这样一来，所有未捕捉的错误都会经过同一个出口，回传一致的 JSON 错误格式；对 500 类错误只回传泛用讯息，避免把堆叠或资料库细节泄漏给外界，完整资讯则留在服务器记录档。

:::tip[💡 小技巧]
替错误建立自订类别，例如 `class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }`，在路由中 `throw new HttpError(404, '找不到文章')`，再由 `errorHandler` 统一转成回应。如此一来，商业逻辑只管抛出语意清楚的错误，格式与记录集中在一个地方，除错与维护都轻松。
:::

:::warning[⚠️ 常见错误]
把每条路由的错误都直接 `res.status(500).send(err.stack)`，不仅格式不一致，还会把服务器路径、程式码细节暴露给攻击者。另一个失误是对所有失败都回 200，只把错误塞在 JSON 里，让前端的 `response.ok` 判断失效、缓存与监控也无法正确辨识失败。错误就该用对应的 4xx／5xx 状态码表达。
:::

:::example[📝 例题 1：为「找不到文章」设计错误回应]
**题目**：`GET /api/articles/:id` 查不到指定编号的文章。请写出路由与错误中介层配合的做法，回传 404 与一致错误格式，并说明为何不回 500。

**步骤**：

1. 路由查无资料时，抛出 `new HttpError(404, '找不到这篇文章')`（或呼叫 `next(err)`）。
2. 错误中介层捕捉后，依 `err.status` 回传 404，附上 `code: 'NOT_FOUND'` 与讯息。
3. 查无资料是「请求的资源不存在」，属用户端错误 404，并非服务器故障，因此不该回 500。

```javascript
class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

app.get('/api/articles/:id', (req, res, next) => {
  const article = findArticle(req.params.id); // 假设的查询函式
  if (!article) {
    return next(new HttpError(404, '找不到这篇文章', 'NOT_FOUND'));
  }
  res.json(article);
});
```

**解答**：查无资源是 404，代表用户端指定了不存在的目标；500 则表示服务器自身出错，会触发告警并误导除错方向。用自订错误配合集中中介层，能让状态码与回应格式始终一致。
:::

:::example[📝 例题 2：为错误状态码配对情境]
**题目**：为下列四个情境选出合适状态码：(A) 未登入就呼叫会员 API；(B) 已登入但尝试删除别人的文章；(C) 新增 email 时与既有帐号重复；(D) 资料库连线中断。

**步骤**：

1. (A) 缺少身分凭证，应回 401，请前端引导登入。
2. (B) 身分已知但无权限，应回 403，拒绝操作。
3. (C) 资源与现有资料冲突，应回 409（Conflict），提示更换 email。
4. (D) 服务器所倚赖的服务故障，应回 500 或 503，并记录供排查。

**解答**：(A) 401、(B) 403、(C) 409、(D) 500／503。正确区分能让前端给出恰当提示（登入、告知无权、换帐号、稍后重试），也让监控准确反映问题归属。
:::

:::quiz[🧠 小测 5-4]
**1. 使用者已登入，但尝试修改别人的文章，应回传哪个状态码？**
- [x] `403`
- [ ] `401`
- [ ] `404`

> 解析：403（Forbidden）表示身分已知但缺乏权限；401 是尚未验证身分，404 是资源不存在。

**2. 关于 Express 错误中介层，下列何者正确？**
- [x] 具备 `(err, req, res, next)` 四个参数，且应放在路由之后
- [ ] 只有两个参数，且要放在所有路由之前
- [ ] 不需要呼叫即可自动拦截所有错误

> 解析：四参数签章是 Express 辨识错误中介层的依据，注册于路由之后才能接住前面抛出的错误。

**3. 服务器发生未预期错误时，回应主体较恰当的做法是？**
- [x] 回传 500 与泛用讯息，完整堆叠只记在服务器端
- [ ] 回传 200 并把错误藏在 JSON 里
- [ ] 直接把错误堆叠回传给前端方便除错

> 解析：500 搭配泛用讯息既不泄漏内部细节，又让前端与监控正确辨识失败；详细资讯应留在服务器记录档。
:::

:::try[🧪 试试看]
用 Node.js 与 Express 在本机建立一个极小的「待办事项 API」：先写出 `GET /api/todos` 回传一个阵列、`POST /api/todos` 新增一笔、以及 `DELETE /api/todos/:id` 删除一笔（资料可先暂存在记忆体阵列，不必接资料库）。接著用浏览器开发者工具的「网路」分页，或第 4 章学过的 `fetch`，逐一呼叫并观察状态码与回传的 JSON；最后故意送出缺少栏位的主体，确认后端回传 400 而不是 500。
:::

:::challenge[🔥 挑战题]
延展上一题，替「待办事项 API」补上完整品质：(1) 所有路由统一加上 `/api/v1/` 版本前缀；(2) 在新增与更新前以中介层验证 `title` 必填且为字串、`completed` 为布林；(3) 查无编号回传一致的 404 错误格式，未登入回传 401、无权限回传 403；(4) 建立集中错误中介层，500 只回泛用讯息并记录完整错误；(5) 写一张表对照每个端点的方法、路径、成功状态码与可能的错误状态码。完成后，画出「请求 → 解析 → 验证 → 路由 → 回应／错误」的处理管线。
:::

:::key[🔑 名词卡]
**后端（backend）**：在服务器执行，负责商业逻辑、验证、权限与资料读写。**服务器（server）**：常驻监听埠号、对外提供服务的程式。**API（应用程式界面）**：前后端约定好的沟通入口。**RESTful API**：以资源名词搭配 HTTP 方法设计的 API 风格。**资源（resource）**：可被定址与操作的资料单位，例如文章、订单。**方法（method）**：动词，如 GET、POST、PUT、PATCH、DELETE。**幂等（idempotent）**：重复呼叫效果与一次相同。**无状态（stateless）**：每个请求自带足够资讯，服务器不依赖先前请求。**路由（route）**：依方法与路径将请求分派给处理函式。**路径参数／查询字串／请求主体**：req.params、req.query、req.body 三种资料来源。**中介层（middleware）**：`(req, res, next)` 函式，于路由前后执行共用工作。**验证（validation）**：确认资料符合预期格式与规则。**状态码（status code）**：表示处理结果的三位数字，如 200、201、400、401、403、404、500。**错误中介层**：`(err, req, res, next)` 四参数，集中处理错误并回传一致格式。
:::

:::exam[🏆 大测：第 5 章]
**1. 下列哪一项最适合由后端负责？**
- [x] 检查库存是否足够并将订单写入资料库
- [ ] 决定按钮滑鼠悬停时的颜色
- [ ] 在表单旁即时提示「请填写姓名」

> 解析：涉及资料正确性、商业规则与持久化的工作必须在后端执行；外观与即时回馈属前端。

**2. 要取得第 8 篇文章，最符合 RESTful 的设计是？**
- [x] `GET /api/articles/8`
- [ ] `POST /api/getArticle/8`
- [ ] `GET /api/articles?id=8&action=read`

> 解析：以 GET 搭配资源路径 `/api/articles/8` 读取单笔资源，动词不进路径。

**3. 只更新一篇文章的某个栏位，应使用哪个方法？**
- [x] `PATCH`
- [ ] `GET`
- [ ] `DELETE`

> 解析：PATCH 用于部分更新；PUT 为整份取代，GET 只读取，DELETE 为删除。

**4. 下列何者不具幂等性？**
- [x] `POST`
- [ ] `PUT`
- [ ] `DELETE`

> 解析：POST 常用于建立新资源，重复送出可能产生多笔，故不幂等；PUT 与 DELETE 重复呼叫效果相同。

**5. 在 Express 中，读取 `POST` 的 JSON 主体前需要？**
- [x] 先注册 `app.use(express.json())`
- [ ] 先注册 `app.use(express.static())`
- [ ] 什么都不用，req.body 一开始就有值

> 解析：`express.json()` 负责解析 JSON 主体并填入 `req.body`，缺少它时 `req.body` 为 `undefined`。

**6. 中介层要继续往下执行，必须呼叫？**
- [x] `next()`
- [ ] `res.json()`
- [ ] `return`

> 解析：`next()` 将控制权交给下一站；若不呼叫，请求会卡住而没有回应。

**7. 路由 `/api/articles/:id` 与 `/api/articles/latest`，注册顺序应为？**
- [x] 先注册 `/api/articles/latest`，再注册 `/api/articles/:id`
- [ ] 先注册 `/api/articles/:id`，再注册 `/api/articles/latest`
- [ ] 顺序不影响结果

> 解析：动态参数 `:id` 会比对到 `latest`，故具体路径必须先注册才不会被吞掉。

**8. 未登入就存取需授权的 API，应回传哪个状态码？**
- [x] `401`
- [ ] `403`
- [ ] `404`

> 解析：401 表示尚未验证身分，请先登入；403 是已登入但无权限。

**9. 关于错误中介层，下列叙述何者正确？**
- [x] 以 `(err, req, res, next)` 四参数定义，并置于所有路由之后
- [ ] 以 `(req, res)` 两参数定义，并置于最前面
- [ ] 应把 err.stack 直接回传给前端

> 解析：四参数签章让 Express 辨识为错误处理器，放在路由之后才能接住错误；堆叠应记在服务器端而非回传。

**10. 新增资源成功，且要回传建立结果，最合适的状态码是？**
- [x] `201`
- [ ] `200`
- [ ] `204`

> 解析：201（Created）表示新资源已建立并通常附上该资源；200 为一般成功，204 为成功但无回应主体。
:::
