---
title: 'JavaScript 是什么？第一行程序'
order: 1
level: 2
minutes: 18
summary: '认识 JavaScript 的用途与运行环境，用浏览器控制台写下第一行程序 console.log，并学会看懂常见的错误信息。'
---

:::note[📌 本章重点]
JavaScript 是让网页「动起来」的程序语言。本章会说明它在哪里运行、用最简单的方式写下第一行程序 `console.log`，以及程序出错时怎么看信息、怎么修正。
:::

## 1-1 JavaScript 是什么？它在哪里运行

**JavaScript（常简称 JS）是网页的程序语言。** 一个网站通常由三种技术分工合作：

| 技术 | 负责什么 | 例子 |
| --- | --- | --- |
| HTML | 内容与结构 | 标题、段落、图片、按钮 |
| CSS | 外观与版面 | 颜色、字体、间距、排版 |
| JavaScript | 行为与交互 | 按下按钮后发生什么、表单检查、更新画面 |

HTML 和 CSS 做出来的页面是「静态」的：每个人看到的都一样，也不能回应你的操作。JavaScript 让页面可以「想一想再做反应」：验证你填的密码够不够长、算出购物车总金额、用鼠标拖拽图片、弹出提示信息。

JavaScript 常见的用途有：

- 让按钮、菜单、弹出窗口有反应
- 检查表单内容（例如 email 格式对不对）
- 向服务器要数据（例如查询天气、加载留言）
- 制作动画、交互图表与小游戏
- 在服务器上运行程序（通过 Node.js，本课程只作为可选练习）

JavaScript 是在 1995 年诞生于浏览器的语言，后来标准化成 **ECMAScript**（本书使用现代语法，对应 ECMAScript 2023 以后的版本）。它和 **Java** 是两种不同的语言，名字相似但没有关系，初学者常把两者混淆。

**JavaScript 可以在好几种环境运行：**

| 运行环境 | 怎么开始 | 适合 |
| --- | --- | --- |
| 浏览器的开发者控制台 | 按 `F12` → 切到 Console 标签页 | 马上试几行程序，不用安装 |
| HTML 文件加上 `<script>` | 用编辑器创建 `.html` 文件，用浏览器打开 | 让网页有交互（第 9 章） |
| Node.js | 安装 Node.js 后在终端机运行 `.js` 文件 | 练习程序、写小工具（可选） |
| 在线练习场 | 打开网页就能写 | 公用电脑不方便安装时 |

本章开始的所有练习，用**浏览器控制台**就能完成，不需要安装任何软件。

:::tip[💡 小技巧]
打开 Chrome 或 Edge 后，按 `Ctrl` + `Shift` + `J`（macOS 为 `Cmd` + `Option` + `J`）可以直接跳到控制台，不必再切标签页。
:::

:::warning[⚠️ 常见错误]
`JavaScript` 和 `Java` 是两种不同的语言。在搜索引擎或 AI 问答里查资料时，要搜索「JavaScript」而不是只打「Java」，否则会找到另一种语言的教程。
:::

:::example[📝 例题 1：判断该用哪种语言]
**题目**：小美想在网页上做一个「按下按钮就弹出提示」的功能。她应该用 HTML、CSS 还是 JavaScript？

**步骤**：

1. 按钮本身（长方形、上面的文字）是内容与结构 → HTML。
2. 按钮的颜色、圆角、字体是外观 → CSS。
3. 「按下按钮后的动作」是行为与交互 → JavaScript。

**解答**：JavaScript。
:::

:::example[📝 例题 2：选择运行环境]
**题目**：阿明在图书馆的公用电脑，不能安装软件，只想试写一行 JavaScript。他应该怎么做？

**步骤**：

1. 不能安装软件 → 不适合安装 Node.js。
2. 浏览器本来就有运行 JavaScript 的环境。
3. 打开浏览器，按 `F12` 进入控制台，在 Console 标签页输入 `console.log("Hello!")` 并按 Enter。

**解答**：使用浏览器的开发者控制台（Console）。
:::

:::quiz[🧠 小测 1-1]
**1. 网页上「按下按钮后发生什么事」，主要由哪一种技术负责？**
- [ ] HTML
- [ ] CSS
- [x] JavaScript

> 解析：HTML 管内容与结构、CSS 管外观，会「回应操作、改变行为」的是 JavaScript。

**2. 下列哪一个是 JavaScript 的运行环境？**
- [x] 浏览器的开发者控制台
- [ ] 电脑的电源设置
- [ ] 图片查看器

