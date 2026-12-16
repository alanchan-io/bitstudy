---
title: 'DOM 与事件：让网页动起来'
order: 9
level: 2
minutes: 26
summary: '认识 DOM 树，学会选取、修改、新增与删除网页元素，并用 addEventListener 处理点击、输入与表单送出等事件。'
---

:::note[📌 本章重点]
前面的章节都在控制台里写程序；这一章要让 JavaScript 真的动到网页：选取元素、改文字、换样式、新增项目，并在用户点击或输入时做出反应。这就是「互动网页」的起点。
:::

## 9-1 认识 DOM 与选取元素

浏览器载入 HTML 后，会把每个标签转成一棵由**节点**组成的树，称为 **DOM**（Document Object Model，文档对象模型）。JavaScript 通过 DOM 来读取与修改网页：

```html
<body>
  <h1 id="title">欢迎</h1>
  <p class="lead">这是第一段文字</p>
  <ul id="list">
    <li>项目一</li>
    <li>项目二</li>
  </ul>
</body>
```

```js
// 选取元素
const title = document.querySelector("#title");
console.log(title.textContent);   // 欢迎

const lead = document.querySelector(".lead");   // 用 class 选取
const items = document.querySelectorAll("#list li");
console.log(items.length);        // 2

const byId = document.getElementById("title");   // 用 id 选取
console.log(byId.textContent);   // 欢迎
```

| 方法 | 选取方式 | 返回 |
| --- | --- | --- |
| `document.querySelector(selector)` | CSS 选择器，取第一个符合的 | 一个元素，或 `null` |
| `document.querySelectorAll(selector)` | CSS 选择器，取得全部 | NodeList（可用 `forEach`） |
| `document.getElementById(id)` | 用 id 名称 | 一个元素，或 `null` |

CSS 选择器的写法：`#id` 是 id、`.class` 是 class、`tag` 是标签名称、`#list li` 是「#list 里面的 li」。

找不到元素时 `querySelector` 会返回 `null`。如果直接对它操作会出错，所以要先确认它存在：

```js
const box = document.querySelector("#not-found");
if (box) {
  box.textContent = "找到了";
}
```

:::tip[💡 小技巧]
在浏览器开发者工具的「Elements」标签页，可以对任何元素按右键 →「Copy → Copy selector」，马上得到选取它的 CSS 选择器。
:::

:::warning[⚠️ 常见错误]
写 `<script>` 时如果放在 `<head>`，元素还没载入完成，`querySelector` 会找不到东西而返回 `null`。最简单的解法是把 `<script>` 放在 `</body>` 前面的最后面，或加上 `defer`。
:::

:::example[📝 例题 1：选取标题]
**题目**：网页有一个 `<h1 id="title">欢迎</h1>`，请用 JavaScript 取得它，并印出它的文字内容。

**步骤**：

1. `document.querySelector("#title")` 选取这个元素。
2. 用 `.textContent` 读取文字。
3. 印出结果「欢迎」。

**解答**：

```js
const title = document.querySelector("#title");
console.log(title.textContent);   // 欢迎
```
:::

:::example[📝 例题 2：数有几个项目]
**题目**：`<ul id="list">` 里有三个 `<li>`，请用 JavaScript 算出有几个项目。

**步骤**：

1. 用 `document.querySelectorAll("#list li")` 选出全部 li。
2. 读取 `.length`。
3. 结果是 3。

**解答**：

```js
const items = document.querySelectorAll("#list li");
console.log(items.length);   // 3
```
:::

:::quiz[🧠 小测 9-1]
**1. `document.querySelector(".lead")` 会选取什么？**
- [x] class 为 lead 的第一个元素
- [ ] id 为 lead 的元素
- [ ] 标签名称是 lead 的元素

> 解析：句点 . 表示 class 选择器；# 才代表 id。

**2. `querySelector` 找不到元素时会返回什么？**
- [x] `null`
- [ ] `undefined`
- [ ] 空字符串

> 解析：querySelector 找不到符合的元素时返回 null。

**3. 想一次选出所有 `<li>` 元素，应该用哪个方法？**
- [x] `document.querySelectorAll("li")`
- [ ] `document.getElementById("li")`
- [ ] `document.querySelector("li")`

