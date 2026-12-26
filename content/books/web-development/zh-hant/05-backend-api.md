---
title: '後端入門：API 與伺服器'
order: 5
level: 3
minutes: 24
summary: '從前端需求出發，看懂後端在伺服器上扮演的角色，接著學習以 RESTful 原則設計資源與 HTTP 方法，動手撰寫路由、中介層與資料驗證，最後用一致的錯誤格式與狀態碼讓 API 清楚、可靠且易於除錯。'
---

:::note[📌 本章重點]
第 4 章的 JavaScript 已經能透過 fetch 向 `/api/users` 要資料，但那個網址背後究竟是誰在回應？本章帶你走進伺服器，認識後端如何接收請求、執行商業邏輯、守護資料並回傳結果。你會學到把功能整理成一套 RESTful API、用路由分配處理程序、以中介層串接共用工作、在後端落實驗證，並用正確的狀態碼與錯誤格式，讓前端與後端之間的對話清楚又穩健。這也是第 6 章串接資料庫、第 7 章實作登入權限的基礎。
:::

## 5-1 後端在做什麼

前端負責呈現與互動，但有些事不能交給它：驗證帳號密碼、檢查庫存、計算金額、保存資料、隱藏金鑰。這些工作都由**後端**在伺服器上完成，再透過 HTTP 把結果回給前端。後端程式常駐在伺服器上，監聽某個埠號（port），等待請求進來。

以 Node.js 搭配常用的 Express 框架為例，一個最小伺服器是這樣：

```javascript
import express from 'express';

const app = express();
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(3000, () => console.log('伺服器監聽 3000 埠'));
```

一次請求—回應往返，雙方交換的資訊如下：

| 項目 | 出現在 | 說明 |
| --- | --- | --- |
| 方法（method） | 請求 | GET、POST、PUT、DELETE 等，表示想做的動作 |
| 路徑（path） | 請求 | 例如 `/api/articles/12`，指出目標資源 |
| 標頭（headers） | 請求／回應 | 內容格式、語系、驗證憑證等中繼資訊 |
| 查詢字串（query） | 請求 | 例如 `?page=2&sort=new`，用於篩選與分頁 |
| 請求主體（body） | 請求 | POST／PUT 時攜帶的 JSON 資料 |
| 狀態碼（status） | 回應 | 200、404、500 等，說明處理結果 |
| 回應主體（body） | 回應 | 多半是 JSON 格式的資料或錯誤訊息 |

:::tip[💡 小技巧]
把後端想成「店家的後廚」：前端是菜單與服務生，API 是出餐口。設計時先問「前端需要哪些資料、會做哪些操作」，再據此定義出餐口（API），而不是先寫程式再勉強湊介面。先定契約、後寫實作，前後端才能並行開發。
:::

:::warning[⚠️ 常見錯誤]
把商業規則只寫在前端，例如「折扣不得超過五折」或「只有管理員能刪文」。第 1 章提過前端不可信任，任何人都能跳過頁面直接打 API；因此涉及金錢、權限與資料正確性的規則，後端必須自己再驗一次。另一個失誤是把資料庫密碼、第三方金鑰寫進程式碼，應改用環境變數（第 9 章會詳談）。
:::

:::example[📝 例題 1：替一個功能分派前後端職責]
**題目**：一個「線上投票」功能讓使用者選一個選項並送出。請列出前端與後端各自該負責哪些事，並說明哪些檢查兩邊都要做。

**步驟**：

1. 前端：顯示選項、收集點擊、即時提示「請先選擇」、送出請求並顯示結果。
2. 後端：確認該使用者是否已投過票、檢查選項編號是否存在、把票數寫入資料庫、回傳最新票數。
3. 兩邊都要驗：是否選了選項、選項是否合法；但「是否已投過票」這類涉及資料與公平性的規則，只有後端能可靠把關。

**解答**：前端給體驗、後端給保障。前端的檢查能讓畫面即時回饋，卻擋不住直接呼叫 API 的請求；重複投票、票數計算與資料寫入都必須由後端負責。
:::

:::example[📝 例題 2：解讀一次 API 往返]
**題目**：前端送出 `POST /api/votes`，標頭含 `Content-Type: application/json`，主體為 `{"optionId": 3}`；後端回傳狀態碼 `201` 與 `{"optionId": 3, "count": 17}`。請說明這段往返代表的意義。

