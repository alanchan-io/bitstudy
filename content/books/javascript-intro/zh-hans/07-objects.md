---
title: '对象：用名字整理数据'
order: 7
level: 2
minutes: 22
summary: '学会用对象把相关的数据放在一起，访问与修改属性、使用方法与 this，并认识解构、展开、JSON 与可选链。'
---

:::note[📌 本章重点]
一个人有姓名、年龄、email，用三个分开的变量很容易搞混。**对象**（object）让我们把相关的数据放进同一个容器，用名字（键）来取用。本章学会对象的访问、方法与 `this`，以及解构、展开、JSON 等实用技巧。
:::

## 7-1 对象的基本用法

**对象**用大括号 `{}` 建立，里面的数据是「键（key）与值（value）」的配对，称为**属性**（property）：

```js
const person = {
  name: "小明",
  age: 20,
  city: "台北",
};

console.log(person.name);      // 小明
console.log(person["age"]);    // 20
console.log(person);           // { name: '小明', age: 20, city: '台北' }
```

访问属性有两种方式：

| 方式 | 写法 | 什么时候用 |
| --- | --- | --- |
| 点号 | `person.name` | 属性名称是固定的 |
| 中括号 | `person["name"]` | 属性名称放在变量里、或含有特殊字符 |

```js
const key = "age";
console.log(person[key]);   // 20（用变量的值当属性名称）
```

**新增与修改**属性：

```js
person.age = 21;              // 修改
person.email = "a@b.com";     // 新增
console.log(person);
delete person.city;           // 删除
console.log(person);
```

**嵌套对象**：属性里也可以是另一个对象或数组。

```js
const student = {
  name: "小美",
  scores: [90, 85, 78],
  contact: {
    email: "mei@example.com",
    phone: "0900-000-000",
  },
};

console.log(student.contact.email);   // mei@example.com
console.log(student.scores[1]);       // 85
console.log(student.name);            // 小美
```

对象与数组的差别：**数组用顺序（索引）取数据，对象用名字（键）取数据**。不确定某个属性是否存在时，可以用 `in` 检查：

```js
console.log("name" in student);   // true
console.log("address" in student); // false
```

:::tip[💡 小技巧]
属性名称如果是由变量决定，用中括号：`person[fieldName]`。如果属性名称含空格或连字符（例如 `"full name"`），也只有中括号能用：`person["full name"]`。
:::

:::warning[⚠️ 常见错误]
读取不存在的属性不会报错，而是得到 `undefined`：`person.height` 是 `undefined`。如果接着做 `.length` 之类的操作，就会出现 `TypeError`。
:::

:::example[📝 例题 1：建立与读取]
**题目**：建立一个 `book` 对象，有 `title`（"JavaScript 入门"）、`pages`（320）与 `author`（"Alan"）三个属性，并印出书名与页数。

**步骤**：

1. 用大括号建立对象，属性名称与值用冒号分隔。
2. 用 `book.title` 取得书名。
3. 用 `book.pages` 取得页数。

**解答**：

```js
const book = { title: "JavaScript 入门", pages: 320, author: "Alan" };
console.log(book.title);   // JavaScript 入门
console.log(book.pages);   // 320
```
:::

:::example[📝 例题 2：修改与新增属性]
**题目**：把 `person` 的年龄改成 21，再新增 `email` 属性，最后删除 `city`。

**步骤**：

1. `person.age = 21;` 修改。
2. `person.email = "ming@example.com";` 新增。
3. `delete person.city;` 删除。

**解答**：

```js
const person = { name: "小明", age: 20, city: "台北" };
person.age = 21;
person.email = "ming@example.com";
delete person.city;
console.log(person);   // { name: '小明', age: 21, email: 'ming@example.com' }
```
:::

:::quiz[🧠 小测 7-1]
**1. `const p = { a: 1, b: 2 };`，`p.b` 是什么？**
- [x] `2`
- [ ] `1`
- [ ] `undefined`

> 解析：p.b 取出键为 b 的值，也就是 2。

**2. 下列哪一种方式可以取得对象中变量 `key` 所指向的属性？**
- [x] `obj[key]`
- [ ] `obj.key` 一定对应到变量的值
- [ ] `obj(key)`

> 解析：中括号会把变量的值当成属性名称；obj.key 是指固定名称 "key"。

