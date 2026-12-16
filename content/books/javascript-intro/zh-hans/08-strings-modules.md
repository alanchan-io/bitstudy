---
title: '字符串、正则表达式与模块'
order: 8
level: 2
minutes: 22
summary: '学会字符串的常用方法与正则表达式入门，了解 import／export 模块，并用 try／catch 优雅地处理错误。'
---

:::note[📌 本章重点]
文字数据几乎在每个程序里都会出现。本章先学会字符串的常用方法，再认识能「比对文字模式」的正则表达式，接着把程序拆成文件（模块），最后学会用 `try`／`catch` 处理可能出错的情况。
:::

## 8-1 字符串的常用方法

字符串（string）是不可变的：所有字符串方法都不会改动原本的字符串，而是返回新的字符串。

```js
const text = "  Hello, JavaScript!  ";

console.log(text.length);            // 23（包含前后空格）
console.log(text.trim());            // "Hello, JavaScript!"（去掉前后空白）
console.log(text.trim().toUpperCase()); // "HELLO, JAVASCRIPT!"
console.log(text.trim().toLowerCase()); // "hello, javascript!"
```

以下是常用的字符串方法：

| 方法 | 作用 | 例子 |
| --- | --- | --- |
| `length` | 字符串长度 | `"abc".length` → 3 |
| `trim()` | 去掉前后空白 | `"  hi  ".trim()` → `"hi"` |
| `toUpperCase()` | 转大写 | `"hi".toUpperCase()` → `"HI"` |
| `toLowerCase()` | 转小写 | `"HI".toLowerCase()` → `"hi"` |
| `includes(s)` | 是否包含某段文字 | `"hello".includes("ell")` → true |
| `startsWith(s)`／`endsWith(s)` | 开头／结尾是不是某段文字 | `"hello".startsWith("he")` → true |
| `indexOf(s)` | 第一次出现的位置（找不到是 -1） | `"hello".indexOf("l")` → 2 |
| `slice(a, b)` | 取出一段文字 | `"hello".slice(1, 4)` → `"ell"` |
| `split(sep)` | 按分隔字符切成数组 | `"a,b".split(",")` → `["a", "b"]` |
| `replace(a, b)` | 替换第一个符合的 | `"a-a".replace("a", "b")` → `"b-a"` |
| `replaceAll(a, b)` | 替换全部 | `"a-a".replaceAll("a", "b")` → `"b-b"` |
| `repeat(n)` | 重复 n 次 | `"ha".repeat(3)` → `"hahaha"` |
| `padStart(n, s)` | 在前面补字符到长度 n | `"7".padStart(3, "0")` → `"007"` |

```js
const fruits = "苹果,香蕉,橘子";
const list = fruits.split(",");
console.log(list);            // ['苹果', '香蕉', '橘子']
console.log(list.join("、 ")); // 苹果、 香蕉、 橘子

const line = "用户: 小明";
console.log(line.startsWith("用户:"));   // true
console.log(line.replace("小明", "小华")); // 用户: 小华
```

也可以用索引读取字符：

```js
const word = "JavaScript";
console.log(word[0]);     // J
console.log(word.at(-1)); // t（最后一个字符）
```

:::tip[💡 小技巧]
处理用户输入时，先 `trim()` 再比较，可以避免因为多了空白而被误判为不相等。例如 `name.trim() === "小明"`。
:::

:::warning[⚠️ 常见错误]
字符串是不可变的：`str.toUpperCase();` 本身不会改变 `str`，要写成 `str = str.toUpperCase();` 或使用返回值。
:::

:::example[📝 例题 1：清理输入]
**题目**：用户输入 `"  小明  "`，请去掉空白、转成小写，存在变量后打印。

**步骤**：

1. 先用 `trim()` 去掉前后空白。
2. 再用 `toLowerCase()`。
3. 因为方法会返回新值，所以要存回变量。

**解答**：

```js
let name = "  小明  ";
name = name.trim().toLowerCase();
console.log(name);   // 小明
```
:::

:::example[📝 例题 2：切出日期]
**题目**：字符串 `"2026-12-16"` 以 `-` 分隔。请用 `split` 取出年、月、日三个部分。

**步骤**：

1. 用 `split("-")` 切成数组。
2. 用索引 0、1、2 取得各部分。
3. 打印结果。

**解答**：

