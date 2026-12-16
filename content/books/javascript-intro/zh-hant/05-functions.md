---
title: '函式：把程式打包起來'
order: 5
level: 2
minutes: 24
summary: '學會用函式宣告、函式運算式與箭頭函式包裝可重複使用的程式，理解參數、回傳值、作用域與閉包的基本概念。'
---

:::note[📌 本章重點]
當同一段程式需要用好幾次，或想把大問題拆成小步驟時，**函式**就是最好的工具。本章學會三種寫函式的方式、參數的進階用法，以及作用域與閉包這兩個重要的觀念。
:::

## 5-1 函式宣告：定義與呼叫

函式（function）是一段「有名字的程式」，可以把輸入（**參數**）交進去，得到輸出（**回傳值**）。

```js
function greet(name) {
  return "你好，" + name + "！";
}

console.log(greet("小明"));   // 你好，小明！
console.log(greet("小華"));   // 你好，小華！
```

拆開來看：

- `function` 是關鍵字，表示「我要定義一個函式」。
- `greet` 是函式的名字。
- `(name)` 是**參數**（parameter），代表呼叫時要傳進來的資料。
- `return` 會把結果交回去，並結束函式的執行。
- `greet("小明")` 是**呼叫**函式，把 `"小明"` 傳進去。

**沒有 `return` 的函式**會回傳 `undefined`：

```js
function sayHi(name) {
  console.log("你好，" + name);
}
const result = sayHi("小明");   // 印出「你好，小明」
console.log(result);            // undefined
```

所以「在函式裡印出」和「回傳值」是兩件不同的事：前者只是顯示，後者讓結果還能被後面的程式使用。

**函式可以有多個參數**：

```js
function add(a, b) {
  return a + b;
}
console.log(add(3, 5));   // 8
```

函式宣告有一個方便的特性：**在定義之前就可以呼叫**（因為 JavaScript 在執行前會先把函式宣告「提升」到最上面）：

```js
console.log(add(3, 5));   // 8

function add(a, b) {
  return a + b;
}
```

:::tip[💡 小技巧]
函式名稱用動詞開頭（例如 `calculateTotal`、`formatName`、`isValid`），讀起來就像一句話，程式碼更容易懂。
:::

:::warning[⚠️ 常見錯誤]
忘了 `return` 就無法拿到結果：`function add(a, b) { a + b; }` 會回傳 `undefined`。要把結果「交出去」，一定要寫 `return`。
:::

:::example[📝 例題 1：打招呼的函式]
**題目**：寫一個函式 `sayHello`，傳入名字後回傳「哈囉，<名字>」。並用兩個名字呼叫它。

**步驟**：

1. 用 `function sayHello(name)` 定義函式。
2. 用樣板字串組合字串並 `return`。
3. 呼叫 `sayHello("小明")` 與 `sayHello("小華")`。

**解答**：

```js
function sayHello(name) {
  return `哈囉，${name}`;
}
console.log(sayHello("小明"));   // 哈囉，小明
console.log(sayHello("小華"));   // 哈囉，小華
```
:::

:::example[📝 例題 2：計算圓面積]
**題目**：寫一個函式 `circleArea(r)` 回傳半徑為 `r` 的圓面積（π 取 3.14），並算出半徑 5 的面積。

**步驟**：

1. 定義函式，參數是半徑 `r`。
2. 回傳 `3.14 * r * r`。
3. 呼叫 `circleArea(5)`。

**解答**：

```js
function circleArea(r) {
  return 3.14 * r * r;
}
console.log(circleArea(5));   // 78.5
```
:::

:::quiz[🧠 小測 5-1]
**1. 函式中用哪一個關鍵字把結果交回去？**
- [x] `return`
- [ ] `give`
- [ ] `console.log`

> 解析：return 會把值交回呼叫的地方，並結束函式。

**2. 沒有寫 `return` 的函式，回傳值是什麼？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：函式沒有 return 時，預設回傳 undefined。

**3. `function add(a, b) { return a + b; }` 呼叫 `add(2, 3)` 的結果是什麼？**
- [x] `5`
- [ ] `23`
- [ ] `undefined`

> 解析：2 + 3 = 5，兩個參數都是數字。

**4. 關於函式宣告，下列敘述何者正確？**
- [x] 可以在定義之前就呼叫它
- [ ] 一定要在定義之後才能呼叫
- [ ] 函式不能有參數

