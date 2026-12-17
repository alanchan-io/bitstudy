---
title: 'CSS 入门：样式与选择器'
order: 6
level: 1
minutes: 20
summary: '认识 CSS 的三种写法与外部样式表，学会元素、class、id 选择器，设置颜色、字体与对齐，并理解层叠、继承与优先级。'
---

:::note[📌 本章重点]
前五章都在写 HTML：把内容放上网页。但纯 HTML 的页面是白底黑字，丑丑的。从这章开始学 **CSS**，让网页有颜色、有字体、有大小。CSS 的语法很简单：选一个（或一些）元素，然后告诉浏览器“它们要长什么样子”。
:::

## 6-1 CSS 是什么：三种写法与外部样式表

CSS 规则的基本长相是这样：

```css
h1 {
  color: #0c6b5d;
  font-size: 32px;
}
```

| 部分 | 名称 | 说明 |
| --- | --- | --- |
| `h1` | 选择器（selector） | 指定要套用样式的元素 |
| `{ ... }` | 规则区块 | 里面放一条一条的声明 |
| `color` | 属性（property） | 要调整的项目，例如颜色 |
| `#0c6b5d` | 值（value） | 这个属性的设置 |
| `color: #0c6b5d;` | 声明 | 属性与值，后面要加分号 `;` |

CSS 有三种写在 HTML 里的方法：

**方法一：行内样式**，写在元素的 `style` 属性里。

```html
<p style="color: red;">这一段是红字。</p>
```

**方法二：内部样式表**，写在 `<head>` 的 `<style>` 标签里。

```html
<head>
  <meta charset="UTF-8">
  <title>我的页面</title>
  <style>
    p { color: red; }
  </style>
</head>
```

**方法三：外部样式表**，把 CSS 写在另一个 `.css` 文件，再用 `<link>` 接进来。

```html
<head>
  <meta charset="UTF-8">
  <title>我的页面</title>
  <link rel="stylesheet" href="style.css">
</head>
```

```css
/* style.css */
p { color: red; }
```

这本书主要使用**方法三：外部样式表**。原因很简单：一个 CSS 文件可以同时服务多个 HTML 文件；改一次颜色，全部页面都跟着变。方法一的行内样式会让 HTML 变得又长又乱，尽量避免。

`<link>` 这一行要记牢：`rel="stylesheet"` 表示“这是一个样式表”，`href` 写 CSS 文件的路径。它和 `<a>` 一样用 `href`，但 `<link>` 放在 `<head>` 里、没有结束标签。

:::tip[💡 小技巧]
CSS 文件保存时也选 **UTF-8**。把 `style.css` 和 `index.html` 放在同一个文件夹，`href` 就写 `style.css`；如果放在 `css` 文件夹里，就写 `css/style.css`。文件改完、保存，切到浏览器按 `F5` 刷新：HTML 和 CSS 都要保存，画面才会更新。
:::

:::warning[⚠️ 常见错误]
CSS 漏写分号 `;` 是最常见的错误。每一条声明的结尾都要有分号（最后一条可以省略，但建议也写上）。另外，CSS 的属性名称大小写有差（`color` 不可以写成 `Color`），属性与值之间用**冒号** `:`，不是等号。
:::

:::example[📝 例题 1：这条 CSS 会做什么？]
**题目**：请看下面这条 CSS，说出它选了什么、改了什么。

```css
p {
  color: #0c6b5d;
  font-size: 18px;
}
```

**步骤**：

1. 选择器是 `p`，代表页面上所有的 `<p>` 段落。
2. 第一条声明：`color` 设为 `#0c6b5d`，文字颜色变成深绿色。
3. 第二条声明：`font-size` 设为 `18px`，字体大小变成 18 像素。

**解答**：它把页面上所有 `<p>` 的文字改成深绿色，字体大小设为 18 像素。
:::

:::example[📝 例题 2：链接 CSS 文件写在哪一行？]
**题目**：小美把 CSS 写在 `style.css`，和 `index.html` 放在同一个文件夹。请写出 `<head>` 里应该加的链接。

**步骤**：

