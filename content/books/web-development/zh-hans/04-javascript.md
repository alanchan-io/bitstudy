---
title: 'JavaScript：让页面动起来'
order: 4
level: 2
minutes: 23
summary: '从变数、型别与函式建立程式思维，接著透过 DOM 操作与事件让页面回应使用者，再以 Promise、async／await 与 fetch 处理异步资料，最后学会用模组拆分档案并以错误处理让程式稳健可靠。'
---

:::note[📌 本章重点]
前两章写出的页面有清楚的 HTML 骨架，也有赏心悦目的 CSS 外观，但按下去仍毫无反应——它还只是一张精美的静态海报。JavaScript 是让页面「活起来」的语言：它能读取使用者输入、即时更新画面、向后端要资料，并在事情出错时妥善应对。本章从最基础的变数与函式起步，一路走到 DOM 事件、异步请求与模组化，替接下来的后端与 API 章节打下必备的程式根基。
:::

## 4-1 变数、型别与函式

JavaScript 在浏览器内执行，负责帮页面加上行为。通常在 HTML 的 `</body>` 前以 `<script src="app.js" defer></script>` 引入外部档案；`defer` 会等 HTML 解析完成后再执行，避免元素尚未出现就急著操作。

**变数**用来替资料取名字，现代以 `const` 与 `let` 宣告，应尽量避免早期的 `var`：

| 宣告方式 | 能否重新指派 | 作用域 | 使用建议 |
| --- | --- | --- | --- |
| `const` | 不可 | 区块 `{}` | 预设首选，语意清楚 |
| `let` | 可以 | 区块 `{}` | 需要重新赋值时才用 |
| `var` | 可以 | 函式层级 | 旧语法，易生提升与重复宣告问题，不建议 |

**型别**决定资料能做什么运算：

| 型别 | 范例 | 说明 |
| --- | --- | --- |
| 字串（String） | `'哈啰'` | 文字，可用单引号、双引号或样板字串 |
| 数字（Number） | `42`、`3.14` | 整数与浮点数共用一种型别 |
| 布林（Boolean） | `true`、`false` | 真伪值，常见于条件判断 |
| `null`／`undefined` | `null`、`undefined` | 前者为明确指定「没有值」，后者为尚未赋值 |
| 对象（Object） | `{ name: '小志' }` | 键值对的集合 |
| 阵列（Array） | `[1, 2, 3]` | 有顺序的资料清单 |

比对时请用**严格相等** `===`，它会同时检查值与型别；宽松相等 `==` 会偷偷转换型别，例如 `0 == false` 为 `true`，但 `0 === false` 为 `false`。**函式**把可重复使用的逻辑包起来，接收参数并回传结果，例如 `function calcTotal(price, count) { return price * count; }`；也可用箭头函式 `(n) => n * 2` 精简表达。样板字串以反引号包住、用 `${...}` 嵌入变数，比字串相加更好读。

:::tip[💡 小技巧]
宣告变数先写 `const`，只有确定需要重新指派才改成 `let`。这能减少误改资料的机会，也让读程式的人一眼看出「这个值会不会变」。比较一律用 `===`，并用 `typeof` 或 `Array.isArray()` 确认型别。
:::

:::warning[⚠️ 常见错误]
把字串与数字直接相加：`'总数：' + 3 + 2` 会得到 `'总数：32'`，因为一旦遇到字串，后面的数字都被当成文字串接。应先完成数值运算再转为字串，例如 `` `总数：${3 + 2}` ``。另一个常见失误是把 `=`（指派）写在 `if` 条件里，判断相等要用 `===`。
:::

:::example[📝 例题 1：判断折扣计算的结果]
**题目**：写一支程式计算购物车金额：商品单价 `250` 元、数量 `4` 件，若总额达 `1000` 元则打八折。请写出变数宣告、条件判断与最终金额。

**步骤**：

1. 用 `const` 宣告不变的单价与数量，先算原价 `subtotal`。
2. 用 `if` 判断是否达折扣门槛，达标则乘以 `0.8`。
3. 最终金额会被调整，因此用 `let` 宣告并输出。

```javascript
const unitPrice = 250;
const count = 4;
let total = unitPrice * count;
if (total >= 1000) total *= 0.8;
console.log(total); // 800
```

**解答**：原价为 `1000` 元，符合折扣条件，打八折后为 `800` 元。`total` 需要重新指派故用 `let`，单价与数量不变故用 `const`。
:::

