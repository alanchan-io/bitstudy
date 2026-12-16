---
title: '值、类型与变量'
order: 2
level: 2
minutes: 22
summary: '认识 JavaScript 的基本类型（数字、字符串、布尔值、undefined、null），用 let 与 const 声明变量，并学会模板字符串与类型转换。'
---

:::note[📌 本章重点]
程序的工作就是「处理数据」。本章介绍 JavaScript 最常用的数据类型，学会用 `let` 与 `const` 把数据放进**变量**，再用模板字符串组合文字，最后学习把一种类型转换成另一种。
:::

## 2-1 值与类型：数字、字符串与布尔值

在 JavaScript 里，每一个数据都有一个**类型**（type）。类型告诉我们这个值的「性质」：它能不能做算术、能不能拼接、是真是假。最常用的类型有这几种：

| 类型 | 说明 | 例子 |
| --- | --- | --- |
| **number**（数字） | 整数与小数都算数字 | `42`、`3.14`、`-7` |
| **string**（字符串） | 文字，放在引号中 | `"你好"`、`'hello'` |
| **boolean**（布尔值） | 只有两种：真或假 | `true`、`false` |
| **undefined** | 「还没有值」 | `undefined` |
| **null** | 「刻意设成没有值」 | `null` |
| **object** | 对象、数组等复合数据（第 6、7 章） | `{ name: "小明" }` |

JavaScript 的数字不分「整数类型」与「小数类型」，两者都是 `number`：

```js
console.log(42);      // 42
console.log(3.14);    // 3.14
console.log(1 + 2);   // 3
console.log(10 / 4);  // 2.5
```

数字有两个特殊值：`Infinity`（无限大，例如除以 0）与 `NaN`（Not a Number，表示「不是数字」的数字）：

```js
console.log(1 / 0);       // Infinity
console.log("abc" * 2);   // NaN（字符串不能乘数字）
```

`NaN` 有一个特性：它和任何值（包括自己）都不相等，所以要用 `Number.isNaN()` 判断：

```js
console.log(NaN === NaN);          // false
console.log(Number.isNaN(NaN));    // true
```

布尔值 `true` 与 `false` 通常来自比较，例如 `10 > 3` 的结果是 `true`（第 3 章会详细说明）。

`undefined` 与 `null` 都表示「没有值」，但意思不同：`undefined` 是「系统还没有给它值」（例如声明了变量但没有赋值），`null` 是「我们刻意指定它没有值」。初学时只要记得：**看到 `undefined`，通常是忘了给值；看到 `null`，通常是有人故意设的。**

类型可以用 `typeof` 检查：

```js
console.log(typeof 42);         // number
console.log(typeof "你好");     // string
console.log(typeof true);       // boolean
console.log(typeof undefined);  // undefined
```

:::tip[💡 小技巧]
`typeof` 的结果是一个字符串（例如 `"number"`），所以要比较时两边都要加引号：`typeof 42 === "number"`。
:::

:::warning[⚠️ 常见错误]
`typeof null` 会返回 `"object"`，这是 JavaScript 早期留下来的特殊现象，并不是你写错。判断 `null` 时要用 `value === null`。
:::

:::example[📝 例题 1：判断类型]
**题目**：下列四个值的类型分别是什么？（用 `typeof` 看）

```js
99
"99"
true
undefined
```

**步骤**：

1. `99` 没有引号 → 数字，`number`。
2. `"99"` 有引号 → 文字，`string`。
3. `true` → 布尔值，`boolean`。
4. `undefined` → 类型就是 `undefined`。

**解答**：`number`、`string`、`boolean`、`undefined`。
:::

:::example[📝 例题 2：数字与字符串的差别]
**题目**：哪一行会算出 `3`？哪一行会把两个值接在一起？

```js
console.log(1 + 2);
console.log("1" + 2);
```

**步骤**：

1. `1 + 2` 两边都是数字 → 做加法 → `3`。
2. `"1" + 2` 左边是字符串 → `+` 变成「拼接」→ `"12"`。
3. 规则：`+` 只要有一边是字符串，就会把两边接成字符串。