> 解析：函式宣告會被提升，所以在定義前呼叫也可以。
:::

## 5-2 函式運算式與箭頭函式

除了 `function greet() {}` 之外，JavaScript 還有另外兩種寫法。

**函式運算式**：把函式當成值存進變數。

```js
const greet = function (name) {
  return "你好，" + name;
};
console.log(greet("小明"));
```

**箭頭函式（arrow function）**：ES6 之後最常用的簡寫。

```js
const greet = (name) => {
  return "你好，" + name;
};
```

如果函式只有 `return` 一個敘述，可以再省略大括號與 `return`：

```js
const add = (a, b) => a + b;
console.log(add(3, 4));   // 7
```

只有一個參數時，小括號也可以省略：

```js
const double = n => n * 2;
console.log(double(7));   // 14
```

| 寫法 | 例子 | 特性 |
| --- | --- | --- |
| 函式宣告 | `function add(a, b) { return a + b; }` | 會被提升，可先呼叫 |
| 函式運算式 | `const add = function (a, b) { return a + b; };` | 存進變數後才能呼叫 |
| 箭頭函式 | `const add = (a, b) => a + b;` | 最簡短，常用在回呼 |

**函式可以當成值傳給另一個函式**，這種被傳進去的函式稱為**回呼函式**（callback）：

```js
function doTwice(action) {
  action();
  action();
}

doTwice(() => console.log("哈囉"));
// 哈囉
// 哈囉
```

這個特性在陣列方法（第 6 章）與事件處理（第 9 章）到處都會用到：

```js
const numbers = [1, 2, 3];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6]
```

:::tip[💡 小技巧]
箭頭函式只有一行算式時不用寫 `{}` 與 `return`；但若你要回傳一個物件，記得用括號包起來：`const make = () => ({ a: 1 });`。
:::

:::warning[⚠️ 常見錯誤]
箭頭函式不會有自己專屬的 `this`（第 7 章會提到）。在物件的方法中若需要 `this`，請用一般函式，不要用箭頭函式。
:::

:::example[📝 例題 1：箭頭函式改寫]
**題目**：把下面的函式改寫成箭頭函式：

```js
function square(n) {
  return n * n;
}
```

**步驟**：

1. 用 `const` 宣告函式名稱：`const square =`。
2. 參數放進小括號：`(n) =>`。
3. 一行算式可以省略大括號與 `return`。

**解答**：

```js
const square = (n) => n * n;
console.log(square(6));   // 36
```
:::

:::example[📝 例題 2：計算稅後價格]
**題目**：寫一個箭頭函式 `withTax(price)`，回傳價格加上 5% 的稅（四捨五入到整數）。

**步驟**：

1. 寫成箭頭函式，參數是 `price`。
2. 算式是 `price * 1.05`。
3. 用 `Math.round()` 四捨五入。

**解答**：

```js
const withTax = (price) => Math.round(price * 1.05);
console.log(withTax(100));   // 105
console.log(withTax(99));    // 104
```
:::

:::quiz[🧠 小測 5-2]
**1. 箭頭函式 `const double = n => n * 2;` 呼叫 `double(5)` 的結果是？**
- [x] `10`
- [ ] `5`
- [ ] `52`

> 解析：箭頭函式把 n 乘以 2，所以 5 × 2 = 10。

**2. 被當成參數傳給另一個函式的函式，稱為什麼？**
- [x] 回呼函式（callback）
- [ ] 巢狀函式
- [ ] 箭頭函式

> 解析：作為參數傳入、之後被呼叫的函式稱為回呼函式。

**3. `const add = (a, b) => a + b;` 若寫成箭頭函式的大括號版本，應該是哪一個？**
- [x] `(a, b) => { return a + b; }`
- [ ] `(a, b) => { a + b }`
- [ ] `(a, b) => return a + b;`

> 解析：用大括號時裡面必須明確寫 return，才會有回傳值。

**4. 函式運算式和函式宣告的主要差別是什麼？**
- [x] 函式運算式要先存進變數、之後才能呼叫
- [ ] 函式運算式不能有參數
- [ ] 函式運算式不能有 return

> 解析：函式運算式是值，要先指定給變數；函式宣告則會被提升。
:::

## 5-3 參數的進階用法：預設值、其餘參數與展開