1. 外部样式表用 `<link>` 标签。
2. `rel` 填 `stylesheet`。
3. `href` 填 CSS 文件的相对路径 `style.css`。

**解答**：`<link rel="stylesheet" href="style.css">`，放在 `<head>` 里的 `<title>` 后面。
:::

:::quiz[🧠 小测 6-1]
**1. 想把 CSS 写在独立的文件里，应该用哪一个标签接进 HTML？**
- [x] `<link rel="stylesheet" href="style.css">`
- [ ] `<style href="style.css">`
- [ ] `<script src="style.css"></script>`

> 解析：外部样式表用 `<link>` 加上 `rel="stylesheet"`；`<script>` 是 JavaScript，`<style>` 是内部样式的写法。

**2. 在 CSS 的声明 `color: red;` 中，`color` 是什么？**
- [x] 属性
- [ ] 选择器
- [ ] 值

> 解析：`color` 是要调整的属性（颜色），`red` 是值，`h1` 这类才是选择器。

**3. 下面哪一段 CSS 写法正确？**
- [x] `p { color: blue; }`
- [ ] `p { color = blue; }`
- [ ] `p ( color: blue; )`

> 解析：CSS 规则用大括号包住声明，属性与值之间用冒号、不是等号；括号要用 `{}` 不是 `()`。
:::

## 6-2 选择器：元素、class 与 id

选择器决定“哪些元素要套用这条样式”。常用的有这几种：

| 选择器 | 写法 | 选到谁 |
| --- | --- | --- |
| 元素选择器 | `p { ... }` | 所有 `<p>` 元素 |
| class 选择器 | `.intro { ... }` | `class="intro"` 的元素 |
| id 选择器 | `#contact { ... }` | `id="contact"` 的那一个元素 |
| 群组选择器 | `h1, h2 { ... }` | 所有的 `<h1>` 和 `<h2>` |
| 后代选择器 | `nav a { ... }` | 只在 `<nav>` 里面的 `<a>` |

**class** 和 **id** 写在 HTML 的属性里：

```html
<p class="intro">我是小美，正在学做网页。</p>
<p>这是一般的段落。</p>
<p id="special">这段有特别的 id。</p>
```

```css
.intro {
  color: #0c6b5d;
  font-size: 20px;
}

#special {
  background-color: #f2c14e;
}
```

注意 CSS 里的写法：class 前面要加**点** `.`，id 前面要加**井号** `#`。

**class 和 id 的差别**：

| | class | id |
| --- | --- | --- |
| 一页里可以用几次？ | 很多次，可重复 | 只能一个（不能重复） |
| 一个元素可以有多个吗？ | 可以，用空格隔开 `class="card highlight"` | 不行，只能一个 |
| 用途 | 定义“一种样式”给很多元素共用 | 标记页面上独一无二的那一个元素 |

**大部分时候请优先用 class**。id 留给“页面内锚点链接”或独特的区块，例如在 `<main>` 上加一个 id。class 名称要有意义，例如 `.card`、`.nav-link`、`.btn-primary`，不要取 `.red-box` 这种描述外观的名字（之后想把颜色改掉，名字就尴尬了）。

**后代选择器**很好用：`nav a { color: white; }` 表示“只有在 `<nav>` 里的 `<a>` 变白色”，页面其他地方（例如文章正文）的链接不会受影响。

:::tip[💡 小技巧]
一个元素可以同时使用多个 class。例如 `<div class="card highlight">` 就同时拥有 `.card` 和 `.highlight` 两种样式。写 CSS 时，先用 class 把“共用的样式”抽出来，再写小小的修饰 class 加减，这是很常用的写法。
:::

:::warning[⚠️ 常见错误]
最常见的错误是**忘记写 `.` 或 `#`**：写成 `intro { ... }` 会选到 `<intro>` 这个根本不存在的标签；写成 `contact { ... }` 也一样。请记住：`.intro` 选 class、`#contact` 选 id、`p` 选 `<p>` 元素。另外，class 名称**有分大小写**，`.Intro` 和 `.intro` 是不同的。
:::