**3. 读取对象中不存在的属性，会得到什么？**
- [x] `undefined`
- [ ] 立即出现错误
- [ ] `null`

> 解析：读取不存在的属性会返回 undefined，不会在读取时就抛出错误。

**4. 对象与数组最主要的差别是什么？**
- [x] 数组用索引（顺序）取数据，对象用名称（键）取数据
- [ ] 数组不能放字符串
- [ ] 对象不能修改

> 解析：数组靠索引位置，对象靠键名，这是两者的根本差异。
:::

## 7-2 对象与方法、this

对象不只能放数据，也能放函数。放在对象里的函数称为**方法**（method）：

```js
const counter = {
  count: 0,
  increment() {
    this.count++;
    return this.count;
  },
};

console.log(counter.increment());   // 1
console.log(counter.increment());   // 2
console.log(counter.count);         // 2
```

`increment() { ... }` 是 `increment: function () { ... }` 的简写。

在方法里面，`this` 代表「调用这个方法的对象」：

```js
const user = {
  name: "小明",
  introduce() {
    return `我是 ${this.name}`;
  },
};
console.log(user.introduce());   // 我是 小明
```

**注意箭头函数没有自己的 `this`**：如果在对象里用箭头函数写方法，`this` 不会指向那个对象：

```js
const bad = {
  name: "小明",
  introduce: () => `我是 ${this.name}`,   // 这个 this 不是 bad
};
console.log(bad.introduce());   // 我是 undefined
```

所以：**对象的方法请用一般函数（或方法简写），不要用箭头函数。**

:::tip[💡 小技巧]
如果方法内还需要一个小函数（例如在 `forEach` 里），可以在外面先存 `const self = this;` 或直接用箭头函数（箭头函数会沿用外层方法的 `this`）。
:::

:::warning[⚠️ 常见错误]
把方法单独取出来调用会失去 `this`：`const fn = counter.increment; fn();` 会出现错误或得到 `undefined`。要把对象一起带着：`counter.increment()`。
:::

:::example[📝 例题 1：自我介绍的方法]
**题目**：建立 `student` 对象，有 `name` 与 `score`，写一个方法 `report()` 返回「小明 考了 90 分」。

**步骤**：

1. 对象里放 `name` 与 `score`。
2. 用方法简写写 `report() { ... }`。
3. 在方法里用 `this.name` 与 `this.score`。

**解答**：

```js
const student = {
  name: "小明",
  score: 90,
  report() {
    return `${this.name} 考了 ${this.score} 分`;
  },
};
console.log(student.report());   // 小明 考了 90 分
```
:::

:::example[📝 例题 2：为什么印出 undefined？]
**题目**：下面的程序印出「我是 undefined」，问题在哪里？

```js
const user = {
  name: "小美",
  introduce: () => `我是 ${this.name}`,
};
console.log(user.introduce());
```

**步骤**：

1. `introduce` 是用箭头函数写的。
2. 箭头函数没有自己的 `this`，会使用外层（全局）的 `this`。
3. 全局的 `this` 没有 `name` 属性 → `undefined`。

**解答**：把 `introduce` 改成一般方法：`introduce() { return \`我是 ${this.name}\`; }`。
:::

:::quiz[🧠 小测 7-2]
**1. 在对象的方法里，`this` 代表什么？**
- [x] 调用这个方法的对象
- [ ] 这个函数本身
- [ ] 浏览器的网址

> 解析：在方法中，this 指向「调用方法的对象」。

**2. 下列哪一种写法适合当对象的方法？**
- [x] `name() { return this.name; }`
- [ ] `name: () => this.name`
- [ ] `name = this.name`

> 解析：箭头函数没有自己的 this，不适合当对象方法。

**3. `const counter = { count: 0, inc() { this.count++; return this.count; } };` 调用 `counter.inc()` 两次后，`counter.count` 是多少？**
- [x] `2`
- [ ] `1`
- [ ] `0`

> 解析：每次调用 inc 都会把对象的 count 加 1，两次后是 2。

**4. 把方法单独取出调用，为什么可能出错？**
- [x] 会失去原本的 this 指向
- [ ] 方法会自动被删除
- [ ] 对象会变成数组

> 解析：this 取决于「怎么调用」，单独调用时 this 不再指向原来的对象。
:::

## 7-3 解构、展开与可选链

**对象解构**：把对象的属性一次取出来，放进变量。

