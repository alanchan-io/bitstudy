---
title: '布局：Flexbox 与 Grid 入门'
order: 8
level: 1
minutes: 20
summary: '用 Flexbox 把元素排成一行或一列，用 Grid 排出二维网格布局，并认识 position 定位与 z-index 图层的基本用法。'
---

:::note[📌 本章重点]
前面几章的网页都是“由上往下”一个接一个排。但真实的网页需要**并排**：菜单项目排成一行、作品卡片排成两列、侧栏在右边。这一章要学两种现代的布局工具：**Flexbox**（一维排列）与 **Grid**（二维网格），再加上一点 `position` 定位。
:::

## 8-1 布局的概念：容器与项目

做布局之前，先建立两个名词：

- **容器（container）**：负责排版的那一层元素，例如 `<header>`、`<main>`、一个 `<div class="cards">`。
- **项目（item）**：容器里面的小孩，例如菜单里的每个 `<li>`、每个作品卡片。

Flexbox 与 Grid 都是“在容器上声明布局方式”，项目会自动跟着排：

```css
.cards {
  display: flex;   /* 这个容器里的项目要并排 */
}
```

两种工具的差别：

| 工具 | 方向 | 什么时候用 |
| --- | --- | --- |
| Flexbox | **一维**：一行或一列 | 菜单栏、按钮栏、卡片内部（图＋文字） |
| Grid | **二维**：同时有行与列 | 整个页面的列、卡片墙、仪表板 |

**现代网页的布局几乎都用这两种**，不再用 `float`、`table` 或 `position: absolute` 硬排。先学 Flexbox。

:::tip[💡 小技巧]
拿到一张设计图，先问：“这块主要是一行，还是很多行又有列？”是一行（或少数几行）就用 Flexbox；是整齐的多列多行网格，就用 Grid。不是只有一种对错，很多时候两者交替使用，例如用 Grid 排卡片墙，卡片内部用 Flexbox 排图与文字。
:::

:::warning[⚠️ 常见错误]
`display: flex` 要设在**容器**上，不是设在项目上。例如想让 `<li>` 并排，是把 `display: flex` 写在 `<ul>` 上，不是写在 `<li>`。

```css
/* 正确：设在容器 ul */
nav ul { display: flex; }
```

:::

:::example[📝 例题 1：找到容器与项目]
**题目**：看下面 HTML，小美想在桌面版让三个 `<article>` 并排。她应该把 `display: flex;` 写在哪一个元素的 CSS 上？

```html
<section class="works">
  <article class="card">作品一</article>
  <article class="card">作品二</article>
  <article class="card">作品三</article>
</section>
```

**步骤**：

1. 要并排的是三个 `<article class="card">`，它们是“项目”。
2. 它们的父元素是 `<section class="works">`，是“容器”。
3. `display: flex;` 要写在 `.works` 上。

**解答**：写在 `.works`，也就是容器的 CSS 上：`.works { display: flex; }`。
:::

:::example[📝 例题 2：Flexbox 还是 Grid？]
**题目**：下面三个需求，分别比较适合 Flexbox 还是 Grid？(A) 网站的导航栏，五个链接排成一行 (B) 两列的页面：左边是文章、右边是侧栏 (C) 一个 3 列 × 2 行的作品卡片墙

**步骤**：

1. (A) 是一行 → Flexbox。
2. (B) 是左右列 → Flexbox（一行两列）或 Grid（两列）都行，先以单纯的一行两列来说 Flexbox 最直接。
3. (C) 是明确的 3 列 × 2 行网格 → Grid。

**解答**：(A) Flexbox、(B) Flexbox（或 Grid 两列）、(C) Grid。
:::

:::quiz[🧠 小测 8-1]
**1. 想让容器里的三个 `<li>` 并排成一行，`display: flex;` 要写在哪里？**
- [x] 写在 `<ul>` 的 CSS 上
- [ ] 写在每个 `<li>` 的 CSS 上
- [ ] 写在 `<body>` 的 `<title>` 上

> 解析：`display: flex` 是设在“容器”上，容器是 `<ul>`，项目 `<li>` 就会自动并排。

**2. Flexbox 最适合处理的布局是？**
- [x] 一维：一行或一列
- [ ] 三维立体
- [ ] 只处理颜色

> 解析：Flexbox 是一维配置（一行或一列）；同时有行有列的网格交给 Grid 更合适。

