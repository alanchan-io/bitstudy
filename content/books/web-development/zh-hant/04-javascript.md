---
title: 'JavaScript：讓頁面動起來'
order: 4
level: 2
minutes: 23
summary: '從變數、型別與函式建立程式思維，接著透過 DOM 操作與事件讓頁面回應使用者，再以 Promise、async／await 與 fetch 處理非同步資料，最後學會用模組拆分檔案並以錯誤處理讓程式穩健可靠。'
---

:::note[📌 本章重點]
前兩章寫出的頁面有清楚的 HTML 骨架，也有賞心悅目的 CSS 外觀，但按下去仍毫無反應——它還只是一張精美的靜態海報。JavaScript 是讓頁面「活起來」的語言：它能讀取使用者輸入、即時更新畫面、向後端要資料，並在事情出錯時妥善應對。本章從最基礎的變數與函式起步，一路走到 DOM 事件、非同步請求與模組化，替接下來的後端與 API 章節打下必備的程式根基。
:::

## 4-1 變數、型別與函式

JavaScript 在瀏覽器內執行，負責幫頁面加上行為。通常在 HTML 的 `</body>` 前以 `<script src="app.js" defer></script>` 引入外部檔案；`defer` 會等 HTML 解析完成後再執行，避免元素尚未出現就急著操作。

**變數**用來替資料取名字，現代以 `const` 與 `let` 宣告，應盡量避免早期的 `var`：

| 宣告方式 | 能否重新指派 | 作用域 | 使用建議 |
| --- | --- | --- | --- |
| `const` | 不可 | 區塊 `{}` | 預設首選，語意清楚 |
| `let` | 可以 | 區塊 `{}` | 需要重新賦值時才用 |
| `var` | 可以 | 函式層級 | 舊語法，易生提升與重複宣告問題，不建議 |

**型別**決定資料能做什麼運算：

| 型別 | 範例 | 說明 |
| --- | --- | --- |
| 字串（String） | `'哈囉'` | 文字，可用單引號、雙引號或樣板字串 |
| 數字（Number） | `42`、`3.14` | 整數與浮點數共用一種型別 |
| 布林（Boolean） | `true`、`false` | 真偽值，常見於條件判斷 |
| `null`／`undefined` | `null`、`undefined` | 前者為明確指定「沒有值」，後者為尚未賦值 |
| 物件（Object） | `{ name: '小志' }` | 鍵值對的集合 |
| 陣列（Array） | `[1, 2, 3]` | 有順序的資料清單 |

比對時請用**嚴格相等** `===`，它會同時檢查值與型別；寬鬆相等 `==` 會偷偷轉換型別，例如 `0 == false` 為 `true`，但 `0 === false` 為 `false`。**函式**把可重複使用的邏輯包起來，接收參數並回傳結果，例如 `function calcTotal(price, count) { return price * count; }`；也可用箭頭函式 `(n) => n * 2` 精簡表達。樣板字串以反引號包住、用 `${...}` 嵌入變數，比字串相加更好讀。

:::tip[💡 小技巧]
宣告變數先寫 `const`，只有確定需要重新指派才改成 `let`。這能減少誤改資料的機會，也讓讀程式的人一眼看出「這個值會不會變」。比較一律用 `===`，並用 `typeof` 或 `Array.isArray()` 確認型別。
:::

:::warning[⚠️ 常見錯誤]
把字串與數字直接相加：`'總數：' + 3 + 2` 會得到 `'總數：32'`，因為一旦遇到字串，後面的數字都被當成文字串接。應先完成數值運算再轉為字串，例如 `` `總數：${3 + 2}` ``。另一個常見失誤是把 `=`（指派）寫在 `if` 條件裡，判斷相等要用 `===`。
:::

:::example[📝 例題 1：判斷折扣計算的結果]
**題目**：寫一支程式計算購物車金額：商品單價 `250` 元、數量 `4` 件，若總額達 `1000` 元則打八折。請寫出變數宣告、條件判斷與最終金額。

**步驟**：