```js
const user = { name: "小明", age: 20, city: "台北" };
const { name, age } = user;
console.log(name);   // 小明
console.log(age);    // 20
```

可以重新命名、设定默认值：

```js
const { name: userName, city = "未填" } = user;
console.log(userName);   // 小明
```

函数的参数也可以用解构：

```js
function greet({ name, age }) {
  return `${name}，${age} 岁`;
}
console.log(greet({ name: "小华", age: 18 }));   // 小华，18 岁
```

**展开对象**：复制一个对象的属性，或合并多个对象。

```js
const base = { name: "小明", age: 20 };
const copy = { ...base, city: "台北" };
console.log(copy);   // { name: '小明', age: 20, city: '台北' }

const merged = { ...base, age: 21 };   // 后面的属性会覆盖前面的
console.log(merged.age);   // 21
```

**走访对象的键与值**：`Object.keys()`、`Object.values()`、`Object.entries()`。

```js
const scores = { 国文: 85, 数学: 92, 英文: 78 };
console.log(Object.keys(scores));    // ['国文', '数学', '英文']
console.log(Object.values(scores));  // [85, 92, 78]

for (const [subject, score] of Object.entries(scores)) {
  console.log(`${subject}: ${score}`);
}
```

**可选链 `?.`**：遇到 `null` 或 `undefined` 时安全地停下，而不是抛出错误。

```js
const student = { name: "小美", contact: null };
console.log(student.contact?.email);   // undefined（不会出错）
```

**空值合并 `??`**：左边是 `null` 或 `undefined` 时才用右边的值（与 `||` 不同，`0` 与 `""` 不会被取代）。

```js
const count = 0;
console.log(count || 5);   // 5（0 是 falsy，被取代）
console.log(count ?? 5);   // 0（0 不是 null/undefined，保留）
```

:::tip[💡 小技巧]
处理「可能没有数据」的 API 响应时，常见的写法是 `data?.items ?? []`：有就用 `data.items`，没有就用空数组，可以避免后续的错误。
:::

:::warning[⚠️ 常见错误]
解构时写成 `const { name } = user;` 若 `user` 是 `undefined` 会抛出 `TypeError`。不确定对象是否存在时，先用 `?.` 或加上默认值：`const { name } = user ?? {};`。
:::

:::example[📝 例题 1：解构与默认值]
**题目**：对象 `{ name: "阿明" }` 没有 `age` 属性。请解构取出 `name` 与 `age`，并让 `age` 默认为 18。

**步骤**：

1. 用 `const { name, age = 18 } = user;`。
2. 因为没有 `age` 属性，会使用默认值 18。
3. 印出两个变量。

**解答**：

```js
const user = { name: "阿明" };
const { name, age = 18 } = user;
console.log(name);   // 阿明
console.log(age);    // 18
```
:::

:::example[📝 例题 2：安全读取深层数据]
**题目**：`const data = { user: null };`，请在不发生错误的情况下取得 `data.user.name`。

**步骤**：

1. `data.user` 是 `null`。
2. 直接用 `data.user.name` 会出现 TypeError。
3. 用可选链：`data.user?.name`，得到 `undefined`。

**解答**：

```js
const data = { user: null };
console.log(data.user?.name);   // undefined
```
:::

:::quiz[🧠 小测 7-3]
**1. `const { a, b } = { a: 1, b: 2 };` 之后，`a + b` 是多少？**
- [x] `3`
- [ ] `12`
- [ ] `undefined`

> 解析：解构把 a 取成 1、b 取成 2，相加是 3。

**2. 下列哪一个可以取得 `null` 安全的属性访问？**
- [x] `obj?.name`
- [ ] `obj?.name` 与 `obj.name` 完全相同
- [ ] `obj..name`

> 解析：`?.` 在 obj 是 null 或 undefined 时会返回 undefined，而不是抛出错误。

**3. `const x = 0; console.log(x ?? 10);` 的结果是什么？**
- [x] `0`
- [ ] `10`
- [ ] `null`

> 解析：?? 只在左边是 null 或 undefined 时才用右边；0 会保留。

**4. `{ ...a, b: 2 }` 的作用是什么？**
- [x] 复制 a 的属性并加上 b
- [ ] 把 a 变成数组
- [ ] 删除 a 的属性

> 解析：对象展开会把 a 的所有属性复制到新对象，再补上 b。
:::

