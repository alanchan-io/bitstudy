---
title: '函数：把程序打包起来'
order: 5
level: 2
minutes: 24
summary: '学会用函数声明、函数表达式与箭头函数包装可重复使用的程序，理解参数、返回值、作用域与闭包的基本概念。'
---

:::note[📌 本章重点]
当同一段程序需要用好几次，或想把大问题拆成小步骤时，**函数**就是最好的工具。本章学会三种写函数的方式、参数的进阶用法，以及作用域与闭包这两个重要的观念。
:::

## 5-1 函数声明：定义与调用

函数（function）是一段「有名字的程序」，可以把输入（**参数**）交进去，得到输出（**返回值**）。

```js
function greet(name) {
  return "你好，" + name + "！";
}

console.log(greet("小明"));   // 你好，小明！
console.log(greet("小华"));   // 你好，小华！
```

拆开来看：

- `function` 是关键字，表示「我要定义一个函数」。
- `greet` 是函数的名字。
- `(name)` 是**参数**（parameter），代表调用时要传进来的数据。
- `return` 会把结果交回去，并结束函数的执行。
- `greet("小明")` 是**调用**函数，把 `"小明"` 传进去。

**没有 `return` 的函数**会返回 `undefined`：

```js
function sayHi(name) {
  console.log("你好，" + name);
}
const result = sayHi("小明");   // 打印「你好，小明」
console.log(result);            // undefined
```

所以「在函数里打印」和「返回值」是两件不同的事：前者只是显示，后者让结果还能被后面的程序使用。

**函数可以有多个参数**：

```js
function add(a, b) {
  return a + b;
}
console.log(add(3, 5));   // 8
```

函数声明有一个方便的特性：**在定义之前就可以调用**（因为 JavaScript 在执行前会先把函数声明「提升」到最上面）：

```js
console.log(add(3, 5));   // 8

function add(a, b) {
  return a + b;
}
```

:::tip[💡 小技巧]
函数名称用动词开头（例如 `calculateTotal`、`formatName`、`isValid`），读起来就像一句话，代码更容易懂。
:::

:::warning[⚠️ 常见错误]
忘了 `return` 就拿不到结果：`function add(a, b) { a + b; }` 会返回 `undefined`。要把结果「交出去」，一定要写 `return`。
:::

:::example[📝 例题 1：打招呼的函数]
**题目**：写一个函数 `sayHello`，传入名字后返回「哈啰，<名字>」。并用两个名字调用它。

**步骤**：

1. 用 `function sayHello(name)` 定义函数。
2. 用模板字符串组合字符串并 `return`。
3. 调用 `sayHello("小明")` 与 `sayHello("小华")`。

**解答**：

```js
function sayHello(name) {
  return `哈啰，${name}`;
}
console.log(sayHello("小明"));   // 哈啰，小明
console.log(sayHello("小华"));   // 哈啰，小华
```
:::

:::example[📝 例题 2：计算圆面积]
**题目**：写一个函数 `circleArea(r)` 返回半径为 `r` 的圆面积（π 取 3.14），并算出半径 5 的面积。

**步骤**：

1. 定义函数，参数是半径 `r`。
2. 返回 `3.14 * r * r`。
3. 调用 `circleArea(5)`。

**解答**：

```js
function circleArea(r) {
  return 3.14 * r * r;
}
console.log(circleArea(5));   // 78.5
```
:::

:::quiz[🧠 小测 5-1]
**1. 函数中用哪一个关键字把结果交回去？**
- [x] `return`
- [ ] `give`
- [ ] `console.log`

> 解析：return 会把值交回调用的地方，并结束函数。

**2. 没有写 `return` 的函数，返回值是什么？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：函数没有 return 时，默认返回 undefined。

**3. `function add(a, b) { return a + b; }` 调用 `add(2, 3)` 的结果是什么？**
- [x] `5`
- [ ] `23`
- [ ] `undefined`

> 解析：2 + 3 = 5，两个参数都是数字。