> 解析：浏览器内置 JavaScript 引擎，开发者控制台（Console）可以直接执行 JavaScript。

**3. 关于 JavaScript 和 Java 的关系，下列叙述何者正确？**
- [ ] JavaScript 是 Java 的简称
- [x] 两者是不同的语言，只是名字相似
- [ ] Java 只能在浏览器运行，JavaScript 只能在服务器运行

> 解析：JavaScript 和 Java 是两种不同的语言，只是名称相似，没有从属关系。

**4. 一个网站的三种主要技术，下列配对何者正确？**
- [x] HTML 管结构、CSS 管外观、JavaScript 管行为
- [ ] HTML 管行为、CSS 管结构、JavaScript 管外观
- [ ] 三种都只管外观

> 解析：HTML 内容与结构、CSS 外观与版面、JavaScript 行为与交互，是网页分工的基本观念。
:::

## 1-2 第一行程序：console.log

JavaScript 最常用的输出方式是 `console.log`。它会把括号里的内容打印到**控制台**（console）：

```js
console.log("Hello, world!");
```

在控制台输入这一行并按 Enter，会看到：

```text
Hello, world!
```

拆开来看：

- `console` 是浏览器内置的一个对象，代表「控制台」。
- `.log` 是 `console` 的**方法**（对象里的一个函数），意思是「记录一行信息」。
- 中间的句点 `.` 表示「取用 console 里面的 log」。
- 括号 `()` 里放的是要显示的内容。

**文字要放在引号里。** 双引号 `"..."` 和单引号 `'...'` 都可以，两边要一致：

```js
console.log("我是字符串");
console.log('单引号也可以');
console.log(2026);
console.log("价格：", 199);
```

上面四行分别输出 `我是字符串`、`单引号也可以`、`2026` 与 `价格： 199`。文字（称为**字符串**）要加引号，数字则不用；用逗号分隔多个值时，`console.log` 会把它们用空格接起来输出。

**注释**是写给人看、不会执行的说明文字：

```js
// 这是单行注释，从两个斜线到行尾都不会被执行
console.log("Hello"); // 也可以写在代码后面

/*
  这是多行注释，
  可以跨好几行。
*/
console.log("再见");
```

每一行完整的程序称为一个**语句**。JavaScript 的语句结尾可以加分号 `;`，也可以不加；本书习惯加上分号，让代码的界限清楚。

:::tip[💡 小技巧]
在控制台输入程序时，按 `Shift` + `Enter` 可以换行、继续输入下一行；按 `Enter` 才会执行。
:::

:::warning[⚠️ 常见错误]
引号一定要成对：`console.log("Hello);` 少了一个右引号，会出现语法错误。引号里如果要用到同一种引号，可以改用另一种：`console.log("她说 '你好'");`。
:::

:::example[📝 例题 1：输出问候语]
**题目**：请用一行 JavaScript 在控制台打印出「欢迎学习 JavaScript」。

**步骤**：

1. 要打印文字，使用 `console.log`。
2. 文字要放在引号内。
3. 结尾加上分号。

**解答**：

```js
console.log("欢迎学习 JavaScript");
```
:::

:::example[📝 例题 2：输出两行]
**题目**：请在同一支程序输出「我开始学 JavaScript」与「今天天气晴」两行。

**步骤**：

1. 每行输出各用一个 `console.log`。
2. 文字各自放在一对引号内。
3. 程序由上往下运行，画面会依序出现两行。

**解答**：

```js
console.log("我开始学 JavaScript");
console.log("今天天气晴");
```
:::

:::example[📝 例题 3：数字与文字]
**题目**：请输出「一本笔记本 45 元，三本共 135 元」这句话。

**步骤**：

1. 句子是文字，要用引号包起来。
2. 也可以用逗号分隔文字与数字：`console.log("三本共", 135, "元");`。
3. 注意 `135` 是数字，不用加引号；若加上引号会变成文字（第 2 章会说明差别）。

**解答**：

```js
console.log("一本笔记本 45 元，三本共 135 元");
// 或用逗号分隔多个值
console.log("三本共", 135, "元");
```
:::

:::quiz[🧠 小测 1-2]
**1. 要打印一行信息到控制台，应使用下列哪一行？**
- [x] `console.log("Hello");`
- [ ] `print("Hello");`
- [ ] `Console.Log("Hello");`