**預設參數**：呼叫時若沒有傳入，就用預設值。

```js
function greet(name = "訪客") {
  return `你好，${name}`;
}
console.log(greet());        // 你好，訪客
console.log(greet("小明"));  // 你好，小明
```

**其餘參數（rest parameter）**：用 `...` 收集「多出來」的參數，變成一個陣列。

```js
function sumAll(...numbers) {
  let total = 0;
  for (const n of numbers) {
    total += n;
  }
  return total;
}
console.log(sumAll(1, 2, 3));       // 6
console.log(sumAll(10, 20, 30, 40)); // 100
```

**展開（spread）**：在呼叫函式時，把陣列「拆開」變成一個個參數。

```js
const values = [3, 1, 4];
console.log(Math.max(...values));   // 4
```

展開運算子也可以用在陣列，產生新的陣列：

```js
const a = [1, 2];
const b = [...a, 3, 4];
console.log(b);   // [1, 2, 3, 4]
```

| 用法 | 位置 | 作用 |
| --- | --- | --- |
| 其餘參數 `...nums` | 函式定義的參數清單 | 把多個參數收集成陣列 |
| 展開 `...arr` | 呼叫函式或建立陣列時 | 把陣列拆成一個個值 |

:::tip[💡 小技巧]
預設參數只會在有「缺少」或傳入 `undefined` 時生效；傳入 `null` 或 `0` 不會用預設值。`greet(0)` 會得到 `你好，0`。
:::

:::warning[⚠️ 常見錯誤]
其餘參數一定要放在所有參數的最後面：`function f(...rest, last)` 是語法錯誤，要寫成 `function f(first, ...rest)`。
:::

:::example[📝 例題 1：有預設值的招呼]
**題目**：寫一個函式 `hello(name = "同學")`，有人傳名字就用名字，沒有就說「同學」。

**步驟**：

1. 在參數後面加 `= "同學"` 設定預設值。
2. 用樣板字串回傳招呼語。
3. 分別呼叫 `hello()` 與 `hello("小美")` 觀察結果。

**解答**：

```js
function hello(name = "同學") {
  return `你好，${name}`;
}
console.log(hello());        // 你好，同學
console.log(hello("小美"));   // 你好，小美
```
:::

:::example[📝 例題 2：找出陣列的最大值]
**題目**：用展開運算子與 `Math.max()`，找出 `[8, 3, 12, 5]` 的最大值。

**步驟**：

1. `Math.max` 接收的是一個個數字，不是陣列。
2. 用 `...` 把陣列展開成數字傳進去：`Math.max(...arr)`。
3. 結果是 12。

**解答**：

```js
const arr = [8, 3, 12, 5];
console.log(Math.max(...arr));   // 12
```
:::

:::quiz[🧠 小測 5-3]
**1. `function f(a = 10) { return a; }` 呼叫 `f()` 的結果是什麼？**
- [x] `10`
- [ ] `undefined`
- [ ] `0`

> 解析：沒有傳入參數時會使用預設值 10。

**2. 其餘參數 `...numbers` 在函式裡會是什麼？**
- [x] 一個陣列
- [ ] 一個數字
- [ ] 一個字串

> 解析：其餘參數會把多個參數收集成一個陣列。

**3. `Math.max(...[2, 9, 4])` 的結果是什麼？**
- [x] `9`
- [ ] `NaN`
- [ ] `[2, 9, 4]`

> 解析：展開後等於 Math.max(2, 9, 4)，結果是 9。

**4. 關於其餘參數的位置，下列哪一個正確？**
- [x] `function f(first, ...rest) {}`
- [ ] `function f(...rest, last) {}`
- [ ] `function f(...a, ...b) {}`

> 解析：其餘參數必須放在最後面，而且一個函式只能有一個。
:::

## 5-4 作用域與閉包

**作用域**（scope）指「一個變數在哪些地方能被使用」。

```js
let globalVar = "我是全域變數";

function show() {
  let localVar = "我是區域變數";
  console.log(globalVar);   // 可以讀到全域變數
  console.log(localVar);    // 可以讀到自己的區域變數
}

show();
console.log(localVar);   // ReferenceError: localVar is not defined
```

- **全域變數**：在所有函式外面宣告，整個程式都讀得到。
- **區域變數**：在函式裡面宣告，只有那個函式裡面讀得到。