**步驟**：

1. 方法 POST 表示「新增一筆資料」，路徑 `/api/votes` 指出投票資源。
2. 標頭 `Content-Type: application/json` 告知後端主體是 JSON，主體帶著使用者選的選項編號 3。
3. 狀態碼 201 代表「已成功建立資源」，回應主體回傳該選項的最新票數 17。

**解答**：這是一次典型的建立資源流程：前端以 JSON 描述意圖，後端處理後以 201 回報建立成功，並附上可供畫面更新的結果資料。
:::

:::quiz[🧠 小測 5-1]
**1. 下列哪一項工作「不適合」交給前端負責？**
- [x] 檢查使用者是否已投過票並將票數寫入資料庫
- [ ] 在表單旁即時提示「請選擇選項」
- [ ] 依後端回傳的票數更新畫面

> 解析：涉及資料正確性與公平性的規則及寫入，必須由後端執行；前端只負責呈現與立即回饋。

**2. 請求中 `?page=2&sort=new` 屬於哪一部分？**
- [x] 查詢字串（query）
- [ ] 請求主體（body）
- [ ] 狀態碼（status）

> 解析：接在路徑問號後的鍵值對是查詢字串，常用於分頁、篩選與排序；主體承載 POST／PUT 的資料，狀態碼則出現在回應。

**3. 回傳狀態碼 201 代表什麼？**
- [x] 請求成功並已建立新資源
- [ ] 請求成功但沒有內容
- [ ] 伺服器內部錯誤

> 解析：201（Created）表示新資源已建立；204 才是成功但無回應主體，500 為伺服器內部錯誤。
:::

## 5-2 設計 RESTful API

**RESTful API** 是一種設計風格：把網站功能整理成一個個「資源」（名詞），再用 HTTP 方法（動詞）表達對資源的操作。如此一來，網址好讀、行為一致，前端與其他系統都能直觀地理解與使用。

| HTTP 方法 | 語意 | 範例路徑 | 典型用途 |
| --- | --- | --- | --- |
| GET | 讀取 | `GET /api/articles` | 取得文章清單 |
| GET | 讀取單筆 | `GET /api/articles/12` | 取得第 12 篇文章 |
| POST | 建立 | `POST /api/articles` | 新增一篇文章 |
| PUT | 整體更新 | `PUT /api/articles/12` | 以完整資料取代第 12 篇 |
| PATCH | 部分更新 | `PATCH /api/articles/12` | 只改第 12 篇的標題 |
| DELETE | 刪除 | `DELETE /api/articles/12` | 刪除第 12 篇文章 |

設計時有幾個實用原則：路徑用**複數名詞**（`/articles` 而非 `/getArticle`）、用網址層級表達關聯（`/api/articles/12/comments` 表示第 12 篇文章的留言）、把版本號放在前綴（`/api/v1/articles`），便于日後升級而不破壞舊用戶端。

回應格式也保持一致，讓前端能穩定解析：

```javascript
// 成功：直接回傳資源，或包在 data 欄位
res.status(200).json({ id: 12, title: '認識 DOM' });

// 清單搭配分頁資訊
res.json({ data: articles, page: 2, totalPages: 8 });

// 失敗：一致的錯誤結構
res.status(404).json({ error: { code: 'NOT_FOUND', message: '找不到這篇文章' } });
```

RESTful 還強調**無狀態（stateless）**：每個請求都自帶足夠資訊，伺服器不必記得「上一次請求是誰」，這讓系統更容易水平擴充與快取。

:::tip[💡 小技巧]
判斷方法怎麼選，問「這次要不要改伺服器上的資料」：只讀取用 GET；新增用 POST；要改既有資源，整份替換用 PUT、只改部分欄位用 PATCH；移除用 DELETE。另外 GET 與 PUT、DELETE 具有「冪等性」——重複呼叫多次效果與一次相同，前端於網路重試時較安全，POST 則可能因重試而建立多筆。
:::