**解答**：`1 + 2` 得到 `3`；`"1" + 2` 得到 `12`。
:::

:::quiz[🧠 小测 2-1]
**1. `"42"` 的类型是什么？**
- [x] string
- [ ] number
- [ ] boolean

> 解析：加了引号就是文字，`typeof "42"` 是 `"string"`。

**2. 在 JavaScript 中，`10 / 4` 的结果是什么？**
- [x] `2.5`
- [ ] `2`（只取整数）
- [ ] 会出现错误

> 解析：JavaScript 的数字包含小数，10 / 4 会得到 2.5。

**3. 下列哪一个值代表「刻意设定为没有值」？**
- [x] `null`
- [ ] `true`
- [ ] `0`

> 解析：null 是刻意设定的「没有值」；undefined 则是系统还没有给值。

**4. `typeof "hello"` 的结果是什么？**
- [x] `"string"`
- [ ] `"hello"`
- [ ] `"text"`

> 解析：`typeof` 返回类型名称。字符串的类型名称是 `"string"`。
:::

## 2-2 变量：用 let 与 const 把数据存起来

每次都用 `console.log(42)` 打印数字很不方便，也没办法把值留下来重复使用。**变量**（variable）就是有名字的存储位置，可以把值存起来，之后用名字取用。

```js
let score = 90;
console.log(score);   // 90
score = 95;           // 重新赋值
console.log(score);   // 95
```

这一行 `let score = 90;` 做了三件事：

1. 用 `let` 声明一个变量，名字叫 `score`。
2. `=` 是**赋值运算符**（把右边的值存进左边）。
3. 把数字 `90` 存进 `score`。

JavaScript 有两种常用的声明方式：

| 关键字 | 可以重新赋值吗？ | 何时使用 |
| --- | --- | --- |
| `const` | 不可以 | **默认用它**，值不会变 |
| `let` | 可以 | 需要重新赋值时 |
| `var` | 可以 | 旧写法，新代码避免使用 |

```js
const appName = "位元书房";
console.log(appName);   // 位元书房

let count = 0;
count = count + 1;      // 现在是 1
console.log(count);     // 1
```

如果对 `const` 重新赋值，会出现 `TypeError: Assignment to constant variable.`：

```js
const pi = 3.14;
pi = 3.14159;   // TypeError: Assignment to constant variable.
```

**命名规则**：变量名称由英文字母、数字、下划线 `_`、美元符号 `$` 组成，不能以数字开头，也不可以使用保留字（例如 `let`、`const`、`if`）。JavaScript 区分大小写：`score` 和 `Score` 是两个不同的变量。习惯上变量使用 **camelCase**（小写开头，后面每个单词首字母大写），例如 `totalPrice`、`userName`。

```js
let userName = "小明";
let totalPrice = 120;
console.log(userName, totalPrice);   // 小明 120
```

变量声明了却没有赋值，它的值是 `undefined`：

```js
let message;
console.log(message);   // undefined
message = "找到了";
console.log(message);   // 找到了
```

:::tip[💡 小技巧]
不知道该用 `const` 还是 `let` 时，先写 `const`。等发现真的需要更改值的时候，再改成 `let`。这样可以避免不小心改掉不该改的数据。
:::

:::warning[⚠️ 常见错误]
变量名称开头不能是数字：`let 1stPlace = "小明";` 会出现语法错误。改写成 `let firstPlace = "小明";` 即可使用。
:::

:::example[📝 例题 1：声明与修改]
**题目**：声明一个变量存「钱包金额 500 元」，花掉 120 元后更新它，并打印出剩下多少钱。

**步骤**：

1. 金额会变动 → 用 `let` 声明：`let money = 500;`。
2. 花掉 120 元 → `money = money - 120;`（变成 380）。
3. 用 `console.log(money);` 打印。

**解答**：

```js
let money = 500;
money = money - 120;
console.log(money);   // 380
```
:::

:::example[📝 例题 2：找出错误]
**题目**：下面的程序错在哪里？

```js
const total = 100;
total = 200;
console.log(total);
```

**步骤**：

1. 第一行用 `const` 声明。
2. 第二行重新赋值 `total` 的值。
3. `const` 声明的值不能重新赋值，会出现 `TypeError`。