> 解析：JavaScript 的输出方法是 `console.log`，大小写有区分。

**2. 下列哪一行有语法错误？**
- [ ] `console.log("Hi");`
- [x] `console.log("Hi);`
- [ ] `console.log('Hi');`

> 解析：`console.log("Hi);` 少了右引号，字符串没有正确结束，会出现 SyntaxError。

**3. 在 JavaScript 中，数字 2026 要如何用 `console.log` 输出？**
- [x] `console.log(2026);`
- [ ] `console.log[2026];`
- [ ] `print(2026);`

> 解析：数字可以直接放在括号内，不必加引号；加了引号反而会变成文字。

**4. 下面哪一种写法是注释？**
- [x] `// 这是说明`
- [ ] `<> 这是说明`
- [ ] `# 这是说明`

> 解析：JavaScript 的单行注释用 `//`，多行注释用 `/* ... */`。
:::

## 1-3 在控制台与文件中运行程序

### 方法一：浏览器控制台（免安装，最方便）

1. 打开 Chrome、Edge 或 Firefox。
2. 按 `F12`（macOS 为 `Cmd` + `Option` + `I`）打开开发者工具。
3. 切到 **Console**（控制台）标签页。
4. 在光标闪烁的地方输入程序，例如 `console.log("Hi");`，按 Enter。
5. 下一行会出现 `Hi`，代表程序运行成功。

控制台运行完 `console.log` 后，通常还会显示一行 `undefined`。这是因为 `console.log` 本身没有返回值（返回 `undefined`），不是错误，可以忽略。

### 方法二：保存成 .js 文件，用 Node.js 运行（可选）

想保存程序、下次再运行，可以把程序保存成文件：

