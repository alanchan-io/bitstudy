---
title: '手机也能看：响应式设计'
order: 9
level: 1
minutes: 18
summary: '认识 viewport 与设备宽度，学会用百分比、rem、vw 等相对单位，用 media query 让页面在不同屏幕宽度下改用不同布局，并处理图片与按钮的可读性。'
---

:::note[📌 本章重点]
你做的网站，会有一半以上的人用手机打开。**响应式设计**（responsive design）就是同一个网页，在电脑上是一套布局、在手机上自动变成另一套。靠的是三样东西：`viewport` 声明、相对单位、以及 `@media` 查询。学完这章，你的作品集在手机上也会好看。
:::

## 9-1 为什么需要响应式设计

电脑屏幕可能宽 1920px，手机屏幕只有 390px。如果网页写死了宽度，手机读者就得“左右滑”才能把一行看完。

在手机上打开一个没有做响应式的网页，浏览器会假装自己是一个 980px 宽的“小电脑”，再把整页缩小塞进手机屏幕，结果字体小到几乎看不清楚。

要告诉浏览器“这页真的有做手机版”，请在 `<head>` 里加上这一行：

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

- `width=device-width`：让页面的宽度等于设备的宽度（手机就是 390px，不是 980px）。
- `initial-scale=1.0`：一开始就用 1 倍比例显示，不要缩小。

**响应式设计的三个基本原则**：

1. **改用相对单位**：不要写死 `width: 1000px`，改用百分比或 `max-width`。
2. **用 `@media` 查询**：屏幕比较窄的时候，换另一套布局。
3. **图片和内容有弹性**：图片最多 100% 宽、文字行宽不要太长、按钮要够大好按。

市面上把这种做法叫“移动优先（mobile first）”：先写手机版的样式，再用 `min-width` 的 media query 把大屏幕的样式加上去。另一种写法是“桌面优先”：先写电脑版，再用 `max-width` 把小的时候改掉。两种都可以，这本书先学“桌面优先”，因为比较直观。

:::tip[💡 小技巧]
用电脑的 Chrome 或 Edge 就能模拟手机：按 `F12` 打开开发者工具，点左上角的“手机／平板”图标（Toggle device toolbar），就可以选 iPhone、Pixel 等机型，一边改 CSS 一边看手机上的效果。
:::

:::warning[⚠️ 常见错误]
**忘了加 `<meta name="viewport">`** 是新手最常犯的错：明明写了 media query，在手机上却完全没反应，因为手机浏览器还是用 980px 的假窗口在排版。请确认每个 HTML 文件的 `<head>` 里都有这一行。
:::

:::example[📝 例题 1：没有 viewport 会怎样？]
**题目**：小美的网页在手机上看起来“整个缩小、字很小，要放大才看得到”，她说她有写 media query。最可能是什么原因？

**步骤**：

1. 手机浏览器默认假装宽度是 980px。
2. 如果 `<head>` 里没有 `<meta name="viewport" ...>`，media query 的条件（例如 `max-width: 600px`）就不会被触发。
3. 解法：在 `<head>` 加上 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。

**解答**：少了 viewport 的 `<meta>` 声明，加上之后 media query 就会生效。
:::

:::example[📝 例题 2：这些写法哪个比较有弹性？]
**题目**：比较下面两个写法，哪一个在手机上比较不会出问题？(A) `.box { width: 900px; }` (B) `.box { width: 100%; max-width: 900px; }`

**步骤**：

1. (A) 写死 900px，手机屏幕（390px）放不下，会出现水平滚动条。
2. (B) 先说“最多 900px”，在手机上就用 100% 的宽度。
3. 有弹性的写法是“百分比＋`max-width`”。

**解答**：(B)；`width: 100%; max-width: 900px;` 在大屏幕上最多 900px、小屏幕上自动缩小。
:::

