---
title: 'DOM 與事件：讓網頁動起來'
order: 9
level: 2
minutes: 26
summary: '認識 DOM 樹，學會選取、修改、新增與刪除網頁元素，並用 addEventListener 處理點擊、輸入與表單送出等事件。'
---

:::note[📌 本章重點]
前面的章節都在主控台裡寫程式；這一章要讓 JavaScript 真的動到網頁：選取元素、改文字、換樣式、新增項目，並在使用者點擊或輸入時做出反應。這就是「互動網頁」的起點。
:::

## 9-1 認識 DOM 與選取元素

瀏覽器載入 HTML 後，會把每個標籤轉成一棵由**節點**組成的樹，稱為 **DOM**（Document Object Model，文件物件模型）。JavaScript 透過 DOM 來讀取與修改網頁：

```html
<body>
  <h1 id="title">歡迎</h1>
  <p class="lead">這是第一段文字</p>
  <ul id="list">
    <li>項目一</li>
    <li>項目二</li>
  </ul>
</body>
```

```js
// 選取元素
const title = document.querySelector("#title");
console.log(title.textContent);   // 歡迎

const lead = document.querySelector(".lead");   // 用 class 選取
const items = document.querySelectorAll("#list li");
console.log(items.length);        // 2

const byId = document.getElementById("title");   // 用 id 選取
console.log(byId.textContent);   // 歡迎
```

| 方法 | 選取方式 | 回傳 |
| --- | --- | --- |
| `document.querySelector(selector)` | CSS 選擇器，取第一個符合的 | 一個元素，或 `null` |
| `document.querySelectorAll(selector)` | CSS 選擇器，取得全部 | NodeList（可用 `forEach`） |
| `document.getElementById(id)` | 用 id 名稱 | 一個元素，或 `null` |

CSS 選擇器的寫法：`#id` 是 id、`.class` 是 class、`tag` 是標籤名稱、`#list li` 是「#list 裡面的 li」。

找不到元素時 `querySelector` 會回傳 `null`。如果直接對它操作會出錯，所以要先確認它存在：

```js
const box = document.querySelector("#not-found");
if (box) {
  box.textContent = "找到了";
}
```

:::tip[💡 小技巧]
在瀏覽器開發者工具的「Elements」分頁，可以對任何元素按右鍵 →「Copy → Copy selector」，馬上得到選取它的 CSS 選擇器。
:::

:::warning[⚠️ 常見錯誤]
寫 `<script>` 時如果放在 `<head>`，元素還沒載入完成，`querySelector` 會找不到東西而回傳 `null`。最簡單的解法是把 `<script>` 放在 `</body>` 前的最後面，或加上 `defer`。
:::

:::example[📝 例題 1：選取標題]
**題目**：網頁有一個 `<h1 id="title">歡迎</h1>`，請用 JavaScript 取得它，並印出它的文字內容。

**步驟**：

1. `document.querySelector("#title")` 選取這個元素。
2. 用 `.textContent` 讀取文字。
3. 印出結果「歡迎」。

**解答**：

```js
const title = document.querySelector("#title");
console.log(title.textContent);   // 歡迎
```
:::

:::example[📝 例題 2：數有幾個項目]
**題目**：`<ul id="list">` 裡有三個 `<li>`，請用 JavaScript 算出有幾個項目。

**步驟**：

1. 用 `document.querySelectorAll("#list li")` 選出全部 li。
2. 讀取 `.length`。
3. 結果是 3。

**解答**：

```js
const items = document.querySelectorAll("#list li");
console.log(items.length);   // 3
```
:::

:::quiz[🧠 小測 9-1]
**1. `document.querySelector(".lead")` 會選取什麼？**
- [x] class 為 lead 的第一個元素
- [ ] id 為 lead 的元素
- [ ] 標籤名稱是 lead 的元素

> 解析：句點 . 表示 class 選擇器；# 才代表 id。

**2. `querySelector` 找不到元素時會回傳什麼？**
- [x] `null`
- [ ] `undefined`
- [ ] 空字串

> 解析：querySelector 找不到符合的元素時回傳 null。

**3. 想一次選出所有 `<li>` 元素，應該用哪個方法？**
- [x] `document.querySelectorAll("li")`
- [ ] `document.getElementById("li")`
- [ ] `document.querySelector("li")`