```js
const date = "2026-12-16";
const [year, month, day] = date.split("-");
console.log(year, month, day);   // 2026 12 16
```
:::

:::quiz[🧠 小测 8-1]
**1. `"  hello  ".trim()` 的结果是什么？**
- [x] `"hello"`
- [ ] `"  hello"`
- [ ] `"hello  "`

> 解析：trim() 会去掉字符串开头与结尾的空白。

**2. `"a,b,c".split(",")` 的结果是什么？**
- [x] `["a", "b", "c"]`
- [ ] `"a b c"`
- [ ] `["a,b,c"]`

> 解析：split() 按指定的分隔字符切开，返回数组。

**3. `"hello".indexOf("z")` 的结果是什么？**
- [x] `-1`
- [ ] `0`
- [ ] `undefined`

> 解析：indexOf 找不到时返回 -1。

**4. `"7".padStart(3, "0")` 的结果是什么？**
- [x] `"007"`
- [ ] `"700"`
- [ ] `"0"`

> 解析：padStart 会在字符串前面补上指定字符，直到长度为 3。
:::

## 8-2 正则表达式入门

**正则表达式**（regular expression，简称 regex）是描述「文字模式」的语法，可以用来检查字符串是否符合某种格式，或找出、替换符合的片段。

用两个斜线包住模式：

```js
const pattern = /^[0-9]+$/;
console.log(pattern.test("12345"));   // true
console.log(pattern.test("12a45"));   // false
```

`/^[0-9]+$/` 的意思是：「整串字符串全都是数字，而且至少一个」。

常用的符号整理如下：

| 符号 | 意思 | 例子 |
| --- | --- | --- |
| `.` | 任何一个字符 | `a.c` 对应 abc、a1c |
| `\d` | 一个数字（0–9） | `\d\d` 对应 12 |
| `\w` | 字母、数字或下划线 | `\w+` 对应 hello |
| `\s` | 空白字符 | `a\sb` 对应 `a b` |
| `+` | 前一个项目出现 1 次以上 | `\d+` 对应 123 |
| `*` | 前一个项目出现 0 次以上 | `ab*` 对应 a、ab、abbb |
| `?` | 前一个项目出现 0 或 1 次 | `a?b` 对应 b、ab |
| `{3}`／`{2,4}` | 出现指定次数／范围 | `\d{4}` 对应 2026 |
| `^`／`$` | 字符串开头／结尾 | `^A` 表示以 A 开头 |
| `[abc]` | 括号内的任一个字符 | `[aeiou]` 对应元音 |
| `[^abc]` | 除了括号内以外的字符 | `[^0-9]` 表示非数字 |
| `\|` | 或者 | `cat\|dog` 对应 cat 或 dog |
| `i` 标志 | 不分大小写 | `/hello/i` |

几个实际的例子：

```js
// 检查是不是 4 位数的数字
console.log(/^\d{4}$/.test("2026"));   // true
console.log(/^\d{4}$/.test("26"));     // false

// 检查 email 的基本格式
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
console.log(emailPattern.test("mei@example.com"));   // true
console.log(emailPattern.test("mei@example"));       // false

// 替换所有数字
console.log("a1b2c3".replace(/\d/g, "#"));   // a#b#c#
```

`g` 标志表示「全局」，也就是找出全部符合的地方，而不只是第一处。`replace` 与 `replaceAll` 都可以搭配正则表达式使用；`match` 则可以取出符合的内容：

```js
const text = "电话：0912-345-678";
const numbers = text.match(/\d+/g);
console.log(numbers);   // ['0912', '345', '678']
```

:::tip[💡 小技巧]
正则表达式不用死记，可以先从「检查格式」开始用：数字 `/^\d+$/`、英数 `/^[A-Za-z0-9]+$/`、email `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`。也可以在浏览器控制台用 `pattern.test("字符串")` 马上测试。
:::

:::warning[⚠️ 常见错误]
正则表达式太宽松或太严格都很常见。例如用 `/^\d+$/` 判断电话号码会挡掉带 `-` 的写法。需求是「格式检查」而不是「完美的验证」时，先从简单、可读的模式开始。
:::

:::example[📝 例题 1：检查数字]
**题目**：判断 `"12a"` 与 `"1234"` 是否「全部都是数字」。

**步骤**：

