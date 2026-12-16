---
title: 'JavaScript 是什麼？第一行程式'
order: 1
level: 2
minutes: 18
summary: '認識 JavaScript 的用途與執行環境，用瀏覽器主控台寫下第一行程式 console.log，並學會看懂常見的錯誤訊息。'
---

:::note[📌 本章重點]
JavaScript 是讓網頁「動起來」的程式語言。本章會說明它在哪裡執行、用最簡單的方式寫下第一行程式 `console.log`，以及程式出錯時怎麼看訊息、怎麼修正。
:::

## 1-1 JavaScript 是什麼？它在哪裡執行

**JavaScript（常簡稱 JS）是網頁的程式語言。** 一個網站通常由三種技術分工合作：

| 技術 | 負責什麼 | 例子 |
| --- | --- | --- |
| HTML | 內容與結構 | 標題、段落、圖片、按鈕 |
| CSS | 外觀與版面 | 顏色、字體、間距、排版 |
| JavaScript | 行為與互動 | 按下按鈕後發生什麼、表單檢查、更新畫面 |

HTML 和 CSS 做出來的頁面是「靜態」的：每個人看到的都一樣，也不能回應你的操作。JavaScript 讓頁面可以「想一想再做反應」：驗證你填的密碼夠不夠長、算出購物車總金額、用滑鼠拖曳圖片、跳出提示訊息。

JavaScript 常見的用途有：

- 讓按鈕、選單、彈出視窗有反應
- 檢查表單內容（例如 email 格式對不對）
- 向伺服器要資料（例如查詢天氣、載入留言）
- 製作動畫、互動圖表與小遊戲
- 在伺服器上執行程式（透過 Node.js，本課程只作為可選練習）

JavaScript 是在 1995 年誕生於瀏覽器的語言，後來標準化成 **ECMAScript**（本書使用現代語法，對應 ECMAScript 2023 以後的版本）。它和 **Java** 是兩種不同的語言，名字相似但沒有關係，初學者常把兩者搞混。

**JavaScript 可以在好幾種環境執行：**

| 執行環境 | 怎麼開始 | 適合 |
| --- | --- | --- |
| 瀏覽器的開發者主控台 | 按 `F12` → 切到 Console 分頁 | 馬上試幾行程式，不用安裝 |
| HTML 檔加上 `<script>` | 用編輯器建立 `.html` 檔，用瀏覽器打開 | 讓網頁有互動（第 9 章） |
| Node.js | 安裝 Node.js 後在終端機執行 `.js` 檔 | 練習程式、寫小工具（可選） |
| 線上練習場 | 開啟網頁就能寫 | 公用電腦不方便安裝時 |

本章開始的所有練習，用**瀏覽器主控台**就能完成，不需要安裝任何軟體。

:::tip[💡 小技巧]
打開 Chrome 或 Edge 後，按 `Ctrl` + `Shift` + `J`（macOS 為 `Cmd` + `Option` + `J`）可以直接跳到主控台，不必再切分頁。
:::

:::warning[⚠️ 常見錯誤]
`JavaScript` 和 `Java` 是兩種不同的語言。在搜尋引擎或 AI 問答裡查資料時，要搜尋「JavaScript」而不是只打「Java」，否則會找到另一種語言的教學。
:::

:::example[📝 例題 1：判斷該用哪種語言]
**題目**：小美想在網頁上做一個「按下按鈕就跳出提示」的功能。她應該用 HTML、CSS 還是 JavaScript？

**步驟**：

1. 按鈕本身（長方形、上面的文字）是內容與結構 → HTML。
2. 按鈕的顏色、圓角、字體是外觀 → CSS。
3. 「按下按鈕後的動作」是行為與互動 → JavaScript。

**解答**：JavaScript。
:::

:::example[📝 例題 2：選擇執行環境]
**題目**：阿明在圖書館的公用電腦，不能安裝軟體，只想試寫一行 JavaScript。他應該怎麼做？