:::example[📝 例题 2：把重复逻辑抽成函式]
**题目**：三个订单都要算运费，规则为「满 `500` 元免运，否则收 `60` 元」。请设计一个函式并示范处理三笔金额。

**步骤**：

1. 找出会变动的输入（订单金额），作为函式参数。
2. 把「满额免运」规则写成函式主体并回传运费。
3. 对三笔金额分别呼叫，避免重复贴上相同的 `if` 判断。

```javascript
function getShippingFee(amount) {
  return amount >= 500 ? 0 : 60;
}
for (const amount of [320, 580, 120]) {
  console.log(`${amount} 元 → 运费 ${getShippingFee(amount)} 元`);
}
```

**解答**：抽成函式后规则只维护一处，日后改为满 `600` 元免运，只需改函式，三笔订单自动生效，这正是函式的复用价值。
:::

:::quiz[🧠 小测 4-1]
**1. 下列哪个宣告方式，适合「之后需要重新指派」的总金额？**
- [x] `let total = 0;`
- [ ] `const total = 0;`
- [ ] `var` 是唯一合法写法

> 解析：`let` 允许重新指派且具有区块作用域；`const` 一经指派便不能再改，`var` 则是应避免的旧语法。

**2. `0 === false` 的运算结果为何？**
- [x] `false`，因为严格相等会一并比较型别
- [ ] `true`，因为两者都被视为假值
- [ ] 会掷出错误

> 解析：`===` 要求值与型别都相同；`0` 是数字、`false` 是布林，故为 `false`。改用 `==` 才会因型别转换得到 `true`。

**3. 想让函式在未传入折扣时预设不打折扣，该如何撰写？**
- [x] `function f(price, discount = 0) { ... }`
- [ ] `function f(price, discount == 0) { ... }`
- [ ] 仍必须手动传入第二个参数

> 解析：参数预设值用 `=` 指定，呼叫时省略该参数便会自动采用预设值 `0`。
:::

## 4-2 DOM 操作与事件

浏览器载入 HTML 后，会把标签转成一棵由对象组成的树，称为**文件对象模型（DOM）**。JavaScript 正是透过操作这棵树，改变页面内容、样式与结构。**选取元素**是第一步：

| 方法 | 回传 | 适用情境 |
| --- | --- | --- |
| `querySelector(selector)` | 第一个符合的元素 | 用 CSS 选择器抓单一元素 |
| `querySelectorAll(selector)` | 所有符合的元素（NodeList） | 一次处理多个同类元素 |
| `getElementById(id)` | 指定 `id` 的元素 | 已知唯一识别码时 |

选到元素后可读写内容与属性：`textContent` 读写纯文字、`classList.add()`／`toggle()` 切换 CSS 类别、`value` 读取表单输入、`createElement()` 与 `append()` 动态新增元素。**事件**是使用者或浏览器发出的动作，例如点击、输入、送出表单，以 `addEventListener` 注册监听函式，例如 `btn.addEventListener('click', () => { ... })`。监听函式会收到**事件对象**，常用 `event.target`（实际触发的元素）、`event.preventDefault()`（阻止表单送出等预设行为）与 `event.stopPropagation()`（阻止事件冒泡）。

:::tip[💡 小技巧]
样式交给 CSS、行为交给 JavaScript：与其用 `element.style.color = 'red'` 硬写样式，不如用 `classList.toggle('active')` 切换类别，由 CSS 定义外观。若要监听列表中许多子元素的点击，可把监听器挂在共同父元素上，利用事件冒泡与 `event.target` 判断来源，这叫「事件委派」，新增子项目时不必重新绑定。
:::

:::warning[⚠️ 常见错误]
在 DOM 尚未解析完就执行 `querySelector`，拿到 `null` 后存取 `.value` 便会抛出 `TypeError`。请把 script 放在 `</body>` 前或加上 `defer`。另一个高风险错误是把使用者输入直接放进 `innerHTML`，若输入含恶意标签便可能触发跨网站脚本攻击（第 7 章会详谈）；显示使用者文字一律用 `textContent`。
:::

:::example[📝 例题 1：做一个字数统计器]
**题目**：页面上有 `<textarea id="note">` 与 `<span id="count">0</span>`。请写程式，让使用者每输入一个字就即时更新字数。

**步骤**：

1. 取得 textarea 与显示字数的 span 元素。
2. 监听 `input` 事件，它会在每次内容变动时触发。
3. 读取 `textarea.value`，去前后空白后取长度，写入 `span.textContent`。