1. 用 `^\d+$` 表示「整串都是数字，且至少一位」。
2. `"12a"` 含有 a → `false`。
3. `"1234"` 全部是数字 → `true`。

**解答**：

```js
const isDigits = /^\d+$/;
console.log(isDigits.test("12a"));    // false
console.log(isDigits.test("1234"));   // true
```
:::

:::example[📝 例题 2：把空白换成逗号]
**题目**：字符串 `"苹果 香蕉 橘子"` 以空白分隔，请把它改成以逗号分隔。

**步骤**：

1. 用正则表达式 `/\s+/` 对应「一个或多个空白」。
2. 用 `replace` 替换为 `","`。
3. 结果是 `"苹果,香蕉,橘子"`。

**解答**：

```js
const text = "苹果 香蕉 橘子";
console.log(text.replace(/\s+/g, ","));   // 苹果,香蕉,橘子
```
:::

:::quiz[🧠 小测 8-2]
**1. 正则表达式 `/^\d+$/` 表示什么？**
- [x] 整串字符串全部都是数字，至少一位
- [ ] 字符串中含有车牌的格式
- [ ] 以数字开头就好

> 解析：^ 是开头、$ 是结尾、\d+ 是至少一个数字，所以整串都要是数字。

**2. `/abc/.test("xabcy")` 的结果是什么？**
- [x] `true`
- [ ] `false`
- [ ] `"abc"`

> 解析：没有使用 ^ 与 $ 时，只要字符串中含有 abc 就符合。

**3. `"a1b2".replace(/\d/g, "#")` 的结果是什么？**
- [x] `"a#b#"`
- [ ] `"a#b2"`
- [ ] `"a1b2"`

> 解析：g 标志表示全局，所有数字都被换成 #。

**4. 哪一个符号代表「一个数字」？**
- [x] `\d`
- [ ] `\w`
- [ ] `\s`

> 解析：\d 表示数字 0–9；\w 是字母数字下划线，\s 是空白。
:::

## 8-3 模块：import 与 export

当程序越来越大，把所有程序都放在同一个文件里会很难维护。**模块**（module）让我们把程序拆成多个文件，用 `export` 把要分享的函数、变量「导出」，再用 `import` 把它们「导入」。

先建立一个文件 `math.js`：

```js
// math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14;
```

在另一个文件 `main.js` 使用它们：

```js
// main.js
import { add, PI } from "./math.js";

console.log(add(2, 3));   // 5
console.log(PI);          // 3.14
```

- 两个文件要放在同一个文件夹，路径 `./math.js` 要包含 `.js`。
- 也可以用 `import * as math from "./math.js"`，之后用 `math.add()`、`math.PI`。
- 想改名时用 `as`：`import { add as plus } from "./math.js"`。

**默认导出（default export）**：一个模块只能有一个默认导出。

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

在网页中使用模块时，`<script>` 要加上 `type="module"`。用 Node.js 运行时，文件名建议使用 `.mjs`，或在 `package.json` 加上 `"type": "module"`。

:::tip[💡 小技巧]
导入时一律写完整的相对路径（包含 `./` 与 `.js`），在浏览器与 Node.js 都能正常运行，不容易出错。
:::

:::warning[⚠️ 常见错误]
`export` 的函数要用 `import { 名称 }` 导入；`export default` 的则直接用任意名字 `import 名称`。两者混用时（`import greet, { add } from "./greet.js"`），默认导出的名字写在前面。
:::

:::example[📝 例题 1：导出一个函数]
**题目**：把 `double(n)` 从 `utils.js` 导出，并在 `main.js` 导入后调用 `double(5)`。

**步骤**：

1. 在 `utils.js` 写 `export function double(n) { return n * 2; }`。
2. 在 `main.js` 写 `import { double } from "./utils.js";`。
3. 调用并打印结果 10。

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

:::example[📝 例题 2：默认导出]
**题目**：把 `formatPrice(price)` 用 default export 导出，并在另一个文件使用。

**步骤**：

1. `export default function formatPrice(price) { return `$${price}`; }`。
2. 导入时不需要大括号：`import formatPrice from "./format.js";`。
3. 调用并看看结果。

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

:::quiz[🧠 小测 8-3]
**1. 要把函数导出让别的文件使用，要用哪个关键字？**
- [x] `export`
- [ ] `import`
- [ ] `share`

> 解析：export 用来导出；import 是用在导入的那一端。