:::quiz[🧠 小测 9-1]
**1. 哪一行是让手机正确显示响应式网页的声明？**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta charset="UTF-8">`
- [ ] `<link rel="stylesheet" href="viewport.css">`

> 解析：viewport 的 `meta` 告诉手机“页面宽度就是你的宽度”；`charset` 是编码声明。

**2. 为什么不要把区块的宽度写死成 `width: 1000px`？**
- [x] 手机屏幕比较窄，会出现水平滚动条、要左右滑
- [ ] 写死宽度浏览器会死机
- [ ] CSS 不允许数字

> 解析：固定宽度在窄屏幕上放不下，会超出画面；用百分比与 `max-width` 更有弹性。

**3. 想在电脑上预览手机版画面，可以用浏览器的哪一个工具？**
- [x] 开发者工具（`F12`）的设备模拟
- [ ] 打印机
- [ ] 任务管理器

> 解析：`F12` 开发者工具可以切换成手机机型尺寸，模拟手机上的显示。
:::

## 9-2 相对单位：让大小随屏幕调整

CSS 的单位分成“绝对”与“相对”两种：

| 单位 | 是什么 | 例子 |
| --- | --- | --- |
| `px` | 像素，固定大小 | `font-size: 16px;` |
| `%` | 相对于父元素的大小 | `width: 100%;` |
| `rem` | 相对于**根元素**（`<html>`）的字体大小 | `font-size: 1.2rem;` |
| `em` | 相对于**自己元素**的字体大小 | `padding: 1em;` |
| `vw`／`vh` | 相对于窗口宽度／高度的 1% | `width: 50vw;` |

最常用的是 **`rem`**：

```css
html {
  font-size: 16px;    /* 1rem = 16px */
}

h1 {
  font-size: 2rem;    /* 32px */
}

p {
  font-size: 1rem;    /* 16px */
}
```

用 `rem` 的好处：如果之后把 `html` 的 `font-size` 改成 18px，全站的字体就会跟着比例放大。读者如果用浏览器的“放大字体”功能，`rem` 也会跟着放大。

**`max-width` 与 `width: 100%` 的组合**，是让内容不超出画面的基本招式：

```css
.container {
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 16px;
}

img {
  max-width: 100%;
  height: auto;
}
```

`img { max-width: 100%; height: auto; }` 几乎是每个网站都会写的两行：图片永远不会超出它的容器，而且会保持比例。

**`clamp()`** 让字体大小在一个范围内自动缩放：

```css
h1 {
  font-size: clamp(1.6rem, 5vw, 3rem);
}
```

意思是：最小 1.6rem、最大 3rem、中间依 `5vw`（窗口宽度的 5%）自动调整。

:::tip[💡 小技巧]
行宽也会影响阅读。一行中文不要太长，大约 30–40 个字。给文章容器设 `max-width: 42rem;`，在大屏幕上阅读起来最舒服。
:::

:::warning[⚠️ 常见错误]
`width: 100%` 加上 `padding` 很容易让元素超出画面（把 padding 也算进 100% 了）。请记得在样式表最前面加上 `* { box-sizing: border-box; }`，或者在 `width: 100%` 的容器上加 `padding` 时改用 `width: auto`。
:::

:::example[📝 例题 1：这样设置，行宽是多少？]
**题目**：一个容器设了 `width: 100%; max-width: 800px; margin: 0 auto;`。在宽 1400px 的电脑上，容器实际多宽？在宽 390px 的手机上呢？

**步骤**：

1. 电脑：`width: 100%` 是 1400px，但 `max-width: 800px` 限制了上限 → 800px，并且 `margin: 0 auto` 会居中。
2. 手机：100% = 390px，没有超过上限 → 390px。
3. 所以容器会依屏幕宽度在 800px 以下自动缩放。

**解答**：电脑上 800px、手机上 390px。
:::

:::example[📝 例题 2：图片为什么超出画面？]
**题目**：小美放了一张 2000px 宽的照片，在手机上照片宽得超出画面。请写两行 CSS 解决。

**步骤**：

1. 设 `max-width: 100%;`，照片最多和容器一样宽。
2. 设 `height: auto;`，高度依比例自动算，图片才不会变形。
3. 建议补上 `display: block;`（图片不是文字，默认下方会留一点空隙）。

**解答**：`img { max-width: 100%; height: auto; }`。
:::

:::quiz[🧠 小测 9-2]
**1. `1rem` 是相对于什么？**
- [x] 根元素（`<html>`）的字体大小
- [ ] 图片的宽度
- [ ] 浏览器的窗口高度

> 解析：`rem` 是 root em，相对于 `<html>` 的 `font-size`；`em` 是相对于自己的字体大小。

**2. 如果要让图片永远不超出容器，最常用的两行 CSS 是什么？**
- [x] `max-width: 100%; height: auto;`
- [ ] `width: 2000px; height: 2000px;`
- [ ] `display: none;`

> 解析：`max-width: 100%` 限制图片不超过容器，`height: auto` 保持比例不变形。

**3. `clamp(1.6rem, 5vw, 3rem)` 的意思是什么？**
- [x] 字体在 1.6rem 到 3rem 之间依窗口宽度自动缩放
- [ ] 字体固定 5vw
- [ ] 分别设置三个元素

> 解析：`clamp(最小值, 偏好值, 最大值)` 让数值在范围内依 `5vw` 自动调整。
:::

## 9-3 Media query：不同宽度用不同样式

**media query** 的写法是把 CSS 包在 `@media` 里，先写条件、再写样式：

```css
/* 默认（电脑版）：两列 */
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

