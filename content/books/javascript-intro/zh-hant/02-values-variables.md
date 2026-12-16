---
title: '值、型別與變數'
order: 2
level: 2
minutes: 22
summary: '認識 JavaScript 的基本型別（數字、字串、布林值、undefined、null），用 let 與 const 宣告變數，並學會樣板字串與型別轉換。'
---

:::note[📌 本章重點]
程式的工作就是「處理資料」。本章介紹 JavaScript 最常用的資料型別，學會用 `let` 與 `const` 把資料放進**變數**，再用樣板字串組合文字，最後學著把一種型別轉換成另一種。
:::

## 2-1 值與型別：數字、字串與布林值

在 JavaScript 裡，每一個資料都有一個**型別**（type）。型別告訴我們這個值的「性質」：它能不能算術、能不能串接、是真是假。最常用的型別有這幾種：

| 型別 | 說明 | 例子 |
| --- | --- | --- |
| **number**（數字） | 整數與小數都算數字 | `42`、`3.14`、`-7` |
| **string**（字串） | 文字，放在引號中 | `"你好"`、`'hello'` |
| **boolean**（布林值） | 只有兩種：真或假 | `true`、`false` |
| **undefined** | 「還沒有值」 | `undefined` |
| **null** | 「刻意設成沒有值」 | `null` |
| **object** | 物件、陣列等複合資料（第 6、7 章） | `{ name: "小明" }` |

JavaScript 的數字不分「整數型別」與「小數型別」，兩者都是 `number`：

```js
console.log(42);      // 42
console.log(3.14);    // 3.14
console.log(1 + 2);   // 3
console.log(10 / 4);  // 2.5
```

數字有兩個特殊值：`Infinity`（無限大，例如除以 0）與 `NaN`（Not a Number，表示「不是數字」的數字）：

```js
console.log(1 / 0);       // Infinity
console.log("abc" * 2);   // NaN（字串不能乘數字）
```

`NaN` 有一個特性：它和任何值（包括自己）都不相等，所以要用 `Number.isNaN()` 判斷：

```js
console.log(NaN === NaN);          // false
console.log(Number.isNaN(NaN));    // true
```

布林值 `true` 與 `false` 通常來自比較，例如 `10 > 3` 的結果是 `true`（第 3 章會詳細說明）。

`undefined` 與 `null` 都表示「沒有值」，但意思不同：`undefined` 是「系統還沒有給它值」（例如宣告了變數但沒指定），`null` 是「我們刻意指定它沒有值」。初學時只要記得：**看到 `undefined`，通常是忘了給值；看到 `null`，通常是有人故意設的。**

型別可以用 `typeof` 檢查：

```js
console.log(typeof 42);         // number
console.log(typeof "你好");     // string
console.log(typeof true);       // boolean
console.log(typeof undefined);  // undefined
```

:::tip[💡 小技巧]
`typeof` 的結果是一個字串（例如 `"number"`），所以要比較時兩邊都要加引號：`typeof 42 === "number"`。
:::

:::warning[⚠️ 常見錯誤]
`typeof null` 會回傳 `"object"`，這是 JavaScript 早期留下來的特殊現象，並不是你寫錯。判斷 `null` 時要用 `value === null`。
:::

:::example[📝 例題 1：判斷型別]
**題目**：下列四個值的型別分別是什麼？（用 `typeof` 看）

```js
99
"99"
true
undefined
```

**步驟**：

1. `99` 沒有引號 → 數字，`number`。
2. `"99"` 有引號 → 文字，`string`。
3. `true` → 布林值，`boolean`。
4. `undefined` → 型別就是 `undefined`。

**解答**：`number`、`string`、`boolean`、`undefined`。
:::

:::example[📝 例題 2：數字與字串的差別]
**題目**：哪一行會算出 `3`？哪一行會把兩個值接在一起？

```js
console.log(1 + 2);
console.log("1" + 2);
```

**步驟**：

1. `1 + 2` 兩邊都是數字 → 做加法 → `3`。
2. `"1" + 2` 左邊是字串 → `+` 變成「串接」→ `"12"`。
3. 規則：`+` 只要有一邊是字串，就會把兩邊接成字串。

**解答**：`1 + 2` 得到 `3`；`"1" + 2` 得到 `12`。
:::