**3. 用 Flexbox 时，“项目”指的是什么？**
- [x] 容器里面的子元素
- [ ] 整个网页
- [ ] CSS 文件

> 解析：容器是负责排版的那层，容器里面的小孩就是项目。
:::

## 8-2 Flexbox：把项目排成一行

Flexbox 的基本步骤：**在容器上写 `display: flex;`**，里面的项目默认就会排成一行。

```css
.nav-list {
  display: flex;
  gap: 24px;                  /* 项目之间的间距 */
  justify-content: center;    /* 主轴（水平）的对齐 */
  align-items: center;        /* 交叉轴（垂直）的对齐 */
  list-style: none;           /* 去掉清单的黑点 */
  padding: 0;
  margin: 0;
}
```

最常用的四个属性：

| 属性 | 作用 | 常用值 |
| --- | --- | --- |
| `gap` | 项目之间的间距 | `16px`、`1rem` |
| `justify-content` | **水平**方向的对齐（主轴） | `flex-start`、`center`、`space-between` |
| `align-items` | **垂直**方向的对齐 | `flex-start`、`center`、`stretch` |
| `flex-wrap` | 排不下时要不要换行 | `nowrap`（默认）、`wrap` |

`justify-content` 的几个值很好记：

- `flex-start`：靠左（起点）。
- `center`：居中。
- `flex-end`：靠右（终点）。
- `space-between`：两端贴齐，中间平均分散（做导航栏最好用：左边 logo、右边菜单）。

另外还有两个常常搭配的属性：

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-links {
  display: flex;
  gap: 20px;
}

/* 让某一个项目撑满剩下的空间 */
.grow {
  flex: 1;
}

/* 让项目换行，用于屏幕比较小的时候 */
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cards .card {
  flex: 1 1 260px;   /* 至少 260px 宽，空间够就长大 */
}
```

`flex-direction: column;` 可以把方向改成“竖排”而不是横排。

:::tip[💡 小技巧]
“水平居中 + 垂直居中”是 CSS 的经典难题，但 Flexbox 三行就解决：

```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
```

这个方法常用在做“首页的大标题居中”或“弹出窗口居中”。
:::

:::warning[⚠️ 常见错误]
`justify-content` 和 `align-items` 经常被搞反：**`justify-content` 管水平（主轴）**，`align-items` 管垂直（交叉轴）。记法：默认的 flex 方向是由左到右，所以沿着那条线叫“主轴”，用它来居中就是 `justify-content: center;`。
:::

:::example[📝 例题 1：这个导航栏会长怎样？]
**题目**：下面 CSS 套在 `<nav class="nav">`（里面有一个 `<h1>` 和一个 `<ul>`）之后，看起来会是什么样子？

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

**步骤**：

1. `display: flex`：`<h1>` 和 `<ul>` 并排成一行。
2. `justify-content: space-between`：两者分别靠左右两端，中间空出来。
3. `align-items: center`：两者在垂直方向居中对齐。

**解答**：网站标题在左边、菜单在右边，两者在同一行且垂直居中。
:::

:::example[📝 例题 2：卡片排不下时要换行]
**题目**：小美用 `display: flex;` 排了六张卡片，在宽屏幕上排成一行没问题，但手机上挤成一团。她应该加哪一个属性？加了之后还要设置什么吗？

**步骤**：

1. 加 `flex-wrap: wrap;`，让项目排不下时自动换到下一行。
2. 再加 `gap: 16px;` 让卡片之间有间距。
3. 需要的话，给卡片设置“最小宽度”：`.card { flex: 1 1 260px; }`。

**解答**：在容器加 `flex-wrap: wrap;`（加上 `gap` 与卡片的最小宽度），就会自动换行。
:::

:::quiz[🧠 小测 8-2]
**1. 只想让 Flexbox 的项目“水平居中”，要设哪一个属性？**
- [x] `justify-content: center;`
- [ ] `align-items: center;`
- [ ] `text-align: center;`

> 解析：`justify-content` 对齐主轴（默认是水平）；`align-items` 是垂直方向。

**2. 想让项目之间有间距，现在最推荐用哪一个属性？**
- [x] `gap`
- [ ] `border`
- [ ] `font-size`

> 解析：`gap` 直接设置项目之间的间距，不用再帮每个项目加 margin。

**3. 一个导航栏要“logo 靠左、菜单靠右”，`justify-content` 该用哪个值？**
- [x] `space-between`
- [ ] `center`
- [ ] `flex-start`

> 解析：`space-between` 让第一项靠左、最后一项靠右，中间平均分配空间。
:::

## 8-3 Grid：排出二维的列与行

**Grid** 适合“同时有列和行”的布局。先看最基本的列布局：

```css
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;  /* 左列 2 份、右列 1 份 */
  gap: 24px;
}
```

```html
<div class="layout">
  <main>文章内容</main>
  <aside>侧栏</aside>