> 解析：querySelectorAll 會回傳所有符合的元素；querySelector 只取第一個。

**4. 為什麼 `<script>` 通常放在 `</body>` 前面？**
- [x] 確保 HTML 元素已經載入，選取時才找得到
- [ ] 這樣 JavaScript 跑得比較快
- [ ] 前面的位置不能放 script

> 解析：瀏覽器由上往下解析 HTML，放最後面可以確保元素已存在於 DOM 中。
:::

## 9-2 修改內容、樣式與屬性

選到元素之後，就可以修改它的文字內容與樣式。

```js
const title = document.querySelector("#title");

title.textContent = "歡迎來到 JavaScript";   // 改文字內容
title.classList.add("highlight");            // 加上 class
title.style.color = "crimson";               // 直接設定行內樣式
```

**textContent 與 innerHTML 的差別**：

```js
const box = document.querySelector("#box");

box.textContent = "<strong>粗體</strong>";
// 畫面顯示：<strong>粗體</strong>（純文字）

box.innerHTML = "<strong>粗體</strong>";
// 畫面顯示：粗體（真的變成粗體）
```

`textContent` 只會把內容當成純文字，比較安全；`innerHTML` 會把字串當成 HTML 解析，**不要把使用者的輸入放進 innerHTML**（可能變成惡意程式碼，稱為 XSS）。一般改文字請用 `textContent`。

**classList** 是操作 class 最方便的工具：

```js
el.classList.add("active");       // 加上 class
el.classList.remove("active");    // 移除 class
el.classList.toggle("active");    // 有就移除、沒有就加上
console.log(el.classList.contains("active"));   // 是否含有
```

**屬性**：

```js
const link = document.querySelector("a");
console.log(link.getAttribute("href"));   // 讀取屬性
link.setAttribute("href", "https://example.com");
link.href = "https://example.com";        // 也可以用屬性名稱直接設定
```

:::tip[💡 小技巧]
要切換外觀（例如白天／夜間、開／關）時，用 `classList.toggle("active")` 加上 CSS 的 `.active { ... }` 最乾淨；盡量避免在 JavaScript 裡寫死一堆 `style`。
:::

:::warning[⚠️ 常見錯誤]
把使用者輸入直接放進 `innerHTML` 是常見的安全漏洞。除非你確定內容是安全的 HTML，否則請用 `textContent`。另外 `querySelector` 回傳 `null` 時直接設 `.textContent` 會出現 `TypeError`。
:::

:::example[📝 例題 1：改按鈕文字]
**題目**：有一個 `<button id="btn">送出</button>`，請把它的文字改成「已送出」，並加上 `done` 這個 class。

**步驟**：

1. 選取 `#btn`。
2. 設定 `textContent = "已送出"`。
3. `classList.add("done")`。

**解答**：

```js
const btn = document.querySelector("#btn");
btn.textContent = "已送出";
btn.classList.add("done");
```
:::

:::example[📝 例題 2：顯示提示文字]
**題目**：使用者輸入的暱稱是 `<b>小明</b>`。如果放進 `innerHTML` 會發生什麼事？為什麼要用 `textContent`？

**步驟**：

1. `innerHTML` 會把 `<b>小明</b>` 當成 HTML，小明會變成粗體。
2. 如果使用者輸入的是 `<img src=x onerror=...>` 這類內容，就可能執行惡意程式。
3. 用 `textContent` 只會顯示原樣文字，安全得多。

**解答**：改用 `textContent`，讓暱稱只以純文字顯示。
:::

:::quiz[🧠 小測 9-2]
**1. 要修改元素裡的文字內容，而且避免被當成 HTML，應使用哪個屬性？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `value`

> 解析：textContent 只會當成純文字，不會解析 HTML，比較安全。

**2. `el.classList.toggle("active")` 的作用是什麼？**
- [x] 有 active 就移除，沒有就加上
- [ ] 一定要加上 active
- [ ] 刪除元素

> 解析：toggle 是「切換」，有就移除、沒有就加上。

**3. 想把連結的 `href` 屬性改成 `https://example.com`，可以怎麼做？**
- [x] `link.setAttribute("href", "https://example.com")`
- [ ] `link.textContent = "https://example.com"`
- [ ] `link.remove()`

> 解析：setAttribute 可以設定元素的屬性值。