> 解析：querySelectorAll 会返回所有符合的元素；querySelector 只取第一个。

**4. 为什么 `<script>` 通常放在 `</body>` 前面？**
- [x] 确保 HTML 元素已经载入，选取时才找得到
- [ ] 这样 JavaScript 跑得比较快
- [ ] 前面的位置不能放 script

> 解析：浏览器由上往下解析 HTML，放最后面可以确保元素已存在于 DOM 中。
:::

## 9-2 修改内容、样式与属性

选到元素之后，就可以修改它的文字内容与样式。

```js
const title = document.querySelector("#title");

title.textContent = "欢迎来到 JavaScript";   // 改文字内容
title.classList.add("highlight");            // 加上 class
title.style.color = "crimson";               // 直接设置行内样式
```

**textContent 与 innerHTML 的差别**：

```js
const box = document.querySelector("#box");

box.textContent = "<strong>粗体</strong>";
// 画面显示：<strong>粗体</strong>（纯文本）

box.innerHTML = "<strong>粗体</strong>";
// 画面显示：粗体（真的变成粗体）
```

`textContent` 只会把内容当成纯文本，比较安全；`innerHTML` 会把字符串当成 HTML 解析，**不要把用户的输入放进 innerHTML**（可能变成恶意程序代码，称为 XSS）。一般改文字请用 `textContent`。

**classList** 是操作 class 最方便的工具：

```js
el.classList.add("active");       // 加上 class
el.classList.remove("active");    // 移除 class
el.classList.toggle("active");    // 有就移除、没有就加上
console.log(el.classList.contains("active"));   // 是否含有
```

**属性**：

```js
const link = document.querySelector("a");
console.log(link.getAttribute("href"));   // 读取属性
link.setAttribute("href", "https://example.com");
link.href = "https://example.com";        // 也可以用属性名称直接设置
```

:::tip[💡 小技巧]
要切换外观（例如白天／夜间、开／关）时，用 `classList.toggle("active")` 加上 CSS 的 `.active { ... }` 最干净；尽量避免在 JavaScript 里写死一堆 `style`。
:::

:::warning[⚠️ 常见错误]
把用户输入直接放进 `innerHTML` 是常见的安全漏洞。除非你确定内容是安全的 HTML，否则请用 `textContent`。另外 `querySelector` 返回 `null` 时直接设 `.textContent` 会出现 `TypeError`。
:::

:::example[📝 例题 1：改按钮文字]
**题目**：有一个 `<button id="btn">送出</button>`，请把它的文字改成「已送出」，并加上 `done` 这个 class。

**步骤**：

1. 选取 `#btn`。
2. 设置 `textContent = "已送出"`。
3. `classList.add("done")`。

**解答**：

```js
const btn = document.querySelector("#btn");
btn.textContent = "已送出";
btn.classList.add("done");
```
:::

:::example[📝 例题 2：显示提示文字]
**题目**：用户输入的昵称是 `<b>小明</b>`。如果放进 `innerHTML` 会发生什么事？为什么要用 `textContent`？

**步骤**：

1. `innerHTML` 会把 `<b>小明</b>` 当成 HTML，小明会变成粗体。
2. 如果用户输入的是 `<img src=x onerror=...>` 这类内容，就可能执行恶意程序。
3. 用 `textContent` 只会显示原样文字，安全得多。

**解答**：改用 `textContent`，让昵称只以纯文本显示。
:::

:::quiz[🧠 小测 9-2]
**1. 要修改元素里的文字内容，而且避免被当成 HTML，应使用哪个属性？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `value`

> 解析：textContent 只会当成纯文本，不会解析 HTML，比较安全。

**2. `el.classList.toggle("active")` 的作用是什么？**
- [x] 有 active 就移除，没有就加上
- [ ] 一定要加上 active
- [ ] 删除元素

> 解析：toggle 是「切换」，有就移除、没有就加上。

**3. 想把链接的 `href` 属性改成 `https://example.com`，可以怎么做？**
- [x] `link.setAttribute("href", "https://example.com")`
- [ ] `link.textContent = "https://example.com"`
- [ ] `link.remove()`

> 解析：setAttribute 可以设置元素的属性值。

