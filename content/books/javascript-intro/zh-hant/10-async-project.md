---
title: '非同步、fetch 與小專案'
order: 10
level: 2
minutes: 28
summary: '理解同步與非同步的差別，學會用 Promise 與 async／await 呼叫 fetch 取得網路資料，並用 localStorage 完成一個待辦清單小專案。'
---

:::note[📌 本章重點]
使用者按下按鈕、向網路要資料，這些事都不是「立刻就有結果」的。本章學會 **Promise** 與 **async／await**，用 `fetch` 取得公開 API 的資料，再用 `localStorage` 把資料存在瀏覽器裡，最後把前面所學組合成一個待辦清單小專案。
:::

## 10-1 同步、非同步與回呼

一般寫的程式是一行一行**同步**執行的：上一行做完才做下一行。但有些事情需要「等待」，例如向網站要資料，可能要等好幾秒。JavaScript 不會傻等，而是用**非同步**的方式處理：

```js
console.log("1. 開始");

setTimeout(() => {
  console.log("3. 過了 1 秒");
}, 1000);

console.log("2. 先印這行");
```

執行結果是 `1. 開始` → `2. 先印這行` → `3. 過了 1 秒`。`setTimeout` 只是「安排」一個函式在 1000 毫秒後執行，程式不會停下來等它。

**回呼（callback）** 是最早處理非同步的方式：把「等一下要做的事」當成函式傳進去。但當好幾個非同步步驟要依序執行時，就會變成：

```js
step1(() => {
  step2(() => {
    step3(() => {
      // 一層套一層，稱為「回呼地獄」
    });
  });
});
```

為了解決這個問題，JavaScript 提供 Promise 與 async／await。

:::tip[💡 小技巧]
`setTimeout(() => console.log("嗨"), 0)` 即使時間設成 0，也會排在目前程式碼的後面才執行──因為它被放進「待辦佇列」，等原本的程式跑完才輪到它。
:::

:::warning[⚠️ 常見錯誤]
非同步的結果不會馬上出現。若在 `setTimeout` 裡才設定變數，而在外面立刻讀取，會讀到 `undefined`──因為當時函式還沒被執行。
:::

:::example[📝 例題 1：判斷執行順序]
**題目**：下面程式會依序印出什麼？

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

**步驟**：

1. 先執行 `console.log("A")`，印出 A。
2. `setTimeout` 只是安排函式，先不執行。
3. 接著執行 `console.log("C")`，印出 C。
4. 最後事件迴圈才執行排隊的函式，印出 B。

**解答**：`A`、`C`、`B`。
:::

:::example[📝 例題 2：用回呼傳遞結果]
**題目**：寫一個 `later(callback)` 函式，在 500 毫秒後呼叫 `callback("完成了")`。

**步驟**：

1. 函式接受一個 `callback` 參數。
2. 用 `setTimeout` 在 500 毫秒後執行 `callback("完成了")`。
3. 呼叫時用箭頭函式接收結果並印出。

**解答**：

```js
function later(callback) {
  setTimeout(() => {
    callback("完成了");
  }, 500);
}

later((message) => {
  console.log(message);   // 完成了（約 0.5 秒後）
});
```
:::

:::quiz[🧠 小測 10-1]
**1. 下面程式的輸出順序是什麼？**

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");
```
- [x] `1` → `3` → `2`
- [ ] `1` → `2` → `3`
- [ ] `2` → `1` → `3`

> 解析：setTimeout 的函式會被排隊，等目前程式執行完才執行，所以 1、3 先印出。

**2. 非同步處理的「回呼」是指什麼？**
- [x] 先傳一個函式進去，等到適當的時機再呼叫它
- [ ] 把函式立即執行
- [ ] 把程式碼印出來

> 解析：回呼是「之後要執行的函式」，由別人在適當的時候呼叫。

**3. 為什麼 callback 層層嵌套會造成「回呼地獄」？**
- [x] 因為好幾個步驟必須依序進行，程式一層套一層，很難讀
- [ ] 因為函式不能返回值
- [ ] 因為 JavaScript 不支援函式

> 解析：多層回呼會讓程式碼向右變深，偵錯與維護都很困難。

**4. setTimeout 的第二個參數代表什麼？**
- [x] 延遲的毫秒數
- [ ] 重複執行的次數
- [ ] 指令的編號

> 解析：setTimeout(函式, 毫秒數) 會延後指定的毫秒數再執行函式。
:::

## 10-2 Promise

**Promise**（承諾）是一個代表「未來才會有的結果」的物件。它有三種狀態：

- **pending**（等待中）：一開始的狀態。
- **fulfilled**（完成）：拿到結果了。
- **rejected**（失敗）：發生錯誤。

用 `.then()` 接成功結果，用 `.catch()` 接失敗原因：

```js
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("資料到了");
  }, 500);
});