**4. 為什麼不建議把使用者輸入直接放進 `innerHTML`？**
- [x] 可能被注入惡意 HTML 或程式碼
- [ ] 會讓瀏覽器變慢
- [ ] innerHTML 只能用來顯示數字

> 解析：innerHTML 會解析 HTML，使用者輸入若含有 script 或事件屬性就可能造成 XSS。
:::

## 9-3 新增與刪除元素

用 JavaScript 可以在頁面上動態新增或移除元素。

```js
const list = document.querySelector("#list");

// 建立新元素
const item = document.createElement("li");
item.textContent = "項目三";

// 加到列表最後面
list.append(item);

// 加到最前面
list.prepend(item);

// 從頁面上移除
item.remove();
```

**把陣列變成清單**是很常見的用法：

```js
const fruits = ["蘋果", "香蕉", "橘子"];
const list = document.querySelector("#list");

list.textContent = "";   // 先清空原本的內容

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```

也可以用 `insertAdjacentHTML` 或 `innerHTML`，但對使用者資料請用 `createElement` 加 `textContent`，安全又清楚。

其他常用方法：

```js
el.before(newEl);   // 插在 el 前面
el.after(newEl);    // 插在 el 後面
el.replaceWith(newEl);   // 換掉 el
el.remove();        // 移除 el
```

:::tip[💡 小技巧]
要重畫一份清單時，先 `list.textContent = ""` 清空，再把新的元素一個一個 `append` 進去；這比「一個一個找出來刪掉」簡單又不容易出錯。
:::

:::warning[⚠️ 常見錯誤]
`append()` 接收的是「元素物件」，不是字串：`list.append("項目三")` 雖然會加進去，但你要用字串時請用 `insertAdjacentText` 或先 `createElement` 設定 `textContent`。要插入 HTML 字串才用 `insertAdjacentHTML`。
:::

:::example[📝 例題 1：新增一個項目]
**題目**：在 `#list` 裡新增一個 `<li>`，文字是「新項目」，並放到最後面。

**步驟**：

1. `const li = document.createElement("li");`。
2. `li.textContent = "新項目";`。
3. `document.querySelector("#list").append(li);`。

**解答**：

```js
const li = document.createElement("li");
li.textContent = "新項目";
document.querySelector("#list").append(li);
```
:::

:::example[📝 例題 2：把陣列顯示成清單]
**題目**：把 `["蘋果", "香蕉", "橘子"]` 顯示在 `<ul id="fruit-list">` 裡。

**步驟**：

1. 選取 `#fruit-list` 並清空。
2. 走訪陣列，每個水果建立一個 `<li>`，設定文字。
3. 把每個 `<li>` append 到清單。

**解答**：

```js
const fruits = ["蘋果", "香蕉", "橘子"];
const list = document.querySelector("#fruit-list");
list.textContent = "";

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```
:::

:::quiz[🧠 小測 9-3]
**1. 要建立一個新的 `<li>` 元素，應使用哪個方法？**
- [x] `document.createElement("li")`
- [ ] `document.query("li")`
- [ ] `document.newElement("li")`

> 解析：createElement 用來建立新的元素節點。

**2. 把元素加到父元素的最後面，應使用哪個方法？**
- [x] `parent.append(child)`
- [ ] `parent.remove(child)`
- [ ] `child.append(parent)`

> 解析：append 由父元素呼叫，把子元素加到最後面。

**3. 要把清單清空，最簡單的寫法是？**
- [x] `list.textContent = ""`
- [ ] `list.deleteAll()`
- [ ] `list = null`

> 解析：把 textContent 設成空字串會移除所有子節點，常被用來重畫清單。

**4. 想把元素從畫面上移除，要用哪個方法？**
- [x] `el.remove()`
- [ ] `el.hide()`
- [ ] `el.delete()`

> 解析：remove() 會把元素從 DOM 裡移除。
:::

## 9-4 事件：addEventListener

當使用者做了某件事（點擊、輸入、送出表單），瀏覽器會發出**事件**（event）。我們可以用 `addEventListener` 指定「事件發生時要執行哪個函式」：

```js
const btn = document.querySelector("#btn");

btn.addEventListener("click", () => {
  console.log("按鈕被按了！");
});
```

常用的事件：