```javascript
const note = document.querySelector('#note');
const count = document.querySelector('#count');
note.addEventListener('input', () => {
  count.textContent = note.value.trim().length;
});
```

**解答**：使用 `input` 而非 `click`，才能即时反映每次输入；以 `textContent` 更新数字，安全且不破坏既有结构。
:::

:::example[📝 例题 2：表单送出与预设行为]
**题目**：登入表单 `<form id="loginForm">` 送出时，希望先拦截并在主控台印出帐号，而不是让浏览器重新整理整页。请写出程式并说明关键一行。

**步骤**：

1. 取得表单元素，监听 `submit` 事件。
2. 一开始呼叫 `event.preventDefault()` 阻止预设的整页送出。
3. 从表单内的输入栏位取值并印到主控台。

```javascript
const form = document.querySelector('#loginForm');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const account = form.querySelector('#account').value;
  console.log('送出帐号：', account);
});
```

**解答**：关键是 `event.preventDefault()`。少了它，表单会依浏览器预设行为重新载入页面，后续输出便一闪而过，甚至根本看不到。
:::

:::quiz[🧠 小测 4-2]
**1. 想一次取得页面上所有 `.item` 元素，应使用哪个方法？**
- [x] `document.querySelectorAll('.item')`
- [ ] `document.querySelector('.item')`
- [ ] `document.getElementById('.item')`

> 解析：`querySelectorAll` 回传所有符合选择器的元素集合；`querySelector` 只回传第一个，`getElementById` 依 `id` 抓单一元素。

**2. 要显示使用者在输入框填写的文字，较安全的做法是？**
- [x] 设定元素的 `textContent`
- [ ] 设定元素的 `innerHTML`
- [ ] 直接把文字写进 `style` 属性

> 解析：`textContent` 只当纯文字处理，会转义特殊字元；`innerHTML` 会解析标签，放入使用者输入时可能引发脚本注入。