**步驟**：

1. 不能安裝軟體 → 不適合安裝 Node.js。
2. 瀏覽器本來就有執行 JavaScript 的環境。
3. 打開瀏覽器，按 `F12` 進入主控台，在 Console 分頁輸入 `console.log("Hello!")` 並按 Enter。

**解答**：使用瀏覽器的開發者主控台（Console）。
:::

:::quiz[🧠 小測 1-1]
**1. 網頁上「按下按鈕後發生什麼事」，主要由哪一種技術負責？**
- [ ] HTML
- [ ] CSS
- [x] JavaScript

> 解析：HTML 管內容與結構、CSS 管外觀，會「回應操作、改變行為」的是 JavaScript。

**2. 下列哪一個是 JavaScript 的執行環境？**
- [x] 瀏覽器的開發者主控台
- [ ] 電腦的電源設定
- [ ] 圖片檢視器

> 解析：瀏覽器內建 JavaScript 引擎，開發者主控台（Console）可以直接執行 JavaScript。

**3. 關於 JavaScript 和 Java 的關係，下列敘述何者正確？**
- [ ] JavaScript 是 Java 的簡稱
- [x] 兩者是不同的語言，只是名字相似
- [ ] Java 只能在瀏覽器執行，JavaScript 只能在伺服器執行

> 解析：JavaScript 和 Java 是兩種不同的語言，只是名稱相似，沒有從屬關係。

**4. 一個網站的三種主要技術，下列配對何者正確？**
- [x] HTML 管結構、CSS 管外觀、JavaScript 管行為
- [ ] HTML 管行為、CSS 管結構、JavaScript 管外觀
- [ ] 三種都只管外觀

> 解析：HTML 內容與結構、CSS 外觀與版面、JavaScript 行為與互動，是網頁分工的基本觀念。
:::

## 1-2 第一行程式：console.log

JavaScript 最常用的輸出方式是 `console.log`。它會把括號裡的內容印到**主控台**（console）：

```js
console.log("Hello, world!");
```

在主控台輸入這一行並按 Enter，會看到：

```text
Hello, world!
```

拆開來看：

- `console` 是瀏覽器內建的一個物件，代表「主控台」。
- `.log` 是 `console` 的**方法**（物件裡的一個函式），意思是「記錄一行訊息」。
- 中間的點 `.` 表示「取用 console 裡面的 log」。
- 括號 `()` 裡放的是要顯示的內容。

**文字要放在引號裡。** 雙引號 `"..."` 和單引號 `'...'` 都可以，兩邊要一致：

```js
console.log("我是字串");
console.log('單引號也可以');
console.log(2026);
console.log("價格：", 199);
```

上面四行分別輸出 `我是字串`、`單引號也可以`、`2026` 與 `價格： 199`。文字（稱為**字串**）要加引號，數字則不用；用逗號分隔多個值時，`console.log` 會把它們以空格接起來輸出。

**註解**是寫給人看、不會被執行的說明文字：

```js
// 這是單行註解，從兩個斜線到行尾都不會被執行
console.log("Hello"); // 也可以寫在程式碼後面

/*
  這是多行註解，
  可以跨好幾行。
*/
console.log("再見");
```

每一行完整的程式稱為一個**敘述句**。JavaScript 的敘述句結尾可以加分號 `;`，也可以不加；本書習慣加上分號，讓程式碼的界線清楚。

:::tip[💡 小技巧]
在主控台輸入程式時，按 `Shift` + `Enter` 可以換行、繼續輸入下一行；按 `Enter` 才會執行。
:::

:::warning[⚠️ 常見錯誤]
引號一定要成對：`console.log("Hello);` 少了一個右引號，會出現語法錯誤。引號裡如果要用到同一種引號，可以改用另一種：`console.log("她說 '你好'");`。
:::