promise
  .then((data) => console.log(data))     // 資料到了
  .catch((error) => console.log(error)); // 有錯時才執行
```

多個非同步步驟可以用 `.then` 串起來；也可以同時發多個請求，用 `Promise.all` 等全部完成：

```js
Promise.all([
  Promise.resolve(1),
  Promise.resolve(2),
  Promise.resolve(3),
]).then((values) => console.log(values));   // [1, 2, 3]
```

`Promise.resolve(值)` 會立刻產生一個完成的 Promise；`Promise.reject(錯誤)` 則產生失敗的 Promise。

Promise 聽起來有點抽象，但你**很少需要自己 `new Promise`**。實際寫程式時，多半是使用別人（例如 `fetch`）回傳的 Promise，然後用 `await` 接結果（下一節）。

:::tip[💡 小技巧]
`.then()` 裡 `return` 一個新的 Promise，就可以繼續 `.then()` 串下去。若只是想依序處理，用 `async／await` 寫起來會更接近一般程式的樣子。
:::

:::warning[⚠️ 常見錯誤]
Promise 一旦失敗又沒有 `.catch()` 處理，瀏覽器主控台會出現 `Uncaught (in promise)` 的錯誤訊息。記得要接 `catch`，或用 `try／catch`（搭配 await）。
:::

:::example[📝 例題 1：Promise 的成功與失敗]
**題目**：寫一個 `checkScore(score)`，大於等於 60 就回傳一個成功的 Promise（值為「及格」），否則回傳失敗的 Promise（錯誤為「不及格」）。印出兩種情況。

**步驟**：

1. 用 `new Promise((resolve, reject) => { ... })`。
2. 條件成立就 `resolve("及格")`，否則 `reject(new Error("不及格"))`。
3. 用 `.then` 與 `.catch` 印出結果。

**解答**：

```js
function checkScore(score) {
  return new Promise((resolve, reject) => {
    if (score >= 60) {
      resolve("及格");
    } else {
      reject(new Error("不及格"));
    }
  });
}

checkScore(80).then((msg) => console.log(msg));        // 及格
checkScore(50).catch((err) => console.log(err.message)); // 不及格
```
:::

:::example[📝 例題 2：並行等待]
**題目**：用 `Promise.all` 同時等待三個已完成的 Promise，並印出它們的結果陣列。

**步驟**：

1. 準備一個陣列，裡面放三個 `Promise.resolve(...)`。
2. 用 `Promise.all([...])` 包起來。
3. 用 `.then` 印出值。

**解答**：

```js
Promise.all([
  Promise.resolve("A"),
  Promise.resolve("B"),
  Promise.resolve("C"),
]).then((values) => console.log(values));   // ["A", "B", "C"]
```
:::

:::quiz[🧠 小測 10-2]
**1. Promise 的三種狀態不包括下列哪一個？**
- [x] cancelled
- [ ] pending
- [ ] fulfilled

> 解析：Promise 的狀態是 pending、fulfilled、rejected 三種。

**2. 要接住 Promise 失敗的原因，用哪個方法？**
- [x] `.catch()`
- [ ] `.then()`
- [ ] `.finallyOnly()`

> 解析：.then() 接收成功結果，.catch() 接收失敗原因。

**3. `Promise.resolve(42).then((v) => console.log(v))` 會印出什麼？**
- [x] `42`
- [ ] `undefined`
- [ ] `Promise`

> 解析：Promise.resolve(42) 是已完成的 Promise，值為 42，then 收到 42。

**4. 想等三個非同步工作「全部都完成」再一次處理結果，適合用哪個方法？**
- [x] `Promise.all`
- [ ] `Promise.race`
- [ ] `setTimeout`

> 解析：Promise.all 會等陣列裡所有 Promise 都完成，再回傳結果陣列。
:::

## 10-3 async／await 與 fetch

**async／await** 是使用 Promise 的更簡潔寫法。在函式前面加 `async`，函式裡面就可以用 `await`「等」一個 Promise 的結果：

```js
async function loadData() {
  const result = await Promise.resolve("資料");
  console.log(result);   // 資料
}