</div>
```

上面的 `2fr 1fr` 意思是：把空间分成 3 份，左边拿 2 份、右边拿 1 份。`fr` 是“fraction（比例）”单位，是 Grid 最好用的地方。

再来是一个 3 列的卡片墙：

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);  /* 3 列，每列一样宽 */
  gap: 20px;
}
```

`repeat(3, 1fr)` 等于 `1fr 1fr 1fr`。想让卡片墙在屏幕变窄时自动变成 2 列、1 列，用下面这招（配合第 9 章的响应式）：

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
```

`repeat(auto-fit, minmax(260px, 1fr))` 的意思是：“每一列最少 260px、最多平分剩下的空间；能挤几列就挤几列，挤不下就换行。”这一招在手机与桌面上都不需要另外写 media query，非常实用。

其他较少用的 Grid 属性先知道名字就好：`grid-template-rows`（行高）、`grid-column`／`grid-row`（指定某个项目占哪几列几行）。

:::tip[💡 小技巧]
“先 Grid 外框、再 Flex 内装”是常见的搭配：用 `<main class="layout">` 的 `display: grid` 分出“主文＋侧栏”两列，再用 Flexbox 排每个区块里面的按钮或图文。
:::

:::warning[⚠️ 常见错误]
Grid 的 `gap` 跟 Flexbox 的 `gap` 一样，写在**容器**上。不要写在项目上。另外，`grid-template-columns` 的值要写**列数**，不是写“列的宽度”（写 `100px` 是固定宽度，写 `1fr` 是平分）。想平均分配就用 `repeat(3, 1fr)`。
:::

:::example[📝 例题 1：这个 Grid 总共有几列？]
**题目**：写了 `grid-template-columns: 200px 1fr 2fr; gap: 20px;` 的容器，总共几列？哪一列最宽？

**步骤**：

1. 有三个值 → 3 列。
2. 第一列固定 200px；剩下的空间扣掉两道 gap 后，分成 1 + 2 = 3 份。
3. 右边那一列是 2fr，拿 2 份，所以最宽。

**解答**：3 列；第三列（`2fr`）最宽。
:::

:::example[📝 例题 2：为什么卡片墙自动换行了？]
**题目**：小美写了 `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`，在 1200px 宽的屏幕上出现了几列？（先不管 gap）

**步骤**：

1. 每一列最少 260px。
2. 1200 ÷ 260 ≈ 4.6 → 最多可以塞 4 列。
3. 剩下的空间由这 4 列平分 → 每列大约 300px。

**解答**：4 列（1200 ÷ 260 取整数）。
:::

:::quiz[🧠 小测 8-3]
**1. 想做出“左列 2 份、右列 1 份”的两列布局，`grid-template-columns` 要写什么？**
- [x] `2fr 1fr`
- [ ] `2px 1px`
- [ ] `grid: 2, 1`

> 解析：`fr` 是比例单位，`2fr 1fr` 表示左边拿 2 份、右边拿 1 份。

**2. `repeat(3, 1fr)` 代表什么？**
- [x] 3 列，每列一样宽
- [ ] 3 行，每行一样高
- [ ] 重复 3 次同一个元素

> 解析：`repeat(3, 1fr)` 等于 `1fr 1fr 1fr`，就是 3 个等宽的列。

**3. Grid 的 `gap: 20px;` 要写在哪里？**
- [x] 写在设置 `display: grid` 的容器上
- [ ] 写在每一个项目上
- [ ] 写在 `<body>` 的 `font-size` 里

> 解析：`gap` 是容器层级的属性，管理容器内项目之间的间距。
:::

## 8-4 position：把元素放到指定位置

一般元素照着前面的布局自动流动。但有些时候，我们想让某个元素“离开队伍”、放在指定的位置：例如固定在画面右上角的“回到顶部”按钮、贴在卡片角落的“特价”标签。

`position` 属性有五个常用的值：

| 值 | 行为 |
| --- | --- |
| `static` | 默认值，照正常布局流动 |
| `relative` | 相对自己原本的位置微调（用 `top`、`left` 等） |
| `absolute` | 相对“最近的已定位祖先”自由定位 |
| `fixed` | 固定在浏览器窗口的某个位置，滚动画面也不动 |
| `sticky` | 平常正常流动，滚到某个位置后“黏”在画面上方 |

搭配使用的属性：`top`、`right`、`bottom`、`left`（离边界多远）与 `z-index`（谁在上层）。

范例：**固定在右下角的“回到顶部”按钮**。

```css
.back-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  background-color: #0c6b5d;
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
}
```

范例：**卡片右上角的“特价”标签**（`absolute` 配 `relative` 的经典组合）。

```css
.card {
  position: relative;   /* 让 absolute 的项目以这张卡片为基准 */
}