**解答**：如果值需要修改，应改用 `let`；若值不会变，就删掉第二行。
:::

:::quiz[🧠 小测 2-2]
**1. 哪个关键字声明的变量不能重新赋值？**
- [x] `const`
- [ ] `let`
- [ ] `var`

> 解析：const 的英文是 constant（常数），声明后不能再赋值新值。

**2. 哪一行是合法的变量名称？**
- [x] `let totalScore = 0;`
- [ ] `let 2ndScore = 0;`
- [ ] `let my-score = 0;`

> 解析：变量名称不能以数字开头，也不能有连字符；`totalScore` 符合 camelCase 规则。

**3. 执行 `let x; console.log(x);` 会显示什么？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：已经声明但还没有赋值的变量，值是 undefined。

**4. 对 `const` 重新赋值会发生什么？**
- [x] 出现 `TypeError`
- [ ] 值被改成新的
- [ ] 程序直接跳过那一行

> 解析：const 声明的变量不能重新赋值，运行时会抛出 TypeError。
:::

## 2-3 模板字符串：把文字和变量组合起来

常常需要把数据放进句子里，例如「小明，你考了 90 分」。JavaScript 有两种写法。

**第一种：用 `+` 拼接字符串**

```js
const name = "小明";
const score = 90;
console.log(name + " 考了 " + score + " 分");
// 小明 考了 90 分
```

用 `+` 拼接时很容易漏掉空格，而且引号开开关关，句子一长就很难读。

**第二种：模板字符串（template literal）**

用**反引号** `` ` ``（在键盘左上角、数字 1 的左边）把整个句子包起来，变量放在 `${}` 里面：

```js
const name = "小明";
const score = 90;
console.log(`${name} 考了 ${score} 分`);
// 小明 考了 90 分
```

这样不但可以放变量，也可以放算式：

```js
const price = 60;
const amount = 3;
console.log(`总共 ${price * amount} 元`);
// 总共 180 元
```

模板字符串还有两个好处：

1. **可以跨行**：直接按 Enter 换行，不用加 `\n`。
2. **引号不必转义**：句子里有单引号或双引号都不用特别处理。

```js
console.log(`第一行
第二行`);
```

:::tip[💡 小技巧]
反引号和单引号在键盘上是不同按键：台湾常用键盘的反引号在 `Esc` 下方、数字 1 的左边。若打不出来，可以改用 `+` 拼接。
:::

:::warning[⚠️ 常见错误]
模板字符串的 `${}` 里没加引号的才是变量；如果写成 `${"name"}`，打印出来会是文字 `name` 而不是变量的值。
:::

:::example[📝 例题 1：问候语]
**题目**：用模板字符串输出「早安，小华！欢迎来到 JavaScript 课堂。」

**步骤**：

1. 用反引号包住整句话。
2. 把要用到的名字放进 `${}`。
3. 其他文字照原样写。

**解答**：

```js
const name = "小华";
console.log(`早安，${name}！欢迎来到 JavaScript 课堂。`);
```
:::

:::example[📝 例题 2：计算总价]
**题目**：一本笔记本 45 元，小明买了 4 本。请用模板字符串打印「4 本笔记本共 180 元」。

**步骤**：

1. 把单价与数量存成变量：`const price = 45; const count = 4;`。
2. 总价用算式 `${price * count}`。
3. 其他文字照原样写（注意单位与逗号）。

**解答**：

```js
const price = 45;
const count = 4;
console.log(`${count} 本笔记本共 ${price * count} 元`);
// 4 本笔记本共 180 元
```
:::

:::quiz[🧠 小测 2-3]
**1. 模板字符串要用哪一种符号把整段文字包起来？**
- [x] 反引号 `` ` ``
- [ ] 大括号 `{}`
- [ ] 中括号 `[]`

> 解析：模板字符串使用反引号包住整段文字。

**2. 下列哪一行可以正确打印出「你好，小明」？**
- [x] `` console.log(`你好，${name}`); ``
- [ ] `console.log("你好，{name}");`
- [ ] `` console.log("你好，$(name)"); ``