用 `let` 與 `const` 宣告的變數還有**區塊作用域**：在 `{ }` 裡面宣告的變數，出了那個大括號就看不到了。

```js
if (true) {
  let x = 10;
}
console.log(x);   // ReferenceError: x is not defined
```

**閉包**（closure）是函式搭配它所記住的變數，構成的「綁定」。內層函式可以讀寫外層函式的變數，即使外層函式已經執行完了也一樣：

```js
function makeCounter() {
  let count = 0;
  return function () {
    count++;
    return count;
  };
}

const counter = makeCounter();
console.log(counter());   // 1
console.log(counter());   // 2
console.log(counter());   // 3
```

`makeCounter()` 執行完之後，`count` 這個區域變數「理應消失」，但因為內層函式還在使用它，JavaScript 會把它保留下來，所以每呼叫一次 `counter()` 才會記得先前的次數。這就是閉包。

閉包的用途很廣：建立私有變數、做計數器、做快取。初學時只要先看懂這個例子，之後就會慢慢體會。

:::tip[💡 小技巧]
同一個外層函式每次執行，都會產生一組新的閉包。`const a = makeCounter(); const b = makeCounter();` 的 `a` 與 `b` 各自有自己的 `count`，互不影響。
:::

:::warning[⚠️ 常見錯誤]
在迴圈裡用 `var` 宣告計數變數並建立函式時，所有函式會共用同一個 `var`，結果全部指到最後的值。用 `let` 就不會有這個問題：每一輪的 `let` 都是新的綁定。
:::

:::example[📝 例題 1：讀懂作用域]
**題目**：下面程式會印出什麼？

```js
let x = "外層";
function test() {
  let x = "內層";
  console.log(x);
}
test();
console.log(x);
```

**步驟**：

1. 在函式 `test` 裡面呼叫 `console.log(x)`，會先找最近的區域變數 → 印出「內層」。
2. 函式結束後，呼叫外面的 `console.log(x)`，讀到全域的 `x` → 印出「外層」。
3. 函式裡的 `let x` 只存在於函式內，不會影響外面。

**解答**：依序印出「內層」與「外層」。
:::

:::example[📝 例題 2：用閉包建立計數器]
**題目**：寫一個 `makeCounter(start)` 函式，傳入起始值，回傳一個每次呼叫都會加 1 的函式。

**步驟**：

1. 在 `makeCounter` 裡宣告 `let n = start;`。
2. 回傳一個函式，內容是 `n++; return n;`。
3. 呼叫 `const c = makeCounter(10);`，再連續呼叫 `c()` 三次。

**解答**：

```js
function makeCounter(start) {
  let n = start;
  return function () {
    n++;
    return n;
  };
}
const c = makeCounter(10);
console.log(c());   // 11
console.log(c());   // 12
```
:::

:::quiz[🧠 小測 5-4]
**1. 在函式裡面用 `let` 宣告的變數，可以在函式外面使用嗎？**
- [x] 不行，只能在該函式內使用
- [ ] 可以，整個程式都讀得到
- [ ] 只有數字可以用

> 解析：let 與 const 有區塊作用域，出了宣告的區塊就讀不到。

**2. 一般來說，在函式外面宣告的變數叫什麼？**
- [x] 全域變數
- [ ] 區域變數
- [ ] 預設參數

> 解析：在所有函式外面宣告的變數是全域變數，到處都讀得到。

**3. 閉包能讓內層函式記住什麼？**
- [x] 外層函式的變數
- [ ] 電腦的螢幕大小
- [ ] 網站的網址

> 解析：閉包讓內層函式保有對外層變數的參照，即使外層早已執行完畢。

**4. `const a = makeCounter(); const b = makeCounter();` 的 `a` 與 `b` 的計數會互相影響嗎？**
- [x] 不會，各自有自己的 count
- [ ] 會，共用同一個 count
- [ ] 每次呼叫都會重新歸零

> 解析：每次呼叫 makeCounter 都會產生新的變數與新的閉包，彼此獨立。
:::

:::try[🧪 試試看]
在主控台輸入下面的程式，觀察 `console.log` 的結果，再把 `let x` 移到 `if` 外面，看看 `console.log(x)` 是否還能執行：

```js
if (true) {
  let x = 10;
  console.log(x);   // 10
}
```
:::