1. 用 `const` 宣告不變的單價與數量，先算原價 `subtotal`。
2. 用 `if` 判斷是否達折扣門檻，達標則乘以 `0.8`。
3. 最終金額會被調整，因此用 `let` 宣告並輸出。

```javascript
const unitPrice = 250;
const count = 4;
let total = unitPrice * count;
if (total >= 1000) total *= 0.8;
console.log(total); // 800
```

**解答**：原價為 `1000` 元，符合折扣條件，打八折後為 `800` 元。`total` 需要重新指派故用 `let`，單價與數量不變故用 `const`。
:::

:::example[📝 例題 2：把重複邏輯抽成函式]
**題目**：三個訂單都要算運費，規則為「滿 `500` 元免運，否則收 `60` 元」。請設計一個函式並示範處理三筆金額。

**步驟**：

1. 找出會變動的輸入（訂單金額），作為函式參數。
2. 把「滿額免運」規則寫成函式主體並回傳運費。
3. 對三筆金額分別呼叫，避免重複貼上相同的 `if` 判斷。

```javascript
function getShippingFee(amount) {
  return amount >= 500 ? 0 : 60;
}
for (const amount of [320, 580, 120]) {
  console.log(`${amount} 元 → 運費 ${getShippingFee(amount)} 元`);
}
```

**解答**：抽成函式後規則只維護一處，日後改為滿 `600` 元免運，只需改函式，三筆訂單自動生效，這正是函式的複用價值。
:::

:::quiz[🧠 小測 4-1]
**1. 下列哪個宣告方式，適合「之後需要重新指派」的總金額？**
- [x] `let total = 0;`
- [ ] `const total = 0;`
- [ ] `var` 是唯一合法寫法

> 解析：`let` 允許重新指派且具有區塊作用域；`const` 一經指派便不能再改，`var` 則是應避免的舊語法。

**2. `0 === false` 的運算結果為何？**
- [x] `false`，因為嚴格相等會一併比較型別
- [ ] `true`，因為兩者都被視為假值
- [ ] 會擲出錯誤

> 解析：`===` 要求值與型別都相同；`0` 是數字、`false` 是布林，故為 `false`。改用 `==` 才會因型別轉換得到 `true`。

**3. 想讓函式在未傳入折扣時預設不打折扣，該如何撰寫？**
- [x] `function f(price, discount = 0) { ... }`
- [ ] `function f(price, discount == 0) { ... }`
- [ ] 仍必須手動傳入第二個參數

> 解析：參數預設值用 `=` 指定，呼叫時省略該參數便會自動採用預設值 `0`。
:::

## 4-2 DOM 操作與事件

瀏覽器載入 HTML 後，會把標籤轉成一棵由物件組成的樹，稱為**文件物件模型（DOM）**。JavaScript 正是透過操作這棵樹，改變頁面內容、樣式與結構。**選取元素**是第一步：

| 方法 | 回傳 | 適用情境 |
| --- | --- | --- |
| `querySelector(selector)` | 第一個符合的元素 | 用 CSS 選擇器抓單一元素 |
| `querySelectorAll(selector)` | 所有符合的元素（NodeList） | 一次處理多個同類元素 |
| `getElementById(id)` | 指定 `id` 的元素 | 已知唯一識別碼時 |

選到元素後可讀寫內容與屬性：`textContent` 讀寫純文字、`classList.add()`／`toggle()` 切換 CSS 類別、`value` 讀取表單輸入、`createElement()` 與 `append()` 動態新增元素。**事件**是使用者或瀏覽器發出的動作，例如點擊、輸入、送出表單，以 `addEventListener` 註冊監聽函式，例如 `btn.addEventListener('click', () => { ... })`。監聽函式會收到**事件物件**，常用 `event.target`（實際觸發的元素）、`event.preventDefault()`（阻止表單送出等預設行為）與 `event.stopPropagation()`（阻止事件冒泡）。