:::example[📝 例题 1：这条 CSS 选中了谁？]
**题目**：看下面 HTML，`.note` 这条样式会套用在哪些段落上？`#top` 呢？

```html
<p class="note">第一段</p>
<p>第二段</p>
<p class="note highlight">第三段</p>
<p id="top">第四段</p>
```

**步骤**：

1. `.note` 选的是 `class` 里含有 `note` 的元素 → 第一段和第三段。
2. 第三段有两个 class（`note` 和 `highlight`），也算含有 `note`。
3. `#top` 选的是 `id="top"` 的元素 → 只有第四段。

**解答**：`.note` 套用在第一段和第三段；`#top` 套用在第四段。
:::

:::example[📝 例题 2：后代选择器的范围]
**题目**：下面 CSS 会把哪些链接变成白色？

```css
nav a {
  color: white;
}
```

```html
<nav><a href="index.html">首页</a></nav>
<p>请看<a href="about.html">关于我</a></p>
```

**步骤**：

1. `nav a` 是后代选择器：只选“在 `<nav>` 里面的 `<a>`”。
2. `<nav>` 里的“首页”链接符合。
3. 段落里的“关于我”链接不在 `<nav>` 里，不会被选到。

**解答**：只有 `<nav>` 里面的“首页”链接会变白色；段落里的链接不变。
:::

:::quiz[🧠 小测 6-2]
**1. 在 CSS 里，要选取 `class="card"` 的元素，选择器要怎么写？**
- [x] `.card`
- [ ] `#card`
- [ ] `card`

> 解析：class 选择器用点 `.` 开头；`#card` 是选 id，`card` 是选 `<card>` 标签。

**2. `id="top"` 的元素要用哪一个选择器选取？**
- [x] `#top`
- [ ] `.top`
- [ ] `<top>`

> 解析：id 选择器用井号 `#` 开头，所以是 `#top`。

**3. CSS 写成 `h1, h2 { color: blue; }` 是什么意思？**
- [x] 所有的 `<h1>` 和 `<h2>` 都变成蓝色
- [ ] 只有 `<h1>` 里面的 `<h2>` 变蓝色
- [ ] 第一个 `<h1>` 和第二个 `<h2>` 变蓝色

> 解析：逗号是“群组选择器”，代表两者都选，分别套用同一条样式。
:::

## 6-3 颜色、字体与文字样式

最常调整的 CSS 属性都跟文字有关。先学**颜色**的三种写法：

| 写法 | 例子 | 说明 |
| --- | --- | --- |
| 关键字 | `red`、`navy`、`gray` | 常用的颜色名称 |
| 十六进制色码 | `#0c6b5d` | `#` 加 6 位数（红、绿、蓝各两位） |
| rgb() | `rgb(12, 107, 93)` | 红、绿、蓝各自的数值（0–255） |

网上找色码很方便：搜索“HTML 颜色码”或“color picker”就会有一堆工具。例如 `#0c6b5d` 是深翡翠绿、`#f2c14e` 是荧光黄。

**文字**的属性：

```css
body {
  font-family: "Microsoft JhengHei", "Noto Sans TC", sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: #16212a;
  background-color: #f7f7f2;
  text-align: left;
}
```

| 属性 | 作用 | 常用值 |
| --- | --- | --- |
| `color` | 文字颜色 | 色码 |
| `font-family` | 字体 | `"楷体", serif` 等 |
| `font-size` | 字体大小 | `16px`、`1.2rem` |
| `font-weight` | 字重 | `normal`、`bold`、`700` |
| `line-height` | 行高（行距） | `1.6`（字高的 1.6 倍） |
| `text-align` | 对齐 | `left`、`center`、`right` |
| `text-decoration` | 下划线 | `none`、`underline` |
| `letter-spacing` | 字距 | `1px` |

**`font-family` 可以写好几个字体**，用逗号隔开：浏览器会用第一个找得到的字体。最后放的 `sans-serif` 是“通用字体家族”，它一定是系统最后的保底，确保不会没有字体可用。