:::warning[⚠️ 常見錯誤]
把動作寫進路徑，例如 `/api/deleteArticle?id=12` 或 `/api/getUser`，這違背「資源用名詞、動作用方法」的原則，會讓網址越長越亂、也難以對應 HTTP 語意。另一個常見問題是用 GET 去改資料（如 `/api/like?id=3`）：GET 應只讀取，可能被瀏覽器快取或預先載入，導致按一次卻觸發兩次點讚；會修改資料的操作應改用 POST 或 PATCH。
:::

:::example[📝 例題 1：把功能轉成 RESTful 路徑]
**題目**：一個讀書心得站需要「瀏覽所有心得、看單篇、新增心得、修改單篇標題、刪除單篇」。請為這五個操作設計方法及路徑。

**步驟**：

1. 先找出資源：心得（notes），路徑統一用複數 `/api/v1/notes`。
2. 依動作挑方法：瀏覽清單用 GET、看單篇用 `GET /api/v1/notes/:id`、新增用 POST。
3. 修改標題只動部分欄位，用 PATCH `PATCH /api/v1/notes/:id`；刪除用 DELETE `DELETE /api/v1/notes/:id`。

**解答**：五個操作分別為 `GET /api/v1/notes`、`GET /api/v1/notes/:id`、`POST /api/v1/notes`、`PATCH /api/v1/notes/:id`、`DELETE /api/v1/notes/:id`。資源名詞一致、動詞交給 HTTP 方法，清楚且易於維護。
:::

:::example[📝 例題 2：修正不合 RESTful 的設計]
**題目**：某 API 有這兩個端點：`GET /api/createOrder`（建立訂單）與 `POST /api/order/delete`（刪除訂單）。請指出問題並改寫。

**步驟**：

1. `GET /api/createOrder` 有兩處錯誤：用 GET 修改了資料，且把動詞 create 放進路徑。應改為 `POST /api/orders`。
2. `POST /api/order/delete` 同樣把動詞放進路徑，且資源名詞宜用複數。刪除應改為 `DELETE /api/orders/:id`。
3. 補上讀取單筆的 `GET /api/orders/:id`，讓資源操作完整。

**解答**：改寫為 `POST /api/orders`（建立）與 `DELETE /api/orders/:id`（刪除）。核心原則是「路徑只有名詞、動作由 HTTP 方法表達」，如此一來端點語意一致、也易於維護並方便快取與權限控管。
:::

:::quiz[🧠 小測 5-2]
**1. 只修改一篇文章的標題，最合適的方法與路徑是？**
- [x] `PATCH /api/articles/12`
- [ ] `GET /api/articles/12`
- [ ] `POST /api/updateTitle`

> 解析：PATCH 用於部分更新既有資源，搭配資源路徑 `/api/articles/12`；GET 只讀取，把動詞放進路徑也不符合 RESTful。

**2. 下列哪一個 HTTP 方法具有冪等性（重複呼叫效果相同）？**
- [x] `DELETE`
- [ ] `POST`
- [ ] 以上都沒有冪等性

> 解析：GET、PUT、DELETE 皆為冪等；POST 通常用於建立新資源，重複送出可能產生多筆，故不冪等。

**3. 在路徑中加入 `/api/v1/` 的主要目的為何？**
- [x] 標示 API 版本，便于日後升級而不破壞既有用戶端
- [ ] 讓請求變得比較快
- [ ] 取代 HTTP 方法的功能

> 解析：版本前綴讓新舊版本並存，用戶端可逐步遷移；它不影響速度，也不取代方法語意。
:::

## 5-3 路由、中介層與驗證

收到請求後，後端要決定「交給誰處理」，這靠**路由（route）**完成。Express 以 `app.get()`、`app.post()` 等方法比對「HTTP 方法＋路徑」，並從中取出參數：

| 來源 | 範例 | 讀取方式 |
| --- | --- | --- |
| 路徑參數 | `/api/articles/12` | `req.params.id` → `'12'` |
| 查詢字串 | `?page=2` | `req.query.page` → `'2'` |
| 請求主體 | `{"title": "..."}` | `req.body.title`（需先用 `express.json()` 解析） |

**中介層（middleware）**是路由之前（或之間）執行的函式，簽章為 `(req, res, next)`：可以修改請求、記錄、檢查權限，再呼叫 `next()` 把控制權交給下一站；若直接回應，就不必呼叫 `next()`。多個中介層依註冊順序組成一條管線：