:::quiz[🧠 小測 2-1]
**1. `"42"` 的型別是什麼？**
- [x] string
- [ ] number
- [ ] boolean

> 解析：加了引號就是文字，`typeof "42"` 是 `"string"`。

**2. 在 JavaScript 中，`10 / 4` 的結果是什麼？**
- [x] `2.5`
- [ ] `2`（只取整數）
- [ ] 會出現錯誤

> 解析：JavaScript 的數字包含小數，10 / 4 會得到 2.5。

**3. 下列哪一個值代表「刻意設定為沒有值」？**
- [x] `null`
- [ ] `true`
- [ ] `0`

> 解析：null 是刻意設定的「沒有值」；undefined 則是系統還沒有給值。

**4. `typeof "hello"` 的結果是什麼？**
- [x] `"string"`
- [ ] `"hello"`
- [ ] `"text"`

> 解析：`typeof` 回傳型別名稱。字串的型別名稱是 `"string"`。
:::

## 2-2 變數：用 let 與 const 把資料存起來

每次都用 `console.log(42)` 印出數字很不方便，也沒辦法把值留下來重複使用。**變數**（variable）就是有名字的儲存位置，可以把值存起來，之後用名字取用。

```js
let score = 90;
console.log(score);   // 90
score = 95;           // 重新指定新值
console.log(score);   // 95
```

這一行 `let score = 90;` 做了三件事：

1. 用 `let` 宣告一個變數，名字叫 `score`。
2. `=` 是**指定運算子**（把右邊的值存進左邊）。
3. 把數字 `90` 存進 `score`。

JavaScript 有兩種常用的宣告方式：

| 關鍵字 | 可以重新指定嗎？ | 何時使用 |
| --- | --- | --- |
| `const` | 不可以 | **預設用它**，值不會變 |
| `let` | 可以 | 需要重新指定時 |
| `var` | 可以 | 舊寫法，新程式碼避免使用 |

```js
const appName = "位元書房";
console.log(appName);   // 位元書房

let count = 0;
count = count + 1;      // 現在是 1
console.log(count);     // 1
```

如果對 `const` 重新指定值，會出現 `TypeError: Assignment to constant variable.`：

```js
const pi = 3.14;
pi = 3.14159;   // TypeError: Assignment to constant variable.
```

**命名規則**：變數名稱由英文字母、數字、底線 `_`、錢字號 `$` 組成，不能以數字開頭，也不可以使用保留字（例如 `let`、`const`、`if`）。JavaScript 有大小寫之分：`score` 和 `Score` 是兩個不同的變數。習慣上變數使用 **camelCase**（小寫開頭，後面每個單字首字母大寫），例如 `totalPrice`、`userName`。

```js
let userName = "小明";
let totalPrice = 120;
console.log(userName, totalPrice);   // 小明 120
```

變數宣告了卻沒有指定值，它的值是 `undefined`：

```js
let message;
console.log(message);   // undefined
message = "找到了";
console.log(message);   // 找到了
```

:::tip[💡 小技巧]
不知道該用 `const` 還是 `let` 時，先寫 `const`。等發現真的需要更改值時，再改成 `let`。這樣可以避免不小心改掉不該改的資料。
:::

:::warning[⚠️ 常見錯誤]
變數名稱開頭不能是數字：`let 1stPlace = "小明";` 會出現語法錯誤。改寫成 `let firstPlace = "小明";` 即可使用。
:::

:::example[📝 例題 1：宣告與修改]
**題目**：宣告一個變數存「錢包金額 500 元」，花掉 120 元後更新它，並印出剩下多少錢。

**步驟**：

1. 金額會變動 → 用 `let` 宣告：`let money = 500;`。
2. 花掉 120 元 → `money = money - 120;`（變成 380）。
3. 用 `console.log(money);` 印出。

**解答**：

```js
let money = 500;
money = money - 120;
console.log(money);   // 380
```
:::

:::example[📝 例題 2：找出錯誤]
**題目**：下面的程式錯在哪裡？

```js
const total = 100;
total = 200;
console.log(total);
```

**步驟**：

1. 第一行用 `const` 宣告。
2. 第二行重新指定 `total` 的值。
3. `const` 宣告的值不能重新指定，會出現 `TypeError`。