**4. 关于函数声明，下列叙述何者正确？**
- [x] 可以在定义之前就调用它
- [ ] 一定要在定义之后才能调用
- [ ] 函数不能有参数

> 解析：函数声明会被提升，所以在定义前调用也可以。
:::

## 5-2 函数表达式与箭头函数

除了 `function greet() {}` 之外，JavaScript 还有另外两种写法。

**函数表达式**：把函数当成值存进变量。

```js
const greet = function (name) {
  return "你好，" + name;
};
console.log(greet("小明"));
```

**箭头函数（arrow function）**：ES6 之后最常用的简写。

```js
const greet = (name) => {
  return "你好，" + name;
};
```

如果函数只有 `return` 一个语句，可以再省略大括号与 `return`：

```js
const add = (a, b) => a + b;
console.log(add(3, 4));   // 7
```

只有一个参数时，小括号也可以省略：

```js
const double = n => n * 2;
console.log(double(7));   // 14
```

| 写法 | 例子 | 特性 |
| --- | --- | --- |
| 函数声明 | `function add(a, b) { return a + b; }` | 会被提升，可先调用 |
| 函数表达式 | `const add = function (a, b) { return a + b; };` | 存进变量后才能调用 |
| 箭头函数 | `const add = (a, b) => a + b;` | 最简短，常用在回调 |

**函数可以当成值传给另一个函数**，这种被传进去的函数称为**回调函数**（callback）：

```js
function doTwice(action) {
  action();
  action();
}

doTwice(() => console.log("哈啰"));
// 哈啰
// 哈啰
```

这个特性在数组方法（第 6 章）与事件处理（第 9 章）到处都会用到：

```js
const numbers = [1, 2, 3];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6]
```

:::tip[💡 小技巧]
箭头函数只有一行算式时不用写 `{}` 与 `return`；但若你要返回一个对象，记得用括号包起来：`const make = () => ({ a: 1 });`。
:::

:::warning[⚠️ 常见错误]
箭头函数不会有自己专属的 `this`（第 7 章会提到）。在对象的方法中若需要 `this`，请用一般函数，不要用箭头函数。
:::

:::example[📝 例题 1：改写为箭头函数]
**题目**：把下面的函数改写成箭头函数：

```js
function square(n) {
  return n * n;
}
```

**步骤**：

1. 用 `const` 声明函数名称：`const square =`。
2. 参数放进小括号：`(n) =>`。
3. 一行算式可以省略大括号与 `return`。

**解答**：

```js
const square = (n) => n * n;
console.log(square(6));   // 36
```
:::

:::example[📝 例题 2：计算含税价格]
**题目**：写一个箭头函数 `withTax(price)`，返回价格加上 5% 的税（四舍五入到整数）。

**步骤**：

1. 写成箭头函数，参数是 `price`。
2. 算式是 `price * 1.05`。
3. 用 `Math.round()` 四舍五入。

**解答**：

```js
const withTax = (price) => Math.round(price * 1.05);
console.log(withTax(100));   // 105
console.log(withTax(99));    // 104
```
:::

:::quiz[🧠 小测 5-2]
**1. 箭头函数 `const double = n => n * 2;` 调用 `double(5)` 的结果是？**
- [x] `10`
- [ ] `5`
- [ ] `52`

> 解析：箭头函数把 n 乘以 2，所以 5 × 2 = 10。

**2. 被当成参数传给另一个函数的函数，称为什么？**
- [x] 回调函数（callback）
- [ ] 嵌套函数
- [ ] 箭头函数

> 解析：作为参数传入、之后被调用的函数称为回调函数。

**3. `const add = (a, b) => a + b;` 若写成箭头函数的大括号版本，应该是哪一个？**
- [x] `(a, b) => { return a + b; }`
- [ ] `(a, b) => { a + b }`
- [ ] `(a, b) => return a + b;`

> 解析：用大括号时里面必须明确写 return，才会有返回值。