```javascript
app.use(express.json()); // 解析 JSON 請求主體

function logRequest(req, res, next) {
  console.log(`${req.method} ${req.path}`);
  next(); // 交給下一站
}

app.get('/api/articles/:id', logRequest, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: { message: '文章編號必須是整數' } });
  }
  res.json({ id, title: '認識 DOM' });
});
```

**驗證（validation）** 確認資料符合預期格式，是後端不可省略的一關：必填欄位是否缺席、型別是否正確、字串長度與格式是否合法、是否含有不允許的欄位。驗證失敗通常回傳 `400` 或 `422`，並指出哪個欄位有問題。

:::tip[💡 小技巧]
把驗證寫成可重用的中介層，例如 `validateArticle`，再掛到需要它的路由上：`app.post('/api/articles', validateArticle, handler)`。如此一來驗證邏輯集中在一處，新增路由時直接複用，也比較容易測試。切記先 `app.use(express.json())`，否則 `req.body` 會是 `undefined`。
:::

:::warning[⚠️ 常見錯誤]
忘了呼叫 `next()`，請求卡在中介層、永遠得不到回應，前端 fetch 便一直懸著。另一個高風險失誤是信任 `req.body` 直接寫入資料庫，沒有檢查型別與必填欄位，可能讓缺失欄位或惡意資料混進來；也別忘了路徑參數是字串，要轉成數字並確認轉換成功，避免 `Number('abc')` 得到 `NaN` 仍繼續處理。
:::

:::example[📝 例題 1：為新增文章路由加上驗證]
**題目**：`POST /api/articles` 的請求主體應含 `title`（必填、至少 3 字）與 `content`（必填）。請寫一個驗證中介層，不合格時回傳 `400` 並說明欄位。

**步驟**：

1. 從 `req.body` 取出 `title` 與 `content`。
2. 逐一檢查：是否為字串、是否非空、標題是否達 3 字。
3. 有問題就 `res.status(400).json(...)` 並 `return`，不呼叫 `next()`；全部通過才呼叫 `next()`。

```javascript
function validateArticle(req, res, next) {
  const { title, content } = req.body ?? {};
  if (typeof title !== 'string' || title.trim().length < 3) {
    return res.status(400).json({ error: { field: 'title', message: '標題至少 3 個字' } });
  }
  if (typeof content !== 'string' || content.trim() === '') {
    return res.status(400).json({ error: { field: 'content', message: '內容不得為空' } });
  }
  next();
}
app.post('/api/articles', validateArticle, (req, res) => {
  res.status(201).json({ title: req.body.title, content: req.body.content });
});
```

**解答**：驗證集中於 `validateArticle`，不合格即提早回傳 400並指出欄位，避免髒資料進入後續處理；只有通過檢查才呼叫 `next()` 進入建立邏輯。
:::

:::example[📝 例題 2：路由順序與 404 兜底]
**題目**：某伺服器先註冊 `app.get('/api/articles/:id', ...)`，再註冊 `app.get('/api/articles/latest', ...)`。為什麼 `/api/articles/latest` 永遠不會命中第二條路由？該如何修正？

**步驟**：

1. Express 依註冊順序比對，`:id` 是動態參數，會把 `latest` 當成 `id` 比對成功。
2. 因此請求在第一條就被處理，永遠到不了第二條。
3. 修正方式是將更具體的固定路徑 `/api/articles/latest` 放在 `/api/articles/:id` 之前；並在最後加一條 404 中介層處理所有未匹配請求。

```javascript
app.get('/api/articles/latest', (req, res) => res.json({ latest: true }));
app.get('/api/articles/:id', (req, res) => res.json({ id: req.params.id }));
app.use((req, res) => res.status(404).json({ error: { message: '找不到此路徑' } }));
```

**解答**：路由比對「先註冊先贏」，具體路徑要排在動態參數之前；末尾的 404 兜底則能一致地回應所有不存在的網址，而不是讓瀏覽器顯示預設的 Cannot GET 頁面。
:::

:::quiz[🧠 小測 5-3]
**1. 中介層函式要將控制權交給下一站，必須呼叫哪個函式？**
- [x] `next()`
- [ ] `continue()`
- [ ] `res.end()`

