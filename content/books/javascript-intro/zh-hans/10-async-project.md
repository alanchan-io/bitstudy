---
title: '异步、fetch 与小项目'
order: 10
level: 2
minutes: 28
summary: '理解同步与异步的差别，学会用 Promise 与 async／await 调用 fetch 取得网络数据，并用 localStorage 完成一个待办清单小项目。'
---

:::note[📌 本章重点]
用户按下按钮、向网络要数据，这些事都不是「立刻就有结果」的。本章学会 **Promise** 与 **async／await**，用 `fetch` 取得公开 API 的数据，再用 `localStorage` 把数据存在浏览器里，最后把前面所学组合成一个待办清单小项目。
:::

## 10-1 同步、异步与回调

一般写的程序是一行一行**同步**执行的：上一行做完才做下一行。但有些事情需要「等待」，例如向网站要数据，可能要等好几秒。JavaScript 不会傻等，而是用**异步**的方式处理：

```js
console.log("1. 开始");

setTimeout(() => {
  console.log("3. 过了 1 秒");
}, 1000);

console.log("2. 先打印这行");
```

执行结果是 `1. 开始` → `2. 先打印这行` → `3. 过了 1 秒`。`setTimeout` 只是「安排」一个函数在 1000 毫秒后执行，程序不会停下来等它。

**回调（callback）** 是最早处理异步的方式：把「等一下要做的事」当成函数传进去。但当好几个异步步骤要依序执行时，就会变成：

```js
step1(() => {
  step2(() => {
    step3(() => {
      // 一层套一层，称为「回调地狱」
    });
  });
});
```

为了解决这个问题，JavaScript 提供 Promise 与 async／await。

:::tip[💡 小技巧]
`setTimeout(() => console.log("嗨"), 0)` 即使时间设成 0，也会排在目前代码的后面才执行──因为它被放进「待办队列」，等原本的程序跑完才轮到它。
:::

:::warning[⚠️ 常见错误]
异步的结果不会马上出现。若在 `setTimeout` 里才设置变量，而在外面立刻读取，会读到 `undefined`──因为当时函数还没被执行。
:::

:::example[📝 例题 1：判断执行顺序]
**题目**：下面程序会依序打印出什么？

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

**步骤**：

1. 先执行 `console.log("A")`，打印出 A。
2. `setTimeout` 只是安排函数，先不执行。
3. 接着执行 `console.log("C")`，打印出 C。
4. 最后事件循环才执行排队的函数，打印出 B。

**解答**：`A`、`C`、`B`。
:::

:::example[📝 例题 2：用回调传递结果]
**题目**：写一个 `later(callback)` 函数，在 500 毫秒后调用 `callback("完成了")`。

**步骤**：

1. 函数接受一个 `callback` 参数。
2. 用 `setTimeout` 在 500 毫秒后执行 `callback("完成了")`。
3. 调用时用箭头函数接收结果并打印出来。

**解答**：

```js
function later(callback) {
  setTimeout(() => {
    callback("完成了");
  }, 500);
}

later((message) => {
  console.log(message);   // 完成了（约 0.5 秒后）
});
```
:::

:::quiz[🧠 小测 10-1]
**1. 下面程序的输出顺序是什么？**

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");
```
- [x] `1` → `3` → `2`
- [ ] `1` → `2` → `3`
- [ ] `2` → `1` → `3`

> 解析：setTimeout 的函数会被排队，等目前程序执行完才执行，所以 1、3 先打印出来。

**2. 异步处理的「回调」是指什么？**
- [x] 先传一个函数进去，等到适当的时机再调用它
- [ ] 把函数立即执行
- [ ] 把代码打印出来

> 解析：回调是「之后要执行的函数」，由别人在适当的时候调用。

**3. 为什么 callback 层层嵌套会造成「回调地狱」？**
- [x] 因为好几个步骤必须依序进行，程序一层套一层，很难读
- [ ] 因为函数不能返回值
- [ ] 因为 JavaScript 不支持函数

> 解析：多层回调会让代码向右变深，调试与维护都很困难。

**4. setTimeout 的第二个参数代表什么？**
- [x] 延迟的毫秒数
- [ ] 重复执行的次数
- [ ] 指令的编号

> 解析：setTimeout(函数, 毫秒数) 会延后指定的毫秒数再执行函数。
:::

## 10-2 Promise

**Promise**（承诺）是一个代表「未来才会有的结果」的对象。它有三种状态：

- **pending**（等待中）：一开始的状态。
- **fulfilled**（完成）：拿到结果了。
- **rejected**（失败）：发生错误。

用 `.then()` 接成功结果，用 `.catch()` 接失败原因：

```js
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("数据到了");
  }, 500);
});

