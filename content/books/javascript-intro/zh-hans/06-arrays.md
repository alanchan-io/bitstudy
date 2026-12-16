---
title: '数组：一次管理一组数据'
order: 6
level: 2
minutes: 24
summary: '学会创建与访问数组，用 push、pop、slice、splice 增减元素，并用 map、filter、reduce、find、sort 等方法处理一整组数据。'
---

:::note[📌 本章重点]
当数据不只一个（例如五位同学的成绩、十件待办事项），就该用**数组**。本章学会数组的访问、增减元素，以及 `map`、`filter`、`reduce` 这几个最常用、也最能令程序变短的方法。
:::

## 6-1 创建与访问数组

**数组**（array）是「有顺序的一组值」，用中括号 `[]` 创建，元素之间用逗号分隔：

```js
const fruits = ["苹果", "香蕉", "橘子"];
console.log(fruits);        // [ '苹果', '香蕉', '橘子' ]
console.log(fruits.length); // 3
console.log(fruits[0]);     // 苹果
console.log(fruits[2]);     // 橘子
```

**索引从 0 开始**：第一个元素是 `fruits[0]`，最后一个是 `fruits[fruits.length - 1]`。

```js
console.log(fruits[fruits.length - 1]);   // 橘子
console.log(fruits.at(-1));               // 橘子（负索引从后面数）
console.log(fruits[3]);                   // undefined（超出范围，不会出错）
```

可以用索引**修改**元素，也可以**新增**到最后：

```js
fruits[1] = "芒果";
console.log(fruits);        // [ '苹果', '芒果', '橘子' ]
fruits[3] = "葡萄";
console.log(fruits);        // [ '苹果', '芒果', '橘子', '葡萄' ]
```

数组可以放各种类型，也可以放另一个数组（**嵌套数组**）：

```js
const mixed = [1, "两", true, null];
const grid = [
  [1, 2, 3],
  [4, 5, 6],
];
console.log(grid[1][2]);   // 6
```

长度是 `length`，它会随着元素的增减自动更新：

```js
const list = [];
console.log(list.length);   // 0
list[0] = "A";
console.log(list.length);   // 1
```

:::tip[💡 小技巧]
想要「最后一个元素」时，`arr[arr.length - 1]` 是最通用的写法；`arr.at(-1)` 更简短，现代浏览器与 Node.js 20+ 都支持。
:::

:::warning[⚠️ 常见错误]
数组的索引从 0 开始。长度为 3 的数组，有效索引是 0、1、2；访问 `arr[3]` 不会报错，而是得到 `undefined`。
:::

:::example[📝 例题 1：读取成绩]
**题目**：成绩数组 `[85, 92, 78, 90]` 中，第一位同学几分？最后一位几分？总共有几个人？

**步骤**：

1. 第一位是索引 0 → `scores[0]`。
2. 最后一位是 `scores.length - 1` → `scores[3]`。
3. 人数用 `scores.length`。

**解答**：

```js
const scores = [85, 92, 78, 90];
console.log(scores[0]);                  // 85
console.log(scores[scores.length - 1]);  // 90
console.log(scores.length);              // 4
```
:::

:::example[📝 例题 2：修改数组元素]
**题目**：把数组 `["红", "黄", "蓝"]` 中的「黄」改成「绿」，再打印整个数组。

**步骤**：

1. 「黄」在索引 1。
2. 用 `colors[1] = "绿"` 修改。
3. 打印 `colors`。

**解答**：

```js
const colors = ["红", "黄", "蓝"];
colors[1] = "绿";
console.log(colors);   // [ '红', '绿', '蓝' ]
```
:::

:::quiz[🧠 小测 6-1]
**1. `const a = ["x", "y", "z"];` 中，`a[1]` 是什么？**
- [x] `"y"`
- [ ] `"x"`
- [ ] `"z"`

> 解析：索引从 0 开始：a[0] 是 "x"，a[1] 是 "y"。

**2. 长度为 5 的数组，最后一个元素的索引是多少？**
- [x] `4`
- [ ] `5`
- [ ] `0`

> 解析：索引从 0 到 length - 1，所以是 4。

**3. `const a = [1, 2]; a[2] = 3;` 之后，`a.length` 是多少？**
- [x] `3`
- [ ] `2`
- [ ] `undefined`

> 解析：指定 a[2] 会把数组扩充到索引 2，长度变成 3。

**4. `const a = [1, 2, 3];` 读取 `a[5]` 会得到什么？**
- [x] `undefined`
- [ ] 错误
- [ ] `0`

