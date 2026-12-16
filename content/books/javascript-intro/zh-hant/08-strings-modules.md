---
title: '字串、正規表達式與模組'
order: 8
level: 2
minutes: 22
summary: '學會字串的常用方法與正規表達式入門，了解 import／export 模組，並用 try／catch 優雅地處理錯誤。'
---

:::note[📌 本章重點]
文字資料幾乎在每個程式裡都會出現。本章先學會字串的常用方法，再認識能「比對文字模式」的正規表達式，接著把程式拆成檔案（模組），最後學會用 `try`／`catch` 處理可能出錯的情況。
:::

## 8-1 字串的常用方法

字串（string）是不可變的：所有字串方法都不會改動原本的字串，而是回傳新的字串。

```js
const text = "  Hello, JavaScript!  ";

console.log(text.length);            // 23（包含前後空格）
console.log(text.trim());            // "Hello, JavaScript!"（去掉前後空白）
console.log(text.trim().toUpperCase()); // "HELLO, JAVASCRIPT!"
console.log(text.trim().toLowerCase()); // "hello, javascript!"
```

以下是常用的字串方法：

| 方法 | 作用 | 例子 |
| --- | --- | --- |
| `length` | 字串長度 | `"abc".length` → 3 |
| `trim()` | 去掉前後空白 | `"  hi  ".trim()` → `"hi"` |
| `toUpperCase()` | 轉大寫 | `"hi".toUpperCase()` → `"HI"` |
| `toLowerCase()` | 轉小寫 | `"HI".toLowerCase()` → `"hi"` |
| `includes(s)` | 是否包含某段文字 | `"hello".includes("ell")` → true |
| `startsWith(s)`／`endsWith(s)` | 開頭／結尾是不是某段文字 | `"hello".startsWith("he")` → true |
| `indexOf(s)` | 第一次出現的位置（找不到是 -1） | `"hello".indexOf("l")` → 2 |
| `slice(a, b)` | 取出一段文字 | `"hello".slice(1, 4)` → `"ell"` |
| `split(sep)` | 依分隔字元切成陣列 | `"a,b".split(",")` → `["a", "b"]` |
| `replace(a, b)` | 取代第一個符合的 | `"a-a".replace("a", "b")` → `"b-a"` |
| `replaceAll(a, b)` | 取代全部 | `"a-a".replaceAll("a", "b")` → `"b-b"` |
| `repeat(n)` | 重複 n 次 | `"ha".repeat(3)` → `"hahaha"` |
| `padStart(n, s)` | 在前面補字元到長度 n | `"7".padStart(3, "0")` → `"007"` |

```js
const fruits = "蘋果,香蕉,橘子";
const list = fruits.split(",");
console.log(list);            // ['蘋果', '香蕉', '橘子']
console.log(list.join("、 ")); // 蘋果、 香蕉、 橘子

const line = "使用者: 小明";
console.log(line.startsWith("使用者:"));   // true
console.log(line.replace("小明", "小華")); // 使用者: 小華
```

也可以用索引讀取字元：

```js
const word = "JavaScript";
console.log(word[0]);     // J
console.log(word.at(-1)); // t（最後一個字元）
```

:::tip[💡 小技巧]
處理使用者輸入時，先 `trim()` 再去比較，可以避免因為多了空白而被誤判為不相等。例如 `name.trim() === "小明"`。
:::

:::warning[⚠️ 常見錯誤]
字串是不可變的：`str.toUpperCase();` 本身不會改變 `str`，要寫成 `str = str.toUpperCase();` 或使用回傳值。
:::

:::example[📝 例題 1：清理輸入]
**題目**：使用者輸入 `"  小明  "`，請去掉空白、轉成小寫，存放在變數後印出。

**步驟**：

1. 先用 `trim()` 去掉前後空白。
2. 再用 `toLowerCase()`。
3. 因為方法會回傳新值，所以要存回變數。