promise
  .then((data) => console.log(data))     // 数据到了
  .catch((error) => console.log(error)); // 有错时才执行
```

多个异步步骤可以用 `.then` 串起来；也可以同时发多个请求，用 `Promise.all` 等全部完成：

```js
Promise.all([
  Promise.resolve(1),
  Promise.resolve(2),
  Promise.resolve(3),
]).then((values) => console.log(values));   // [1, 2, 3]
```

`Promise.resolve(值)` 会立刻产生一个完成的 Promise；`Promise.reject(错误)` 则产生失败的 Promise。

Promise 听起来有点抽象，但你**很少需要自己 `new Promise`**。实际写程序时，多半是使用别人（例如 `fetch`）返回的 Promise，然后用 `await` 接结果（下一节）。

:::tip[💡 小技巧]
`.then()` 里 `return` 一个新的 Promise，就可以继续 `.then()` 串下去。若只是想依序处理，用 `async／await` 写起来会更接近一般程序的样子。
:::

:::warning[⚠️ 常见错误]
Promise 一旦失败又没有 `.catch()` 处理，浏览器控制台会出现 `Uncaught (in promise)` 的错误信息。记得要接 `catch`，或用 `try／catch`（搭配 await）。
:::

:::example[📝 例题 1：Promise 的成功与失败]
**题目**：写一个 `checkScore(score)`，大于等于 60 就返回一个成功的 Promise（值为「及格」），否则返回失败的 Promise（错误为「不及格」）。打印出两种情况。

**步骤**：

1. 用 `new Promise((resolve, reject) => { ... })`。
2. 条件成立就 `resolve("及格")`，否则 `reject(new Error("不及格"))`。
3. 用 `.then` 与 `.catch` 打印出结果。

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

:::example[📝 例题 2：并行等待]
**题目**：用 `Promise.all` 同时等待三个已完成的 Promise，并打印出它们的结果数组。

**步骤**：

1. 准备一个数组，里面放三个 `Promise.resolve(...)`。
2. 用 `Promise.all([...])` 包起来。
3. 用 `.then` 打印出值。

**解答**：

```js
Promise.all([
  Promise.resolve("A"),
  Promise.resolve("B"),
  Promise.resolve("C"),
]).then((values) => console.log(values));   // ["A", "B", "C"]
```
:::

:::quiz[🧠 小测 10-2]
**1. Promise 的三种状态不包括下列哪一个？**
- [x] cancelled
- [ ] pending
- [ ] fulfilled

> 解析：Promise 的状态是 pending、fulfilled、rejected 三种。

**2. 要接住 Promise 失败的原因，用哪个方法？**
- [x] `.catch()`
- [ ] `.then()`
- [ ] `.finallyOnly()`

> 解析：.then() 接收成功结果，.catch() 接收失败原因。

**3. `Promise.resolve(42).then((v) => console.log(v))` 会打印出什么？**
- [x] `42`
- [ ] `undefined`
- [ ] `Promise`

> 解析：Promise.resolve(42) 是已完成的 Promise，值为 42，then 收到 42。

**4. 想等三个异步工作「全部完成」再一次性处理结果，适合用哪个方法？**
- [x] `Promise.all`
- [ ] `Promise.race`
- [ ] `setTimeout`

> 解析：Promise.all 会等数组里所有 Promise 都完成，再返回结果数组。
:::

## 10-3 async／await 与 fetch

**async／await** 是使用 Promise 的更简洁写法。在函数前面加 `async`，函数里面就可以用 `await`「等」一个 Promise 的结果：

```js
async function loadData() {
  const result = await Promise.resolve("数据");
  console.log(result);   // 数据
}