loadData();
```

`await` 會暫停這個函式的執行，等到 Promise 完成後才繼續；但**不會**阻擋其他程式。

被 `async` 標記的函式永遠會回傳一個 Promise；要拿它回傳的值，就要用 `.then()` 或在另一個 async 函式裡 `await`。

**fetch** 是瀏覽器內建用來發送 HTTP 請求的函式，它回傳 Promise。取得網路上的 JSON 資料通常分兩步：

```js
async function getWeather() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
  );
  const data = await response.json();
  console.log(data.current_weather.temperature);
}

getWeather();
```

拆解一下：

1. `await fetch(url)`：送出請求，等伺服器回應（得到 `response`）。
2. `await response.json()`：把回應內容解析成 JavaScript 物件（也是非同步）。
3. `data.current_weather.temperature`：取出要的欄位。

**處理錯誤**：用 `try／catch` 包住。檢查 `response.ok` 可以知道請求是否成功（狀態碼 200–299）：

```js
async function getWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP 錯誤：${response.status}`);
    }
    const data = await response.json();
    console.log(`氣溫：${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("取得資料失敗：", error.message);
  }
}

getWeather();
```

:::tip[💡 小技巧]
在瀏覽器的開發者工具裡，「Network」分頁可以看到每次 `fetch` 的請求與回應內容，是偵錯 API 問題的最佳幫手。
:::

:::warning[⚠️ 常見錯誤]
`fetch` 只有在「網路層級」失敗時才會 reject；伺服器回傳 404、500 時並不會 reject，而是 `response.ok` 變成 `false`。所以一定要自己檢查 `response.ok`。
:::

:::example[📝 例題 1：讀取天氣資料]
**題目**：用 `fetch` 取得 Open-Meteo 的氣象資料，並印出 `current_weather.temperature`。

**步驟**：

1. 用 `await fetch(url)` 取得回應。
2. 用 `await response.json()` 把回應轉成物件。
3. 印出 `data.current_weather.temperature`。

**解答**：

```js
async function showWeather() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
  );
  const data = await response.json();
  console.log(data.current_weather.temperature);
}

showWeather();
```
:::

:::example[📝 例題 2：加上錯誤處理]
**題目**：把上一個例子加上「response.ok 為 false 就丟出錯誤」的檢查，並用 try／catch 印出錯誤訊息。

**步驟**：

1. 在 `await fetch(...)` 之後檢查 `response.ok`。
2. 不是 OK 就 `throw new Error(...)`。
3. 用 `try／catch` 包住，錯誤時用 `error.message` 印出。

**解答**：

```js
async function showWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP 錯誤：${response.status}`);
    }
    const data = await response.json();
    console.log(`氣溫：${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("取得資料失敗：", error.message);
  }
}

showWeather();
```
:::

:::quiz[🧠 小測 10-3]
**1. 在 async 函式裡，要用哪個關鍵字等待 Promise 的結果？**
- [x] `await`
- [ ] `wait`
- [ ] `defer`

> 解析：await 會等待 Promise 完成並取得結果，必須寫在 async 函式內。

**2. `await response.json()` 的作用是什麼？**
- [x] 把回應內容解析成 JavaScript 物件
- [ ] 把物件轉成 JSON 字串
- [ ] 送出新的請求

> 解析：response.json() 會讀取回應並解析成 JavaScript 的物件或陣列。

**3. fetch 回傳的 Promise 什麼時候會 reject？**
- [x] 網路層級的失敗（例如斷網、無法連線）
- [ ] 伺服器回傳 404 時
- [ ] 回傳的 JSON 不是物件時

> 解析：伺服器回傳 404 或 500 時 fetch 仍然會成功，要用 response.ok 檢查。

**4. 要判斷 HTTP 請求是否成功（狀態碼 200–299），應檢查哪個屬性？**
- [x] `response.ok`
- [ ] `response.status === 200` 就一定足夠
- [ ] `response.success`

> 解析：response.ok 在狀態碼 200–299 時為 true；也要記得住成功的狀態不只 200 一種。
:::

## 10-4 用 localStorage 做一個待辦清單

打了這麼多基礎，最後把學過的東西組合起來，做一個「重新整理後還在」的待辦清單。

**localStorage** 可以讓瀏覽器在你自己的電腦上存資料，關掉分頁再打開資料還在。它只能存字串，所以物件要先 `JSON.stringify()`，讀出來再用 `JSON.parse()`：

```js
localStorage.setItem("name", "小明");
console.log(localStorage.getItem("name"));   // 小明

localStorage.setItem("user", JSON.stringify({ name: "小明" }));
const user = JSON.parse(localStorage.getItem("user"));
console.log(user.name);   // 小明