> 解析：模板字符串要用反引号加上 ${} 才是变量插值。

**3. `const a = 3; console.log(\`${a + 2}\`);` 的输出是什么？**
- [x] `5`
- [ ] `a + 2`
- [ ] `${a + 2}`

> 解析：${} 里面可以放算式，会先计算 3 + 2 再放进句子。

**4. 关于模板字符串，下列叙述何者正确？**
- [x] 可以直接跨行书写
- [ ] 只能用在数字
- [ ] 不能放变量

> 解析：模板字符串可以使用换行，也能插入变量与算式。
:::

## 2-4 类型转换

有时候数据的类型不符合需求，例如用户从输入框拿到的常常是字符串 `"20"`，但我们想拿它来做加法。这时需要**类型转换**。

**转成数字**：`Number()`、`parseInt()`、`parseFloat()`

```js
console.log(Number("42"));       // 42
console.log(Number("3.14"));     // 3.14
console.log(Number("abc"));      // NaN（无法转换）
console.log(parseInt("42px"));   // 42（取开头的整数）
console.log(parseFloat("3.5kg")); // 3.5
```

**转成字符串**：`String()` 或模板字符串

```js
console.log(String(42));      // "42"
console.log(`${42}`);         // "42"
```

**转成布尔值**：`Boolean()`

```js
console.log(Boolean(1));        // true
console.log(Boolean(0));        // false
console.log(Boolean(""));       // false（空字符串）
console.log(Boolean("hello"));  // true
```

**自动转换（隐式转换）**：JavaScript 有些时候会自己转类型，这常常是错误的来源：

```js
console.log("5" + 2);     // "52"（字符串拼接）
console.log("5" - 2);     // 3（减号会把字符串转成数字）
console.log("5" == 5);    // true（== 会做类型转换，不建议使用）
console.log("5" === 5);   // false（=== 比较类型与值，建议使用）
```

`===`（三个等号）称为**严格相等**，比较时不会自动转类型。几乎所有场合都应该用 `===`，不要用 `==`。

:::tip[💡 小技巧]
不确定一个值是数字还是字符串时，可以用 `typeof` 检查；`Number("abc")` 会得到 `NaN`，可用 `Number.isNaN()` 判断转换是否成功。
:::

:::warning[⚠️ 常见错误]
`+"5"` 也可以把字符串转成数字，但可读性差；请用 `Number("5")`。另外 `parseInt("08:30")` 会得到 `8`（读到冒号就停），若要解析时间请先切开字符串（第 8 章）。
:::

:::example[📝 例题 1：加总输入的数字]
**题目**：用户输入的两个值是字符串 `"12"` 与 `"8"`。请算出它们的总和并打印。

**步骤**：

1. 字符串直接相加会变成 `"128"`，不是总和。
2. 先用 `Number()` 把两个字符串转成数字。
3. 再相加并打印。

**解答**：

```js
const a = Number("12");
const b = Number("8");
console.log(a + b);   // 20
```
:::

:::example[📝 例题 2：判断是不是有效数字]
**题目**：请用程序判断 `"abc"` 转成数字后，是不是有效的数字。

**步骤**：

1. 用 `Number("abc")` 得到 `NaN`。
2. `NaN` 不能直接用 `===` 比较。
3. 用 `Number.isNaN()` 判断，得到 `true`（表示转换失败）。

**解答**：

```js
const value = Number("abc");
console.log(Number.isNaN(value));   // true
```
:::

:::quiz[🧠 小测 2-4]
**1. `Number("12")` 的结果是什么？**
- [x] 数字 `12`
- [ ] 字符串 `"12"`
- [ ] `NaN`

> 解析：Number() 会把看起来像数字的字符串转成 number 类型。

**2. `"5" + 2` 的结果是什么？**
- [x] `"52"`
- [ ] `7`
- [ ] `NaN`

> 解析：+ 只要有一边是字符串，就会把两边拼接成字符串。

**3. 哪一种写法比较「严格」，不会自动转类型？**
- [x] `===`
- [ ] `==`
- [ ] `=`

> 解析：=== 会同时比较值与类型，不会做类型转换。