loadData();
```

`await` 会暂停这个函数的执行，等到 Promise 完成后才继续；但**不会**阻挡其他程序。

被 `async` 标记的函数永远会返回一个 Promise；要拿它返回的值，就要用 `.then()` 或在另一个 async 函数里 `await`。

**fetch** 是浏览器内置用来发送 HTTP 请求的函数，它返回 Promise。取得网络上的 JSON 数据通常分两步：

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

1. `await fetch(url)`：发送请求，等服务器响应（得到 `response`）。
2. `await response.json()`：把响应内容解析成 JavaScript 对象（也是异步）。
3. `data.current_weather.temperature`：取出要的字段。

**处理错误**：用 `try／catch` 包住。检查 `response.ok` 可以知道请求是否成功（状态码 200–299）：

```js
async function getWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP 错误：${response.status}`);
    }
    const data = await response.json();
    console.log(`气温：${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("取得数据失败：", error.message);
  }
}

getWeather();
```

:::tip[💡 小技巧]
在浏览器的开发者工具里，「Network」标签页可以看到每次 `fetch` 的请求与响应内容，是调试 API 问题的最佳帮手。
:::

:::warning[⚠️ 常见错误]
`fetch` 只有在「网络层面」失败时才会 reject；服务器返回 404、500 时并不会 reject，而是 `response.ok` 变成 `false`。所以一定要自己检查 `response.ok`。
:::

:::example[📝 例题 1：读取天气数据]
**题目**：用 `fetch` 取得 Open-Meteo 的气象数据，并打印出 `current_weather.temperature`。

**步骤**：

1. 用 `await fetch(url)` 取得响应。
2. 用 `await response.json()` 把响应转成对象。
3. 打印出 `data.current_weather.temperature`。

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

:::example[📝 例题 2：加上错误处理]
**题目**：把上一个例子加上「response.ok 为 false 就抛出错误」的检查，并用 try／catch 打印出错误信息。

**步骤**：

1. 在 `await fetch(...)` 之后检查 `response.ok`。
2. 不是 OK 就 `throw new Error(...)`。
3. 用 `try／catch` 包住，错误时用 `error.message` 打印出。

**解答**：

```js
async function showWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP 错误：${response.status}`);
    }
    const data = await response.json();
    console.log(`气温：${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("取得数据失败：", error.message);
  }
}

showWeather();
```
:::

:::quiz[🧠 小测 10-3]
**1. 在 async 函数里，要用哪个关键字等待 Promise 的结果？**
- [x] `await`
- [ ] `wait`
- [ ] `defer`

> 解析：await 会等待 Promise 完成并取得结果，必须写在 async 函数内。

**2. `await response.json()` 的作用是什么？**
- [x] 把响应内容解析成 JavaScript 对象
- [ ] 把对象转成 JSON 字符串
- [ ] 发送新的请求

> 解析：response.json() 会读取响应并解析成 JavaScript 的对象或数组。

**3. fetch 返回的 Promise 什么时候会 reject？**
- [x] 网络层面的失败（例如断网、无法连接）
- [ ] 服务器返回 404 时
- [ ] 返回的 JSON 不是对象时

> 解析：服务器返回 404 或 500 时 fetch 仍然会成功，要用 response.ok 检查。

**4. 要判断 HTTP 请求是否成功（状态码 200–299），应检查哪个属性？**
- [x] `response.ok`
- [ ] `response.status === 200` 就一定足够
- [ ] `response.success`

> 解析：response.ok 在状态码 200–299 时为 true；也要记得成功的状态不只 200 一种。
:::

## 10-4 用 localStorage 做一个待办清单

打了这么多基础，最后把学过的东西组合起来，做一个「刷新后还在」的待办清单。

**localStorage** 可以让浏览器在你自己的电脑上存数据，关掉标签页再打开数据还在。它只能存字符串，所以对象要先 `JSON.stringify()`，读出来再用 `JSON.parse()`：

```js
localStorage.setItem("name", "小明");
console.log(localStorage.getItem("name"));   // 小明

localStorage.setItem("user", JSON.stringify({ name: "小明" }));
const user = JSON.parse(localStorage.getItem("user"));
console.log(user.name);   // 小明