localStorage.removeItem("name");
```

**小專案：待辦清單**

準備一個 HTML 檔，放在瀏覽器打開就可以用：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <title>待辦清單</title>
</head>
<body>
  <h1>待辦清單</h1>
  <form id="form">
    <input id="input" placeholder="輸入新事項" />
    <button type="submit">新增</button>
  </form>
  <ul id="list"></ul>

  <script>
    const form = document.querySelector("#form");
    const input = document.querySelector("#input");
    const list = document.querySelector("#list");

    // 從 localStorage 讀回資料；沒有就用空陣列
    let todos = JSON.parse(localStorage.getItem("todos") ?? "[]");

    function save() {
      localStorage.setItem("todos", JSON.stringify(todos));
    }

    function render() {
      list.textContent = "";
      for (const todo of todos) {
        const li = document.createElement("li");
        li.textContent = todo;
        list.append(li);
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (text === "") return;

      todos.push(text);
      save();
      render();
      input.value = "";
    });

    render();
  </script>
</body>
</html>
```

這個小專案用了哪些前面學到的東西？

- 陣列與 `push`（第 6 章）
- 物件、`JSON.stringify`／`JSON.parse`（第 7 章）
- `try／catch`（第 8 章）
- DOM 選取、建立元素（第 9 章）
- 表單 `submit` 事件與 `preventDefault`（第 9 章）
- `??` 空值合併（第 7 章）

:::tip[💡 小技巧]
`localStorage.getItem("todos")` 沒有資料時是 `null`；用 `?? "[]"` 給它預設值 `"[]"`，`JSON.parse` 才會得到空陣列，不會出錯。
:::

:::warning[⚠️ 常見錯誤]
localStorage 只能存字串。直接存陣列會被轉成 `"a,b"` 這樣的字串，讀回來變成字串而不是陣列。請一律用 `JSON.stringify()` 存、`JSON.parse()` 讀。
:::

:::example[📝 例題 1：存一個陣列]
**題目**：把 `["買牛奶", "寫作業"]` 存進 localStorage（key 為 `todos`），再讀出來印出第一個項目。

**步驟**：

1. `JSON.stringify` 把陣列轉成字串再 `setItem`。
2. `getItem` 讀回字串，用 `JSON.parse` 轉回陣列。
3. 取索引 0。

**解答**：

```js
localStorage.setItem("todos", JSON.stringify(["買牛奶", "寫作業"]));
const todos = JSON.parse(localStorage.getItem("todos"));
console.log(todos[0]);   // 買牛奶
```
:::

:::example[📝 例題 2：清除資料]
**題目**：把 localStorage 裡的 `todos` 刪除，並確認讀出來是 `null`。

**步驟**：

1. 用 `localStorage.removeItem("todos")`。
2. `getItem("todos")` 會得到 `null`。

**解答**：

```js
localStorage.removeItem("todos");
console.log(localStorage.getItem("todos"));   // null
```
:::

:::quiz[🧠 小測 10-4]
**1. localStorage 可以儲存的資料型別是什麼？**
- [x] 字串
- [ ] 陣列
- [ ] 任何型別都可以直接存

> 解析：localStorage 只能存字串；物件與陣列要先轉成 JSON 字串。

**2. 要把物件存進 localStorage，應該先做什麼？**
- [x] `JSON.stringify(obj)`
- [ ] `JSON.parse(obj)`
- [ ] `obj.toString()` 就好

> 解析：物件要先 JSON.stringify() 轉成字串，才能存進 localStorage。

**3. `JSON.parse(localStorage.getItem("todos") ?? "[]")`，當 key 不存在時會得到什麼？**
- [x] 空陣列 `[]`
- [ ] `null`
- [ ] 出現錯誤

> 解析：getItem 回傳 null，`?? "[]"` 讓它變成 "[]"，再用 JSON.parse 轉成空陣列。

**4. 下面哪個方法可以刪除 localStorage 的某個項目？**
- [x] `localStorage.removeItem("key")`
- [ ] `localStorage.delete("key")`
- [ ] `localStorage.clear("key")`

> 解析：removeItem 刪除指定 key；clear() 會把全部的資料都清掉。
:::

:::try[🧪 試試看]
把本節的「待辦清單」HTML 存成 `todo.html`，用瀏覽器打開：新增幾件事、重新整理頁面，看看資料是不是還在。再打開開發者工具 → Application（應用程式）分頁 → Local Storage，觀察存在裡面的內容。
:::