**解答**：如果值需要修改，應改用 `let`；若值不會變，就刪掉第二行。
:::

:::quiz[🧠 小測 2-2]
**1. 哪個關鍵字宣告的變數不能重新指定新值？**
- [x] `const`
- [ ] `let`
- [ ] `var`

> 解析：const 的英文是 constant（常數），宣告後不能再指定新值。

**2. 哪一行是合法的變數名稱？**
- [x] `let totalScore = 0;`
- [ ] `let 2ndScore = 0;`
- [ ] `let my-score = 0;`

> 解析：變數名稱不能以數字開頭，也不能有連字號；`totalScore` 符合 camelCase 規則。

**3. 執行 `let x; console.log(x);` 會顯示什麼？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：已經宣告但還沒有指定值的變數，值是 undefined。

**4. 對 `const` 重新指定值會發生什麼？**
- [x] 出現 `TypeError`
- [ ] 值被改成新的
- [ ] 程式直接跳過那一行

> 解析：const 宣告的變數不能重新指定，執行時會丟出 TypeError。
:::

## 2-3 樣板字串：把文字和變數組合起來

常常需要把資料放進句子裡，例如「小明，你考了 90 分」。JavaScript 有兩種寫法。

**第一種：用 `+` 串接字串**

```js
const name = "小明";
const score = 90;
console.log(name + " 考了 " + score + " 分");
// 小明 考了 90 分
```

用 `+` 串接時很容易漏掉空格，而且引號開開關關，句子一長就很難讀。

**第二種：樣板字串（template literal）**

用**反引號** `` ` ``（在鍵盤左上角、數字 1 的左邊）把整個句子包起來，變數放在 `${}` 裡面：

```js
const name = "小明";
const score = 90;
console.log(`${name} 考了 ${score} 分`);
// 小明 考了 90 分
```

這樣不但可以放變數，也可以放算式：

```js
const price = 60;
const amount = 3;
console.log(`總共 ${price * amount} 元`);
// 總共 180 元
```

樣板字串還有兩個好處：

1. **可以跨行**：直接按 Enter 換行，不用加 `\n`。
2. **引號不必跳脫**：句子裡有單引號或雙引號都不用特別處理。

```js
console.log(`第一行
第二行`);
```

:::tip[💡 小技巧]
反引號和單引號在鍵盤上是不同按鍵：台灣常用鍵盤的反引號在 `Esc` 下方、數字 1 的左邊。若打不出來，可以改用 `+` 串接。
:::

:::warning[⚠️ 常見錯誤]
樣板字串的 `${}` 裡沒有加引號的才是變數；如果寫成 `${"name"}`，印出來會是文字 `name` 而不是變數的值。
:::

:::example[📝 例題 1：問候語]
**題目**：用樣板字串輸出「早安，小華！歡迎來到 JavaScript 課堂。」

**步驟**：

1. 用反引號包住整句話。
2. 把要用到的名字放進 `${}`。
3. 其他文字照原樣寫。

**解答**：

```js
const name = "小華";
console.log(`早安，${name}！歡迎來到 JavaScript 課堂。`);
```
:::

:::example[📝 例題 2：計算總價]
**題目**：一本筆記本 45 元，小明買了 4 本。請用樣板字串印出「4 本筆記本共 180 元」。

**步驟**：

1. 把單價與數量存成變數：`const price = 45; const count = 4;`。
2. 總價用算式 `${price * count}`。
3. 其他文字照原樣寫（注意單位與逗號）。

**解答**：

```js
const price = 45;
const count = 4;
console.log(`${count} 本筆記本共 ${price * count} 元`);
// 4 本筆記本共 180 元
```
:::

:::quiz[🧠 小測 2-3]
**1. 樣板字串要用哪一種符號把整段文字包起來？**
- [x] 反引號 `` ` ``
- [ ] 大括號 `{}`
- [ ] 中括號 `[]`

> 解析：樣板字串使用反引號包住整段文字。

**2. 下列哪一行可以正確印出「你好，小明」？**
- [x] `` console.log(`你好，${name}`); ``
- [ ] `console.log("你好，{name}");`
- [ ] `` console.log("你好，$(name)"); ``

> 解析：樣板字串要用反引號加上 ${} 才是變數插值。