**4. 函数表达式和函数声明的主要差别是什么？**
- [x] 函数表达式要先存进变量、之后才能调用
- [ ] 函数表达式不能有参数
- [ ] 函数表达式不能有 return

> 解析：函数表达式是值，要先指定给变量；函数声明则会被提升。
:::

## 5-3 参数的进阶用法：默认值、剩余参数与展开

**默认参数**：调用时若没有传入，就用默认值。

```js
function greet(name = "访客") {
  return `你好，${name}`;
}
console.log(greet());        // 你好，访客
console.log(greet("小明"));  // 你好，小明
```

**剩余参数（rest parameter）**：用 `...` 收集「多出来」的参数，变成一个数组。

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

**展开（spread）**：在调用函数时，把数组「拆开」变成一个个参数。

```js
const values = [3, 1, 4];
console.log(Math.max(...values));   // 4
```

展开运算符也可以用在数组，产生新的数组：

```js
const a = [1, 2];
const b = [...a, 3, 4];
console.log(b);   // [1, 2, 3, 4]
```

| 用法 | 位置 | 作用 |
| --- | --- | --- |
| 剩余参数 `...nums` | 函数定义的参数列表 | 把多个参数收集成数组 |
| 展开 `...arr` | 调用函数或创建数组时 | 把数组拆成一个个值 |

:::tip[💡 小技巧]
默认参数只会在有「缺少」或传入 `undefined` 时生效；传入 `null` 或 `0` 不会用默认值。`greet(0)` 会得到 `你好，0`。
:::

:::warning[⚠️ 常见错误]
剩余参数一定要放在所有参数的最后面：`function f(...rest, last)` 是语法错误，要写成 `function f(first, ...rest)`。
:::

:::example[📝 例题 1：有默认值的招呼]
**题目**：写一个函数 `hello(name = "同学")`，有人传名字就用名字，没有就说「同学」。

**步骤**：

1. 在参数后面加 `= "同学"` 设定默认值。
2. 用模板字符串返回招呼语。
3. 分别调用 `hello()` 与 `hello("小美")` 观察结果。

**解答**：

```js
function hello(name = "同学") {
  return `你好，${name}`;
}
console.log(hello());        // 你好，同学
console.log(hello("小美"));   // 你好，小美
```
:::

:::example[📝 例题 2：找出数组的最大值]
**题目**：用展开运算符与 `Math.max()`，找出 `[8, 3, 12, 5]` 的最大值。

**步骤**：

1. `Math.max` 接收的是一个个数字，不是数组。
2. 用 `...` 把数组展开成数字传进去：`Math.max(...arr)`。
3. 结果是 12。

**解答**：

```js
const arr = [8, 3, 12, 5];
console.log(Math.max(...arr));   // 12
```
:::

:::quiz[🧠 小测 5-3]
**1. `function f(a = 10) { return a; }` 调用 `f()` 的结果是什么？**
- [x] `10`
- [ ] `undefined`
- [ ] `0`

> 解析：没有传入参数时会使用默认值 10。

**2. 剩余参数 `...numbers` 在函数里会是什么？**
- [x] 一个数组
- [ ] 一个数字
- [ ] 一个字符串

> 解析：剩余参数会把多个参数收集成一个数组。

**3. `Math.max(...[2, 9, 4])` 的结果是什么？**
- [x] `9`
- [ ] `NaN`
- [ ] `[2, 9, 4]`

> 解析：展开后等于 Math.max(2, 9, 4)，结果是 9。

**4. 关于剩余参数的位置，下列哪一个正确？**
- [x] `function f(first, ...rest) {}`
- [ ] `function f(...rest, last) {}`
- [ ] `function f(...a, ...b) {}`

> 解析：剩余参数必须放在最后面，而且一个函数只能有一个。
:::

## 5-4 作用域与闭包

**作用域**（scope）指「一个变量在哪些地方能被使用」。