**4. 为什么不建议把用户输入直接放进 `innerHTML`？**
- [x] 可能被注入恶意 HTML 或程序代码
- [ ] 会让浏览器变慢
- [ ] innerHTML 只能用来显示数字

> 解析：innerHTML 会解析 HTML，用户输入若含有 script 或事件属性就可能造成 XSS。
:::

## 9-3 新增与删除元素

用 JavaScript 可以在页面上动态新增或移除元素。

```js
const list = document.querySelector("#list");

// 建立新元素
const item = document.createElement("li");
item.textContent = "项目三";

// 加到列表最后面
list.append(item);

// 加到最前面
list.prepend(item);

// 从页面上移除
item.remove();
```

**把数组变成列表**是很常见的用法：

```js
const fruits = ["苹果", "香蕉", "橘子"];
const list = document.querySelector("#list");

list.textContent = "";   // 先清空原本的内容

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```

也可以用 `insertAdjacentHTML` 或 `innerHTML`，但对用户数据请用 `createElement` 加 `textContent`，安全又清楚。

其他常用方法：

```js
el.before(newEl);   // 插在 el 前面
el.after(newEl);    // 插在 el 后面
el.replaceWith(newEl);   // 换掉 el
el.remove();        // 移除 el
```

:::tip[💡 小技巧]
要重画一份列表时，先 `list.textContent = ""` 清空，再把新的元素一个一个 `append` 进去；这比「一个一个找出来删掉」简单又不容易出错。
:::

:::warning[⚠️ 常见错误]
`append()` 接收的是「元素对象」，不是字符串：`list.append("项目三")` 虽然会加进去，但你要用字符串时请用 `insertAdjacentText` 或先 `createElement` 设置 `textContent`。要插入 HTML 字符串才用 `insertAdjacentHTML`。
:::

:::example[📝 例题 1：新增一个项目]
**题目**：在 `#list` 里新增一个 `<li>`，文字是「新项目」，并放到最后面。

**步骤**：

1. `const li = document.createElement("li");`。
2. `li.textContent = "新项目";`。
3. `document.querySelector("#list").append(li);`。

**解答**：

```js
const li = document.createElement("li");
li.textContent = "新项目";
document.querySelector("#list").append(li);
```
:::

:::example[📝 例题 2：把数组显示成列表]
**题目**：把 `["苹果", "香蕉", "橘子"]` 显示在 `<ul id="fruit-list">` 里。

**步骤**：

1. 选取 `#fruit-list` 并清空。
2. 遍历数组，每个水果建立一个 `<li>`，设置文字。
3. 把每个 `<li>` append 到列表。

**解答**：

```js
const fruits = ["苹果", "香蕉", "橘子"];
const list = document.querySelector("#fruit-list");
list.textContent = "";

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```
:::

:::quiz[🧠 小测 9-3]
**1. 要建立一个新的 `<li>` 元素，应使用哪个方法？**
- [x] `document.createElement("li")`
- [ ] `document.query("li")`
- [ ] `document.newElement("li")`

> 解析：createElement 用来建立新的元素节点。

**2. 把元素加到父元素的最后面，应使用哪个方法？**
- [x] `parent.append(child)`
- [ ] `parent.remove(child)`
- [ ] `child.append(parent)`

> 解析：append 由父元素调用，把子元素加到最后面。

**3. 要把列表清空，最简单的写法是？**
- [x] `list.textContent = ""`
- [ ] `list.deleteAll()`
- [ ] `list = null`

> 解析：把 textContent 设成空字符串会移除所有子节点，常被用来重画列表。

**4. 想把元素从画面上移除，要用哪个方法？**
- [x] `el.remove()`
- [ ] `el.hide()`
- [ ] `el.delete()`

> 解析：remove() 会把元素从 DOM 里移除。
:::

## 9-4 事件：addEventListener

当用户做了某件事（点击、输入、送出表单），浏览器会发出**事件**（event）。我们可以用 `addEventListener` 指定「事件发生时执行哪个函数」：

```js
const btn = document.querySelector("#btn");

btn.addEventListener("click", () => {
  console.log("按钮被按了！");
});
```

常用的事件：