:::example[📝 例題 1：輸出招呼語]
**題目**：請用一行 JavaScript 在主控台印出「歡迎學習 JavaScript」。

**步驟**：

1. 要印出文字，使用 `console.log`。
2. 文字要放在引號內。
3. 結尾加上分號。

**解答**：

```js
console.log("歡迎學習 JavaScript");
```
:::

:::example[📝 例題 2：輸出兩行]
**題目**：請在同一支程式輸出「我開始學 JavaScript」與「今天天氣晴」兩行。

**步驟**：

1. 每一行輸出各用一個 `console.log`。
2. 文字各自放在一對引號內。
3. 程式由上往下執行，畫面會依序出現兩行。

**解答**：

```js
console.log("我開始學 JavaScript");
console.log("今天天氣晴");
```
:::

:::example[📝 例題 3：數字與文字]
**題目**：請輸出「一本筆記本 45 元，三本共 135 元」這句話。

**步驟**：

1. 句子是文字，要用引號包起來。
2. 也可以用逗號分隔文字與數字：`console.log("三本共", 135, "元");`。
3. 注意 `135` 是數字，不用加引號；若加上引號會變成文字（第 2 章會說明差別）。

**解答**：

```js
console.log("一本筆記本 45 元，三本共 135 元");
// 或用逗號分隔多個值
console.log("三本共", 135, "元");
```
:::

:::quiz[🧠 小測 1-2]
**1. 要印出一行訊息到主控台，應使用下列哪一行？**
- [x] `console.log("Hello");`
- [ ] `print("Hello");`
- [ ] `Console.Log("Hello");`

> 解析：JavaScript 的輸出方法是 `console.log`，大小寫有分。

**2. 下列哪一行有語法錯誤？**
- [ ] `console.log("Hi");`
- [x] `console.log("Hi);`
- [ ] `console.log('Hi');`

> 解析：`console.log("Hi);` 少了右引號，字串沒有正確結束，會出現 SyntaxError。

**3. 在 JavaScript 中，數字 2026 要如何用 `console.log` 輸出？**
- [x] `console.log(2026);`
- [ ] `console.log[2026];`
- [ ] `print(2026);`

> 解析：數字可以直接放在括號內，不必加引號；加了引號反而會變成文字。

**4. 下面哪一種寫法是註解？**
- [x] `// 這是說明`
- [ ] `<> 這是說明`
- [ ] `# 這是說明`

> 解析：JavaScript 的單行註解用 `//`，多行註解用 `/* ... */`。
:::

## 1-3 在主控台與檔案中執行程式

### 方法一：瀏覽器主控台（免安裝，最方便）

1. 打開 Chrome、Edge 或 Firefox。
2. 按 `F12`（macOS 為 `Cmd` + `Option` + `I`）開啟開發者工具。
3. 切到 **Console**（主控台）分頁。
4. 在游標閃爍的地方輸入程式，例如 `console.log("Hi");`，按 Enter。
5. 下一行會出現 `Hi`，代表程式執行成功。

主控台執行完 `console.log` 後，通常還會顯示一行 `undefined`。這是因為 `console.log` 本身沒有回傳值（回傳 `undefined`），不是錯誤，可以忽略。

### 方法二：存成 .js 檔，用 Node.js 執行（可選）

想保存程式、下次再執行，可以把程式存成檔案：