**4. `parseInt("42px")` 的结果是什么？**
- [x] `42`
- [ ] `NaN`
- [ ] `"42px"`

> 解析：parseInt 会从字符串开头读出整数，遇到非数字就停下来，所以得到 42。
:::

:::try[🧪 试试看]
在控制台依序输入下面几行，观察每个值的 `typeof` 与输出：

1. `typeof 42`
2. `typeof "42"`
3. `Number("42") + 1`
4. `"42" + 1`
:::

:::challenge[🔥 挑战题]
写一个小计算器：声明 `const price = 80;` 与 `const count = 3;`，用模板字符串打印「3 个单价 80 元的商品，总共 240 元」。再试着把 `count` 改成字符串 `"3"`，观察总价会变成什么，并说明原因。
:::

:::key[🔑 名词卡]
**类型**：值的种类，例如 number、string、boolean。**number**：数字，包含整数与小数。**string**：文字，写在引号中。**boolean**：真或假，`true` 或 `false`。**undefined**：已声明但还没有值。**null**：刻意设定的「没有值」。**NaN**：代表「不是数字」的特殊数字，用 `Number.isNaN()` 判断。**typeof**：取得值的类型名称。**变量**：有名字的存储位置。**let**：可重新赋值的变量声明。**const**：不能重新赋值的变量声明。**赋值运算符 `=`**：把右边的值存进左边的变量。**模板字符串**：用反引号包住、可用 `${}` 插入变量的文字。**类型转换**：把值从一种类型变成另一种，例如 `Number()`、`String()`、`Boolean()`。**严格相等 `===`**：同时比较值与类型的比较运算符。
:::

:::exam[🏆 大测：第 2 章]
**1. `typeof "hello"` 的结果是什么？**
- [x] `"string"`
- [ ] `"hello"`
- [ ] `"word"`

> 解析：typeof 返回类型名称，字符串的类型是 "string"。

**2. 下列哪一个是 boolean 类型的值？**
- [x] `true`
- [ ] `"true"`
- [ ] `1`

> 解析：true 与 false 没有引号，才是布尔值；加了引号就变成字符串。

**3. 哪一种变量声明可以重新赋值？**
- [x] `let`
- [ ] `const`
- [ ] 以上都不行

> 解析：let 声明的变量可以重新赋值，const 不行。

**4. `let n; console.log(n);` 打印什么？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：声明但没有赋值的变量，会是 undefined。

**5. 声明变量时，下列哪一个名称是合法的？**
- [x] `userName`
- [ ] `user-name`
- [ ] `1user`

> 解析：变量名称不能有连字符，也不能以数字开头。

**6. `` const x = 5; console.log(`x 是 ${x}`); `` 的输出是什么？**
- [x] `x 是 5`
- [ ] `x 是 ${x}`
- [ ] `x 是 x`

> 解析：${x} 会被变量的值取代，所以输出「x 是 5」。

**7. `"3" + 4` 的结果是什么？**
- [x] `"34"`
- [ ] `7`
- [ ] `NaN`

> 解析：+ 有一边是字符串就会拼接，得到 "34"。

**8. `Number("abc")` 的结果是什么？**
- [x] `NaN`
- [ ] `0`
- [ ] `"abc"`

> 解析：无法转成数字时，Number() 返回 NaN。

**9. 要判断一个值是不是 `NaN`，应用哪一个方法？**
- [x] `Number.isNaN(value)`
- [ ] `value === NaN`
- [ ] `typeof value === "NaN"`

> 解析：NaN 和任何值都不相等（包括自己），要用 Number.isNaN() 判断。

**10. `"5" === 5` 的结果是什么？**
- [x] `false`
- [ ] `true`
- [ ] 出现错误

> 解析：=== 会比较类型，字符串与数字类型不同，所以是 false。

**11. 哪个关键字可以声明「不会改变的常数」？**
- [x] `const`
- [ ] `let`
- [ ] `var`

> 解析：const 声明后不能重新赋值。

**12. `parseInt("42px")` 的结果是什么？**
- [x] `42`
- [ ] `NaN`
- [ ] `"42"`

> 解析：parseInt 从开头读出整数，遇到非数字字符就停止。
:::