**解答**：

```js
let name = "  小明  ";
name = name.trim().toLowerCase();
console.log(name);   // 小明
```
:::

:::example[📝 例題 2：切出日期]
**題目**：字串 `"2026-12-16"` 以 `-` 分隔。請用 `split` 取出年、月、日三個部分。

**步驟**：

1. 用 `split("-")` 切成陣列。
2. 用索引 0、1、2 取得各部分。
3. 印出結果。

**解答**：

```js
const date = "2026-12-16";
const [year, month, day] = date.split("-");
console.log(year, month, day);   // 2026 12 16
```
:::

:::quiz[🧠 小測 8-1]
**1. `"  hello  ".trim()` 的結果是什麼？**
- [x] `"hello"`
- [ ] `"  hello"`
- [ ] `"hello  "`

> 解析：trim() 會去掉字串開頭與結尾的空白。

**2. `"a,b,c".split(",")` 的結果是什麼？**
- [x] `["a", "b", "c"]`
- [ ] `"a b c"`
- [ ] `["a,b,c"]`

> 解析：split() 依指定的分隔字元切開，回傳陣列。

**3. `"hello".indexOf("z")` 的結果是什麼？**
- [x] `-1`
- [ ] `0`
- [ ] `undefined`

> 解析：indexOf 找不到時回傳 -1。

**4. `"7".padStart(3, "0")` 的結果是什麼？**
- [x] `"007"`
- [ ] `"700"`
- [ ] `"0"`

> 解析：padStart 會在字串前面補上指定字元，直到長度為 3。
:::

## 8-2 正規表達式入門

**正規表達式**（regular expression，簡稱 regex）是描述「文字模式」的語法，可以用來檢查字串是否符合某種格式，或找出、取代符合的片段。

用兩個斜線包住模式：

```js
const pattern = /^[0-9]+$/;
console.log(pattern.test("12345"));   // true
console.log(pattern.test("12a45"));   // false
```

`/^[0-9]+$/` 的意思是：「整串字串全都是數字，而且至少一個」。

常用的符號整理如下：

| 符號 | 意思 | 例子 |
| --- | --- | --- |
| `.` | 任何一個字元 | `a.c` 對應 abc、a1c |
| `\d` | 一個數字（0–9） | `\d\d` 對應 12 |
| `\w` | 字母、數字或底線 | `\w+` 對應 hello |
| `\s` | 空白字元 | `a\sb` 對應 `a b` |
| `+` | 前一個項目出現 1 次以上 | `\d+` 對應 123 |
| `*` | 前一個項目出現 0 次以上 | `ab*` 對應 a、ab、abbb |
| `?` | 前一個項目出現 0 或 1 次 | `a?b` 對應 b、ab |
| `{3}`／`{2,4}` | 出現指定次數／範圍 | `\d{4}` 對應 2026 |
| `^`／`$` | 字串開頭／結尾 | `^A` 表示以 A 開頭 |
| `[abc]` | 括號內的任一個字元 | `[aeiou]` 對應母音 |
| `[^abc]` | 除了括號內以外的字元 | `[^0-9]` 表示非數字 |
| `\|` | 或者 | `cat\|dog` 對應 cat 或 dog |
| `i` 旗標 | 不分大小寫 | `/hello/i` |

幾個實際的例子：

```js
// 檢查是不是 4 位數的數字
console.log(/^\d{4}$/.test("2026"));   // true
console.log(/^\d{4}$/.test("26"));     // false

// 檢查 email 的基本格式
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
console.log(emailPattern.test("mei@example.com"));   // true
console.log(emailPattern.test("mei@example"));       // false

// 取代所有數字
console.log("a1b2c3".replace(/\d/g, "#"));   // a#b#c#
```

`g` 旗標表示「全域」，也就是找全部符合的地方，而不只是第一處。`replace` 與 `replaceAll` 都可以搭配正規表達式使用；`match` 則可以取出符合的內容：