:::challenge[🔥 挑戰題]
替待辦清單加上「刪除」功能：每一個項目後面加一個「✕」按鈕，按下後把對應的項目從陣列移除、重新存檔並重新顯示。提示：用 `splice`、`render()` 與 `addEventListener("click", ...)`。
:::

:::key[🔑 名詞卡]
**同步**：一行一行照順序執行。**非同步**：不等待，先安排之後再執行。**回呼函式**：之後才被呼叫的函式。**Promise**：代表未來結果的物件，有 pending／fulfilled／rejected 三種狀態。**then／catch**：接成功結果／接失敗原因的方法。**Promise.all**：等待多個 Promise 全部完成。**async**：標記函式為非同步函式，會回傳 Promise。**await**：在 async 函式裡等待 Promise 的結果。**fetch**：發送 HTTP 請求的函式，回傳 Promise。**response.ok**：HTTP 狀態碼是否在 200–299。**response.json()**：把回應解析成物件。**localStorage**：瀏覽器提供的本機儲存空間（只能存字串）。**JSON.stringify／JSON.parse**：物件與 JSON 字串互轉。**待辦清單專案**：結合 DOM、事件、陣列與 localStorage 的小應用。
:::

:::exam[🏆 大測：第 10 章]
**1. 下列哪一行會最先印出？**

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```
- [x] `A`
- [ ] `B`
- [ ] `C`

> 解析：程式由上往下執行，先印出 A；setTimeout 的函式被排隊，最後才執行。

**2. Promise 的三種狀態是什麼？**
- [x] pending、fulfilled、rejected
- [ ] loading、done、stop
- [ ] start、wait、end

> 解析：Promise 有等待中（pending）、已完成（fulfilled）、已失敗（rejected）三種狀態。

**3. 要接住 Promise 的成功結果，要用哪個方法？**
- [x] `.then()`
- [ ] `.catch()`
- [ ] `.wait()`

> 解析：.then() 接收成功結果，.catch() 接收失敗原因。

**4. 在 async 函式裡等待非同步結果，要使用哪個關鍵字？**
- [x] `await`
- [ ] `yield` 只能用於 await
- [ ] `wait`

> 解析：await 用來等待 Promise，必須寫在 async 函式裡面。

**5. `await response.json()` 的用途是什麼？**
- [x] 把回應內容解析成 JavaScript 物件
- [ ] 把物件轉成 JSON 字串
- [ ] 關閉連線

> 解析：response.json() 回傳解析後的物件，前面要加 await 等它完成。

**6. fetch 遇到 HTTP 404 時會怎樣？**
- [x] Promise 仍會完成，但 `response.ok` 是 false
- [ ] Promise 直接 reject
- [ ] 瀏覽器強制關閉頁面

> 解析：fetch 只在網路失敗時 reject；HTTP 錯誤要靠 response.ok 判斷。

**7. 想等到三個 Promise 都完成，用哪個方法？**
- [x] `Promise.all`
- [ ] `Promise.one`
- [ ] `Promise.then`

> 解析：Promise.all 會等所有 Promise 完成後，回傳結果的陣列。

**8. localStorage 讀取資料的 `getItem` 方法，當 key 不存在時回傳什麼？**
- [x] `null`
- [ ] `undefined`
- [ ] 空字串

> 解析：getItem 找不到 key 時回傳 null。

**9. 要存一個陣列到 localStorage，正確的做法是？**
- [x] 先 `JSON.stringify` 成字串再存
- [ ] 直接存，會自動轉成陣列
- [ ] 存成數字

> 解析：localStorage 只能存字串，陣列要先 JSON.stringify 轉換。

**10. localStorage 的資料會存在哪裡？**
- [x] 讀者的瀏覽器（本機）
- [ ] 網站的伺服器資料庫
- [ ] 雲端硬碟

> 解析：localStorage 存在使用者自己的瀏覽器上，不是伺服器端。

**11. 下面哪一個事件可以讀到使用者在表單中的輸入？**
- [x] `input` 事件（或讀 `input.value`）
- [ ] `click` 事件一定可以
- [ ] `keydown` 才能拿到值

> 解析：input 事件在使用者輸入時觸發，並可用 event.target.value 取得目前的值。

**12. 非同步程式碼中，`try／catch` 抓得到 `await` 的錯誤嗎？**
- [x] 可以，await 失敗時會丟出錯誤，讓 try／catch 接到
- [ ] 不行，只能使用 .then
- [ ] 只有數字型別可以

> 解析：在 async 函式裡 await 一個失敗的 Promise 會丟出錯誤，能被 try／catch 捕捉。
:::