```js
let globalVar = "我是全局变量";

function show() {
  let localVar = "我是局部变量";
  console.log(globalVar);   // 可以读到全局变量
  console.log(localVar);    // 可以读到自己的局部变量
}

show();
console.log(localVar);   // ReferenceError: localVar is not defined
```

- **全局变量**：在所有函数外面声明，整个程序都读得到。
- **局部变量**：在函数里面声明，只有那个函数里面读得到。

用 `let` 与 `const` 声明的变量还有**块级作用域**：在 `{ }` 里面声明的变量，出了那个大括号就看不到了。

```js
if (true) {
  let x = 10;
}
console.log(x);   // ReferenceError: x is not defined
```

**闭包**（closure）是函数搭配它所记住的变量，构成的「绑定」。内层函数可以读写外层函数的变量，即使外层函数已经执行完了也一样：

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

`makeCounter()` 执行完之后，`count` 这个局部变量「理应消失」，但因为内层函数还在使用它，JavaScript 会把它保留下来，所以每调用一次 `counter()` 才会记得先前的次数。这就是闭包。

闭包的用途很广：建立私有变量、做计数器、做缓存。初学时只要先看懂这个例子，之后就会慢慢体会。

:::tip[💡 小技巧]
同一个外层函数每次执行，都会产生一组新的闭包。`const a = makeCounter(); const b = makeCounter();` 的 `a` 与 `b` 各自有自己的 `count`，互不影响。
:::

:::warning[⚠️ 常见错误]
在循环里用 `var` 声明计数变量并建立函数时，所有函数会共用同一个 `var`，结果全部指到最后的值。用 `let` 就不会有这个问题：每一轮的 `let` 都是新的绑定。
:::

:::example[📝 例题 1：读懂作用域]
**题目**：下面程序会打印什么？

```js
let x = "外层";
function test() {
  let x = "内层";
  console.log(x);
}
test();
console.log(x);
```

**步骤**：

1. 在函数 `test` 里面调用 `console.log(x)`，会先找最近的局部变量 → 打印「内层」。
2. 函数结束后，调用外面的 `console.log(x)`，读到全局的 `x` → 打印「外层」。
3. 函数里的 `let x` 只存在于函数内，不会影响外面。

**解答**：依次打印「内层」与「外层」。
:::

:::example[📝 例题 2：用闭包建立计数器]
**题目**：写一个 `makeCounter(start)` 函数，传入起始值，返回一个每次调用都会加 1 的函数。

**步骤**：

1. 在 `makeCounter` 里声明 `let n = start;`。
2. 返回一个函数，内容是 `n++; return n;`。
3. 调用 `const c = makeCounter(10);`，再连续调用 `c()` 三次。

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

:::quiz[🧠 小测 5-4]
**1. 在函数里面用 `let` 声明的变量，可以在函数外面使用吗？**
- [x] 不行，只能在该函数内使用
- [ ] 可以，整个程序都读得到
- [ ] 只有数字可以用

> 解析：let 与 const 有块级作用域，出了声明的块就读不到。

**2. 一般来说，在函数外面声明的变量叫什么？**
- [x] 全局变量
- [ ] 局部变量
- [ ] 默认参数

> 解析：在所有函数外面声明的变量是全局变量，到处都读得到。

**3. 闭包能让内层函数记住什么？**
- [x] 外层函数的变量
- [ ] 电脑的屏幕大小
- [ ] 网站的网址

> 解析：闭包让内层函数保有对外层变量的引用，即使外层早已执行完毕。

**4. `const a = makeCounter(); const b = makeCounter();` 的 `a` 与 `b` 的计数会互相影响吗？**
- [x] 不会，各自有自己的 count
- [ ] 会，共用同一个 count
- [ ] 每次调用都会重新归零

> 解析：每次调用 makeCounter 都会产生新的变量与新的闭包，彼此独立。
:::

:::try[🧪 试试看]
在控制台输入下面的程序，观察 `console.log` 的结果，再把 `let x` 移到 `if` 外面，看看 `console.log(x)` 是否还能执行：

```js
if (true) {
  let x = 10;
  console.log(x);   // 10
}
```
:::