## 7-4 JSON 与对象数组

在真实的程序里，对象常常放在数组里，形成「一笔一笔的数据」。这称为**对象数组**，也是 API 返回数据最常见的格式：

```js
const students = [
  { name: "小明", score: 82 },
  { name: "小华", score: 58 },
  { name: "小美", score: 91 },
];

console.log(students[0].name);   // 小明
console.log(students.map((s) => s.score));   // [82, 58, 91]

const passed = students.filter((s) => s.score >= 60);
console.log(passed.length);   // 2
```

**JSON** 是网络上交换数据的文本格式，长得和 JavaScript 的对象很像，但规格更严格：键一定要用双引号、不能有注释、不能有函数。JavaScript 提供两个方法互相转换：

```js
const data = { name: "小明", scores: [90, 80] };

const text = JSON.stringify(data);
console.log(text);   // {"name":"小明","scores":[90,80]}

const back = JSON.parse(text);
console.log(back.name);   // 小明
```

**由对象数组取出「某个字段」的几种常见写法**：

```js
const names = students.map((s) => s.name);          // ["小明", "小华", "小美"]
const top = [...students].sort((a, b) => b.score - a.score)[0];
console.log(top.name);   // 小美

const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);    // 77
```

:::tip[💡 小技巧]
从浏览器的旧数据（例如 `localStorage`）读到的是 JSON 字符串。记得用 `JSON.parse()` 转回对象再使用；要存回去时用 `JSON.stringify()`（第 10 章会用到）。
:::

:::warning[⚠️ 常见错误]
JSON 的键一定要用双引号，`'{ name: "小明" }'` 不是合法的 JSON，`JSON.parse()` 会抛出 `SyntaxError`。正确写法是 `'{"name":"小明"}'`。
:::

:::example[📝 例题 1：算出平均分数]
**题目**：用 `students` 数组算出平均分数。

**步骤**：

1. 用 `reduce` 把每个人的分数加总，初始值 0。
2. 除以 `students.length`。
3. 结果是 77。

**解答**：

```js
const students = [
  { name: "小明", score: 82 },
  { name: "小华", score: 58 },
  { name: "小美", score: 91 },
];
const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);   // 77
```
:::

:::example[📝 例题 2：JSON 来回转换]
**题目**：把 `{ id: 1, ok: true }` 转成 JSON 字符串，再转回对象并印出 `ok`。

**步骤**：

1. `JSON.stringify({ id: 1, ok: true })` → `'{"id":1,"ok":true}'`。
2. `JSON.parse()` 转回对象。
3. 读取 `ok` 属性。

**解答**：

```js
const text = JSON.stringify({ id: 1, ok: true });
console.log(text);             // {"id":1,"ok":true}
const obj = JSON.parse(text);
console.log(obj.ok);           // true
```
:::

:::quiz[🧠 小测 7-4]
**1. 把对象转成 JSON 字符串，要用哪个方法？**
- [x] `JSON.stringify()`
- [ ] `JSON.parse()`
- [ ] `String()`

> 解析：JSON.stringify() 把 JavaScript 的值转成 JSON 字符串；JSON.parse() 相反。

**2. 下列哪一个是合法的 JSON？**
- [x] `{"name":"小明"}`
- [ ] `{ name: "小明" }`
- [ ] `{name: '小明'}`

> 解析：JSON 的键与字符串都必须用双引号，也不能省略键的引号。

**3. 对象数组 `[{ name: "A", score: 60 }, { name: "B", score: 90 }]` 经过 `filter((s) => s.score >= 80)` 后剩下几个？**
- [x] 1 个
- [ ] 2 个
- [ ] 0 个

> 解析：只有 B 的分数 90 符合 >= 80，所以剩一个。

**4. `JSON.parse('{"a":1}')` 的结果是什么？**
- [x] 对象 `{ a: 1 }`
- [ ] 字符串 `'{"a":1}'`
- [ ] 数字 1

> 解析：JSON.parse() 把 JSON 字符串转回 JavaScript 的对象。
:::

:::try[🧪 试试看]
在主控台输入下面的程序，观察解构与剩余运算符的结果，再把 `city` 改成不存在的属性看看会得到什么：

```js
const user = { name: "小美", age: 18, city: "台中" };
const { name, ...others } = user;
console.log(name);     // 小美
console.log(others);   // { age: 18, city: '台中' }
```
:::