| 事件 | 什么时候触发 |
| --- | --- |
| `click` | 点击元素 |
| `input` | 在输入框里打字、内容变化时 |
| `change` | 输入框失去焦点、下拉菜单改变等 |
| `submit` | 表单送出 |
| `keydown`／`keyup` | 按下／放开键盘 |

**读取用户的输入**：

```js
const input = document.querySelector("#name");
const output = document.querySelector("#output");

input.addEventListener("input", (event) => {
  output.textContent = `你好，${event.target.value}`;
});
```

回调函数会收到一个**事件对象** `event`：`event.target` 是触发事件的元素，`event.target.value` 是输入框当前的值。

**表单送出**：`submit` 事件默认会让页面重新整理，要用 `event.preventDefault()` 阻止它：

```js
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (input.value.trim() === "") return;

  const li = document.createElement("li");
  li.textContent = input.value;
  list.append(li);
  input.value = "";   // 清空输入框
});
```

这一段就是一个迷你待办列表：输入文字 → 按 Enter → 新增到列表。第 10 章会再加上保存到 `localStorage`，重新整理后数据还在。

:::tip[💡 小技巧]
在事件处理函数里，先用 `if (input.value.trim() === "") return;` 挡掉空的输入，是很常见的写法；`return` 会立刻离开函数，后面的程序就不执行了。
:::

:::warning[⚠️ 常见错误]
表单按送出按钮后页面一直重新整理，通常就是忘了写 `event.preventDefault()`。另外 `input.value` 永远是**字符串**，要拿来计算前记得用 `Number()` 转换。
:::

:::example[📝 例题 1：点击计数器]
**题目**：有一个按钮 `#btn` 和一个 `<span id="count">0</span>`。每按一次按钮，数字就加 1。

**步骤**：

1. 准备变量 `let count = 0;`。
2. 用 `addEventListener("click", ...)` 监听按钮。
3. 每按一次 `count++`，把新值写进 `#count` 的 `textContent`。

**解答**：

```js
let count = 0;
const btn = document.querySelector("#btn");
const span = document.querySelector("#count");

btn.addEventListener("click", () => {
  count++;
  span.textContent = count;
});
```
:::

:::example[📝 例题 2：阻止表单重新整理]
**题目**：为什么按下「送出」按钮后，页面立刻重新整理？要怎么阻止？

**步骤**：

1. 表单的 `submit` 事件默认行为是送出并重新载入页面。
2. 在 submit 的处理函数中调用 `event.preventDefault()`。
3. 之后就可以用 JavaScript 自己处理数据，不会重新整理。

**解答**：

```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("表单已拦截，不会重新整理");
});
```
:::

:::quiz[🧠 小测 9-4]
**1. 要在按钮被点击时执行函数，应使用哪个事件？**
- [x] `click`
- [ ] `hover`
- [ ] `load`

> 解析：click 事件会在用户点击元素时触发。

**2. 在 input 事件中，这些事件对象（event）的哪个属性可以拿到输入框当前的值？**
- [x] `event.target.value`
- [ ] `event.value.target`
- [ ] `event.input`

> 解析：event.target 是触发事件的元素，value 是它的值。

**3. 表单的 submit 事件一直让页面重新整理，应该用哪个方法阻止？**
- [x] `event.preventDefault()`
- [ ] `event.stop()`
- [ ] `return false` 就一定可以

> 解析：preventDefault() 会取消事件的默认行为（送出表单会重新整理页面）。

**4. 哪一个事件会在用户打字、内容变化时持续触发？**
- [x] `input`
- [ ] `click`
- [ ] `submit`

> 解析：input 事件在输入框内容改变时触发，适合实时预览。
:::

:::try[🧪 试试看]
在自己的电脑建立一个 `index.html`，贴上下面这段，然后用浏览器打开：按按钮看数字变化，再改改程序看看效果。

```html
<!DOCTYPE html>
<html lang="zh-Hans">
<head>
  <meta charset="UTF-8">
  <title>DOM 练习</title>
</head>
<body>
  <h1 id="title">你好</h1>
  <button id="btn">按我</button>
  <p id="status">还没按</p>
  <script>
    const btn = document.querySelector("#btn");
    const status = document.querySelector("#status");
    btn.addEventListener("click", () => {
      status.textContent = "你按了按钮！";
    });
  </script>
</body>
</html>
```
:::