localStorage.removeItem("name");
```

**小项目：待办清单**

准备一个 HTML 文件，在浏览器打开就可以用：

```html
<!DOCTYPE html>
<html lang="zh-Hans">
<head>
  <meta charset="UTF-8">
  <title>待办清单</title>
</head>
<body>
  <h1>待办清单</h1>
  <form id="form">
    <input id="input" placeholder="输入新事项" />
    <button type="submit">新增</button>
  </form>
  <ul id="list"></ul>

  <script>
    const form = document.querySelector("#form");
    const input = document.querySelector("#input");
    const list = document.querySelector("#list");

    // 从 localStorage 读回数据；没有就用空数组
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

这个小项目用了哪些前面学过的东西？

- 数组与 `push`（第 6 章）
- 对象、`JSON.stringify`／`JSON.parse`（第 7 章）
- `try／catch`（第 8 章）
- DOM 选取、创建元素（第 9 章）
- 表单 `submit` 事件与 `preventDefault`（第 9 章）
- `??` 空值合并（第 7 章）

:::tip[💡 小技巧]
`localStorage.getItem("todos")` 没有数据时是 `null`；用 `?? "[]"` 给它默认值 `"[]"`，`JSON.parse` 才会得到空数组，不会出错。
:::

:::warning[⚠️ 常见错误]
localStorage 只能存字符串。直接存数组会被转成 `"a,b"` 这样的字符串，读回来变成字符串而不是数组。请一律用 `JSON.stringify()` 存、`JSON.parse()` 读。
:::

:::example[📝 例题 1：存一个数组]
**题目**：把 `["买牛奶", "写作业"]` 存进 localStorage（key 为 `todos`），再读出来打印出第一个项目。

**步骤**：

1. `JSON.stringify` 把数组转成字符串再 `setItem`。
2. `getItem` 读回字符串，用 `JSON.parse` 转回数组。
3. 取索引 0。

**解答**：

```js
localStorage.setItem("todos", JSON.stringify(["买牛奶", "写作业"]));
const todos = JSON.parse(localStorage.getItem("todos"));
console.log(todos[0]);   // 买牛奶
```
:::

:::example[📝 例题 2：清除数据]
**题目**：把 localStorage 里的 `todos` 删除，并确认读出来是 `null`。

**步骤**：

1. 用 `localStorage.removeItem("todos")`。
2. `getItem("todos")` 会得到 `null`。

**解答**：

```js
localStorage.removeItem("todos");
console.log(localStorage.getItem("todos"));   // null
```
:::

:::quiz[🧠 小测 10-4]
**1. localStorage 可以存储的数据类型是什么？**
- [x] 字符串
- [ ] 数组
- [ ] 任何类型都可以直接存

> 解析：localStorage 只能存字符串；对象与数组要先转成 JSON 字符串。

**2. 要把对象存进 localStorage，应该先做什么？**
- [x] `JSON.stringify(obj)`
- [ ] `JSON.parse(obj)`
- [ ] `obj.toString()` 就好

> 解析：对象要先 JSON.stringify() 转成字符串，才能存进 localStorage。

**3. `JSON.parse(localStorage.getItem("todos") ?? "[]")`，当 key 不存在时会得到什么？**
- [x] 空数组 `[]`
- [ ] `null`
- [ ] 出现错误

> 解析：getItem 返回 null，`?? "[]"` 让它变成 "[]"，再用 JSON.parse 转成空数组。

**4. 下面哪个方法可以删除 localStorage 的某个项目？**
- [x] `localStorage.removeItem("key")`
- [ ] `localStorage.delete("key")`
- [ ] `localStorage.clear("key")`

> 解析：removeItem 删除指定 key；clear() 会把全部的数据都清掉。
:::

:::try[🧪 试试看]
把本节的「待办清单」HTML 存成 `todo.html`，用浏览器打开：新增几件事、刷新页面，看看数据是不是还在。再打开开发者工具 → Application（应用）标签页 → Local Storage，观察存在里面的内容。
:::

:::challenge[🔥 挑战题]
替待办清单加上「删除」功能：每一个项目后面加一个「✕」按钮，按下后把对应的项目从数组移除、重新保存并重新显示。提示：用 `splice`、`render()` 与 `addEventListener("click", ...)`。
:::