:::challenge[🔥 挑戰題]
寫一個函式 `createMultiplier(factor)`，回傳一個箭頭函式，把傳入的數字乘以 `factor`。例如 `const triple = createMultiplier(3); triple(7)` 要得到 `21`。提示：這是一個閉包。
:::

:::key[🔑 名詞卡]
**函式**：一段有名字、可以重複呼叫的程式。**函式宣告**：用 `function` 關鍵字定義，會被提升。**參數**：函式定義時接收的變數。**引數**：呼叫函式時傳入的值。**回傳值**：函式用 `return` 交回的結果。**函式運算式**：把函式存進變數。**箭頭函式**：`() => {}` 形式的簡寫。**回呼函式**：被當成參數傳給另一個函式的函式。**預設參數**：呼叫時沒給值就使用的預設值。**其餘參數**：`...args` 把多個參數收集成陣列。**展開運算子**：`...arr` 把陣列拆成一個個值。**作用域**：變數能被使用的範圍。**全域變數**：函式外宣告、到處可讀。**區域變數**：函式內宣告、只在那裡可讀。**閉包**：內層函式記住外層變數的機制。
:::

:::exam[🏆 大測：第 5 章]
**1. 函式要用哪個關鍵字把結果交回呼叫的地方？**
- [x] `return`
- [ ] `console.log`
- [ ] `yield`

> 解析：return 會回傳結果並結束函式的執行。

**2. 沒有 `return` 的函式，回傳值是什麼？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：沒有回傳值的函式，預設回傳 undefined。

**3. `const f = (a, b) => a * b;` 呼叫 `f(4, 5)` 的結果是什麼？**
- [x] `20`
- [ ] `9`
- [ ] `45`

> 解析：箭頭函式的算式是 a * b，4 × 5 = 20。

**4. 下列哪一種寫法「可以在定義之前呼叫」？**
- [x] 函式宣告 `function f() {}`
- [ ] 函式運算式 `const f = function () {};`
- [ ] 箭頭函式 `const f = () => {};`

> 解析：函式宣告會被提升到作用域最上面，所以可以先呼叫。

**5. `function greet(name = "訪客") { return name; }`，呼叫 `greet()` 得到什麼？**
- [x] `"訪客"`
- [ ] `undefined`
- [ ] `null`

> 解析：沒有傳入參數時會使用預設值。

**6. 其餘參數 `function sum(...nums)` 會把參數變成什麼型別？**
- [x] 陣列
- [ ] 字串
- [ ] 數字

> 解析：其餘參數會收集成一個陣列，可用 for...of 走訪。

**7. `Math.max(...[4, 9, 2])` 的結果是什麼？**
- [x] `9`
- [ ] `4`
- [ ] `NaN`

> 解析：展開運算子把陣列拆成 4, 9, 2 傳入 Math.max，得到 9。

**8. 在函式裡面用 `let` 宣告的變數，出了函式後會怎樣？**
- [x] 無法存取，會出現 ReferenceError
- [ ] 變成全域變數
- [ ] 自動變成 0

> 解析：區域變數只存在於函式的區塊內，外面讀不到。

**9. 閉包指的是什麼？**
- [x] 內層函式保有外層變數的參照
- [ ] 函式裡面的函式不能執行
- [ ] 把兩個字串相加

> 解析：閉包讓內層函式記住並使用外層函式的變數，即使外層已經結束。

**10. 下面程式印出什麼？**

```js
function make() {
  let n = 0;
  return () => ++n;
}
const f = make();
f();
console.log(f());
```
- [x] `2`
- [ ] `1`
- [ ] `0`

> 解析：第一次呼叫 f() 讓 n 變成 1（沒有印出），第二次呼叫後 n 變成 2 並回傳。

**11. 回呼函式（callback）是指什麼？**
- [x] 當成參數傳進別人的函式，之後被呼叫
- [ ] 函式裡面不能有變數
- [ ] 一定要用箭頭函式寫的函式

> 解析：回呼函式是被傳遞給其他函式、之後由對方呼叫的函式。

**12. 箭頭函式 `const add = (a, b) => { a + b; };` 的問題是什麼？**
- [x] 缺少 `return`，呼叫時得到 undefined
- [ ] 不能有兩個參數
- [ ] 參數不能是數字

> 解析：用大括號的箭頭函式不會自動回傳，必須寫 return。
:::