> 解析：Express 中介層以 `next()` 觸發下一站；不呼叫會讓請求懸而未決，`res.end()` 則是直接結束回應。

**2. 讀取 `POST /api/articles` 的 JSON 主體前，應先註冊哪個中介層？**
- [x] `express.json()`
- [ ] `express.static()`
- [ ] `express.route()`

> 解析：`express.json()` 會解析 JSON 主體並填入 `req.body`；缺少它時 `req.body` 為 `undefined`。

**3. 為什麼 `/api/articles/:id` 應排在 `/api/articles/latest` 之後？**
- [x] 因為 `:id` 會比對到 `latest`，前者先註冊會讓後者永遠不被命中
- [ ] 因為 `:id` 只能出現在路徑最前面
- [ ] 因為 Express 會依路徑長度排序

> 解析：路由依註冊順序比對，動態參數會吞掉固定字串，故具體路徑必須先註冊。
:::

## 5-4 錯誤處理與狀態碼

**狀態碼**是伺服器對處理結果的簡短標記，前端據此決定要更新畫面、提示重試或顯示錯誤。依首位數字分為五類：

| 範圍 | 意義 | 常見代碼 |
| --- | --- | --- |
| 2xx | 成功 | 200 OK、201 Created、204 No Content |
| 3xx | 重新導向 | 301 永久搬移、302 暫時導向 |
| 4xx | 用戶端錯誤 | 400 請求錯誤、401 未登入、403 無權限、404 找不到、409 衝突、422 驗證失敗、429 請求過於頻繁 |
| 5xx | 伺服器錯誤 | 500 內部錯誤、502 閘道錯誤、503 服務暫時不可用 |

分清楚 `401` 與 `403` 很重要：**401（Unauthorized）**是「你是誰？請先登入」，**403（Forbidden）**是「我知道你是誰，但你沒權限做這件事」。同樣地，`400` 多半是請求格式或參數錯誤，`422` 更強調語意上的驗證失敗，兩者都應附上可供前端顯示的欄位訊息。

非同步處理出錯時，別忘了交給 Express 的錯誤中介層。框架約定錯誤中介層有四個參數 `(err, req, res, next)`，且最好放在所有路由之後：

```javascript
function errorHandler(err, req, res, next) {
  console.error(err); // 伺服器端留下完整紀錄供除錯
  const status = err.status || 500;
  res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: status === 500 ? '伺服器發生錯誤，請稍後再試' : err.message,
    },
  });
}
app.use(errorHandler);
```

這樣一來，所有未捕捉的錯誤都會經過同一個出口，回傳一致的 JSON 錯誤格式；對 500 類錯誤只回傳泛用訊息，避免把堆疊或資料庫細節洩漏給外界，完整資訊則留在伺服器記錄檔。

:::tip[💡 小技巧]
替錯誤建立自訂類別，例如 `class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }`，在路由中 `throw new HttpError(404, '找不到文章')`，再由 `errorHandler` 統一轉成回應。如此一來，商業邏輯只管拋出語意清楚的錯誤，格式與記錄集中在一個地方，除錯與維護都輕鬆。
:::

:::warning[⚠️ 常見錯誤]
把每條路由的錯誤都直接 `res.status(500).send(err.stack)`，不僅格式不一致，還會把伺服器路徑、程式碼細節暴露給攻擊者。另一個失誤是對所有失敗都回 200，只把錯誤塞在 JSON 裡，讓前端的 `response.ok` 判斷失效、快取與監控也無法正確辨識失敗。錯誤就該用對應的 4xx／5xx 狀態碼表达。
:::

:::example[📝 例題 1：為「找不到文章」設計錯誤回應]
**題目**：`GET /api/articles/:id` 查不到指定編號的文章。請寫出路由與錯誤中介層配合的做法，回傳 404 與一致錯誤格式，並說明為何不回 500。

**步驟**：

1. 路由查無資料時，拋出 `new HttpError(404, '找不到這篇文章')`（或呼叫 `next(err)`）。
2. 錯誤中介層捕捉後，依 `err.status` 回傳 404，附上 `code: 'NOT_FOUND'` 與訊息。
3. 查無資料是「請求的資源不存在」，屬用戶端錯誤 404，並非伺服器故障，因此不該回 500。