**2. 导入 `export function add()` 时，正确的写法是？**
- [x] `import { add } from "./math.js";`
- [ ] `import add from "./math.js";`
- [ ] `include add from "./math.js";`

> 解析：具名导出要用大括号导入。

**3. 关于 default export，下列叙述哪一项正确？**
- [x] 一个模块只能有一个 default export
- [ ] 一个模块可以有很多 default export
- [ ] default export 不需要 export 关键字

> 解析：默认导出只能有一个，导入时不加大括号。

**4. 在 HTML 中使用 import／export 的代码，`<script>` 标签要加什么？**
- [x] `type="module"`
- [ ] `type="text/javascript"`
- [ ] `async`

> 解析：要使用模块语法，script 标签必须加上 type="module"。
:::

## 8-4 错误处理：try／catch

有些错误是「可能发生」的，例如用户输入了不是 JSON 的字符串、网络中断。与其让程序整个停掉，可以事先准备好应对方式：**try／catch**。

```js
try {
  const data = JSON.parse("{ 不是 JSON }");
  console.log(data);
} catch (error) {
  console.log("解析失败：", error.message);
}
```

- `try { }` 里放「可能会出错」的程序。
- 一旦出错，程序会立刻跳到 `catch (error) { }`，`error` 是错误对象。
- `error.name` 是错误类型（例如 `SyntaxError`），`error.message` 是错误信息。

我们也可以自己抛出错误：`throw new Error("信息")`。

```js
function divide(a, b) {
  if (b === 0) {
    throw new Error("除数不可以是 0");
  }
  return a / b;
}

try {
  console.log(divide(10, 2));   // 5
  console.log(divide(10, 0));   // 这行会抛出错误，跳到 catch
} catch (error) {
  console.log(error.message);   // 除数不可以是 0
}
```

`finally` 区块不管有没有出错都会执行，常用来做「清理」的工作（关闭文件、隐藏加载中图标）：

```js
try {
  console.log("开始");
} catch (error) {
  console.log("出错");
} finally {
  console.log("一定会执行");
}
```

:::tip[💡 小技巧]
`catch (error)` 里不要什么都不做（空的 catch 会把错误藏起来），至少用 `console.log(error.message)` 或显示提示信息给用户。
:::

:::warning[⚠️ 常见错误]
`throw new Error("x")` 抛出的错误如果没有被 `try` 包住，会让整个程序停止。不是所有错误都该用 try 包：程序逻辑的错误应该修正，只有「外部数据」或「预期可能失败的操作」才适合。
:::

:::example[📝 例题 1：安全的 JSON 解析]
**题目**：写一个 `safeParse(text)` 函数，可以解析 JSON；若失败就返回 `null`。

**步骤**：

1. 用 `try` 包住 `JSON.parse(text)`。
2. 成功就 `return` 解析结果。
3. `catch` 里 `return null`。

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

:::example[📝 例题 2：检查错误信息]
**题目**：`JSON.parse("{oops}")` 会抛出什么错误？请用 `try／catch` 打印错误类型与信息。

**步骤**：

1. 用 `try` 执行 `JSON.parse("{oops}")`。
2. 在 `catch (error)` 里打印 `error.name` 与 `error.message`。
3. 错误类型是 `SyntaxError`。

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

:::quiz[🧠 小测 8-4]
**1. try／catch 的用途是什么？**
- [x] 捕捉可能发生的错误，避免程序整个停止
- [ ] 加快程序的速度
- [ ] 把函数变成箭头函数

> 解析：try 里出错时会跳到 catch，让程序可以妥善处理。

**2. 在 `catch (error)` 里，错误信息在错误对象的哪个属性？**
- [x] `error.message`
- [ ] `error.text`
- [ ] `error.info`

> 解析：错误对象有 name 与 message 等属性，信息在 message。

**3. `throw new Error("除数不可以是 0");` 的作用是什么？**
- [x] 主动抛出错误
- [ ] 打印警告信息后继续执行
- [ ] 把变量设为 0

> 解析：throw 会中断目前的执行，把错误交给上面的 catch 处理。

**4. 哪一个区块不管有没有出错都会执行？**
- [x] `finally`
- [ ] `else`
- [ ] `default`

> 解析：finally 会在有没有异常发生的情况下都执行。
:::