**3. 表单送出时不想让浏览器重新整理页面，应在监听函式中呼叫？**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.target.reset()`

> 解析：`preventDefault()` 阻止浏览器预设行为（如表单送出）；`stopPropagation()` 是阻止事件冒泡，两者用途不同。
:::

## 4-3 异步与 fetch

向后端要资料或等待计时器都需要时间。若 JavaScript 一直停下来等，页面就会整个卡住；因此浏览器采用**异步**机制：先登记「等会儿做完再执行」，趁等待时继续处理其他事。**Promise（承诺）**代表「未来才会完成」的结果，具备三种状态：

| 状态 | 意义 | 对应处理 |
| --- | --- | --- |
| `pending`（待定） | 还在进行中 | — |
| `fulfilled`（已兑现） | 成功，拿到结果 | `.then()` 或 `await` |
| `rejected`（已拒绝） | 失败，拿到原因 | `.catch()` 或 `try/catch` |

相较于一层层 `.then()`，现代写法偏好 `async`／`await`：在函式前加 `async`，即可在函式内用 `await` 等待 Promise 完成，读起来像同步程式码。**fetch** 是浏览器内建、用来发出 HTTP 请求的界面，回传 Promise，常见写法重点如下：

| 需求 | fetch 写法重点 |
| --- | --- |
| 取得资料 | `fetch(url)`，预设为 GET |
| 送出 JSON | 加 `method: 'POST'`、`headers: { 'Content-Type': 'application/json' }`、`body: JSON.stringify(data)` |
| 确认成功 | 检查 `response.ok`（状态码 200–299） |
| 解析回应 | `await response.json()`，同样是异步 |

:::tip[💡 小技巧]
`fetch` 只在「网路根本连不上」时才会拒绝；即使服务器回传 `404` 或 `500`，Promise 仍会成功兑现，只是 `response.ok` 为 `false`。所以每次 fetch 后都要先检查 `response.ok`，再解析 `response.json()`。若有多个彼此独立的请求，用 `Promise.all([fetch(a), fetch(b)])` 同时发出，比逐个 `await` 快得多。
:::

:::warning[⚠️ 常见错误]
忘记在 `fetch` 或 `response.json()` 前加 `await`，结果操作到尚未完成的 Promise，画面显示 `[object Promise]` 或 `undefined`。另一个常见失误是在一般函式里直接写 `await` 却忘了标记 `async`，会立刻产生语法错误。送出 JSON 时若忘了设 `Content-Type` 标头或忘了 `JSON.stringify`，后端也可能读不到正确的请求主体。
:::

:::example[📝 例题 1：异步载入并显示文章标题]
**题目**：后端提供 `GET /api/posts`，回传含 `id` 与 `title` 的 JSON 阵列。请写程式把标题逐条显示到 `<ul id="postList">`，并处理失败情况。

**步骤**：

1. 宣告 `async` 函式，以 `await fetch('/api/posts')` 发出请求。
2. 检查 `response.ok`，失败便掷出错误；成功则以 `await response.json()` 取得阵列。
3. 清空清单后逐一建立 `<li>`，用 `textContent` 填入标题；`catch` 显示友善提示。

```javascript
async function renderPosts() {
  const list = document.querySelector('#postList');
  try {
    const res = await fetch('/api/posts');
    if (!res.ok) throw new Error('服务器回应异常');
    const posts = await res.json();
    list.replaceChildren();
    for (const post of posts) {
      const li = document.createElement('li');
      li.textContent = post.title;
      list.append(li);
    }
  } catch (err) {
    list.textContent = '暂时无法载入文章，请稍后再试。';
    console.error(err);
  }
}
renderPosts();
```


**解答**：先检查状态、再解析 JSON、最后更新 DOM；`replaceChildren()` 一次清空旧内容，避免重复渲染时越叠越多。错误分支同时给使用者提示并保留主控台纪录，兼顾体验与除错。
:::

:::example[📝 例题 2：并行请求的性能差异]
**题目**：页面需同时取得「作者清单」与「分类清单」两个 API。比较「依序 await」与「Promise.all 同时发出」的等待时间，并写出较佳实作。

**步骤**：

1. 假设两请求各需 300 毫秒，依序 `await` 会花约 600 毫秒，因为第二个得等第一个完成。
2. 先建立两个 fetch 的 Promise，再交给 `Promise.all` 一起等待，总时间约 300 毫秒。
3. 解构回传结果，交给后续渲染。

```javascript
async function loadMeta() {
  const [a, b] = await Promise.all([
    fetch('/api/authors'), fetch('/api/categories'),
  ]);
  if (!a.ok || !b.ok) throw new Error('载入基本资料失败');
  return { authors: await a.json(), categories: await b.json() };
}
```

**解答**：两笔请求彼此没有依赖，就该并行发出以缩短等待；只有「下一笔需要上一笔的结果」时，才适合依序 `await`。
:::

:::quiz[🧠 小测 4-3]
**1. 服务器回传 404 时，`fetch` 的 Promise 会如何？**
- [x] 仍会成功兑现，但 `response.ok` 为 `false`
- [ ] 自动进入 `catch` 并掷出错误
- [ ] 直接回传 `null`

> 解析：`fetch` 仅在网路层失败时拒绝；HTTP 错误状态需自行检查 `response.ok` 或 `response.status`。

**2. 把 JavaScript 对象转成 JSON 字串放进请求主体，应使用？**
- [x] `JSON.stringify(data)`
- [ ] `JSON.parse(data)`
- [ ] `data.toString()`

> 解析：`stringify` 把对象转成 JSON 字串；`parse` 则是反向，把 JSON 字串转回对象。

**3. 两个互不依赖的请求，想缩短总等待时间，较适合？**
- [x] 以 `Promise.all` 同时发出
- [ ] 在回圈中逐一 `await`
- [ ] 改用 `setTimeout` 延迟第二个请求

> 解析：同时发出可让请求并行进行，总耗时取决于最慢的那一个，而非两者相加。
:::

## 4-4 模组化与错误处理

程式越写越长，全塞进一个档案会难读、难改，也容易让变数互相干扰。**模组化**依职责拆成多个档案，再透过 `export` 与 `import` 串接，并在 HTML 以 `<script type="module" src="app.js">` 载入。模组各自拥有独立作用域，不会污染全域变数，且预设以 `defer` 方式执行；除了具名汇出，也可用 `export default` 汇出一个主要值。

**错误处理**让程式在意外发生时不至于整个崩溃，以 `try / catch / finally` 捕捉例外，必要时用 `throw` 主动抛出，例如 `if (amount < 0) throw new TypeError('金额不得为负');`。常见的内建错误型别：

| 错误型别 | 典型原因 |
| --- | --- |
| `SyntaxError` | 语法写错，程式无法解析 |
| `ReferenceError` | 使用了未宣告的变数 |
| `TypeError` | 对不适合的型别操作，例如读取 `null` 的属性 |
| `RangeError` | 数值超出允许范围，例如无限递回 |

:::tip[💡 小技巧]
拆分模组依「职责」而非「档案大小」：例如 `api.js` 专管送出请求、`format.js` 专管格式化、`app.js` 负责串接与事件。除错时善用 `console.log`、`console.error` 与开发者工具的中断点，先看错误型别与讯息，再沿著呼叫堆叠定位，比逐行猜快得多。
:::

:::warning[⚠️ 常见错误]
写出空的 `catch (e) {}` 或只用 `console.log` 印过就当处理完毕，让错误悄悄被吞掉、使用者毫无反应。另一个高频失误是 HTML 忘记加 `type="module"`，或 `import` 路径漏写 `.js` 副档名，浏览器便会报错找不到模组。模组路径必须是相对路径并含完整副档名。
:::

:::example[📝 例题 1：把 API 逻辑拆成模组]
**题目**：一个档案同时包含「格式化价格」与「取得商品」两段逻辑，且被三个页面重复使用。请说明如何拆成模组，并写出汇入方式。

**步骤**：

1. 建立 `format.js`，汇出 `formatPrice` 把数字转成含千分位与币别的字串。
2. 建立 `api.js`，汇出 `fetchProducts` 发出 `GET /api/products` 并检查状态。
3. 在 `app.js` 汇入两者，专心处理渲染与事件。

```javascript
// format.js
export function formatPrice(amount) {
  return `${amount.toLocaleString('zh-TW')} 元`;
}
// api.js
export async function fetchProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('无法取得商品资料');
  return res.json();
}
// app.js
import { formatPrice } from './format.js';
import { fetchProducts } from './api.js';
const products = await fetchProducts();
console.log(formatPrice(products[0].price));
```

**解答**：拆分后每个模组只做一件事，两者都能被不同页面重用；日后 API 网址或价格格式改变，只需修改对应的单一档案。
:::

:::example[📝 例题 2：用 try/catch 守护表单解析]
**题目**：表单送出时需把输入的价格字串转成数字并计算总额。请写出安全的解析流程，确保输入非数字时显示错误提示而不中断。

**步骤**：

1. 将转换与合法性检查包成 `parseAmount`，不合格就 `throw new TypeError`。
2. 在事件处理中以 `try` 呼叫，成功才更新画面。
3. 在 `catch` 把 `error.message` 显示给使用者，并以 `return` 提前结束。

```javascript
function parseAmount(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new TypeError('请输入有效的非负金额');
  return n;
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const msg = document.querySelector('#msg');
  try {
    msg.textContent = `结果：${parseAmount(document.querySelector('#price').value) * 2} 元`;
  } catch (error) {
    msg.textContent = error.message;
  }
});
```

**解答**：把可能出错的输入集中验证并抛出明确错误，再由 `catch` 统一转成使用者看得懂的提示，既能防止 `NaN` 污染计算，也让程式维持运作。
:::

:::quiz[🧠 小测 4-4]
**1. 在 HTML 中载入 ES 模组，`<script>` 标签应加上哪个属性？**
- [x] `type="module"`
- [ ] `type="javascript"`
- [ ] `async="module"`

> 解析：`type="module"` 告诉浏览器以模组方式解析，享有独立作用域并预期 `import`／`export` 语法。

**2. 对 `null` 取值属性（如 `null.value`）会引发哪种错误？**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `RangeError`

> 解析：对不适合的型别执行操作会抛出 `TypeError`；`SyntaxError` 是语法错误，`RangeError` 是数值越界。

**3. 关于 `finally` 区块，下列叙述何者正确？**
- [x] 不论 `try` 成功或进入 `catch`，它都会执行
- [ ] 只有发生错误时才执行
- [ ] 只有没发生错误时才执行

> 解析：`finally` 适合放置一定要执行的收尾工作，例如关闭载入状态或释放资源。
:::

:::try[🧪 试试看]
在开发者工具的主控台练习本章语法：先用 `const` 与 `let` 各宣告一个变数，试著重新指派 `const` 观察错误讯息；再找一个常逛的网站，于「网路」分页挑一笔回传 JSON 的请求，复制其网址，在自己的页面用 `fetch` 与 `async／await` 取得资料并显示到画面上。最后刻意把网址改错，观察 `response.ok` 与 `catch` 如何帮你接住失败。
:::

:::challenge[🔥 挑战题]
做一个「天气小卡」互动组件：输入城市名称后，向公开天气 API（或自建测试 API）异步取得资料，显示温度与天气描述，并满足以下要求——(1) 请求期间显示「载入中」；(2) 查无城市或服务器错误时显示友善讯息；(3) 把「格式化温度」与「发出请求」拆成两个模组；(4) 以 `try/catch` 处理输入验证与异步失败。画出模组之间资料流动的顺序，并说明每一层的职责。
:::

:::key[🔑 名词卡]
**JavaScript**：在浏览器执行、为页面加入行为的程式语言。**变数（const／let）**：替资料命名，`const` 不可重新指派、`let` 可以。**严格相等（===）**：同时比较值与型别的运算子。**函式**：可重复呼叫的程式区块，接收参数并回传结果。**DOM（文件对象模型）**：浏览器将 HTML 转成的树状对象，供程式读写页面。**事件（event）**：使用者或浏览器触发的动作，以 `addEventListener` 监听。**事件委派**：把监听器挂在父元素，靠冒泡处理子元素事件。**异步（asynchronous）**：不必等待工作完成即可继续执行其他任务。**Promise**：代表异步结果的对象，有 pending、fulfilled、rejected 三态。**async／await**：以类似同步的语法撰写异步程式。**fetch**：浏览器内建、用来发出 HTTP 请求的界面。**模组（ES Module）**：以 `export`／`import` 拆分与复用程式码的机制。**例外处理（try／catch／finally）**：捕捉并妥善应对执行期错误的结构。
:::

:::exam[🏆 大测：第 4 章]
**1. 下列哪种变数宣告方式，具有区块作用域且允许重新指派？**
- [x] `let`
- [ ] `const`
- [ ] `var`

> 解析：`let` 具区块作用域且可重新指派；`const` 不可重新指派，`var` 为函式作用域的旧语法。

**2. `typeof []` 的回传结果为何？**
- [x] `'object'`
- [ ] `'array'`
- [ ] `'undefined'`

> 解析：阵列在 JavaScript 中属于对象，故 `typeof` 回传 `'object'`；若要判断阵列，应使用 `Array.isArray()`。

**3. 想确认表单输入框目前的值，应读取哪个属性？**
- [x] `value`
- [ ] `textContent`
- [ ] `innerHTML`

> 解析：表单控制项的内容透过 `value` 读写；`textContent` 与 `innerHTML` 用在一般元素。

**4. 显示使用者填写的暱称，为避免脚本注入应使用？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `document.write()`

> 解析：`textContent` 只当纯文字呈现，会转义特殊字元，是显示使用者输入的安全选择。

**5. 表单 `submit` 事件中不希望整页重新整理，应呼叫？**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.preventDefaultAll()`