1. 用任何文字編輯器（例如 VS Code）建立新檔，輸入 `console.log("Hello from a file");`。
2. 存檔時副檔名要用 `.js`，例如 `hello.js`。
3. 安裝 Node.js（到 [nodejs.org](https://nodejs.org/) 下載 LTS 版）。
4. 開啟終端機（Windows：搜尋「命令提示字元」或「PowerShell」），切換到檔案所在資料夾，輸入：

```bash
node hello.js
```

5. 畫面會印出 `Hello from a file`。

### 方法三：HTML 的 script 標籤（第 9 章會用到）

JavaScript 也可以放進網頁：

```html
<script>
  console.log("來自網頁的問候");
</script>
```

把這段放進 `.html` 檔，用瀏覽器開啟，一樣可以在主控台看到訊息。

:::tip[💡 小技巧]
主控台按 ↑（上方向鍵）可以叫回上一個輸入過的指令，修改後再按 Enter 重跑，不必重打。
:::

:::warning[⚠️ 常見錯誤]
在主控台輸入完程式後沒有按 Enter，畫面不會有任何反應；按 Enter 才會執行。若一行程式輸入一半就按 Enter 而出現錯誤，可以按 ↑ 叫回來補完。
:::

:::example[📝 例題 1：第一次使用主控台]
**題目**：小華想用瀏覽器主控台印出「我做到了」。請寫出操作步驟。

**步驟**：

1. 打開瀏覽器，按 `F12` 開啟開發者工具。
2. 切到 Console 分頁。
3. 輸入 `console.log("我做到了");` 並按 Enter。
4. 看到下一行顯示 `我做到了`，就成功了。

**解答**：開啟主控台 → 輸入 `console.log("我做到了");` → 按 Enter。
:::

:::example[📝 例題 2：存檔並執行]
**題目**：小英把程式存成 `hello.js`，想在自己的電腦上用 Node.js 執行。她該輸入什麼指令？

**步驟**：

1. 開啟終端機。
2. 切換到 `hello.js` 所在的資料夾。
3. 輸入 `node hello.js` 並按 Enter。

**解答**：

```bash
node hello.js
```
:::

:::quiz[🧠 小測 1-3]
**1. 在 Chrome 中開啟開發者工具的快捷鍵是？（Windows）**
- [x] `F12`
- [ ] `F1`
- [ ] `F5`

> 解析：`F12`（或 `Ctrl` + `Shift` + `I`）可以打開開發者工具；`F5` 是重新整理。

**2. 要把 JavaScript 存成檔案，副檔名通常是？**
- [x] `.js`
- [ ] `.py`
- [ ] `.html`

> 解析：JavaScript 檔案的副檔名是 `.js`；`.html` 是網頁、`.py` 是 Python。

**3. 主控台執行完 `console.log("Hi")` 後多顯示一行 `undefined`，這是什麼？**
- [x] 函式沒有回傳值的正常結果，不是錯誤
- [ ] 程式嚴重的錯誤
- [ ] 網路連線失敗

> 解析：`console.log` 會印出訊息，但它本身沒有回傳值，所以主控台顯示 `undefined` 是正常的。

**4. 在主控台要叫回前一個指令重新執行，可以按哪個鍵？**
- [x] ↑（上方向鍵）
- [ ] ↓（下方向鍵）
- [ ] `Esc`

> 解析：主控台會記住你輸入過的指令，按 ↑ 可叫回來修改或重跑。
:::

## 1-4 出錯時：讀懂錯誤訊息

寫程式時出現錯誤很正常。重要的不是避免所有錯誤，而是**看懂訊息，知道去哪裡改**。JavaScript 常見的錯誤可以分成幾類：

| 錯誤類型 | 訊息例子 | 意思 | 常見原因 |
| --- | --- | --- | --- |
| `SyntaxError` | `Unexpected end of input` | 語法寫錯，程式根本無法開始執行 | 少括號、少引號、少逗號 |
| `ReferenceError` | `x is not defined` | 找不到這個名字 | 拼錯名稱、還沒宣告變數 |
| `TypeError` | `foo is not a function` | 值的型別不對 | 把不是函式的東西當成函式呼叫 |

讀錯誤訊息時，可以照這個順序：

1. **看錯誤類型**：是 `SyntaxError`、`ReferenceError` 還是 `TypeError`？
2. **看名字**：訊息裡寫的 `x is not defined` 是哪個名字？通常就是拼錯的地方。
3. **看位置**：訊息後面的 `at ...:行號:欄號` 會指出發生在第幾行。
4. **回到程式碼**：檢查那個名字的拼法、引號與括號是否成對。

舉例來說，輸入：

```js
console.log("Hello);
```

會看到 `SyntaxError`。這是因為字串沒有正確結束，瀏覽器開始讀後面所有的內容，直到最後發現不對才回報。再看：

```js
consoel.log("Hello");
```

會看到 `ReferenceError: consoel is not defined`。`console` 被拼成 `consoel`，瀏覽器找不到這個名字。改成正確的 `console.log` 就好了。

:::tip[💡 小技巧]
錯誤訊息是給人看的線索，不是機器在罵你。先讀一整句，找出「錯誤類型」與「名字」，再回去改，通常比盲目亂改快得多。
:::

:::warning[⚠️ 常見錯誤]
訊息顯示 `ReferenceError: myVar is not defined` 時，除了拼錯，也可能是**引號沒有成對**讓程式碼斷在奇怪的地方。檢查順序：先看引號，再看括號，最後看拼字。
:::

:::example[📝 例題 1：少了一個右括號]
**題目**：下面這一行出現什麼錯誤？要怎麼改？

```js
console.log("Hello"
```

**步驟**：

1. 錯誤類型是 `SyntaxError`。
2. 訊息會指出「缺少 `)`」或「unexpected end of input」。
3. 呼叫函式時，左右括號要成對，所以在結尾補上 `)`。

**解答**：

```js
console.log("Hello");
```
:::

:::example[📝 例題 2：名字拼錯了]
**題目**：程式碼寫成 `cosole.log("Hi");`，會看到什麼訊息？如何修正？

**步驟**：

1. 訊息是 `ReferenceError: cosole is not defined`。
2. 意思是瀏覽器找不到名叫 `cosole` 的東西。
3. 對照正確的拼法 `console`，把 `o` 和 `s` 調回正確位置。

**解答**：改回 `console.log("Hi");`。
:::

:::quiz[🧠 小測 1-4]
**1. `console.log("Hi";` 少了右括號，會出現哪一種錯誤？**
- [x] `SyntaxError`
- [ ] `ReferenceError`
- [ ] `TypeError`

> 解析：括號沒有成對屬於語法層面的錯誤，會回報 SyntaxError。

**2. 訊息 `ReferenceError: consoel is not defined` 最可能的原因是什麼？**
- [x] 把 `console` 拼錯了
- [ ] 網路斷線
- [ ] 沒有按 Enter

> 解析：ReferenceError 表示找不到這個名字，這裡是因為 `console` 被拼成 `consoel`。

**3. 讀錯誤訊息時，最先要看的是什麼？**
- [x] 錯誤類型與提到的名字
- [ ] 錯誤訊息的長短
- [ ] 螢幕的亮度

> 解析：先看錯誤類型（SyntaxError、ReferenceError 等）與訊息裡提到的名字，就能判斷要去哪裡改。

**4. 下列哪一種錯誤最可能是「值的型別不對」造成的？**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `ReferenceError`

> 解析：TypeError 表示值不是預期的型別，例如把不是函式的東西當作函式呼叫。
:::

:::try[🧪 試試看]
打開瀏覽器的開發者主控台，依序輸入下面三行，每次按 Enter 後觀察結果：

1. `console.log("Hello");`
2. `console.log("Hello);`（故意少一個引號，看看錯誤訊息）
3. `consoel.log("Hello");`（故意拼錯，看看錯誤訊息）
:::

:::challenge[🔥 挑戰題]
寫三行 `console.log`，分別印出你的名字、你今年想學會的一項技能，以及「我從 2026 年開始學 JavaScript」。存成 `.js` 檔並用 Node.js 執行（或貼到主控台執行）。
:::

:::key[🔑 名詞卡]
**JavaScript**：讓網頁有行為與互動的程式語言，標準名稱是 ECMAScript。**HTML**：網頁的內容與結構。**CSS**：網頁的外觀與版面。**console**：瀏覽器內建的主控台物件。**console.log**：把內容印到主控台的方法。**主控台（Console）**：瀏覽器開發者工具裡可以執行程式、看訊息的地方。**Node.js**：讓 JavaScript 可以在瀏覽器以外執行（例如電腦上的終端機）的執行環境。**字串**：文字，寫在引號中。**註解**：不會被執行的說明文字，用 `//` 或 `/* */`。**SyntaxError**：語法錯誤。**ReferenceError**：找不到名字。**TypeError**：型別不對。**敘述句**：一行完整的程式。
:::

:::exam[🏆 大測：第 1 章]
**1. 網頁的「行為與互動」由哪一種技術負責？**
- [x] JavaScript
- [ ] HTML
- [ ] CSS

> 解析：HTML 管內容與結構、CSS 管外觀，行為與互動交給 JavaScript。

**2. 下列哪一個環境不需要安裝任何軟體，就能執行 JavaScript？**
- [x] 瀏覽器的開發者主控台
- [ ] Node.js
- [ ] Thonny

> 解析：瀏覽器內建 JavaScript 引擎，主控台（Console）打開就能用。

**3. `console.log("Hi")` 的作用是什麼？**
- [x] 把 `Hi` 印到主控台
- [ ] 把 `Hi` 存成檔案
- [ ] 關閉網頁

> 解析：`console.log` 的用途是把括號裡的內容輸出到主控台。

**4. 下列哪一行是正確的 JavaScript？**
- [x] `console.log("Hello");`
- [ ] `print("Hello");`
- [ ] `console.log(Hello);`

> 解析：JavaScript 用 `console.log`，文字要加引號。

**5. 數字 100 在 `console.log` 中要如何寫？**
- [x] `console.log(100);`
- [ ] 只能寫成 `console.log("100");`
- [ ] 一定要用中括號 `console.log[100];`

> 解析：數字直接放在括號內即可；加上引號會變成文字。

**6. 單行註解的寫法是什麼？**
- [x] `// 說明`
- [ ] `<!-- 說明 -->`
- [ ] `/* 說明`（沒有結尾）

> 解析：單行註解用 `//`，多行註解才是 `/* ... */`。

**7. `console.log("Hello);` 出現錯誤，原因為何？**
- [x] 字串少了右引號
- [ ] 沒有加註解
- [ ] 沒有用分號

> 解析：引號必須成對，少右引號會造成字串沒有結束的語法錯誤。

**8. 訊息 `ReferenceError: x is not defined` 表示什麼？**
- [x] 程式碼中找不到名為 x 的東西
- [ ] 電腦記憶體不足
- [ ] x 的數字太大了

> 解析：ReferenceError 表示名稱找不到，通常是拼錯或尚未宣告。

**9. 哪一種錯誤最可能來自「括號沒有成對」？**
- [x] `SyntaxError`
- [ ] `TypeError`
- [ ] `ReferenceError`

> 解析：括號、引號沒成對屬於語法錯誤（SyntaxError）。

**10. 執行完 `console.log("Hi");` 後主控台多出一行 `undefined`，代表什麼？**
- [x] 函式沒有回傳值的正常結果
- [ ] 程式已經損毀
- [ ] 瀏覽器壞掉了

> 解析：`console.log` 本身不往回傳值（回傳 undefined），主控台顯示出來是正常的。

**11. 想把程式存成檔案讓 Node.js 執行，副檔名應該用？**
- [x] `.js`
- [ ] `.html`
- [ ] `.css`

> 解析：JavaScript 檔案的副檔名是 `.js`。

**12. JavaScript 和 Java 的關係是？**
- [x] 兩種不同的語言，只是名字相似
- [ ] JavaScript 是 Java 的舊名稱
- [ ] Java 是 JavaScript 的簡寫

> 解析：兩者沒有從屬關係，只是名稱經常被混淆。
:::