> 解析：超出范围的索引会回传 undefined，不会抛出错误。
:::

## 6-2 新增与移除元素

JavaScript 的数组提供许多方法来增减元素。先看最常用的几个：

| 方法 | 作用 | 会不会改动原数组 | 返回值 |
| --- | --- | --- | --- |
| `push(x)` | 加到最后面 | 会 | 新的长度 |
| `pop()` | 移除最后一个 | 会 | 被移除的元素 |
| `unshift(x)` | 加到最前面 | 会 | 新的长度 |
| `shift()` | 移除第一个 | 会 | 被移除的元素 |
| `slice(a, b)` | 取出子数组（不含 b） | 不会 | 新数组 |
| `splice(a, n)` | 从 a 开始删除 n 个 | 会 | 被删掉的元素 |
| `concat(...)` | 合并数组 | 不会 | 新数组 |

```js
const queue = ["A", "B"];
queue.push("C");            // 加到最后：["A", "B", "C"]
console.log(queue);

const last = queue.pop();   // 移除最后一个，last 是 "C"
console.log(queue);         // ["A", "B"]

queue.unshift("Z");         // 加到最前面：["Z", "A", "B"]
console.log(queue);

const first = queue.shift();   // 移除第一个，first 是 "Z"
console.log(queue);            // ["A", "B"]
```

**slice 与 splice 很容易搞混**：

```js
const letters = ["a", "b", "c", "d", "e"];

console.log(letters.slice(1, 3));   // ["b", "c"]（不会改原数组）
console.log(letters);               // 还是 ["a", "b", "c", "d", "e"]

const removed = letters.splice(1, 2);   // 从索引 1 删 2 个
console.log(removed);               // ["b", "c"]
console.log(letters);               // ["a", "d", "e"]（原数组被改动）
```

其他的好帮手：

```js
console.log(["a", "b"].concat(["c"]));   // ["a", "b", "c"]
console.log(["a", "b", "c"].join("-"));  // "a-b-c"
console.log(["a", "b", "c"].includes("b")); // true
console.log(["a", "b", "c"].indexOf("c"));  // 2
```

:::tip[💡 小技巧]
`slice()` 不给参数会回传一份**浅拷贝**：`const copy = arr.slice();`。想保留原数组、又要修改某个元素时，先复制一份是好习惯。
:::

:::warning[⚠️ 常见错误]
`slice` 不会改动原数组，`splice` 会。而且 `slice(1, 3)` 取到的是索引 1、2（不含 3）；`splice(1, 2)` 的第二个参数是「删几个」，不是「到哪里」。
:::

:::example[📝 例题 1：购物清单]
**题目**：购物清单 `["牛奶", "蛋"]`，加入「面包」，买到后把「蛋」移除，打印最后的清单。

**步骤**：

1. 加到最后：`list.push("面包")` → `["牛奶", "蛋", "面包"]`。
2. 找出「蛋」的索引：`list.indexOf("蛋")` → 1。
3. 用 `splice(1, 1)` 删掉 1 个。

**解答**：

```js
const list = ["牛奶", "蛋"];
list.push("面包");
list.splice(list.indexOf("蛋"), 1);
console.log(list);   // [ '牛奶', '面包' ]
```
:::

:::example[📝 例题 2：slice 取出前三个]
**题目**：从 `[10, 20, 30, 40, 50]` 取出前三个元素，并确认原数组没有被改动。

**步骤**：

1. 前三个是索引 0、1、2，所以 `slice(0, 3)`。
2. 打印出新数组。
3. 再打印出原数组确认没有改变。

**解答**：

```js
const nums = [10, 20, 30, 40, 50];
const top3 = nums.slice(0, 3);
console.log(top3);   // [10, 20, 30]
console.log(nums);   // [10, 20, 30, 40, 50]
```
:::

:::quiz[🧠 小测 6-2]
**1. 想在数组最后面加入一个元素，应使用哪个方法？**
- [x] `push`
- [ ] `pop`
- [ ] `shift`

> 解析：push 把元素加到最后面；pop 是移除最后一个，shift 是移除第一个。

**2. `[1, 2, 3].slice(1, 2)` 的结果是什么？**
- [x] `[2]`
- [ ] `[2, 3]`
- [ ] `[1, 2]`

> 解析：slice(1, 2) 从索引 1 开始、到索引 2 之前（不含 2），所以只有 [2]。

**3. 哪一个方法会「改动」原数组？**
- [x] `splice`
- [ ] `slice`
- [ ] `concat`