:::tip[💡 小技巧]
樣式交給 CSS、行為交給 JavaScript：與其用 `element.style.color = 'red'` 硬寫樣式，不如用 `classList.toggle('active')` 切換類別，由 CSS 定義外觀。若要監聽列表中許多子元素的點擊，可把監聽器掛在共同父元素上，利用事件冒泡與 `event.target` 判斷來源，這叫「事件委派」，新增子項目時不必重新綁定。
:::

:::warning[⚠️ 常見錯誤]
在 DOM 尚未解析完就執行 `querySelector`，拿到 `null` 後存取 `.value` 便會拋出 `TypeError`。請把 script 放在 `</body>` 前或加上 `defer`。另一個高風險錯誤是把使用者輸入直接放進 `innerHTML`，若輸入含惡意標籤便可能觸發跨網站腳本攻擊（第 7 章會詳談）；顯示使用者文字一律用 `textContent`。
:::

:::example[📝 例題 1：做一個字數統計器]
**題目**：頁面上有 `<textarea id="note">` 與 `<span id="count">0</span>`。請寫程式，讓使用者每輸入一個字就即時更新字數。

**步驟**：

1. 取得 textarea 與顯示字數的 span 元素。
2. 監聽 `input` 事件，它會在每次內容變動時觸發。
3. 讀取 `textarea.value`，去前後空白後取長度，寫入 `span.textContent`。

```javascript
const note = document.querySelector('#note');
const count = document.querySelector('#count');
note.addEventListener('input', () => {
  count.textContent = note.value.trim().length;
});
```

**解答**：使用 `input` 而非 `click`，才能即時反映每次輸入；以 `textContent` 更新數字，安全且不破壞既有結構。
:::

:::example[📝 例題 2：表單送出與預設行為]
**題目**：登入表單 `<form id="loginForm">` 送出時，希望先攔截並在主控台印出帳號，而不是讓瀏覽器重新整理整頁。請寫出程式並說明關鍵一行。

**步驟**：

1. 取得表單元素，監聽 `submit` 事件。
2. 一開始呼叫 `event.preventDefault()` 阻止預設的整頁送出。
3. 從表單內的輸入欄位取值並印到主控台。

```javascript
const form = document.querySelector('#loginForm');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const account = form.querySelector('#account').value;
  console.log('送出帳號：', account);
});
```

**解答**：關鍵是 `event.preventDefault()`。少了它，表單會依瀏覽器預設行為重新載入頁面，後續輸出便一閃而過，甚至根本看不到。
:::

:::quiz[🧠 小測 4-2]
**1. 想一次取得頁面上所有 `.item` 元素，應使用哪個方法？**
- [x] `document.querySelectorAll('.item')`
- [ ] `document.querySelector('.item')`
- [ ] `document.getElementById('.item')`

> 解析：`querySelectorAll` 回傳所有符合選擇器的元素集合；`querySelector` 只回傳第一個，`getElementById` 依 `id` 抓單一元素。

**2. 要顯示使用者在輸入框填寫的文字，較安全的做法是？**
- [x] 設定元素的 `textContent`
- [ ] 設定元素的 `innerHTML`
- [ ] 直接把文字寫進 `style` 屬性

> 解析：`textContent` 只當純文字處理，會轉義特殊字元；`innerHTML` 會解析標籤，放入使用者輸入時可能引發腳本注入。