1. 用任何文字编辑器（例如 VS Code）新建文件，输入 `console.log("Hello from a file");`。
2. 保存时扩展名要用 `.js`，例如 `hello.js`。
3. 安装 Node.js（到 [nodejs.org](https://nodejs.org/) 下载 LTS 版）。
4. 打开终端机（Windows：搜索「命令提示符」或「PowerShell」），切换到文件所在的文件夹，输入：

```bash
node hello.js
```

5. 画面会打印出 `Hello from a file`。

### 方法三：HTML 的 script 标签（第 9 章会用到）

JavaScript 也可以放进网页：

```html
<script>
  console.log("来自网页的问候");
</script>
```

把这段放进 `.html` 文件，用浏览器打开，一样可以在控制台看到信息。

:::tip[💡 小技巧]
控制台按 ↑（上方向键）可以调回上一个输入过的命令，修改后再按 Enter 重新运行，不必重新输入。
:::

:::warning[⚠️ 常见错误]
在控制台输入完程序后没有按 Enter，画面不会有任何反应；按 Enter 才会执行。若一行程序输入一半就按 Enter 而出现错误，可以按 ↑ 调回来补完。
:::

:::example[📝 例题 1：第一次使用控制台]
**题目**：小华想用浏览器控制台打印出「我做到了」。请写出操作步骤。

**步骤**：

1. 打开浏览器，按 `F12` 打开开发者工具。
2. 切到 Console 标签页。
3. 输入 `console.log("我做到了");` 并按 Enter。
4. 看到下一行显示 `我做到了`，就成功了。

**解答**：打开控制台 → 输入 `console.log("我做到了");` → 按 Enter。
:::

:::example[📝 例题 2：保存并运行]
**题目**：小英把程序保存成 `hello.js`，想在自己的电脑上用 Node.js 运行。她该输入什么命令？

**步骤**：

1. 打开终端机。
2. 切换到 `hello.js` 所在的文件夹。
3. 输入 `node hello.js` 并按 Enter。

**解答**：

```bash
node hello.js
```
:::

:::quiz[🧠 小测 1-3]
**1. 在 Chrome 中打开开发者工具的快捷键是？（Windows）**
- [x] `F12`
- [ ] `F1`
- [ ] `F5`

> 解析：`F12`（或 `Ctrl` + `Shift` + `I`）可以打开开发者工具；`F5` 是刷新。

**2. 要把 JavaScript 保存成文件，扩展名通常是？**
- [x] `.js`
- [ ] `.py`
- [ ] `.html`

> 解析：JavaScript 文件的扩展名是 `.js`；`.html` 是网页、`.py` 是 Python。

**3. 控制台运行完 `console.log("Hi")` 后多显示一行 `undefined`，这是什么？**
- [x] 函数没有返回值的正常结果，不是错误
- [ ] 程序的严重错误
- [ ] 网络连接失败

> 解析：`console.log` 会打印信息，但它本身没有返回值，所以控制台显示 `undefined` 是正常的。

**4. 在控制台要调回前一个命令重新执行，可以按哪个键？**
- [x] ↑（上方向键）
- [ ] ↓（下方向键）
- [ ] `Esc`

> 解析：控制台会记住你输入过的命令，按 ↑ 可以调回来修改或重新运行。
:::

## 1-4 出错时：读懂错误信息

写程序时出现错误很正常。重要的不是避免所有错误，而是**看懂信息，知道去哪里改**。JavaScript 常见的错误可以分成几类：

| 错误类型 | 信息例子 | 意思 | 常见原因 |
| --- | --- | --- | --- |
| `SyntaxError` | `Unexpected end of input` | 语法写错，程序根本无法开始运行 | 少括号、少引号、少逗号 |
| `ReferenceError` | `x is not defined` | 找不到这个名字 | 拼错名称、还没声明变量 |
| `TypeError` | `foo is not a function` | 值的类型不对 | 把不是函数的东西当成函数调用 |

读错误信息时，可以照这个顺序：

1. **看错误类型**：是 `SyntaxError`、`ReferenceError` 还是 `TypeError`？
2. **看名字**：信息里写的 `x is not defined` 是哪个名字？通常就是拼错的地方。
3. **看位置**：信息后面的 `at ...:行号:栏号` 会指出发生在第几行。
4. **回到代码**：检查那个名字的拼法、引号与括号是否成对。

举例来说，输入：

```js
console.log("Hello);
```

会看到 `SyntaxError`。这是因为字符串没有正确结束，浏览器开始读后面所有的内容，直到最后发现不对才回报。再看：

```js
consoel.log("Hello");
```

会看到 `ReferenceError: consoel is not defined`。`console` 被拼成 `consoel`，浏览器找不到这个名字。改成正确的 `console.log` 就好了。

:::tip[💡 小技巧]
错误信息是给人看的线索，不是机器在骂你。先读一整句，找出「错误类型」与「名字」，再回去改，通常比盲目乱改快得多。
:::

:::warning[⚠️ 常见错误]
信息显示 `ReferenceError: myVar is not defined` 时，除了拼错，也可能是**引号没有成对**让代码断在奇怪的地方。检查顺序：先看引号，再看括号，最后看拼写。
:::

:::example[📝 例题 1：少了一个右括号]
**题目**：下面这一行出现什么错误？要怎么改？

```js
console.log("Hello"
```

**步骤**：

1. 错误类型是 `SyntaxError`。
2. 信息会指出「缺少 `)`」或「unexpected end of input」。
3. 调用函数时，左右括号要成对，所以在结尾补上 `)`。

**解答**：

```js
console.log("Hello");
```
:::

:::example[📝 例题 2：名字拼错了]
**题目**：代码写成 `cosole.log("Hi");`，会看到什么信息？如何修正？

**步骤**：

1. 信息是 `ReferenceError: cosole is not defined`。
2. 意思是浏览器找不到名叫 `cosole` 的东西。
3. 对照正确的拼法 `console`，把 `o` 和 `s` 调回正确位置。

**解答**：改回 `console.log("Hi");`。
:::

:::quiz[🧠 小测 1-4]
**1. `console.log("Hi";` 少了右括号，会出现哪一种错误？**
- [x] `SyntaxError`
- [ ] `ReferenceError`
- [ ] `TypeError`

> 解析：括号没有成对属于语法层面的错误，会回报 SyntaxError。

**2. 信息 `ReferenceError: consoel is not defined` 最可能的原因是什么？**
- [x] 把 `console` 拼错了
- [ ] 网络断线
- [ ] 没有按 Enter

> 解析：ReferenceError 表示找不到这个名字，这里是因为 `console` 被拼成 `consoel`。

**3. 读错误信息时，最先要看的是什么？**
- [x] 错误类型与提到的名字
- [ ] 错误信息的长短
- [ ] 屏幕的亮度

> 解析：先看错误类型（SyntaxError、ReferenceError 等）与信息里提到的名字，就能判断要去哪里改。

**4. 下列哪一种错误最可能是「值的类型不对」造成的？**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `ReferenceError`

> 解析：TypeError 表示值不是预期的类型，例如把不是函数的东西当作函数调用。
:::

:::try[🧪 试试看]
打开浏览器的开发者控制台，依序输入下面三行，每次按 Enter 后观察结果：

1. `console.log("Hello");`
2. `console.log("Hello);`（故意少一个引号，看看错误信息）
3. `consoel.log("Hello");`（故意拼错，看看错误信息）
:::

:::challenge[🔥 挑战题]
写三行 `console.log`，分别打印出你的名字、你今年想学会的一项技能，以及「我从 2026 年开始学 JavaScript」。保存成 `.js` 文件并用 Node.js 运行（或粘贴到控制台运行）。
:::

:::key[🔑 名词卡]
**JavaScript**：让网页有行为与交互的程序语言，标准名称是 ECMAScript。**HTML**：网页的内容与结构。**CSS**：网页的外观与版面。**console**：浏览器内置的控制台对象。**console.log**：把内容打印到控制台的方法。**控制台（Console）**：浏览器开发者工具里可以运行程序、看信息的地方。**Node.js**：让 JavaScript 可以在浏览器以外运行（例如电脑上的终端机）的运行环境。**字符串**：文字，写在引号中。**注释**：不会执行的说明文字，用 `//` 或 `/* */`。**SyntaxError**：语法错误。**ReferenceError**：找不到名字。**TypeError**：类型不对。**语句**：一行完整的程序。
:::

:::exam[🏆 大测：第 1 章]
**1. 网页的「行为与交互」由哪一种技术负责？**
- [x] JavaScript
- [ ] HTML
- [ ] CSS

> 解析：HTML 管内容与结构、CSS 管外观，行为与交互交给 JavaScript。

**2. 下列哪一个环境不需要安装任何软件，就能运行 JavaScript？**
- [x] 浏览器的开发者控制台
- [ ] Node.js
- [ ] Thonny

> 解析：浏览器内置 JavaScript 引擎，控制台（Console）打开就能用。

**3. `console.log("Hi")` 的作用是什么？**
- [x] 把 `Hi` 打印到控制台
- [ ] 把 `Hi` 保存成文件
- [ ] 关闭网页

> 解析：`console.log` 的用途是把括号里的内容输出到控制台。

**4. 下列哪一行是正确的 JavaScript？**
- [x] `console.log("Hello");`
- [ ] `print("Hello");`
- [ ] `console.log(Hello);`

> 解析：JavaScript 用 `console.log`，文字要加引号。

**5. 数字 100 在 `console.log` 中要如何写？**
- [x] `console.log(100);`
- [ ] 只能写成 `console.log("100");`
- [ ] 一定要用中括号 `console.log[100];`

> 解析：数字直接放在括号内即可；加上引号会变成文字。

**6. 单行注释的写法是什么？**
- [x] `// 说明`
- [ ] `<!-- 说明 -->`
- [ ] `/* 说明`（没有结尾）

> 解析：单行注释用 `//`，多行注释才是 `/* ... */`。

**7. `console.log("Hello);` 出现错误，原因是什么？**
- [x] 字符串少了右引号
- [ ] 没有加注释
- [ ] 没有用分号

> 解析：引号必须成对，少右引号会造成字符串没有结束的语法错误。

**8. 信息 `ReferenceError: x is not defined` 表示什么？**
- [x] 代码中找不到名为 x 的东西
- [ ] 电脑内存不足
- [ ] x 的数字太大了

> 解析：ReferenceError 表示名称找不到，通常是拼错或尚未声明。

**9. 哪一种错误最可能来自「括号没有成对」？**
- [x] `SyntaxError`
- [ ] `TypeError`
- [ ] `ReferenceError`

> 解析：括号、引号没成对属于语法错误（SyntaxError）。

**10. 运行完 `console.log("Hi");` 后控制台多出一行 `undefined`，代表什么？**
- [x] 函数没有返回值的正常结果
- [ ] 程序已经损坏
- [ ] 浏览器坏掉了

> 解析：`console.log` 本身不会返回值（返回 undefined），控制台显示出来是正常的。

**11. 想把程序保存成文件让 Node.js 运行，扩展名应该用？**
- [x] `.js`
- [ ] `.html`
- [ ] `.css`

> 解析：JavaScript 文件的扩展名是 `.js`。

**12. JavaScript 和 Java 的关系是？**
- [x] 两种不同的语言，只是名字相似
- [ ] JavaScript 是 Java 的旧名称
- [ ] Java 是 JavaScript 的简写

> 解析：两者没有从属关系，只是名称经常被混淆。
:::