/* 当屏幕宽度 <= 700px 时，改成单列 */
@media (max-width: 700px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
```

`@media (max-width: 700px) { ... }` 的意思是：**当窗口宽度小于或等于 700px 时，才套用大括号里的样式**。

常见的条件写法：

| 写法 | 意思 |
| --- | --- |
| `@media (max-width: 700px)` | 宽度 ≤ 700px（常用于手机） |
| `@media (min-width: 701px)` | 宽度 ≥ 701px |
| `@media (min-width: 701px) and (max-width: 1024px)` | 平板范围 |
| `@media (prefers-color-scheme: dark)` | 使用者的系统设置为深色模式 |

**断点**（breakpoint）是“切换布局的那个宽度”。常见的参考值：手机大约 600px 以下、平板 600–1024px、台式机 1024px 以上。不用背数字，重点是**在内容真的挤不下的时候**才加断点。

手机版常常要做的几件事：

```css
@media (max-width: 600px) {
  /* 菜单改成竖排 */
  .nav-list {
    flex-direction: column;
    gap: 8px;
  }

  /* 字体缩小一点 */
  h1 {
    font-size: 1.6rem;
  }

  /* 两列变一列 */
  .layout {
    grid-template-columns: 1fr;
  }
}
```

还要记得在最上面写好 mobile 也要看的 `viewport`。还有一个好用的属性：`@media (hover: hover)` 可以检测设备“有没有鼠标”；手机没有 hover，所以只写给电脑的鼠标效果可以包在里面。

:::tip[💡 小技巧]
把浏览器窗口从宽拉到窄，观察内容是什么时候开始“挤得难看”，那个宽度就是你的断点。如果想要“桌面优先”，用 `max-width`；如果想要“移动优先”，先用手机版样式，再用 `@media (min-width: 700px)` 让它在宽屏幕上变成多列。
:::

:::warning[⚠️ 常见错误]
media query **写在 CSS 的越后面越优先**（后面的盖前面的）。所以通常是“先写一般样式，最后才写 `@media`”。如果 `@media` 写的最前面，很容易被后面的一般样式盖掉。另外，media query 的括号里不要写分号：`@media (max-width: 600px)` 才是对的。
:::

:::example[📝 例题 1：这段 CSS 在手机上的样子]
**题目**：看下面的 CSS 与 HTML，当窗口宽度是 500px 时，导航栏会长什么样子？

```css
.nav-list {
  display: flex;
  gap: 24px;
}

@media (max-width: 600px) {
  .nav-list {
    flex-direction: column;
    gap: 8px;
  }
}
```

**步骤**：

1. 窗口宽 500px ≤ 600px → `@media` 里的样式生效。
2. `flex-direction: column;` 把排列方向从横的改成直的。
3. `gap: 8px;` 让竖排的项目距离 8px。

**解答**：菜单项目变成由上往下竖排，间距是 8px。
:::

:::example[📝 例题 2：为什么我的 media query 没反应？]
**题目**：小美在 CSS 的最上面写了 `@media (max-width: 600px) { h1 { font-size: 14px; } }`，下面又写了 `h1 { font-size: 40px; }`。她拿手机（宽 390px）看，标题还是 40px。为什么？

**步骤**：

1. 两条规则都符合（媒体查询符合、`h1` 也选到同一个元素）。
2. 具体度一样，比“后面写的赢”→ `h1 { font-size: 40px; }` 在后面，盖掉了 media query 里的设置。
3. 解法：把 `@media` 移到 CSS 的最后面。

**解答**：`@media` 写的最前面被后面的 `h1` 规则盖掉了；把媒体查询移到最后面就会生效。
:::

:::quiz[🧠 小测 9-3]
**1. `@media (max-width: 600px) { ... }` 是什么意思？**
- [x] 窗口宽度小于或等于 600px 时才套用里面的样式
- [ ] 屏幕宽度一定 600px
- [ ] 只在手机上才读取这个 CSS 文件

> 解析：`max-width: 600px` 是“最大宽度不超过 600px”的条件，也就是宽度 ≤ 600px 时套用。

**2. CSS 的 media query 应该写在哪里最不容易出错？**
- [x] 一般样式的后面、文件的最下面
- [ ] 文件的最前面
- [ ] 另一份 HTML 里

> 解析：后面的规则优先；media query 写在后面才不会被前面的同名规则盖掉。

**3. 想让手机版（屏幕较窄）的两列布局变成单列，该在 media query 写什么？**
- [x] `grid-template-columns: 1fr;`
- [ ] `grid-template-columns: 2fr 1fr;`
- [ ] `display: none;`

> 解析：单列就是一个 `1fr` 的列；`2fr 1fr` 是两列版，`display: none` 是把内容藏起来。
:::

## 9-4 图片、按钮与小细节

把页面变成响应式的最后一哩路，是一些常被忽略的小地方。

**图片**：

```css
img {
  max-width: 100%;
  height: auto;
  display: block;
}
```

**按钮与链接**：手机用手指按，目标要够大。建议可点的按钮、链接至少 **44×44px**（Apple 的人机界面指南用 44px，Google 用 48px）。

```css
.btn {
  display: inline-block;
  padding: 12px 24px;      /* 上下 12px、左右 24px，按起来很舒服 */
  font-size: 1rem;
  min-height: 44px;
}
```

**正文**：手机上不要把字缩得太小，`16px`（1rem）是底线。段落之间的间距用 `line-height: 1.6;` 看起来比较舒服。

**表格**：五列以上的大表格在手机上一定会挤。可以让它包在一个可横向滚动的容器里：

```css
.table-wrap {
  overflow-x: auto;
}
```

```html
<div class="table-wrap">
  <table>…</table>
</div>
```

**测试手机版的检查清单**：

1. 在浏览器拉窄窗口，或按 `F12` 切到手机模式。
2. 有没有水平滚动条（不该有）。
3. 字是否还看得清楚。
4. 菜单、按钮好不好按。
5. 图片有没有破图或变形。

:::tip[💡 小技巧]
上线前把浏览器复制一份“手机宽度”的窗口，从头到尾滑一遍，这比想一堆理论有用。真的手机也可以用“分享网址”或局域网 IP 预览，但初学阶段用开发者工具就够了。
:::

:::warning[⚠️ 常见错误]
**不要用 `user-scalable=no` 把使用者的放大功能关掉**（例如 `<meta name="viewport" content="width=device-width, user-scalable=no">`）。眼睛不好的人要靠手势放大，禁止缩放是很不友善的做法。
:::

:::example[📝 例题 1：表格在手机上被切掉了]
**题目**：小美的课表有 6 列，在手机上超出画面、右边被切掉。在不改表格内容的前提下，可以怎么处理？

**步骤**：

1. 把 `<table>` 包进一个 `<div class="table-wrap">`。
2. CSS 给 `.table-wrap { overflow-x: auto; }`。
3. 这样表格会在容器里左右滚动，不会把整页撑开。

**解答**：用一个 `overflow-x: auto;` 的容器包住表格，让它自己横向滚动。
:::

:::example[📝 例题 2：按钮太小不好按]
**题目**：小美的手机版菜单链接只有文字大小，手指常常按到旁边。请建议能让它变好按的写法。

**步骤**：

1. 给链接 `display: inline-block;` 才能设宽高与 padding。
2. 加 `padding: 12px 16px;`，让可点范围变大。
3. 设置 `min-height: 44px;`，符合手指触控建议的 44px。

**解答**：例如 `.nav a { display: inline-block; padding: 12px 16px; min-height: 44px; }`。
:::

:::quiz[🧠 小测 9-4]
**1. 手机上按钮的建议最小尺寸大约是多少？**
- [x] 44×44px
- [ ] 10×10px
- [ ] 200×200px

> 解析：手指的触控目标要够大，一般建议至少 44×44px（或 48px）。

**2. 一个很宽的表格在手机上会超出画面，可以怎么处理？**
- [x] 用 `overflow-x: auto;` 的容器包住，让它横向滚动
- [ ] 把表格删掉
- [ ] 把字缩到 5px

> 解析：`overflow-x: auto` 让表格在自己的容器里左右滚动，不会撑开整个页面。

**3. 为什么不建议在 viewport 设置里加 `user-scalable=no`？**
- [x] 会阻止使用者用双指放大，对视力不好的人不友善
- [ ] 浏览器会因此无法加载 CSS
- [ ] 这样首页会变慢

> 解析：禁止缩放会让需要放大阅读的人无法使用；请保留使用者的缩放能力。
:::

:::try[🧪 试试看]
把第 8 章的两列布局（`grid-template-columns: 2fr 1fr`）改成响应式：在 `style.css` 最下面加上 `@media (max-width: 700px) { .layout { grid-template-columns: 1fr; } }`。接着按 `F12` 切换手机模式，选一支 iPhone，从上到下滑一遍，看看有没有水平滚动条。
:::

:::challenge[🔥 挑战题]
替你的个人网站做一版“移动优先”的 CSS：先写手机版样式（单列、字体 1rem、菜单竖排），再用 `@media (min-width: 700px) { ... }` 把台式机版的多列样式加进去。最后在浏览器里把窗口从 320px 慢慢拉宽到 1400px，确认任何宽度都不会出现水平滚动条、文字也不会太长或太小。
:::

:::key[🔑 名词卡]
**响应式设计**：同一份网页依屏幕宽度自动调整布局。**viewport**：可视区域；用 `<meta name="viewport">` 告诉手机页面宽度等于设备宽度。**相对单位**：`%`、`rem`、`em`、`vw`、`vh`。**`rem`**：相对于根元素字体大小。**`max-width`**：最大宽度。**`clamp()`**：在最小值与最大值之间自动缩放。**media query**：`@media (条件) { ... }`，依设备条件套用不同样式。**断点**：切换布局的宽度。**移动优先**：先写手机样式，再用 `min-width` 加大屏幕样式。**`overflow-x: auto`**：容器太窄时可以横向滚动。**触控目标**：可点击区域，建议至少 44×44px。
:::

:::exam[🏆 大测：第 9 章]
**1. 要让手机以设备实际宽度排版，`<head>` 里要加哪一行？**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta name="viewport" content="width=980">`
- [ ] `<link rel="viewport" href="style.css">`

> 解析：`width=device-width` 让页面宽度等于设备宽度；`initial-scale=1.0` 是一开始的缩放比例。

**2. 哪一种单位最适合让字体跟着“根元素”的设置一起缩放？**
- [x] `rem`
- [ ] `px`
- [ ] `cm`

> 解析：`rem` 相对于 `<html>` 的 `font-size`，改根元素设置就能全站一起缩放。

**3. `img { max-width: 100%; height: auto; }` 的作用是什么？**
- [x] 图片不会超出容器，且保持原本比例
- [ ] 图片一定会变成正方形
- [ ] 图片自动变成黑白

> 解析：`max-width: 100%` 限制宽度不超过容器，`height: auto` 依比例自动算高度。

**4. `@media (max-width: 700px)` 会在什么时候套用？**
- [x] 窗口宽度小于或等于 700px 时
- [ ] 窗口宽度大于 700px 时
- [ ] 只有打印的时候

> 解析：`max-width: 700px` 是“最大宽度 700px”的条件，就是宽度 ≤ 700px 时。

**5. 为什么 media query 通常放在 CSS 文件的最后面？**
- [x] 因为后面的规则优先，放在后面才不会被一般样式盖掉
- [ ] 因为放在前面浏览器不会读
- [ ] 因为这样文件比较小

> 解析：相同具体度时，后写的规则胜出；media query 放在后面才能正确覆盖。

**6. 想让手机版的三列卡片墙变成单列，可以在 media query 里写什么？**
- [x] `grid-template-columns: 1fr;`
- [ ] `grid-template-columns: repeat(3, 1fr);`
- [ ] `font-size: 1fr;`

> 解析：`1fr` 就是一个列，把三列改成 `1fr` 就变单列。

**7. `clamp(1.6rem, 5vw, 3rem)` 的“5vw”代表什么？**
- [x] 窗口宽度的 5%
- [ ] 固定 5 像素
- [ ] 5 倍的字体大小

> 解析：`vw` 是 viewport width，`5vw` 就是窗口宽度的 5%。

**8. 哪一个写法能让宽容器里的内容在小屏幕上不超出画面？**
- [x] `width: 100%; max-width: 1000px;`
- [ ] `width: 1000px;`
- [ ] `width: 50cm;`

> 解析：`width: 100%` 让它在小屏幕上缩小，`max-width` 限制大屏幕上的上限。

**9. 手机上按钮与链接的可点范围，建议至少多大？**
- [x] 44×44px
- [ ] 10×10px
- [ ] 随意，没有建议值

> 解析：手指触控需要足够大的目标，常见建议是至少 44×44px。

**10. 哪一种做法对需要放大阅读的使用者最不友善？**
- [x] 在 viewport 设置 `user-scalable=no`
- [ ] 用 `rem` 设置字体
- [ ] 使用 `max-width: 100%` 的图片

> 解析：`user-scalable=no` 禁止双指缩放，让需要放大的使用者无法使用。
:::