```javascript
class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

app.get('/api/articles/:id', (req, res, next) => {
  const article = findArticle(req.params.id); // 假設的查詢函式
  if (!article) {
    return next(new HttpError(404, '找不到這篇文章', 'NOT_FOUND'));
  }
  res.json(article);
});
```

**解答**：查無資源是 404，代表用戶端指定了不存在的目標；500 則表示伺服器自身出錯，會觸發告警並誤導除錯方向。用自訂錯誤配合集中中介層，能讓狀態碼與回應格式始終一致。
:::

:::example[📝 例題 2：為錯誤狀態碼配對情境]
**題目**：為下列四個情境選出合適狀態碼：(A) 未登入就呼叫會員 API；(B) 已登入但嘗試刪除別人的文章；(C) 新增 email 時與既有帳號重複；(D) 資料庫連線中斷。

**步驟**：

1. (A) 缺少身分憑證，應回 401，請前端引導登入。
2. (B) 身分已知但無權限，應回 403，拒絕操作。
3. (C) 資源與現有資料衝突，應回 409（Conflict），提示更換 email。
4. (D) 伺服器所倚賴的服務故障，應回 500 或 503，並記錄供排查。

**解答**：(A) 401、(B) 403、(C) 409、(D) 500／503。正確區分能讓前端給出恰當提示（登入、告知無權、換帳號、稍後重試），也讓監控準確反映問題歸屬。
:::

:::quiz[🧠 小測 5-4]
**1. 使用者已登入，但嘗試修改別人的文章，應回傳哪個狀態碼？**
- [x] `403`
- [ ] `401`
- [ ] `404`

> 解析：403（Forbidden）表示身分已知但缺乏權限；401 是尚未驗證身分，404 是資源不存在。

**2. 關於 Express 錯誤中介層，下列何者正確？**
- [x] 具備 `(err, req, res, next)` 四個參數，且應放在路由之後
- [ ] 只有兩個參數，且要放在所有路由之前
- [ ] 不需要呼叫即可自動攔截所有錯誤

> 解析：四參數簽章是 Express 辨識錯誤中介層的依據，註冊於路由之後才能接住前面拋出的錯誤。

**3. 伺服器發生未預期錯誤時，回應主體較恰當的做法是？**
- [x] 回傳 500 與泛用訊息，完整堆疊只記在伺服器端
- [ ] 回傳 200 並把錯誤藏在 JSON 裡
- [ ] 直接把錯誤堆疊回傳給前端方便除錯

> 解析：500 搭配泛用訊息既不洩漏內部細節，又讓前端與監控正確辨識失敗；詳細資訊應留在伺服器記錄檔。
:::

:::try[🧪 試試看]
用 Node.js 與 Express 在本機建立一個極小的「待辦事項 API」：先寫出 `GET /api/todos` 回傳一個陣列、`POST /api/todos` 新增一筆、以及 `DELETE /api/todos/:id` 刪除一筆（資料可先暫存在記憶體陣列，不必接資料庫）。接著用瀏覽器開發者工具的「網路」分頁，或第 4 章學過的 `fetch`，逐一呼叫並觀察狀態碼與回傳的 JSON；最後故意送出缺少欄位的主體，確認後端回傳 400 而不是 500。
:::

:::challenge[🔥 挑戰題]
延展上一題，替「待辦事項 API」補上完整品質：(1) 所有路由統一加上 `/api/v1/` 版本前綴；(2) 在新增與更新前以中介層驗證 `title` 必填且為字串、`completed` 為布林；(3) 查無編號回傳一致的 404 錯誤格式，未登入回傳 401、無權限回傳 403；(4) 建立集中錯誤中介層，500 只回泛用訊息並記錄完整錯誤；(5) 寫一張表對照每個端點的方法、路徑、成功狀態碼與可能的錯誤狀態碼。完成後，畫出「請求 → 解析 → 驗證 → 路由 → 回應／錯誤」的處理管線。
:::