:::key[🔑 名词卡]
**同步**：一行一行按顺序执行。**异步**：不等待，先安排之后再执行。**回调函数**：之后才被调用的函数。**Promise**：代表未来结果的对象，有 pending／fulfilled／rejected 三种状态。**then／catch**：接成功结果／接失败原因的方法。**Promise.all**：等待多个 Promise 全部完成。**async**：标记函数为异步函数，会返回 Promise。**await**：在 async 函数里等待 Promise 的结果。**fetch**：发送 HTTP 请求的函数，返回 Promise。**response.ok**：HTTP 状态码是否在 200–299。**response.json()**：把响应解析成对象。**localStorage**：浏览器提供的本机存储空间（只能存字符串）。**JSON.stringify／JSON.parse**：对象与 JSON 字符串互转。**待办清单项目**：结合 DOM、事件、数组与 localStorage 的小应用。
:::

:::exam[🏆 大测：第 10 章]
**1. 下列哪一行会最先打印出来？**

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```
- [x] `A`
- [ ] `B`
- [ ] `C`

> 解析：程序由上往下执行，先打印出 A；setTimeout 的函数被排队，最后才执行。

**2. Promise 的三种状态是什么？**
- [x] pending、fulfilled、rejected
- [ ] loading、done、stop
- [ ] start、wait、end

> 解析：Promise 有等待中（pending）、已完成（fulfilled）、已失败（rejected）三种状态。

**3. 要接住 Promise 的成功结果，要用哪个方法？**
- [x] `.then()`
- [ ] `.catch()`
- [ ] `.wait()`

> 解析：.then() 接收成功结果，.catch() 接收失败原因。

**4. 在 async 函数里等待异步结果，要使用哪个关键字？**
- [x] `await`
- [ ] `yield` 只能用于 await
- [ ] `wait`

> 解析：await 用来等待 Promise，必须写在 async 函数里面。

**5. `await response.json()` 的用途是什么？**
- [x] 把响应内容解析成 JavaScript 对象
- [ ] 把对象转成 JSON 字符串
- [ ] 关闭连接

> 解析：response.json() 返回解析后的对象，前面要加 await 等它完成。

**6. fetch 遇到 HTTP 404 时会怎样？**
- [x] Promise 仍会完成，但 `response.ok` 是 false
- [ ] Promise 直接 reject
- [ ] 浏览器强制关闭页面

> 解析：fetch 只在网络失败时 reject；HTTP 错误要靠 response.ok 判断。

**7. 想等到三个 Promise 都完成，用哪个方法？**
- [x] `Promise.all`
- [ ] `Promise.one`
- [ ] `Promise.then`

> 解析：Promise.all 会等所有 Promise 完成后，返回结果的数组。

**8. localStorage 读取数据的 `getItem` 方法，当 key 不存在时返回什么？**
- [x] `null`
- [ ] `undefined`
- [ ] 空字符串

> 解析：getItem 找不到 key 时返回 null。

**9. 要存一个数组到 localStorage，正确的做法是？**
- [x] 先 `JSON.stringify` 成字符串再存
- [ ] 直接存，会自动转成数组
- [ ] 存成数字

> 解析：localStorage 只能存字符串，数组要先 JSON.stringify 转换。

**10. localStorage 的数据会存在哪里？**
- [x] 读者的浏览器（本机）
- [ ] 网站的服务器数据库
- [ ] 云端硬盘

> 解析：localStorage 存在用户自己的浏览器上，不是服务器端。

**11. 下面哪一个事件可以读到用户在表单中的输入？**
- [x] `input` 事件（或读 `input.value`）
- [ ] `click` 事件一定可以
- [ ] `keydown` 才能拿到值

> 解析：input 事件在用户输入时触发，并可用 event.target.value 取得当前的值。

**12. 异步代码中，`try／catch` 抓得到 `await` 的错误吗？**
- [x] 可以，await 失败时会抛出错误，让 try／catch 接到
- [ ] 不行，只能使用 .then
- [ ] 只有数字类型可以

> 解析：在 async 函数里 await 一个失败的 Promise 会抛出错误，能被 try／catch 捕捉。
:::