```js
const text = "電話：0912-345-678";
const numbers = text.match(/\d+/g);
console.log(numbers);   // ['0912', '345', '678']
```

:::tip[💡 小技巧]
正規表達式不用死背，可以先從「檢查格式」開始用：數字 `/^\d+$/`、英數 `/^[A-Za-z0-9]+$/`、email `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`。也可以在瀏覽器主控台用 `pattern.test("字串")` 馬上測試。
:::

:::warning[⚠️ 常見錯誤]
正規表達式太寬鬆或太嚴格都很常見。例如用 `/^\d+$/` 判斷電話號碼會擋掉帶 `-` 的寫法。需求是「格式檢查」而不是「完美的驗證」時，先從簡單、可讀的模式開始。
:::

:::example[📝 例題 1：檢查數字]
**題目**：判斷 `"12a"` 與 `"1234"` 是否「全部都是數字」。

**步驟**：

1. 用 `^\d+$` 表示「整串都是數字，且至少一位」。
2. `"12a"` 含有 a → `false`。
3. `"1234"` 全部是數字 → `true`。

**解答**：

```js
const isDigits = /^\d+$/;
console.log(isDigits.test("12a"));    // false
console.log(isDigits.test("1234"));   // true
```
:::

:::example[📝 例題 2：把空白換成逗號]
**題目**：字串 `"蘋果 香蕉 橘子"` 以空白分隔，請把它改成以逗號分隔。

**步驟**：

1. 用正規表達式 `/\s+/` 對應「一個或多個空白」。
2. 用 `replace` 取代為 `","`。
3. 結果是 `"蘋果,香蕉,橘子"`。

**解答**：

```js
const text = "蘋果 香蕉 橘子";
console.log(text.replace(/\s+/g, ","));   // 蘋果,香蕉,橘子
```
:::

:::quiz[🧠 小測 8-2]
**1. 正規表達式 `/^\d+$/` 表示什麼？**
- [x] 整串字串全部都是數字，至少一位
- [ ] 字串中含有車牌的格式
- [ ] 以數字開頭就好

> 解析：^ 是開頭、$ 是結尾、\d+ 是至少一個數字，所以整串都要是數字。

**2. `/abc/.test("xabcy")` 的結果是什麼？**
- [x] `true`
- [ ] `false`
- [ ] `"abc"`

> 解析：沒有使用 ^ 與 $ 時，只要字串中含有 abc 就符合。

**3. `"a1b2".replace(/\d/g, "#")` 的結果是什麼？**
- [x] `"a#b#"`
- [ ] `"a#b2"`
- [ ] `"a1b2"`

> 解析：g 旗標表示全域，所有數字都被換成 #。

**4. 哪一個符號代表「一個數字」？**
- [x] `\d`
- [ ] `\w`
- [ ] `\s`

> 解析：\d 表示數字 0–9；\w 是字母數字底線，\s 是空白。
:::

## 8-3 模組：import 與 export

當程式愈來愈大，把所有程式都放在同一個檔案會很難維護。**模組**（module）讓我們把程式拆成多個檔案，用 `export` 把要分享的函式、變數「匯出」，再用 `import` 把它們「匯入」。

先建立一個檔案 `math.js`：

```js
// math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14;
```

在另一個檔案 `main.js` 使用它們：

```js
// main.js
import { add, PI } from "./math.js";

console.log(add(2, 3));   // 5
console.log(PI);          // 3.14
```

- 兩個檔案要放在同一個資料夾，路徑 `./math.js` 要包含 `.js`。
- 也可以用 `import * as math from "./math.js"`，之後用 `math.add()`、`math.PI`。
- 想改名時用 `as`：`import { add as plus } from "./math.js"`。

**預設匯出（default export）**：一個模組只能有一個預設匯出。