**3. 表單送出時不想讓瀏覽器重新整理頁面，應在監聽函式中呼叫？**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.target.reset()`

> 解析：`preventDefault()` 阻止瀏覽器預設行為（如表單送出）；`stopPropagation()` 是阻止事件冒泡，兩者用途不同。
:::

## 4-3 非同步與 fetch

向後端要資料或等待計時器都需要時間。若 JavaScript 一直停下來等，頁面就會整個卡住；因此瀏覽器採用**非同步**機制：先登記「等會兒做完再執行」，趁等待時繼續處理其他事。**Promise（承諾）**代表「未來才會完成」的結果，具備三種狀態：

| 狀態 | 意義 | 對應處理 |
| --- | --- | --- |
| `pending`（待定） | 還在進行中 | — |
| `fulfilled`（已兌現） | 成功，拿到結果 | `.then()` 或 `await` |
| `rejected`（已拒絕） | 失敗，拿到原因 | `.catch()` 或 `try/catch` |

相較於一層層 `.then()`，現代寫法偏好 `async`／`await`：在函式前加 `async`，即可在函式內用 `await` 等待 Promise 完成，讀起來像同步程式碼。**fetch** 是瀏覽器內建、用來發出 HTTP 請求的介面，回傳 Promise，常見寫法重點如下：

| 需求 | fetch 寫法重點 |
| --- | --- |
| 取得資料 | `fetch(url)`，預設為 GET |
| 送出 JSON | 加 `method: 'POST'`、`headers: { 'Content-Type': 'application/json' }`、`body: JSON.stringify(data)` |
| 確認成功 | 檢查 `response.ok`（狀態碼 200–299） |
| 解析回應 | `await response.json()`，同樣是非同步 |

:::tip[💡 小技巧]
`fetch` 只在「網路根本連不上」時才會拒絕；即使伺服器回傳 `404` 或 `500`，Promise 仍會成功兌現，只是 `response.ok` 為 `false`。所以每次 fetch 後都要先檢查 `response.ok`，再解析 `response.json()`。若有多個彼此獨立的請求，用 `Promise.all([fetch(a), fetch(b)])` 同時發出，比逐個 `await` 快得多。
:::

:::warning[⚠️ 常見錯誤]
忘記在 `fetch` 或 `response.json()` 前加 `await`，結果操作到尚未完成的 Promise，畫面顯示 `[object Promise]` 或 `undefined`。另一個常見失誤是在一般函式裡直接寫 `await` 卻忘了標記 `async`，會立刻產生語法錯誤。送出 JSON 時若忘了設 `Content-Type` 標頭或忘了 `JSON.stringify`，後端也可能讀不到正確的請求主體。
:::

:::example[📝 例題 1：非同步載入並顯示文章標題]
**題目**：後端提供 `GET /api/posts`，回傳含 `id` 與 `title` 的 JSON 陣列。請寫程式把標題逐條顯示到 `<ul id="postList">`，並處理失敗情況。

**步驟**：

1. 宣告 `async` 函式，以 `await fetch('/api/posts')` 發出請求。
2. 檢查 `response.ok`，失敗便擲出錯誤；成功則以 `await response.json()` 取得陣列。
3. 清空清單後逐一建立 `<li>`，用 `textContent` 填入標題；`catch` 顯示友善提示。

```javascript
async function renderPosts() {
  const list = document.querySelector('#postList');
  try {
    const res = await fetch('/api/posts');
    if (!res.ok) throw new Error('伺服器回應異常');
    const posts = await res.json();
    list.replaceChildren();
    for (const post of posts) {
      const li = document.createElement('li');
      li.textContent = post.title;
      list.append(li);
    }
  } catch (err) {
    list.textContent = '暫時無法載入文章，請稍後再試。';
    console.error(err);
  }
}
renderPosts();
```


**解答**：先檢查狀態、再解析 JSON、最後更新 DOM；`replaceChildren()` 一次清空舊內容，避免重複渲染時越疊越多。錯誤分支同時給使用者提示並保留主控台紀錄，兼顧體驗與除錯。
:::

:::example[📝 例題 2：平行請求的效能差異]
**題目**：頁面需同時取得「作者清單」與「分類清單」兩個 API。比較「依序 await」與「Promise.all 同時發出」的等待時間，並寫出較佳實作。

**步驟**：

1. 假設兩請求各需 300 毫秒，依序 `await` 會花約 600 毫秒，因為第二個得等第一個完成。
2. 先建立兩個 fetch 的 Promise，再交給 `Promise.all` 一起等待，總時間約 300 毫秒。
3. 解構回傳結果，交給後續渲染。

```javascript
async function loadMeta() {
  const [a, b] = await Promise.all([
    fetch('/api/authors'), fetch('/api/categories'),
  ]);
  if (!a.ok || !b.ok) throw new Error('載入基本資料失敗');
  return { authors: await a.json(), categories: await b.json() };
}
```

**解答**：兩筆請求彼此沒有依賴，就該平行發出以縮短等待；只有「下一筆需要上一筆的結果」時，才適合依序 `await`。
:::

:::quiz[🧠 小測 4-3]
**1. 伺服器回傳 404 時，`fetch` 的 Promise 會如何？**
- [x] 仍會成功兌現，但 `response.ok` 為 `false`
- [ ] 自動進入 `catch` 並擲出錯誤
- [ ] 直接回傳 `null`

> 解析：`fetch` 僅在網路層失敗時拒絕；HTTP 錯誤狀態需自行檢查 `response.ok` 或 `response.status`。

**2. 把 JavaScript 物件轉成 JSON 字串放進請求主體，應使用？**
- [x] `JSON.stringify(data)`
- [ ] `JSON.parse(data)`
- [ ] `data.toString()`

> 解析：`stringify` 把物件轉成 JSON 字串；`parse` 則是反向，把 JSON 字串轉回物件。

**3. 兩個互不依賴的請求，想縮短總等待時間，較適合？**
- [x] 以 `Promise.all` 同時發出
- [ ] 在迴圈中逐一 `await`
- [ ] 改用 `setTimeout` 延遲第二個請求

> 解析：同時發出可讓請求平行進行，總耗時取決於最慢的那一個，而非兩者相加。
:::

## 4-4 模組化與錯誤處理

程式越寫越長，全塞進一個檔案會難讀、難改，也容易讓變數互相干擾。**模組化**依職責拆成多個檔案，再透過 `export` 與 `import` 串接，並在 HTML 以 `<script type="module" src="app.js">` 載入。模組各自擁有獨立作用域，不會污染全域變數，且預設以 `defer` 方式執行；除了具名匯出，也可用 `export default` 匯出一個主要值。

**錯誤處理**讓程式在意外發生時不至於整個崩潰，以 `try / catch / finally` 捕捉例外，必要時用 `throw` 主動拋出，例如 `if (amount < 0) throw new TypeError('金額不得為負');`。常見的內建錯誤型別：

| 錯誤型別 | 典型原因 |
| --- | --- |
| `SyntaxError` | 語法寫錯，程式無法解析 |
| `ReferenceError` | 使用了未宣告的變數 |
| `TypeError` | 對不適合的型別操作，例如讀取 `null` 的屬性 |
| `RangeError` | 數值超出允許範圍，例如無限遞迴 |

:::tip[💡 小技巧]
拆分模組依「職責」而非「檔案大小」：例如 `api.js` 專管送出請求、`format.js` 專管格式化、`app.js` 負責串接與事件。除錯時善用 `console.log`、`console.error` 與開發者工具的中斷點，先看錯誤型別與訊息，再沿著呼叫堆疊定位，比逐行猜快得多。
:::

:::warning[⚠️ 常見錯誤]
寫出空的 `catch (e) {}` 或只用 `console.log` 印過就當處理完畢，讓錯誤悄悄被吞掉、使用者毫無反應。另一個高頻失誤是 HTML 忘記加 `type="module"`，或 `import` 路徑漏寫 `.js` 副檔名，瀏覽器便會報錯找不到模組。模組路徑必須是相對路徑並含完整副檔名。
:::

:::example[📝 例題 1：把 API 邏輯拆成模組]
**題目**：一個檔案同時包含「格式化價格」與「取得商品」兩段邏輯，且被三個頁面重複使用。請說明如何拆成模組，並寫出匯入方式。

**步驟**：

1. 建立 `format.js`，匯出 `formatPrice` 把數字轉成含千分位與幣別的字串。
2. 建立 `api.js`，匯出 `fetchProducts` 發出 `GET /api/products` 並檢查狀態。
3. 在 `app.js` 匯入兩者，專心處理渲染與事件。

```javascript
// format.js
export function formatPrice(amount) {
  return `${amount.toLocaleString('zh-TW')} 元`;
}
// api.js
export async function fetchProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('無法取得商品資料');
  return res.json();
}
// app.js
import { formatPrice } from './format.js';
import { fetchProducts } from './api.js';
const products = await fetchProducts();
console.log(formatPrice(products[0].price));
```

**解答**：拆分後每個模組只做一件事，兩者都能被不同頁面重用；日後 API 網址或價格格式改變，只需修改對應的單一檔案。
:::

:::example[📝 例題 2：用 try/catch 守護表單解析]
**題目**：表單送出時需把輸入的價格字串轉成數字並計算總額。請寫出安全的解析流程，確保輸入非數字時顯示錯誤提示而不中斷。

**步驟**：

1. 將轉換與合法性檢查包成 `parseAmount`，不合格就 `throw new TypeError`。
2. 在事件處理中以 `try` 呼叫，成功才更新畫面。
3. 在 `catch` 把 `error.message` 顯示給使用者，並以 `return` 提前結束。

```javascript
function parseAmount(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new TypeError('請輸入有效的非負金額');
  return n;
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const msg = document.querySelector('#msg');
  try {
    msg.textContent = `結果：${parseAmount(document.querySelector('#price').value) * 2} 元`;
  } catch (error) {
    msg.textContent = error.message;
  }
});
```

**解答**：把可能出錯的輸入集中驗證並拋出明確錯誤，再由 `catch` 統一轉成使用者看得懂的提示，既能防止 `NaN` 污染計算，也讓程式維持運作。
:::

:::quiz[🧠 小測 4-4]
**1. 在 HTML 中載入 ES 模組，`<script>` 標籤應加上哪個屬性？**
- [x] `type="module"`
- [ ] `type="javascript"`
- [ ] `async="module"`

> 解析：`type="module"` 告訴瀏覽器以模組方式解析，享有獨立作用域並預期 `import`／`export` 語法。

**2. 對 `null` 取值屬性（如 `null.value`）會引發哪種錯誤？**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `RangeError`

> 解析：對不適合的型別執行操作會拋出 `TypeError`；`SyntaxError` 是語法錯誤，`RangeError` 是數值越界。

**3. 關於 `finally` 區塊，下列敘述何者正確？**
- [x] 不論 `try` 成功或進入 `catch`，它都會執行
- [ ] 只有發生錯誤時才執行
- [ ] 只有沒發生錯誤時才執行

> 解析：`finally` 適合放置一定要執行的收尾工作，例如關閉載入狀態或釋放資源。
:::

:::try[🧪 試試看]
在開發者工具的主控台練習本章語法：先用 `const` 與 `let` 各宣告一個變數，試著重新指派 `const` 觀察錯誤訊息；再找一個常逛的網站，於「網路」分頁挑一筆回傳 JSON 的請求，複製其網址，在自己的頁面用 `fetch` 與 `async／await` 取得資料並顯示到畫面上。最後刻意把網址改錯，觀察 `response.ok` 與 `catch` 如何幫你接住失敗。
:::

:::challenge[🔥 挑戰題]
做一個「天氣小卡」互動元件：輸入城市名稱後，向公開天氣 API（或自建測試 API）非同步取得資料，顯示溫度與天氣描述，並滿足以下要求——(1) 請求期間顯示「載入中」；(2) 查無城市或伺服器錯誤時顯示友善訊息；(3) 把「格式化溫度」與「發出請求」拆成兩個模組；(4) 以 `try/catch` 處理輸入驗證與非同步失敗。畫出模組之間資料流動的順序，並說明每一層的職責。
:::

:::key[🔑 名詞卡]
**JavaScript**：在瀏覽器執行、為頁面加入行為的程式語言。**變數（const／let）**：替資料命名，`const` 不可重新指派、`let` 可以。**嚴格相等（===）**：同時比較值與型別的運算子。**函式**：可重複呼叫的程式區塊，接收參數並回傳結果。**DOM（文件物件模型）**：瀏覽器將 HTML 轉成的樹狀物件，供程式讀寫頁面。**事件（event）**：使用者或瀏覽器觸發的動作，以 `addEventListener` 監聽。**事件委派**：把監聽器掛在父元素，靠冒泡處理子元素事件。**非同步（asynchronous）**：不必等待工作完成即可繼續執行其他任務。**Promise**：代表非同步結果的物件，有 pending、fulfilled、rejected 三態。**async／await**：以類似同步的語法撰寫非同步程式。**fetch**：瀏覽器內建、用來發出 HTTP 請求的介面。**模組（ES Module）**：以 `export`／`import` 拆分與複用程式碼的機制。**例外處理（try／catch／finally）**：捕捉並妥善應對執行期錯誤的結構。
:::

:::exam[🏆 大測：第 4 章]
**1. 下列哪種變數宣告方式，具有區塊作用域且允許重新指派？**
- [x] `let`
- [ ] `const`
- [ ] `var`

> 解析：`let` 具區塊作用域且可重新指派；`const` 不可重新指派，`var` 為函式作用域的舊語法。

**2. `typeof []` 的回傳結果為何？**
- [x] `'object'`
- [ ] `'array'`
- [ ] `'undefined'`

> 解析：陣列在 JavaScript 中屬於物件，故 `typeof` 回傳 `'object'`；若要判斷陣列，應使用 `Array.isArray()`。

**3. 想確認表單輸入框目前的值，應讀取哪個屬性？**
- [x] `value`
- [ ] `textContent`
- [ ] `innerHTML`

> 解析：表單控制項的內容透過 `value` 讀寫；`textContent` 與 `innerHTML` 用在一般元素。

**4. 顯示使用者填寫的暱稱，為避免腳本注入應使用？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `document.write()`

> 解析：`textContent` 只當純文字呈現，會轉義特殊字元，是顯示使用者輸入的安全選擇。

**5. 表單 `submit` 事件中不希望整頁重新整理，應呼叫？**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.preventDefaultAll()`