想加颜色到“背景”上，用 `background-color`。`body { background-color: #f7f7f2; }` 就会替整页加上淡淡的米色。

**CSS 的注释**用 `/* ... */` 包起来，和 HTML 的 `<!-- ... -->` 不一样。注释可以写在文件最上方说明这份样式表在管什么。

:::tip[💡 小技巧]
`line-height: 1.6;` 是让中文文章看起来舒服的关键：行距太挤，读起来很累。另外，中文字体请用“不留空白的写法”：`font-family: "微软正黑体", sans-serif;`，并在字体名称有空格时用引号包起来，例如 `"Noto Sans TC"`。
:::

:::warning[⚠️ 常见错误]
**`color` 和 `background-color` 别搞混**：`color` 是“字”的颜色，`background-color` 是“背景”的颜色。想让白字出现在深色底上，两个都要设：`color: white; background-color: #16212a;`。只设其中一个，字和背景同色就会“看不见”。
:::

:::example[📝 例题 1：这段 CSS 会让标题变成什么样子？]
**题目**：请说明下面这段 CSS 的效果。

```css
h1 {
  color: #f2c14e;
  background-color: #16212a;
  font-size: 36px;
  text-align: center;
}
```

**步骤**：

1. `color`：字是黄色（`#f2c14e`）。
2. `background-color`：背景是深蓝黑色（`#16212a`）。
3. `font-size: 36px`：字很大。
4. `text-align: center`：文字居中。

**解答**：所有 `<h1>` 变成“深色底上面的大号黄字”，并且水平居中。
:::

:::example[📝 例题 2：为什么我的字看不见？]
**题目**：小美写了 `p { color: white; }`，结果页面上的段落通通看不到了。为什么？该怎么改？

**步骤**：

1. `color: white` 把文字设成白色。
2. 页面默认的背景也是白色，白字配白底，当然看不见。
3. 解法一：把文字颜色改成深色；解法二：同时加上深色的背景，例如 `background-color: #16212a;`。

**解答**：白字配白底所以看不见；改个深色的 `color`，或替段落加上 `background-color` 深色背景。
:::

:::quiz[🧠 小测 6-3]
**1. 要设置文字的颜色，要用哪一个属性？**
- [x] `color`
- [ ] `background-color`
- [ ] `font-size`

> 解析：`color` 是文字的颜色；`background-color` 是背景色；`font-size` 是字的大小。

**2. 哪一个写法是合法的十六进制色码？**
- [x] `#0c6b5d`
- [ ] `0c6b5d`
- [ ] `color-0c6b5d`

> 解析：十六进制色码以 `#` 开头，后面接 6 位数（或 3 位数），例如 `#0c6b5d`、`#fff`。

**3. 想让整段文字居中，用哪一个属性？**
- [x] `text-align: center;`
- [ ] `font-size: center;`
- [ ] `align-text: center;`

> 解析：对齐用 `text-align`，值是 `left`、`center`、`right`；CSS 没有 `align-text` 这个属性。
:::

## 6-4 层叠、继承与优先级

当好几条 CSS 规则同时套在同一个元素上，浏览器要决定“听谁的”。这叫做 **CSS 的层叠（cascade）**。有三个基本原则：

**1. 后面的盖前面的**：同一份样式表里，后写的规则会盖掉前面的。

```css
p { color: blue; }
p { color: red; }   /* 这个在后面，所以段落是红色 */
```

**2. 越具体的越优先**：元素选择器 < class 选择器 < id 选择器。

```css
p { color: blue; }          /* 最不具体 */
.intro { color: green; }    /* 比 p 具体 */
#top { color: red; }        /* 最具体 */
```

同一个 `<p class="intro" id="top">` 三个都符合时，会用 `#top` 的红色。

**3. 继承**：有些属性会从父元素“传下来”给子元素。例如 `body { color: #16212a; }` 设好之后，底下的段落、标题、清单都会自动变成同一个文字颜色（因为 `color`、`font-family`、`line-height` 会继承）。`margin`、`padding`、`border` 这些则不会继承。

实务上还有两个要注意：