```js
// greet.js
export default function greet(name) {
  return `你好，${name}`;
}
```

```js
// main.js
import greet from "./greet.js";
console.log(greet("小明"));
```

在網頁中使用模組時，`<script>` 要加上 `type="module"`。用 Node.js 執行時，檔名建議使用 `.mjs`，或在 `package.json` 加上 `"type": "module"`。

:::tip[💡 小技巧]
匯入時一律寫完整的相對路徑（包含 `./` 與 `.js`），在瀏覽器與 Node.js 都能正常運作，不容易出錯。
:::

:::warning[⚠️ 常見錯誤]
`export` 的函式要用 `import { 名稱 }` 匯入；`export default` 的則直接用任意名字 `import 名稱`。兩者混用時（`import greet, { add } from "./greet.js"`），預設匯出的名字寫在前面。
:::

:::example[📝 例題 1：匯出一個函式]
**題目**：把 `double(n)` 從 `utils.js` 匯出，並在 `main.js` 匯入後呼叫 `double(5)`。

**步驟**：

1. 在 `utils.js` 寫 `export function double(n) { return n * 2; }`。
2. 在 `main.js` 寫 `import { double } from "./utils.js";`。
3. 呼叫並印出結果 10。

**解答**：

```js
// utils.js
export function double(n) {
  return n * 2;
}

// main.js
import { double } from "./utils.js";
console.log(double(5));   // 10
```
:::

:::example[📝 例題 2：預設匯出]
**題目**：把 `formatPrice(price)` 用 default export 匯出，並在另一個檔案使用。

**步驟**：

1. `export default function formatPrice(price) { return `$${price}`; }`。
2. 匯入時不需要大括號：`import formatPrice from "./format.js";`。
3. 呼叫並看看結果。

**解答**：

```js
// format.js
export default function formatPrice(price) {
  return `$${price}`;
}

// main.js
import formatPrice from "./format.js";
console.log(formatPrice(99));   // $99
```
:::

:::quiz[🧠 小測 8-3]
**1. 要把函式匯出讓別的檔案使用，要用哪個關鍵字？**
- [x] `export`
- [ ] `import`
- [ ] `share`

> 解析：export 用來匯出；import 是用在匯入的那一端。

**2. 匯入 `export function add()` 時，正確的寫法是？**
- [x] `import { add } from "./math.js";`
- [ ] `import add from "./math.js";`
- [ ] `include add from "./math.js";`

> 解析：具名匯出要用大括號匯入。

**3. 關於 default export，下列敘述何者正確？**
- [x] 一個模組只能有一個 default export
- [ ] 一個模組可以有很多 default export
- [ ] default export 不需要 export 關鍵字

> 解析：預設匯出只能有一個，匯入時不加大括號。

**4. 在 HTML 中使用 import／export 的程式碼，`<script>` 標籤要加什麼？**
- [x] `type="module"`
- [ ] `type="text/javascript"`
- [ ] `async`

> 解析：要使用模組語法，script 標籤必須加上 type="module"。
:::

## 8-4 錯誤處理：try／catch

有些錯誤是「可能發生」的，例如使用者輸入了不是 JSON 的字串、網路中斷。與其讓程式整個停掉，可以事先準備好應對方式：**try／catch**。

```js
try {
  const data = JSON.parse("{ 不是 JSON }");
  console.log(data);
} catch (error) {
  console.log("解析失敗：", error.message);
}
```

- `try { }` 裡放「可能會出錯」的程式。
- 一旦出錯，程式會立刻跳到 `catch (error) { }`，`error` 是錯誤物件。
- `error.name` 是錯誤類型（例如 `SyntaxError`），`error.message` 是錯誤訊息。

我們也可以自己丟出錯誤：`throw new Error("訊息")`。