> 解析：splice 会直接修改原数组；slice 与 concat 会回传新数组。

**4. `[1, 2, 3].pop()` 的返回值是什么？**
- [x] `3`
- [ ] `1`
- [ ] `[1, 2]`

> 解析：pop 会移除并回传最后一个元素，也就是 3。
:::

## 6-3 map、filter 与 forEach

遍历数组时，除了 `for...of`，JavaScript 提供了更口语化的方法，通常搭配箭头函数使用。

**forEach**：对每个元素做一件事（不回传新数组）。

```js
const fruits = ["苹果", "香蕉", "橘子"];
fruits.forEach((fruit, index) => {
  console.log(`${index + 1}. ${fruit}`);
});
// 1. 苹果
// 2. 香蕉
// 3. 橘子
```

**map**：把每个元素「转换」成新的值，回传一个长度相同的新数组。

```js
const numbers = [1, 2, 3, 4];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6, 8]

const names = ["小明", "小华"];
const greetings = names.map((name) => `你好，${name}`);
console.log(greetings);   // ['你好，小明', '你好，小华']
```

**filter**：留下符合条件的元素，回传一个新数组。

```js
const scores = [55, 80, 92, 40, 76];
const passed = scores.filter((score) => score >= 60);
console.log(passed);   // [80, 92, 76]

const evens = [1, 2, 3, 4, 5, 6].filter((n) => n % 2 === 0);
console.log(evens);    // [2, 4, 6]
```

三者怎么选？想**做一件事**用 `forEach`；想**转换清单**用 `map`；想**筛选**用 `filter`。而且 `map` 与 `filter` 不会改动原数组，可以放心串接：

```js
const result = [1, 2, 3, 4, 5]
  .filter((n) => n % 2 === 1)   // 留下奇数 [1, 3, 5]
  .map((n) => n * n);           // 平方 [1, 9, 25]
console.log(result);
```

:::tip[💡 小技巧]
箭头函数的参数可以省略小括号，例如 `numbers.map(n => n * 2)`；只有一个参数时，两种写法都常见，重点是保持整个项目一致。
:::

:::warning[⚠️ 常见错误]
`map` 的箭头函数如果用了大括号 `{}`，就一定要写 `return`：`numbers.map((n) => { n * 2 })` 会得到 `[undefined, undefined, ...]`。只有一行算式时请不要加大括号。
:::

:::example[📝 例题 1：把分数加上加分]
**题目**：把 `[70, 85, 60]` 每个分数都加 5 分，回传新数组。

**步骤**：

1. 逐一转换 → 用 `map`。
2. 箭头函数回传 `score + 5`。
3. 打印出新数组。

**解答**：

```js
const scores = [70, 85, 60];
const bumped = scores.map((score) => score + 5);
console.log(bumped);      // [75, 90, 65]
console.log(scores);      // [70, 85, 60]（原数组不变）
```
:::

:::example[📝 例题 2：筛选偶数]
**题目**：从 `[12, 7, 30, 5, 18]` 中挑出所有偶数。

**步骤**：

1. 条件是 `n % 2 === 0`。
2. 用 `filter` 留下符合条件的元素。
3. 结果是 `[12, 30, 18]`。

**解答**：

```js
const nums = [12, 7, 30, 5, 18];
const evens = nums.filter((n) => n % 2 === 0);
console.log(evens);   // [12, 30, 18]
```
:::

:::quiz[🧠 小测 6-3]
**1. 想把数组每个元素乘 2，应该用哪个方法？**
- [x] `map`
- [ ] `filter`
- [ ] `forEach`

> 解析：map 会把每个元素转换成新值，回传新数组。

**2. `[1, 2, 3, 4].filter((n) => n > 2)` 的结果是什么？**
- [x] `[3, 4]`
- [ ] `[1, 2]`
- [ ] `[true, true]`

> 解析：filter 留下符合 n > 2 的元素，也就是 3、4。

**3. 下面程序的 `result` 会是什么？**

```js
const result = [1, 2, 3].map((n) => { n * 2 });
```
- [x] `[undefined, undefined, undefined]`
- [ ] `[2, 4, 6]`
- [ ] `[1, 2, 3]`

> 解析：箭头函数有 {} 但没有 return，所以每个元素都回传 undefined。

**4. `map` 与 `filter` 对原数组的影响是？**
- [x] 不会改动原数组
- [ ] 会直接改动原数组
- [ ] 会把原数组清空

> 解析：map 与 filter 都回传新数组，原数组保持不变。
:::