| 事件 | 什麼時候觸發 |
| --- | --- |
| `click` | 點擊元素 |
| `input` | 在輸入框裡打字、內容變化時 |
| `change` | 輸入框失去焦點、下拉選單改變等 |
| `submit` | 表單送出 |
| `keydown`／`keyup` | 按下／放開鍵盤 |

**讀取使用者的輸入**：

```js
const input = document.querySelector("#name");
const output = document.querySelector("#output");

input.addEventListener("input", (event) => {
  output.textContent = `你好，${event.target.value}`;
});
```

回呼函式會收到一個**事件物件** `event`：`event.target` 是觸發事件的元素，`event.target.value` 是輸入框目前的值。

**表單送出**：`submit` 事件預設會讓頁面重新整理，要用 `event.preventDefault()` 阻止它：

```js
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (input.value.trim() === "") return;

  const li = document.createElement("li");
  li.textContent = input.value;
  list.append(li);
  input.value = "";   // 清空輸入框
});
```

這一段就是一個迷你待辦清單：輸入文字 → 按 Enter → 新增到清單。第 10 章會再加上儲存到 `localStorage`，重新整理後資料還在。

:::tip[💡 小技巧]
在事件處理函式裡，先用 `if (input.value.trim() === "") return;` 擋掉空的輸入，是很常見的寫法；`return` 會立刻離開函式，後面的程式就不執行了。
:::

:::warning[⚠️ 常見錯誤]
表單按送出按鈕後頁面一直重新整理，通常就是忘了寫 `event.preventDefault()`。另外 `input.value` 永遠是**字串**，要拿來計算前記得用 `Number()` 轉換。
:::

:::example[📝 例題 1：點擊計數器]
**題目**：有一個按鈕 `#btn` 和一個 `<span id="count">0</span>`。每按一次按鈕，數字就加 1。

**步驟**：

1. 準備變數 `let count = 0;`。
2. 用 `addEventListener("click", ...)` 監聽按鈕。
3. 每按一次 `count++`，把新值寫進 `#count` 的 `textContent`。

**解答**：

```js
let count = 0;
const btn = document.querySelector("#btn");
const span = document.querySelector("#count");

btn.addEventListener("click", () => {
  count++;
  span.textContent = count;
});
```
:::

:::example[📝 例題 2：阻止表單重新整理]
**題目**：為什麼按下「送出」按鈕後，頁面立刻重新整理？要怎麼阻止？

**步驟**：

1. 表單的 `submit` 事件預設行為是送出並重新載入頁面。
2. 在 submit 的處理函式中呼叫 `event.preventDefault()`。
3. 之後就可以用 JavaScript 自己處理資料，不會重新整理。

**解答**：

```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("表單已攔截，不會重新整理");
});
```
:::

:::quiz[🧠 小測 9-4]
**1. 要在按鈕被點擊時執行函式，應使用哪個事件？**
- [x] `click`
- [ ] `hover`
- [ ] `load`

> 解析：click 事件會在使用者點擊元素時觸發。

**2. 在 input 事件中，這些事件物件（event）的哪個屬性可以拿到輸入框目前的值？**
- [x] `event.target.value`
- [ ] `event.value.target`
- [ ] `event.input`

> 解析：event.target 是觸發事件的元素，value 是它的值。

**3. 表單的 submit 事件一直讓頁面重新整理，應該用哪個方法阻止？**
- [x] `event.preventDefault()`
- [ ] `event.stop()`
- [ ] `return false` 就一定可以

> 解析：preventDefault() 會取消事件的預設行為（送出表單會重新整理頁面）。

**4. 哪一個事件會在使用者打字、內容變化時持續觸發？**
- [x] `input`
- [ ] `click`
- [ ] `submit`

> 解析：input 事件在輸入框內容改變時觸發，適合即時預覽。
:::

:::try[🧪 試試看]
在自己的電腦建立一個 `index.html`，貼上下面這段，然後用瀏覽器打開：按按鈕看數字變化，再改改程式看看效果。

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <title>DOM 練習</title>
</head>
<body>
  <h1 id="title">你好</h1>
  <button id="btn">按我</button>
  <p id="status">還沒按</p>
  <script>
    const btn = document.querySelector("#btn");
    const status = document.querySelector("#status");
    btn.addEventListener("click", () => {
      status.textContent = "你按了按鈕！";
    });
  </script>