- **行内样式最优先**：写在 `style="..."` 里的样式，优先于样式表里的规则。
- **`!important`**：在声明后面加 `!important` 可以强迫它最优先，但会让之后很难改，**新手先不要用**。

用浏览器的开发者工具（`F12` → Elements → Styles）可以一步步看到“最后是哪条规则生效”——被划掉的规则，就是被盖掉的。

```css
/* 不知道谁会赢？教你自己看 */
body {
  color: #16212a;
  font-family: "Noto Sans TC", sans-serif;
}

.intro {
  color: #0c6b5d;
}
```

:::tip[💡 小技巧]
写 CSS 的顺序建议：先写“整个页面”的设置（`body` 的字体与颜色），再写“共同的样式”（`.card`），最后才写“个别的微调”。另外，样式表越短越不容易互相盖来盖去；看到某个颜色明明写了却没生效，就先按 `F12` 看是不是被别的规则盖掉了。
:::

:::warning[⚠️ 常见错误]
不要把 `!important` 当成万能解。它只会让问题“看起来解决了”，之后想改样式时会发现怎么写都盖不掉。看到自己的 CSS 有一堆 `!important`，八成是选择器的顺序或具体度没考虑清楚。
:::

:::example[📝 例题 1：最后是什么颜色？]
**题目**：看下面 HTML 与 CSS，这段文字最后会是什么颜色？

```html
<p class="intro" id="top">你好</p>
```

```css
p { color: black; }
.intro { color: green; }
#top { color: red; }
```

**步骤**：

1. 三条规则都符合这个 `<p>`。
2. 比具体度：`p` < `.intro` < `#top`。
3. 最具体的是 `#top`，所以用它的红色。

**解答**：红色。
:::

:::example[📝 例题 2：后面的规则会赢吗？]
**题目**：同一份样式表里写了下面两条。`.intro` 的元素最后是什么颜色？跟“后面的盖前面的”有关吗？

```css
.intro { color: green; }
p { color: black; }
```

**步骤**：

1. 第一条是 `.intro`（class），第二条是 `p`（元素）。
2. 虽然 `p` 写在后面，但 class 比元素选择器更具体。
3. 所以 `.intro` 的绿色还是会赢。

**解答**：绿色；“后面盖前面”只在两条规则**具体度相同**时才比先后。
:::

:::quiz[🧠 小测 6-4]
**1. 下面哪一个选择器最“具体”、优先级最高？**
- [x] `#top`
- [ ] `.intro`
- [ ] `p`

> 解析：优先级是 id (`#`) > class (`.`) > 元素；所以 `#top` 最优先。

**2. 什么是“继承”？**
- [x] 父元素的某些样式（例如文字颜色）会传给子元素
- [ ] CSS 文件会自动备份
- [ ] HTML 标签会自动变成 CSS

> 解析：像 `color`、`font-family` 这类文字属性会从父元素传给子元素，称为继承。

**3. 小明的 CSS 怎么改都盖不掉某个颜色，最可能是什么原因？**
- [x] 有一条更具体的规则（例如 id 或行内样式）盖掉了它
- [ ] 电脑坏了
- [ ] CSS 不能改颜色

> 解析：先按 `F12` 看是哪条规则生效；多半是更具体的选择器（id、行内样式）优先级高于自己的规则。
:::

:::try[🧪 试试看]
在 `my-website` 文件夹新增 `style.css`，并用 `<link>` 接进第 5 章写的 `index.html`。写一条 `body { font-family: "Noto Sans TC", sans-serif; color: #16212a; background-color: #f7f7f2; line-height: 1.6; }`，再加一条 `h1 { color: #0c6b5d; }`。保存后到浏览器按 `F5`，看看有什么不同。
:::

:::challenge[🔥 挑战题]
替你的个人网站设计配色：在 `style.css` 用 CSS 注释 `/* ... */` 写上“这是我的网站配色”；定义三个 class（例如 `.accent` 主色、`.muted` 次要文字、`.center` 居中），并在 HTML 分别用到它们。再证明一次“优先级”：写一条 `p { color: gray; }` 和一条 `.intro { color: #0c6b5d; }`，观察哪一个颜色生效，并在笔记本上写下原因。
:::