```js
function divide(a, b) {
  if (b === 0) {
    throw new Error("除數不可以是 0");
  }
  return a / b;
}

try {
  console.log(divide(10, 2));   // 5
  console.log(divide(10, 0));   // 這行會丟出錯誤，跳到 catch
} catch (error) {
  console.log(error.message);   // 除數不可以是 0
}
```

`finally` 區塊不管有沒有出錯都會執行，常用來做「清理」的工作（關閉檔案、隱藏載入中圖示）：

```js
try {
  console.log("開始");
} catch (error) {
  console.log("出錯");
} finally {
  console.log("一定會執行");
}
```

:::tip[💡 小技巧]
`catch (error)` 裡不要什麼都不做（空的 catch 會把錯誤藏起來），至少用 `console.log(error.message)` 或顯示提示訊息給使用者。
:::

:::warning[⚠️ 常見錯誤]
`throw new Error("x")` 丟出的錯誤如果沒有被 `try` 包住，會讓整個程式停止。不是所有錯誤都該用 try 包：程式邏輯的錯誤應該修正，只有「外部資料」或「預期可能失敗的操作」才適合。
:::

:::example[📝 例題 1：安全的 JSON 解析]
**題目**：寫一個 `safeParse(text)` 函式，可以解析 JSON；若失敗就回傳 `null`。

**步驟**：

1. 用 `try` 包住 `JSON.parse(text)`。
2. 成功就 `return` 解析結果。
3. `catch` 裡 `return null`。

**解答**：

```js
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}
console.log(safeParse('{"a":1}'));    // { a: 1 }
console.log(safeParse("oops"));       // null
```
:::

:::example[📝 例題 2：檢查錯誤訊息]
**題目**：`JSON.parse("{oops}")` 會丟出什麼錯誤？請用 `try／catch` 印出錯誤類型與訊息。

**步驟**：

1. 用 `try` 執行 `JSON.parse("{oops}")`。
2. 在 `catch (error)` 裡印出 `error.name` 與 `error.message`。
3. 錯誤類型是 `SyntaxError`。

**解答**：

```js
try {
  JSON.parse("{oops}");
} catch (error) {
  console.log(error.name);     // SyntaxError
  console.log(error.message);
}
```
:::

:::quiz[🧠 小測 8-4]
**1. try／catch 的用途是什麼？**
- [x] 捕捉可能發生的錯誤，避免程式整個停止
- [ ] 加快程式的速度
- [ ] 把函式變成箭頭函式

> 解析：try 裡出錯時會跳到 catch，讓程式可以妥善處理。

**2. 在 `catch (error)` 裡，錯誤訊息在錯誤物件的哪個屬性？**
- [x] `error.message`
- [ ] `error.text`
- [ ] `error.info`

> 解析：錯誤物件有 name 與 message 等屬性，訊息在 message。

**3. `throw new Error("除數不可以是 0");` 的作用是什麼？**
- [x] 主動拋出錯誤
- [ ] 印出警告訊息後繼續執行
- [ ] 把變數設成 0

> 解析：throw 會中斷目前的執行，把錯誤交給上面的 catch 處理。

**4. 哪一個區塊不管有沒有出錯都會執行？**
- [x] `finally`
- [ ] `else`
- [ ] `default`

> 解析：finally 會在有沒有例外發生的情況下都執行。
:::

:::try[🧪 試試看]
在主控台輸入下面的程式，觀察輸出的錯誤類型與訊息，再把 `"oops"` 改成合法的 JSON `'{"ok":true}'` 看看結果：

```js
try {
  const data = JSON.parse("oops");
  console.log(data);
} catch (error) {
  console.log("錯誤類型：", error.name);
  console.log("錯誤訊息：", error.message);
}
```
:::

:::challenge[🔥 挑戰題]
建立一個 `utils.js`（用 `export` 匯出兩個函式：`toUpper(text)` 與 `countWords(text)`），在 `main.js` 匯入並輸出 `toUpper("hello")` 與 `countWords("I love JavaScript")` 的結果。（也可以在單一檔案中先寫出這兩個函式並呼叫。）
:::