</body>
</html>
```
:::

:::challenge[🔥 挑戰題]
做一個「待辦清單」網頁：一個輸入框、一個「新增」按鈕、一個清單。按新增或按 Enter 時，把輸入框的文字變成新的清單項目（空的輸入不要加）；每個項目點一下就能切換刪除線（用 `classList.toggle` 搭配 CSS）。
:::

:::key[🔑 名詞卡]
**DOM**：瀏覽器把 HTML 解析後建立的節點樹，JavaScript 透過它修改網頁。**querySelector**：用 CSS 選擇器選取第一個符合的元素。**querySelectorAll**：選取所有符合的元素。**textContent**：元素的文字內容（純文字）。**innerHTML**：元素的 HTML 內容（會解析 HTML，小心 XSS）。**classList**：操作元素 class 的方法（add、remove、toggle、contains）。**setAttribute／getAttribute**：設定與讀取屬性。**createElement**：建立新的元素。**append／prepend**：把元素加到最後面／最前面。**remove**：移除元素。**事件**：使用者操作時由瀏覽器發出的通知。**addEventListener**：設定事件發生時要執行的函式。**事件物件 event**：包含 `target` 等資訊。**event.target.value**：輸入框目前的值。**preventDefault**：取消事件的預設行為。
:::

:::exam[🏆 大測：第 9 章]
**1. 要選取 id 為 title 的元素，哪一種寫法正確？**
- [x] `document.querySelector("#title")`
- [ ] `document.querySelector(".title")`
- [ ] `document.getElementById("title")` 以外的都不行

> 解析：# 代表 id 的 CSS 選擇器；`.title` 是 class。

**2. `querySelectorAll("li")` 回傳的是什麼？**
- [x] 所有符合的 `<li>` 元素集合
- [ ] 第一個找到的 `<li>`
- [ ] 一個字串

> 解析：querySelectorAll 會回傳全部符合的元素（NodeList）。

**3. 要安全地把文字放進元素，用哪個屬性最好？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `outerHTML`

> 解析：textContent 只會當成純文字，不會解析 HTML，不會有 XSS 風險。

**4. `el.classList.toggle("open")` 會做什麼？**
- [x] 有 open 就移除，沒有就加上
- [ ] 直接加上 open
- [ ] 直接移除 open

> 解析：toggle 是切換，用來做開關最方便。

**5. 要建立一個新的 `<div>` 元素，應使用哪個方法？**
- [x] `document.createElement("div")`
- [ ] `document.querySelector("div")`
- [ ] `document.getDiv()`

> 解析：createElement 用來建立新的元素節點。

**6. 把子元素加到父元素最後面，是哪一個方法？**
- [x] `append`
- [ ] `remove`
- [ ] `querySelector`

> 解析：append 把元素附加到父元素的最後面。

**7. 在使用者點擊按鈕時執行某段程式，正確的寫法是？**
- [x] `btn.addEventListener("click", handler)`
- [ ] `btn.onClick = handler` 之外的寫法都錯
- [ ] `click(btn, handler)`

> 解析：標準做法是 addEventListener 加上事件名稱與處理函式。

**8. `event.target.value` 通常用來做什麼？**
- [x] 取得輸入框目前的值
- [ ] 取得元素的位置
- [ ] 取得元素的 class

> 解析：event.target 是觸發事件的元素，value 是它的值。

**9. 表單 submit 事件的預設行為是什麼？**
- [x] 送出表單並重新載入頁面
- [ ] 只是印出訊息
- [ ] 開啟新視窗

> 解析：表單預設會把資料送出到伺服器並重新載入，通常用 preventDefault() 阻止。

**10. `el.remove()` 的作用是什麼？**
- [x] 把元素從頁面上移除
- [ ] 隱藏元素但保留空間
- [ ] 清空輸入框

> 解析：remove() 會把元素從 DOM 裡刪除。

**11. 哪一個屬性可以讀取元素的文字內容？**
- [x] `textContent`
- [ ] `value`
- [ ] `style`

> 解析：textContent 是元素內的文字；value 主要用於表單元素。

**12. 輸入框 `input.value` 的型別是什麼？**
- [x] 字串
- [ ] 數字
- [ ] 布林值

> 解析：輸入框的值永遠是字串，要計算時記得用 Number() 轉換。
:::