:::try[🧪 试试看]
在控制台输入下面的程序，观察输出的错误类型与信息，再把 `"oops"` 改成合法的 JSON `'{"ok":true}'` 看看结果：

```js
try {
  const data = JSON.parse("oops");
  console.log(data);
} catch (error) {
  console.log("错误类型：", error.name);
  console.log("错误信息：", error.message);
}
```
:::

:::challenge[🔥 挑战题]
建立一个 `utils.js`（用 `export` 导出两个函数：`toUpper(text)` 与 `countWords(text)`），在 `main.js` 导入并输出 `toUpper("hello")` 与 `countWords("I love JavaScript")` 的结果。（也可以在单一文件中先写出这两个函数并调用。）
:::

:::key[🔑 名词卡]
**字符串方法**：`trim()`、`toUpperCase()`、`split()`、`slice()`、`replace()`、`includes()` 等处理文字的方法。**不可变**：字符串方法不会改原本字符串，而是返回新字符串。**正则表达式**：描述文字模式的语法，用 `/.../ ` 表示。**标志 `g`**：全局比对（找全部符合）。**`test()`**：检查字符串是否符合样式。**模块**：把程序拆成多个文件的机制。**export／import**：导出／导入模块内容。**default export**：每个模块只能有一个的默认导出。**try／catch**：捕捉错误并处理的语法。**throw**：主动抛出错误。**Error 对象**：带有 `name` 与 `message` 的错误信息。**finally**：不论是否出错都会执行的区块。
:::

:::exam[🏆 大测：第 8 章]
**1. `"  hi  ".trim()` 的结果是什么？**
- [x] `"hi"`
- [ ] `"  hi"`
- [ ] `"hi  "`

> 解析：trim() 去掉前后空白。

**2. `"hello".toUpperCase()` 的结果是什么？**
- [x] `"HELLO"`
- [ ] `"hello"`
- [ ] `"Hello"`

> 解析：toUpperCase() 把字符串转成大写。

**3. `"a-b-c".split("-")` 的结果是什么？**
- [x] `["a", "b", "c"]`
- [ ] `"abc"`
- [ ] `["a-b-c"]`

> 解析：split() 按分隔字符切开，返回数组。

**4. `"hello".slice(1, 3)` 的结果是什么？**
- [x] `"el"`
- [ ] `"ell"`
- [ ] `"he"`

> 解析：slice(1, 3) 取索引 1 到 2（不含 3），即 "el"。

**5. 正则表达式中的 `\d` 代表什么？**
- [x] 一个数字
- [ ] 一个空白
- [ ] 一个字母

> 解析：\d 表示 0 到 9 的数字。

**6. 正则表达式中的 `+` 是什么意思？**
- [x] 前一个项目出现一次或以上
- [ ] 一定要出现刚好一次
- [ ] 加法的意思

> 解析：+ 是量词，表示前一个项目重复 1 次以上。

**7. `/^\w+$/` 可以用来检查什么？**
- [x] 整串字符串只有字母、数字或下划线
- [ ] 字符串只有空格
- [ ] 字符串是空白的

> 解析：\w 是字母、数字与下划线，^ 与 $ 表示整串。

**8. 要导出一个函数，写法是什么？**
- [x] `export function add(a, b) { return a + b; }`
- [ ] `import function add(a, b) {}`
- [ ] `function export add(a, b) {}`

> 解析：export 放在声明前面即可导出。

**9. `import { PI } from "./math.js";` 中，大括号表示什么？**
- [x] 导入具名导出的成员
- [ ] 导入默认导出
- [ ] 导入整个文件

> 解析：大括号用于具名导出；default export 导入时不加大括号。

**10. 在 try／catch 中，错误信息存在哪里？**
- [x] `error.message`
- [ ] `error.value`
- [ ] `error.result`

> 解析：catch 收到的错误对象，信息在 message 属性。

**11. `finally` 区块什么时候执行？**
- [x] 不管有没有发生错误都会执行
- [ ] 只有出错时才执行
- [ ] 只有成功时才执行

> 解析：finally 一定会执行，常用在清理工作。

**12. 下列哪一行会主动抛出错误？**
- [x] `throw new Error("不可以为 0");`
- [ ] `catch new Error("不可以为 0");`
- [ ] `error("不可以为 0");`

> 解析：throw 搭配 new Error 可以主动创建并抛出错误。
:::