:::challenge[🔥 挑战题]
做一个「待办列表」网页：一个输入框、一个「新增」按钮、一个列表。按新增或按 Enter 时，把输入框的文字变成新的列表项目（空的输入不要加）；每个项目点一下就能切换删除线（用 `classList.toggle` 搭配 CSS）。
:::

:::key[🔑 名词卡]
**DOM**：浏览器把 HTML 解析后建立的节点树，JavaScript 通过它修改网页。**querySelector**：用 CSS 选择器选取第一个符合的元素。**querySelectorAll**：选取所有符合的元素。**textContent**：元素的文字内容（纯文本）。**innerHTML**：元素的 HTML 内容（会解析 HTML，小心 XSS）。**classList**：操作元素 class 的方法（add、remove、toggle、contains）。**setAttribute／getAttribute**：设置与读取属性。**createElement**：建立新的元素。**append／prepend**：把元素加到最后面／最前面。**remove**：移除元素。**事件**：用户操作时由浏览器发出的通知。**addEventListener**：设置事件发生时执行的函数。**事件对象 event**：包含 `target` 等信息。**event.target.value**：输入框当前的值。**preventDefault**：取消事件的默认行为。
:::

:::exam[🏆 大测：第 9 章]
**1. 要选取 id 为 title 的元素，哪一种写法正确？**
- [x] `document.querySelector("#title")`
- [ ] `document.querySelector(".title")`
- [ ] `document.getElementById("title")` 以外的都不行

> 解析：# 代表 id 的 CSS 选择器；`.title` 是 class。

**2. `querySelectorAll("li")` 返回的是什么？**
- [x] 所有符合的 `<li>` 元素集合
- [ ] 第一个找到的 `<li>`
- [ ] 一个字符串

> 解析：querySelectorAll 会返回全部符合的元素（NodeList）。

**3. 要安全地把文字放进元素，用哪个属性最好？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `outerHTML`

> 解析：textContent 只会当成纯文本，不会解析 HTML，不会有 XSS 风险。

**4. `el.classList.toggle("open")` 会做什么？**
- [x] 有 open 就移除，没有就加上
- [ ] 直接加上 open
- [ ] 直接移除 open

> 解析：toggle 是切换，用来做开关最方便。

**5. 要建立一个新的 `<div>` 元素，应使用哪个方法？**
- [x] `document.createElement("div")`
- [ ] `document.querySelector("div")`
- [ ] `document.getDiv()`

> 解析：createElement 用来建立新的元素节点。

**6. 把子元素加到父元素最后面，是哪一个方法？**
- [x] `append`
- [ ] `remove`
- [ ] `querySelector`

> 解析：append 把元素附加到父元素的最后面。

**7. 在用户点击按钮时执行某段程序，正确的写法是？**
- [x] `btn.addEventListener("click", handler)`
- [ ] `btn.onClick = handler` 之外的写法都错
- [ ] `click(btn, handler)`

> 解析：标准做法是 addEventListener 加上事件名称与处理函数。

**8. `event.target.value` 通常用来做什么？**
- [x] 取得输入框当前的值
- [ ] 取得元素的位置
- [ ] 取得元素的 class

> 解析：event.target 是触发事件的元素，value 是它的值。

**9. 表单 submit 事件的默认行为是什么？**
- [x] 送出表单并重新载入页面
- [ ] 只是印出消息
- [ ] 打开新窗口

> 解析：表单默认会把数据送出到服务器并重新载入，通常用 preventDefault() 阻止。

**10. `el.remove()` 的作用是什么？**
- [x] 把元素从页面上移除
- [ ] 隐藏元素但保留空间
- [ ] 清空输入框

> 解析：remove() 会把元素从 DOM 里删除。

**11. 哪一个属性可以读取元素的文字内容？**
- [x] `textContent`
- [ ] `value`
- [ ] `style`

> 解析：textContent 是元素内的文字；value 主要用于表单元素。

**12. 输入框 `input.value` 的类型是什么？**
- [x] 字符串
- [ ] 数字
- [ ] 布尔值

> 解析：输入框的值永远是字符串，要计算时记得用 Number() 转换。
:::