## 6-4 reduce、find 与 sort

**reduce**：把整个数组「收缩」成一个值，例如总和、最大值或一个对象。

```js
const nums = [1, 2, 3, 4, 5];
const sum = nums.reduce((acc, n) => acc + n, 0);
console.log(sum);   // 15
```

`reduce` 的第一个参数是回调函数 `(累计值, 当前元素)`，第二个参数是累计值的初始值。

```js
const cart = [
  { name: "笔记本", price: 45, count: 2 },
  { name: "铅笔", price: 10, count: 5 },
];
const total = cart.reduce((acc, item) => acc + item.price * item.count, 0);
console.log(total);   // 140
```

**find／findIndex**：找出符合条件的第一个元素（或索引）。

```js
const users = [
  { id: 1, name: "小明" },
  { id: 2, name: "小华" },
];
const user = users.find((u) => u.id === 2);
console.log(user.name);   // 小华

const index = users.findIndex((u) => u.id === 2);
console.log(index);       // 1
```

**some／every**：检查是不是「至少一个」或「全部」符合条件。

```js
const scores = [80, 55, 90];
console.log(scores.some((s) => s < 60));   // true（有至少一个不及格）
console.log(scores.every((s) => s >= 60)); // false（不是全部都及格）
```

**sort**：排序。注意默认是「转成字符串后逐字比较」，对数字会排错：

```js
console.log([10, 2, 1].sort());              // [1, 10, 2]（字典顺序，不是你要的）
console.log([10, 2, 1].sort((a, b) => a - b)); // [1, 2, 10]（由小到大）
console.log([10, 2, 1].sort((a, b) => b - a)); // [10, 2, 1]（由大到小）
```

另外，**解构赋值**可以一次取出多个值：

```js
const [first, second, ...rest] = [10, 20, 30, 40];
console.log(first);   // 10
console.log(second);  // 20
console.log(rest);    // [30, 40]

const [x, y] = [1, 2];
console.log(x + y);   // 3
```

:::tip[💡 小技巧]
`sort` 会改动原数组。想保留原顺序，可以先复制再排：`const sorted = [...scores].sort((a, b) => a - b);`。
:::

:::warning[⚠️ 常见错误]
`reduce` 的第二个参数（初始值）记得传：不传的话，第一个元素会被当成初始值，在空数组上会直接抛出错误。做加总时初始值通常是 `0`。
:::

:::example[📝 例题 1：用 reduce 加总]
**题目**：用 `reduce` 算出 `[5, 10, 15, 20]` 的总和。

**步骤**：

1. 回调函数是 `(acc, n) => acc + n`。
2. 初始值是 `0`。
3. 结果为 50。

**解答**：

```js
const nums = [5, 10, 15, 20];
const total = nums.reduce((acc, n) => acc + n, 0);
console.log(total);   // 50
```
:::

:::example[📝 例题 2：把成绩由高到低排序]
**题目**：把 `[72, 95, 88]` 由高到低排序，且不要改动原数组。

**步骤**：

1. 用 `[...scores]` 复制一份，或 `scores.slice()`。
2. `sort` 的比较函数用 `(a, b) => b - a` 表示由大到小。
3. 打印出排序结果与原数组。

**解答**：

```js
const scores = [72, 95, 88];
const sorted = [...scores].sort((a, b) => b - a);
console.log(sorted);    // [95, 88, 72]
console.log(scores);    // [72, 95, 88]
```
:::

:::quiz[🧠 小测 6-4]
**1. `[1, 2, 3, 4].reduce((acc, n) => acc + n, 0)` 的结果是什么？**
- [x] `10`
- [ ] `4`
- [ ] `24`

> 解析：reduce 把 1 + 2 + 3 + 4 累加起来，初始值是 0，结果是 10。

**2. `[10, 2, 1].sort()` 的结果是什么？**
- [x] `[1, 10, 2]`
- [ ] `[1, 2, 10]`
- [ ] `[10, 2, 1]`

> 解析：没有比较函数时，sort 会把元素转成字符串再比较，"10" 排在 "2" 前面。

**3. 要找出数组中第一个符合条件的元素，应用哪个方法？**
- [x] `find`
- [ ] `filter`
- [ ] `map`

> 解析：find 回传第一个符合的元素；filter 会回传所有符合的元素数组。

**4. `[80, 70, 60].every((s) => s >= 60)` 的结果是什么？**
- [x] `true`
- [ ] `false`
- [ ] `[true, true, true]`

> 解析：三个分数都大于等于 60，every 回传 true。
:::