.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #f2c14e;
  padding: 4px 8px;
  border-radius: 4px;
}
```

请注意：要使用 `absolute` 时，它的父层要加 `position: relative`，否则它会跑到整个页面的角落去。

**`z-index`** 决定谁盖在谁上面：数字越大越在上层，只对“有设 `position`（不是 static）”的元素有效。

:::tip[💡 小技巧]
一个很常见的“居中”小技巧：用 `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);` 可以把元素放到父层的正中央。现在 Flexbox 更常用，但看到别人的代码写这样时，要知道它是在做居中。
:::

:::warning[⚠️ 常见错误]
`position: absolute` 的元素**会离开原本的布局**，不再占空间，所以下方元素会往上挤。做“卡片角落小标签”这种不会影响其他内容的装饰很适合；但如果是主要内容，请用 Flexbox 或 Grid 排，不要用 `absolute` 硬放，否则画面一缩放就全乱了。
:::

:::example[📝 例题 1：这个标签会以谁为基准？]
**题目**：`.card` 设了 `position: relative;`，里面的 `.badge` 设 `position: absolute; top: 10px; right: 10px;`。这个标签会出现在哪里？

**步骤**：

1. `absolute` 会找“最近的有定位祖先”，也就是 `.card`（因为它设了 `relative`）。
2. `top: 10px; right: 10px;` 表示距离卡片上缘 10px、右缘 10px。
3. 所以标签会出现在卡片的右上角。

**解答**：在卡片里面、靠右上角 10px 的位置。
:::

:::example[📝 例题 2：选对 position 值]
**题目**：下列情况该用 `position` 的哪个值？(A) 网页右下角“客服”按钮，滚动时一直看得到 (B) 表格的标题行，滚动到它上面时就黏在画面顶端 (C) 一个卡片角落的特价标签

**步骤**：

1. (A) 固定在窗口上、不随滚动移动 → `fixed`。
2. (B) 滚到顶端就黏住 → `sticky`。
3. (C) 放在卡片角落、以卡片为基准 → `absolute`（搭配父层 `relative`）。

**解答**：(A) `fixed`、(B) `sticky`、(C) `absolute`。
:::

:::quiz[🧠 小测 8-4]
**1. 想让“回到顶部”按钮固定在画面右下角，不随滚动移动，要用哪一个值？**
- [x] `position: fixed;`
- [ ] `position: static;`
- [ ] `position: relative;`

> 解析：`fixed` 是固定在浏览器窗口上的定位方式；`static` 是默认、会跟着滚动。

**2. 使用 `position: absolute;` 时，它的父层常会加哪一个设置，让位置以父层为准？**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `font-weight: bold;`

> 解析：`absolute` 会以“最近的有定位祖先”为基准，父层加 `relative` 就成为那个基准。

**3. `z-index` 的数字代表什么？**
- [x] 数字越大，层级越在上面
- [ ] 数字越大，字体越大
- [ ] 数字越小，越优先显示

> 解析：`z-index` 控制重叠时的上下顺序，数字大者在上层。
:::

:::try[🧪 试试看]
把第 5 章首页的 `<nav>` 改成 Flexbox 菜单：`.nav ul { display: flex; gap: 20px; list-style: none; padding: 0; }`。接着把 `<main>` 设成两列：`display: grid; grid-template-columns: 2fr 1fr; gap: 24px;`，并在 `<main>` 里多加一个 `<aside>` 当侧栏。缩放浏览器窗口，看看列怎么变。
:::

:::challenge[🔥 挑战题]
做一个三列的“作品卡片墙”：HTML 用一个 `<div class="cards">` 包住六个 `<article class="card">`，每个卡片有一个 `<h3>` 标题与一段 `<p>`。CSS 用 `display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;`。再替其中一张卡片加上 `position: relative;`，并在里面放一个 `<span class="badge">NEW</span>`（`position: absolute; top: 8px; right: 8px;`）。把浏览器窗口拉宽拉窄，观察列数怎么变化。
:::

:::key[🔑 名词卡]
**容器／项目**：负责排版的那层元素，以及容器里面的子元素。**Flexbox**：一维布局，`display: flex`。**`gap`**：项目之间的间距。**`justify-content`**：主轴（水平）对齐。**`align-items`**：交叉轴（垂直）对齐。**`flex-wrap`**：排不下时换行。**`flex: 1`**：让项目撑满剩下的空间。**Grid**：二维布局，`display: grid`。**`grid-template-columns`**：定义列。**`fr`**：比例单位。**`repeat(auto-fit, minmax(260px, 1fr))`**：自动决定列数的卡片墙写法。**`position`**：定位方式。**`relative`**：以自己原本的位置为基准微调。**`absolute`**：以最近的有定位祖先为基准。**`fixed`**：固定在窗口。**`sticky`**：滚到某处就黏住。**`z-index`**：上下层级。
:::

:::exam[🏆 大测：第 8 章]
**1. 想让三个 `<li>` 并排，`display: flex;` 应该写在哪一个元素的 CSS 上？**
- [x] `<ul>`
- [ ] `<li>`
- [ ] `<a>`

> 解析：Flexbox 的 `display: flex` 是设置在容器（`<ul>`）上，里面的项目就会并排。

**2. Flexbox 的 `justify-content` 主要管哪一个方向的对齐？**
- [x] 主轴（默认是水平）
- [ ] 垂直
- [ ] 字体大小

> 解析：`justify-content` 对齐主轴，默认 flex 方向是由左到右；垂直方向用 `align-items`。

**3. 想让项目之间留出固定的间距，最直接的属性是？**
- [x] `gap`
- [ ] `border`
- [ ] `text-decoration`

> 解析：`gap` 设置项目之间的间距，Flexbox 与 Grid 都适用。

**4. `grid-template-columns: 1fr 2fr;` 代表几列？**
- [x] 2 列，宽度比例 1：2
- [ ] 2 行
- [ ] 3 列

> 解析：两个值 = 2 列，`1fr` 与 `2fr` 表示宽度比例是 1 比 2。

**5. `repeat(3, 1fr)` 等于下面哪一个？**
- [x] `1fr 1fr 1fr`
- [ ] `3fr`
- [ ] `1fr 3fr`

> 解析：`repeat(3, 1fr)` 就是把 `1fr` 重复 3 次，等于 3 个等宽的列。

**6. 想让元素固定在浏览器窗口上、滚动页面时也不会移动，要用哪一个 `position` 值？**
- [x] `fixed`
- [ ] `static`
- [ ] `relative`

> 解析：`fixed` 以浏览器窗口为基准，不会随着页面滚动而离开窗口。

**7. 使用 `position: absolute;` 时，父元素通常会设成什么？**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `position: fixed;`

> 解析：`absolute` 会找最近的有定位祖先当基准；父元素设 `relative` 是最常见的做法。

**8. 想让卡片墙“屏幕变窄时自动变成较少列”，下列哪一个写法最方便？**
- [x] `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`
- [ ] `grid-template-columns: 260px;`
- [ ] `display: block;`

> 解析：`auto-fit` 加 `minmax` 会依可用宽度自动决定列数，不用另外写 media query。

**9. `z-index` 的用途是什么？**
- [x] 决定重叠元素的上下层级
- [ ] 设置字体的粗细
- [ ] 改变元素的宽度

> 解析：`z-index` 的数字越大表示越上层，常用于下拉菜单、弹出窗口与标签。

**10. 哪一种布局最适合用 Flexbox？**
- [x] 导航栏：一排链接
- [ ] 3 列 4 行的相片墙
- [ ] 整页的大型方格

> 解析：Flexbox 是一维的配置，导航栏这种“排成一行”的布局最适合；多列多行的网格用 Grid。
:::