:::key[🔑 名詞卡]
**後端（backend）**：在伺服器執行，負責商業邏輯、驗證、權限與資料讀寫。**伺服器（server）**：常駐監聽埠號、對外提供服務的程式。**API（應用程式介面）**：前後端約定好的溝通入口。**RESTful API**：以資源名詞搭配 HTTP 方法設計的 API 風格。**資源（resource）**：可被定址與操作的資料單位，例如文章、訂單。**方法（method）**：動詞，如 GET、POST、PUT、PATCH、DELETE。**冪等（idempotent）**：重複呼叫效果與一次相同。**無狀態（stateless）**：每個請求自帶足夠資訊，伺服器不依賴先前請求。**路由（route）**：依方法與路徑將請求分派給處理函式。**路徑參數／查詢字串／請求主體**：req.params、req.query、req.body 三種資料來源。**中介層（middleware）**：`(req, res, next)` 函式，於路由前後執行共用工作。**驗證（validation）**：確認資料符合預期格式與規則。**狀態碼（status code）**：表示處理結果的三位數字，如 200、201、400、401、403、404、500。**錯誤中介層**：`(err, req, res, next)` 四參數，集中處理錯誤並回傳一致格式。
:::

:::exam[🏆 大測：第 5 章]
**1. 下列哪一項最適合由後端負責？**
- [x] 檢查庫存是否足夠並將訂單寫入資料庫
- [ ] 決定按鈕滑鼠懸停時的顏色
- [ ] 在表單旁即時提示「請填寫姓名」

> 解析：涉及資料正確性、商業規則與持久化的工作必須在後端執行；外觀與即時回饋屬前端。

**2. 要取得第 8 篇文章，最符合 RESTful 的設計是？**
- [x] `GET /api/articles/8`
- [ ] `POST /api/getArticle/8`
- [ ] `GET /api/articles?id=8&action=read`

> 解析：以 GET 搭配資源路徑 `/api/articles/8` 讀取單筆資源，動詞不進路徑。

**3. 只更新一篇文章的某個欄位，應使用哪個方法？**
- [x] `PATCH`
- [ ] `GET`
- [ ] `DELETE`

> 解析：PATCH 用於部分更新；PUT 為整份取代，GET 只讀取，DELETE 為刪除。

**4. 下列何者不具冪等性？**
- [x] `POST`
- [ ] `PUT`
- [ ] `DELETE`

> 解析：POST 常用於建立新資源，重複送出可能產生多筆，故不冪等；PUT 與 DELETE 重複呼叫效果相同。

**5. 在 Express 中，讀取 `POST` 的 JSON 主體前需要？**
- [x] 先註冊 `app.use(express.json())`
- [ ] 先註冊 `app.use(express.static())`
- [ ] 什麼都不用，req.body 一開始就有值

> 解析：`express.json()` 負責解析 JSON 主體並填入 `req.body`，缺少它時 `req.body` 為 `undefined`。

**6. 中介層要繼續往下執行，必須呼叫？**
- [x] `next()`
- [ ] `res.json()`
- [ ] `return`

> 解析：`next()` 將控制權交給下一站；若不呼叫，請求會卡住而沒有回應。

**7. 路由 `/api/articles/:id` 與 `/api/articles/latest`，註冊順序應為？**
- [x] 先註冊 `/api/articles/latest`，再註冊 `/api/articles/:id`
- [ ] 先註冊 `/api/articles/:id`，再註冊 `/api/articles/latest`
- [ ] 順序不影響結果

> 解析：動態參數 `:id` 會比對到 `latest`，故具體路徑必須先註冊才不會被吞掉。

**8. 未登入就存取需授權的 API，應回傳哪個狀態碼？**
- [x] `401`
- [ ] `403`
- [ ] `404`

> 解析：401 表示尚未驗證身分，請先登入；403 是已登入但無權限。

**9. 關於錯誤中介層，下列敘述何者正確？**
- [x] 以 `(err, req, res, next)` 四參數定義，並置於所有路由之後
- [ ] 以 `(req, res)` 兩參數定義，並置於最前面
- [ ] 應把 err.stack 直接回傳給前端

> 解析：四參數簽章讓 Express 辨識為錯誤處理器，放在路由之後才能接住錯誤；堆疊應記在伺服器端而非回傳。

**10. 新增資源成功，且要回傳建立結果，最合適的狀態碼是？**
- [x] `201`
- [ ] `200`
- [ ] `204`

> 解析：201（Created）表示新資源已建立並通常附上該資源；200 為一般成功，204 為成功但無回應主體。
:::