> 解析：`preventDefault()` 阻止浏览器预设行为；`stopPropagation()` 则是阻止事件冒泡。

**6. Promise 的三种状态不包含下列哪一项？**
- [x] `cancelled`
- [ ] `pending`
- [ ] `rejected`

> 解析：Promise 只有 pending（待定）、fulfilled（已兑现）、rejected（已拒绝）三种状态。

**7. 关于 `fetch` 对 500 状态码的处理，何者正确？**
- [x] Promise 仍成功兑现，须检查 `response.ok`
- [ ] 自动触发 `catch`
- [ ] 回传 `undefined`

> 解析：`fetch` 仅在网路失败时拒绝；HTTP 错误状态需自行以 `response.ok` 判断。

**8. 传送 JSON 请求主体时，正确的组合是？**
- [x] `headers: { 'Content-Type': 'application/json' }` 搭配 `body: JSON.stringify(data)`
- [ ] `body: JSON.parse(data)` 且不设标头
- [ ] 直接把对象指派给 `body`

> 解析：请求主体须为字串，故以 `JSON.stringify` 编码，并用 `Content-Type` 标头告知后端格式。

**9. 两个互不依赖的 API 请求，为缩短总耗时应采用？**
- [x] `Promise.all`
- [ ] 依序 `await`
- [ ] `setTimeout` 轮流触发

> 解析：并行发出可让请求同时进行，总时间取决于最慢者，而非逐一相加。

**10. 关于 ES 模组与错误处理，下列叙述何者正确？**
- [x] 以 `type="module"` 载入，并用 `export`／`import` 串接；`try/catch` 可捕捉执行期例外
- [ ] 模组会共用全域变数，容易互相覆盖
- [ ] 省略 `catch` 区块不影响错误处理

> 解析：模组具独立作用域，需明确汇出汇入；省略 `catch` 会让错误被吞掉，无法妥善告知使用者。
:::