:::key[🔑 名词卡]
**CSS**：负责网页外观与排版的样式语言。**选择器**：指定哪些元素要套用样式的部分。**声明**：`属性: 值;` 的一行设置。**行内样式**：写在 `style="..."` 属性里的样式。**内部样式表**：写在 `<style>` 里的样式。**外部样式表**：写在 `.css` 文件、用 `<link rel="stylesheet" href="...">` 接进来的样式。**class 选择器**：`.名称`，可以套用在多个元素。**id 选择器**：`#名称`，只对应一页里唯一的那个元素。**后代选择器**：`nav a`，选“在 `nav` 里面的 `a`”。**群组选择器**：`h1, h2`，同时选两者。**层叠**：多条规则冲突时的决定顺序。**继承**：样式从父元素传给子元素。**`font-family`**：字体。**`text-align`**：文字对齐。**`line-height`**：行距。
:::

:::exam[🏆 大测：第 6 章]
**1. CSS 规则里的 `p` 称为什么？**
- [x] 选择器
- [ ] 属性
- [ ] 值

> 解析：`p` 是选择器，指定要套用样式的元素，例如所有 `<p>`；`color` 才是属性。

**2. 要把外部样式表 `style.css` 接进 HTML，应该写在哪里？**
- [x] 在 `<head>` 里写 `<link rel="stylesheet" href="style.css">`
- [ ] 在 `<body>` 最后写 `<a href="style.css">style</a>`
- [ ] 在 `<style>` 里写 `style.css`

> 解析：外部样式表用 `<link>` 放在 `<head>`；`<a>` 是给读者点的链接，不是给浏览器读的样式表。

**3. 要选取 `class="intro"` 的元素，CSS 选择器怎么写？**
- [x] `.intro`
- [ ] `#intro`
- [ ] `intro`

> 解析：class 选择器前面加 `.`；`#intro` 选的是 `id="intro"`。

**4. 哪一个 CSS 声明可以让文字变成深绿色？**
- [x] `color: #0c6b5d;`
- [ ] `background-color: #0c6b5d;`
- [ ] `font-size: #0c6b5d;`

> 解析：文字颜色用 `color`；`background-color` 改的是背景。

**5. 元素同时符合三条规则：`p`、`.intro`、`#top`，最后会听哪一条？**
- [x] `#top`
- [ ] `p`
- [ ] 两条一起混合

> 解析：优先级是 id > class > 元素，最具体的 `#top` 胜出。

**6. 下面哪一组属性会从父元素继承给子元素？**
- [x] `color`、`font-family`
- [ ] `margin`、`border`
- [ ] `padding`、`border-radius`

> 解析：文字相关的属性（颜色、字体、行高等）会继承；盒子的距离与边框不会。

**7. `<p class="note highlight">` 会套用哪一组样式？**
- [x] `.note` 和 `.highlight` 都会
- [ ] 只有 `.note`
- [ ] 都不会，因为 class 不能有两个

> 解析：一个元素可以有多个 class，用空格隔开，两个都套用。

**8. 为什么这本书推荐把 CSS 写在外部文件？**
- [x] 一份 CSS 可以共用给多个 HTML 文件，改一次全部更新
- [ ] 因为 HTML 不能写样式
- [ ] 因为外部文件一定比较快

> 解析：外部样式表最容易共用与维护；HTML 也能写行内或内部样式，不是不能写。

**9. `nav a { color: white; }` 会选取哪些链接？**
- [x] 只有在 `<nav>` 里的 `<a>`
- [ ] 页面上所有的 `<a>`
- [ ] 所有的 `<nav>`

> 解析：后代选择器 `nav a` 只选 `<nav>` 里面的链接，范围比单写 `a` 小。

**10. 下面哪一个是 CSS 的注释？**
- [x] `/* 这是注释 */`
- [ ] `<!-- 这是注释 -->`
- [ ] `// 这是注释`

> 解析：CSS 注释用 `/* ... */`；`<!-- -->` 是 HTML 注释。
:::