:::challenge[🔥 挑战题]
写一个函数 `createMultiplier(factor)`，返回一个箭头函数，把传入的数字乘以 `factor`。例如 `const triple = createMultiplier(3); triple(7)` 要得到 `21`。提示：这是一个闭包。
:::

:::key[🔑 名词卡]
**函数**：一段有名字、可以重复调用的程序。**函数声明**：用 `function` 关键字定义，会被提升。**参数**：函数定义时接收的变量。**实参**：调用函数时传入的值。**返回值**：函数用 `return` 交回的结果。**函数表达式**：把函数存进变量。**箭头函数**：`() => {}` 形式的简写。**回调函数**：被当成参数传给另一个函数的函数。**默认参数**：调用时没给值就使用的默认值。**剩余参数**：`...args` 把多个参数收集成数组。**展开运算符**：`...arr` 把数组拆成一个个值。**作用域**：变量能被使用的范围。**全局变量**：函数外声明、到处可读。**局部变量**：函数内声明、只在那里可读。**闭包**：内层函数记住外层变量的机制。
:::

:::exam[🏆 大测：第 5 章]
**1. 函数要用哪个关键字把结果交回调用的地方？**
- [x] `return`
- [ ] `console.log`
- [ ] `yield`

> 解析：return 会返回结果并结束函数的执行。

**2. 没有 `return` 的函数，返回值是什么？**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> 解析：没有返回值的函数，默认返回 undefined。

**3. `const f = (a, b) => a * b;` 调用 `f(4, 5)` 的结果是什么？**
- [x] `20`
- [ ] `9`
- [ ] `45`

> 解析：箭头函数的算式是 a * b，4 × 5 = 20。

**4. 下列哪一种写法「可以在定义之前调用」？**
- [x] 函数声明 `function f() {}`
- [ ] 函数表达式 `const f = function () {};`
- [ ] 箭头函数 `const f = () => {};`

> 解析：函数声明会被提升到作用域最上面，所以可以先调用。

**5. `function greet(name = "访客") { return name; }`，调用 `greet()` 得到什么？**
- [x] `"访客"`
- [ ] `undefined`
- [ ] `null`

> 解析：没有传入参数时会使用默认值。

**6. 剩余参数 `function sum(...nums)` 会把参数变成什么类型？**
- [x] 数组
- [ ] 字符串
- [ ] 数字

> 解析：剩余参数会收集成一个数组，可用 for...of 遍历。

**7. `Math.max(...[4, 9, 2])` 的结果是什么？**
- [x] `9`
- [ ] `4`
- [ ] `NaN`

> 解析：展开运算符把数组拆成 4, 9, 2 传入 Math.max，得到 9。

**8. 在函数里面用 `let` 声明的变量，出了函数后会怎样？**
- [x] 无法访问，会出现 ReferenceError
- [ ] 变成全局变量
- [ ] 自动变成 0

> 解析：局部变量只存在于函数的块内，外面读不到。

**9. 闭包指的是什么？**
- [x] 内层函数保有外层变量的引用
- [ ] 函数里面的函数不能执行
- [ ] 把两个字符串相加

> 解析：闭包让内层函数记住并使用外层函数的变量，即使外层已经结束。

**10. 下面程序打印什么？**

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

> 解析：第一次调用 f() 让 n 变成 1（没有打印），第二次调用后 n 变成 2 并返回。

**11. 回调函数（callback）是指什么？**
- [x] 当成参数传进别人的函数，之后被调用
- [ ] 函数里面不能有变量
- [ ] 一定要用箭头函数写的函数

> 解析：回调函数是被传递给其他函数、之后由对方调用的函数。

**12. 箭头函数 `const add = (a, b) => { a + b; };` 的问题是什么？**
- [x] 缺少 `return`，调用时得到 undefined
- [ ] 不能有两个参数
- [ ] 参数不能是数字

> 解析：用大括号的箭头函数不会自动返回，必须写 return。
:::