**3. `const a = 3; console.log(\`${a + 2}\`);` 的輸出是什麼？**
- [x] `5`
- [ ] `a + 2`
- [ ] `${a + 2}`

> 解析：${} 裡面可以放算式，會先計算 3 + 2 再放進句子。

**4. 關於樣板字串，下列敘述何者正確？**
- [x] 可以直接跨行書寫
- [ ] 只能用在數字
- [ ] 不能放變數

> 解析：樣板字串可以使用換行，也能插入變數與算式。
:::

## 2-4 型別轉換

有時候資料的型別不符合需求，例如使用者從輸入框拿到的常常是字串 `"20"`，但我們想拿它來做加法。這時需要**型別轉換**。

**轉成數字**：`Number()`、`parseInt()`、`parseFloat()`

```js
console.log(Number("42"));       // 42
console.log(Number("3.14"));     // 3.14
console.log(Number("abc"));      // NaN（無法轉換）
console.log(parseInt("42px"));   // 42（取開頭的整數）
console.log(parseFloat("3.5kg")); // 3.5
```

**轉成字串**：`String()` 或樣板字串

```js
console.log(String(42));      // "42"
console.log(`${42}`);         // "42"
```

**轉成布林值**：`Boolean()`

```js
console.log(Boolean(1));        // true
console.log(Boolean(0));        // false
console.log(Boolean(""));       // false（空字串）
console.log(Boolean("hello"));  // true
```

**自動轉換（隱式轉換）**：JavaScript 有些時候會自己轉型別，這常常是錯誤的來源：

```js
console.log("5" + 2);     // "52"（字串串接）
console.log("5" - 2);     // 3（減號會把字串轉成數字）
console.log("5" == 5);    // true（== 會做型別轉換，不建議使用）
console.log("5" === 5);   // false（=== 比較型別與值，建議使用）
```

`===`（三個等號）稱為**嚴格相等**，比較時不會自動轉型別。幾乎所有場合都應該用 `===`，不要用 `==`。

:::tip[💡 小技巧]
不確定一個值是數字還是字串時，可以用 `typeof` 檢查；`Number("abc")` 會得到 `NaN`，可用 `Number.isNaN()` 判斷轉換是否成功。
:::

:::warning[⚠️ 常見錯誤]
`+"5"` 也可以把字串轉成數字，但可讀性差；請用 `Number("5")`。另外 `parseInt("08:30")` 會得到 `8`（讀到冒號就停），若要解析時間請先切開字串（第 8 章）。
:::

:::example[📝 例題 1：加總輸入的數字]
**題目**：使用者輸入的兩個值是字串 `"12"` 與 `"8"`。請算出它們的總和並印出。

**步驟**：

1. 字串直接相加會變成 `"128"`，不是總和。
2. 先用 `Number()` 把兩個字串轉成數字。
3. 再相加並印出。

**解答**：

```js
const a = Number("12");
const b = Number("8");
console.log(a + b);   // 20
```
:::

:::example[📝 例題 2：判斷是不是有效數字]
**題目**：請用程式判斷 `"abc"` 轉成數字後，是不是有效的數字。

**步驟**：

1. 用 `Number("abc")` 得到 `NaN`。
2. `NaN` 不能直接用 `===` 比較。
3. 用 `Number.isNaN()` 判斷，得到 `true`（表示轉換失敗）。

**解答**：

```js
const value = Number("abc");
console.log(Number.isNaN(value));   // true
```
:::

:::quiz[🧠 小測 2-4]
**1. `Number("12")` 的結果是什麼？**
- [x] 數字 `12`
- [ ] 字串 `"12"`
- [ ] `NaN`

> 解析：Number() 會把看起來像數字的字串轉成 number 型別。

**2. `"5" + 2` 的結果是什麼？**
- [x] `"52"`
- [ ] `7`
- [ ] `NaN`

> 解析：+ 只要有一邊是字串，就會把兩邊串接成字串。

**3. 哪一種寫法比較「嚴格」，不會自動轉型別？**
- [x] `===`
- [ ] `==`
- [ ] `=`

> 解析：=== 會同時比較值與型別，不會做型別轉換。