> 解析：`preventDefault()` 阻止瀏覽器預設行為；`stopPropagation()` 則是阻止事件冒泡。

**6. Promise 的三種狀態不包含下列哪一項？**
- [x] `cancelled`
- [ ] `pending`
- [ ] `rejected`

> 解析：Promise 只有 pending（待定）、fulfilled（已兌現）、rejected（已拒絕）三種狀態。

**7. 關於 `fetch` 對 500 狀態碼的處理，何者正確？**
- [x] Promise 仍成功兌現，須檢查 `response.ok`
- [ ] 自動觸發 `catch`
- [ ] 回傳 `undefined`

> 解析：`fetch` 僅在網路失敗時拒絕；HTTP 錯誤狀態需自行以 `response.ok` 判斷。

**8. 傳送 JSON 請求主體時，正確的組合是？**
- [x] `headers: { 'Content-Type': 'application/json' }` 搭配 `body: JSON.stringify(data)`
- [ ] `body: JSON.parse(data)` 且不設標頭
- [ ] 直接把物件指派給 `body`

> 解析：請求主體須為字串，故以 `JSON.stringify` 編碼，並用 `Content-Type` 標頭告知後端格式。

**9. 兩個互不依賴的 API 請求，為縮短總耗時應採用？**
- [x] `Promise.all`
- [ ] 依序 `await`
- [ ] `setTimeout` 輪流觸發

> 解析：平行發出可讓請求同時進行，總時間取決於最慢者，而非逐一相加。

**10. 關於 ES 模組與錯誤處理，下列敘述何者正確？**
- [x] 以 `type="module"` 載入，並用 `export`／`import` 串接；`try/catch` 可捕捉執行期例外
- [ ] 模組會共用全域變數，容易互相覆蓋
- [ ] 省略 `catch` 區塊不影響錯誤處理

> 解析：模組具獨立作用域，需明確匯出匯入；省略 `catch` 會讓錯誤被吞掉，無法妥善告知使用者。
:::