:::key[🔑 名詞卡]
**字串方法**：`trim()`、`toUpperCase()`、`split()`、`slice()`、`replace()`、`includes()` 等處理文字的方法。**不可變**：字串方法不會改原本字串，而是回傳新字串。**正規表達式**：描述文字模式的語法，用 `/.../ ` 表示。**旗標 `g`**：全域比對（找全部符合）。**`test()`**：檢查字串是否符合樣式。**模組**：把程式拆成多個檔案的機制。**export／import**：匯出／匯入模組內容。**default export**：每個模組只能有一個的預設匯出。**try／catch**：捕捉錯誤並處理的語法。**throw**：主動拋出錯誤。**Error 物件**：帶有 `name` 與 `message` 的錯誤資訊。**finally**：不論是否出錯都會執行的區塊。
:::

:::exam[🏆 大測：第 8 章]
**1. `"  hi  ".trim()` 的結果是什麼？**
- [x] `"hi"`
- [ ] `"  hi"`
- [ ] `"hi  "`

> 解析：trim() 去掉前後空白。

**2. `"hello".toUpperCase()` 的結果是什麼？**
- [x] `"HELLO"`
- [ ] `"hello"`
- [ ] `"Hello"`

> 解析：toUpperCase() 把字串轉成大寫。

**3. `"a-b-c".split("-")` 的結果是什麼？**
- [x] `["a", "b", "c"]`
- [ ] `"abc"`
- [ ] `["a-b-c"]`

> 解析：split() 依分隔字元切開，回傳陣列。

**4. `"hello".slice(1, 3)` 的結果是什麼？**
- [x] `"el"`
- [ ] `"ell"`
- [ ] `"he"`

> 解析：slice(1, 3) 取索引 1 到 2（不含 3），即 "el"。

**5. 正規表達式中的 `\d` 代表什麼？**
- [x] 一個數字
- [ ] 一個空白
- [ ] 一個字母

> 解析：\d 表示 0 到 9 的數字。

**6. 正規表達式中的 `+` 是什麼意思？**
- [x] 前一個項目出現一次或以上
- [ ] 一定要出現剛好一次
- [ ] 加法的意思

> 解析：+ 是量詞，表示前一個項目重複 1 次以上。

**7. `/^\w+$/` 可以用來檢查什麼？**
- [x] 整串字串只有字母、數字或底線
- [ ] 字串只有空格
- [ ] 字串是空白的

> 解析：\w 是字母、數字與底線，^ 與 $ 表示整串。

**8. 要匯出一個函式，寫法是什麼？**
- [x] `export function add(a, b) { return a + b; }`
- [ ] `import function add(a, b) {}`
- [ ] `function export add(a, b) {}`

> 解析：export 放在宣告前面即可匯出。

**9. `import { PI } from "./math.js";` 中，大括號表示什麼？**
- [x] 匯入具名匯出的成員
- [ ] 匯入預設匯出
- [ ] 匯入整個檔案

> 解析：大括號用於具名匯出；default export 匯入時不加大括號。

**10. 在 try／catch 中，錯誤訊息存在哪裡？**
- [x] `error.message`
- [ ] `error.value`
- [ ] `error.result`

> 解析：catch 收到的錯誤物件，訊息在 message 屬性。

**11. `finally` 區塊什麼時候執行？**
- [x] 不管有沒有發生錯誤都會執行
- [ ] 只有出錯時才執行
- [ ] 只有成功時才執行

> 解析：finally 一定會執行，常用在清理工作。

**12. 下列哪一行會主動拋出錯誤？**
- [x] `throw new Error("不可以為 0");`
- [ ] `catch new Error("不可以為 0");`
- [ ] `error("不可以為 0");`

> 解析：throw 搭配 new Error 可以主動建立並拋出錯誤。
:::