**4. `parseInt("42px")` 的結果是什麼？**
- [x] `42`
- [ ] `NaN`
- [ ] `"42px"`

> 解析：parseInt 會從字串開頭讀出整數，遇到非數字就停下來，所以得到 42。
:::

:::try[🧪 試試看]
在主控台依序輸入下面幾行，觀察每個值的 `typeof` 與輸出：

1. `typeof 42`
2. `typeof "42"`
3. `Number("42") + 1`
4. `"42" + 1`
:::

:::challenge[🔥 挑戰題]
寫一個小計算機：宣告 `const price = 80;` 與 `const count = 3;`，用樣板字串印出「3 個單價 80 元的商品，總共 240 元」。再試著把 `count` 改成字串 `"3"`，觀察總價會變成什麼，並說明原因。
:::

:::key[🔑 名詞卡]
**型別**：值的種類，例如 number、string、boolean。**number**：數字，包含整數與小數。**string**：文字，寫在引號中。**boolean**：真或假，`true` 或 `false`。**undefined**：已宣告但還沒有值。**null**：刻意設定的「沒有值」。**NaN**：代表「不是數字」的特殊數字，用 `Number.isNaN()` 判斷。**typeof**：取得值的型別名稱。**變數**：有名字的儲存位置。**let**：可重新指定的變數宣告。**const**：不能重新指定的變數宣告。**指定運算子 `=`**：把右邊的值存進左邊的變數。**樣板字串**：用反引號包住、可用 `${}` 插入變數的文字。**型別轉換**：把值從一種型別變成另一種，例如 `Number()`、`String()`、`Boolean()`。**嚴格相等 `===`**：同時比較值與型別的比較運算子。
:::

:::exam[🏆 大測：第 2 章]
**1. `typeof "hello"` 的結果是什麼？**
- [x] `"string"`
- [ ] `"hello"`
- [ ] `"word"`

> 解析：typeof 回傳型別名稱，字串的型別是 "string"。

**2. 下列哪一個是 boolean 型別的值？**
- [x] `true`
- [ ] `"true"`
- [ ] `1`

> 解析：true 與 false 沒有引號，才是布林值；加了引號就變成字串。

**3. 哪一種變數宣告可以重新指定值？**
- [x] `let`
- [ ] `const`
- [ ] 以上都不行

> 解析：let 宣告的變數可以重新指定，const 不行。

**4. `let n; console.log(n);` 印出什麼？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：宣告但沒有指定值的變數，會是 undefined。

**5. 宣告變數時，下列哪一個名稱是合法的？**
- [x] `userName`
- [ ] `user-name`
- [ ] `1user`

> 解析：變數名稱不能有連字號，也不能以數字開頭。

**6. `` const x = 5; console.log(`x 是 ${x}`); `` 的輸出是什麼？**
- [x] `x 是 5`
- [ ] `x 是 ${x}`
- [ ] `x 是 x`

> 解析：${x} 會被變數的值取代，所以輸出「x 是 5」。

**7. `"3" + 4` 的結果是什麼？**
- [x] `"34"`
- [ ] `7`
- [ ] `NaN`

> 解析：+ 有一邊是字串就會串接，得到 "34"。

**8. `Number("abc")` 的結果是什麼？**
- [x] `NaN`
- [ ] `0`
- [ ] `"abc"`

> 解析：無法轉成數字時，Number() 回傳 NaN。

**9. 要判斷一個值是不是 `NaN`，應用哪一個方法？**
- [x] `Number.isNaN(value)`
- [ ] `value === NaN`
- [ ] `typeof value === "NaN"`

> 解析：NaN 和任何值都不相等（包括自己），要用 Number.isNaN() 判斷。

**10. `"5" === 5` 的結果是什麼？**
- [x] `false`
- [ ] `true`
- [ ] 出現錯誤

> 解析：=== 會比較型別，字串與數字型別不同，所以是 false。

**11. 哪個關鍵字可以宣告「不會改變的常數」？**
- [x] `const`
- [ ] `let`
- [ ] `var`

> 解析：const 宣告後不能重新指定值。

**12. `parseInt("42px")` 的結果是什麼？**
- [x] `42`
- [ ] `NaN`
- [ ] `"42"`

> 解析：parseInt 從開頭讀出整數，遇到非數字字元就停止。
:::