:::challenge[🔥 挑战题]
有一份商品清单：
`const items = [{ name: "笔", price: 10 }, { name: "笔记本", price: 45 }, { name: "橡皮擦", price: 8 }];`
请用 `filter` 找出 10 元以上的商品，用 `map` 取出名称，并用 `reduce` 算出全部商品的总价。
:::

:::key[🔑 名词卡]
**对象**：用键与值整理数据的容器。**属性**：对象里的「键：值」配对。**方法**：放在对象里的函数。**this**：在方法里指向调用它的对象。**解构赋值**：用 `const { a, b } = obj` 一次取出多个属性。**展开运算符**：用 `{ ...obj }` 复制或合并对象。**Object.keys／values／entries**：取得对象的键、值或键值配对。**可选链 `?.`**：遇到 null 或 undefined 时安全停下。**空值合并 `??`**：左边是 null 或 undefined 时才用右边。**JSON**：交换数据的文本格式。**JSON.stringify**：对象转字符串。**JSON.parse**：字符串转对象。**对象数组**：由一笔笔对象组成的数组。
:::

:::exam[🏆 大测：第 7 章]
**1. `const o = { x: 1, y: 2 };`，`o.x` 是什么？**
- [x] `1`
- [ ] `2`
- [ ] `"x"`

> 解析：o.x 取出键 x 的值，也就是 1。

**2. 要在对象中新增属性 `z`，正确的写法是？**
- [x] `o.z = 3;`
- [ ] `o.z(3);`
- [ ] `add o.z = 3;`

> 解析：用点号指定新名称就会新增属性。

**3. 读取 `o.nothing`（不存在的属性）会得到什么？**
- [x] `undefined`
- [ ] 程序立刻结束
- [ ] `0`

> 解析：读取不存在的属性会返回 undefined。

**4. 对象的方法里，`this` 代表什么？**
- [x] 调用该方法的对象
- [ ] 函数名称
- [ ] 浏览器窗口的大小

> 解析：this 指向调用方法的对象，让方法能访问同一个对象的其他属性。

**5. 箭头函数适合当对象方法吗？**
- [x] 不适合，因为它没有自己的 this
- [ ] 适合，而且比一般函数更好
- [ ] 只有数字的方法才不适合

> 解析：箭头函数沿用外层的 this，不会指向该对象。

**6. `const { a = 5 } = {};` 之后，`a` 是多少？**
- [x] `5`
- [ ] `undefined`
- [ ] `0`

> 解析：对象没有 a 属性，会使用解构时设定的默认值 5。

**7. `const o = { a: 1 }; const p = { ...o, b: 2 };` 的 `p` 是什么？**
- [x] `{ a: 1, b: 2 }`
- [ ] `{ b: 2 }`
- [ ] `{ a: 1 }`

> 解析：展开 o 的属性并加上 b，得到 { a: 1, b: 2 }。

**8. `const o = null; console.log(o?.name);` 的结果是什么？**
- [x] `undefined`
- [ ] 出现 TypeError
- [ ] `null`

> 解析：可选链遇到 null 时安全地返回 undefined。

**9. `JSON.stringify({ a: 1 })` 的结果是什么？**
- [x] `'{"a":1}'`
- [ ] `{ a: 1 }`
- [ ] `'a: 1'`

> 解析：JSON.stringify 会把对象转成 JSON 格式的字符串。

**10. 下列哪一个是合法的 JSON？**
- [x] `[1, 2, 3]`
- [ ] `{ name: "A" }`
- [ ] `'hello'`（单引号）

> 解析：JSON 要求双引号，但是数组、数字、字符串、布尔、null 都是合法的 JSON 值；`[1,2,3]` 符合规格。

**11. 对象数组 `[{ n: 1 }, { n: 2 }, { n: 3 }]` 经 `map((x) => x.n)` 的结果是什么？**
- [x] `[1, 2, 3]`
- [ ] `[{ n: 1 }, { n: 2 }, { n: 3 }]`
- [ ] `6`

> 解析：map 逐一取出 n，返回 [1, 2, 3]。

**12. `const x = null; console.log(x ?? "默认");` 的结果是什么？**
- [x] `"默认"`
- [ ] `null`
- [ ] `undefined`

> 解析：?? 在左边是 null 或 undefined 时会采用右边的值。
:::