:::try[🧪 试试看]
在控制台输入下面这一段，观察 `filter` 与 `map` 串接的结果，再改成只留下偶数并平方：

```js
const result = [1, 2, 3, 4, 5]
  .filter((n) => n > 2)
  .map((n) => n * 10);
console.log(result);
```
:::

:::challenge[🔥 挑战题]
有一个学生成绩数组：
`const students = [{ name: "小明", score: 82 }, { name: "小华", score: 58 }, { name: "小美", score: 91 }];`
请用 `filter` 与 `map` 找出「及格的人的名字」，再用 `reduce` 算出平均分数。
:::

:::key[🔑 名词卡]
**数组**：有顺序的一组值，用中括号 `[]` 创建。**索引**：元素的位置编号，从 0 开始。**length**：数组的长度。**push／pop**：在尾端加入／移除元素。**unshift／shift**：在前端加入／移除元素。**slice**：取出子数组（不改原数组）。**splice**：删除或插入元素（会改原数组）。**join**：把数组元素接成字符串。**includes**：检查数组是否包含某个值。**forEach**：逐一走访、不回传新数组。**map**：逐一转换、回传新数组。**filter**：依条件筛选、回传新数组。**reduce**：把数组收缩成一个值。**find**：找出第一个符合条件的元素。**some／every**：检查是否至少一个／全部符合。**sort**：排序（数字要提供比较函数）。**解构赋值**：用 `const [a, b] = arr` 一次取出多个值。**展开运算符**：`...arr` 把数组摊开。
:::

:::exam[🏆 大测：第 6 章]
**1. `const a = [5, 6, 7];`，`a[0]` 是多少？**
- [x] `5`
- [ ] `6`
- [ ] `7`

> 解析：索引从 0 开始，第一个元素是 5。

**2. 数组的长度用哪一个属性取得？**
- [x] `length`
- [ ] `size`
- [ ] `count`

> 解析：JavaScript 数组用 length 属性取得长度。

**3. 想在数组最后面加一个元素，会用哪一个方法？**
- [x] `push`
- [ ] `pop`
- [ ] `shift`

> 解析：push 把元素加到最后面并回传新的长度。

**4. 哪一个方法会「直接改动」原本的数组？**
- [x] `splice`
- [ ] `slice`
- [ ] `map`

> 解析：splice 会直接修改原数组；slice 与 map 会回传新数组。

**5. `[1, 2, 3].map((n) => n + 1)` 的结果是什么？**
- [x] `[2, 3, 4]`
- [ ] `[1, 2, 3]`
- [ ] `4`

> 解析：map 把每个元素加 1，回传长度相同的新数组。

**6. `[1, 2, 3, 4, 5].filter((n) => n % 2 === 0)` 的结果是什么？**
- [x] `[2, 4]`
- [ ] `[1, 3, 5]`
- [ ] `[true, true]`

> 解析：filter 留下偶数 2 与 4。

**7. `[1, 2, 3].reduce((acc, n) => acc + n, 0)` 的结果是什么？**
- [x] `6`
- [ ] `3`
- [ ] `[1, 2, 3]`

> 解析：累加 1 + 2 + 3 = 6。

**8. `[1, 2, 10, 20].sort()` 的结果是什么？**
- [x] `[1, 10, 2, 20]`
- [ ] `[1, 2, 10, 20]`
- [ ] `[20, 10, 2, 1]`

> 解析：默认的 sort 把元素当字符串比较，所以 "10" 排在 "2" 前面。

**9. 要由小到大排序数字，正确的写法是？**
- [x] `arr.sort((a, b) => a - b)`
- [ ] `arr.sort()`
- [ ] `arr.sort("asc")`

> 解析：提供比较函数 (a, b) => a - b 才能按数值大小排序。

**10. `[10, 20, 30].find((n) => n > 15)` 的结果是什么？**
- [x] `20`
- [ ] `[20, 30]`
- [ ] `1`

> 解析：find 回传第一个符合条件的元素，也就是 20。

**11. `const [a, b] = [7, 8];` 之后，`a + b` 是多少？**
- [x] `15`
- [ ] `78`
- [ ] `7`

> 解析：解构把 7 给 a、8 给 b，相加是 15。

**12. `[1, 2, 3].forEach((n) => console.log(n))` 的返回值是什么？**
- [x] `undefined`
- [ ] `[1, 2, 3]`
- [ ] `3`

> 解析：forEach 只做走访，不会回传新数组，返回值是 undefined。
:::
