---
title: 'CSS：外观与版面'
order: 3
level: 2
minutes: 23
summary: '从一条样式规则出发，认识选择器与优先权、盒子模型与尺寸计算，接著掌握 Flexbox 与 Grid 两套版面工具，最后学会以媒体查询做到响应式设计，并用设计系统让整站风格一致、易于维护。'
---

:::note[📌 本章重点]
上一章写出的 HTML 有清楚骨架，但预设长相很朴素：文字靠左、蓝色连结、没有间距。CSS（阶层式样式表）决定这些内容「长什么样、排在哪里」。读完本章，你会用选择器精准指定元素、用盒子模型算清尺寸、用 Flexbox 与 Grid 排出一维与二维版面，并让同一个网站在手机与电脑上都好看，还能靠设计系统避免样式越改越乱。
:::

## 3-1 选择器与样式规则

一条 CSS 规则由「选择器」与「宣告区块」组成：选择器决定套用到谁，宣告区块指定要改哪些属性。

```css
h1 {
  color: #1a1a1a;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}
```

| 选择器 | 写法 | 选中对象 |
| --- | --- | --- |
| 元素 | `p` | 所有 `<p>` 元素 |
| 类别 | `.card` | 所有 `class="card"` 的元素 |
| 识别码 | `#header` | `id="header"` 的单一元素 |
| 子代 | `nav a` | `<nav>` 内的所有 `<a>` |
| 虚拟类别 | `a:hover` | 滑鼠悬停时的连结 |
| 属性 | `input[required]` | 具备 `required` 的输入栏位 |

样式可以写在三个地方：外部档案（`<link rel="stylesheet">`，最推荐）、`<style>` 标签、或元素的 `style` 属性。实务上几乎都放外部档案，方便缓存与复用。

当多条规则同时命中一个元素，浏览器依**层叠（cascade）**决定谁胜出：位置越后面、选择器越具体、或加上 `!important` 者优先。其中 `!important` 会打破正常顺序，让除错变难，应尽量避免。

:::tip[💡 小技巧]
优先靠「类别」套样式，而非到处用 `id` 或 `!important`。类别可以重复使用、也能同时挂多个，例如 `class="card featured"`；当需要覆盖时，写一个更具体的类别，比加 `!important` 更好维护。
:::

:::warning[⚠️ 常见错误]
把 CSS 全部塞进元素的 `style` 属性（行内样式）。这不只让 HTML 变得杂乱、无法跨页复用，优先权还高到难以覆盖；除了动态计算的少数数值，样式都应写在样式表里。
:::

:::example[📝 例题 1：替卡片写选择器]
**题目**：页面有 `<article class="card"><h2>标题</h2><a href="#">阅读</a></article>`。请写出：① 所有卡片加圆角与边框 ② 卡片内标题变深蓝 ③ 卡片内连结悬停时加底线。

**步骤**：

1. 卡片本身用 `.card`。
2. 卡片内标题用后代选择器 `.card h2`。
3. 悬停用虚拟类别 `.card a:hover`。

**解答**：

```css
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1rem; }
.card h2 { color: #1d4ed8; }
.card a:hover { text-decoration: underline; }
```

由通用到更具体的选择器逐层限定，样式只影响卡片内部，不会波及其他区块。
:::

:::example[📝 例题 2：判断谁胜出]
**题目**：同时有 `p { color: gray; }`、`.note { color: blue; }` 与 `#tip { color: green; }`，若元素是 `<p id="tip" class="note">`，文字会是什么颜色？为什么？

**步骤**：

1. 比较选择器具体度：元素（0,0,1）＜ 类别（0,1,0）＜ 识别码（1,0,0）。
2. 三者都命中同一元素，识别码最具体。
3. 因没有 `!important`，直接依具体度决定。

**解答**：绿色。`#tip` 的具体度最高，压过 `.note` 与 `p`。若日后想改却改不动，先检查是否有更高具体度或 `!important` 的规则。
:::

:::quiz[🧠 小测 3-1]
**1. 想一次替所有 `class="badge"` 的元素套样式，应使用哪个选择器？**
- [x] `.badge`
- [ ] `#badge`
- [ ] `badge`

> 解析：句点代表类别选择器，可重复套用；`#` 是识别码，只能对应唯一 `id`。

**2. `a:hover` 中的 `:hover` 属于哪一类？**
- [x] 虚拟类别，表示滑鼠悬停状态
- [ ] 选取所有名为 hover 的类别
- [ ] 设定元素子代

> 解析：冒号开头的虚拟类别依元素状态（悬停、聚焦、已造访等）套用样式。

**3. 过度使用 `!important` 的主要缺点是什么？**
- [x] 打破层叠顺序，使后续覆盖与除错变困难
- [ ] 让样式表无法储存
- [ ] 使选择器完全失效

> 解析：`!important` 会强制胜出，日后要调整往往需要更多 `!important` 层层叠加，形成难以维护的局面。
:::

## 3-2 盒子模型

浏览器把每个元素都当成一个矩形盒子。盒子模型由内而外是：**内容（content）→ 内距（padding）→ 边框（border）→ 外距（margin）**。

| 部分 | 作用 | 是否算进背景 |
| --- | --- | --- |
| 内容 | 文字、图片等实际内容 | 是 |
| 内距 `padding` | 内容与边框之间的留白 | 是 |
| 边框 `border` | 环绕内距的线 | 是 |
| 外距 `margin` | 与其他盒子之间的间隔 | 否，透明 |

关键观念是 `box-sizing`。预设 `content-box` 时，`width` 只算内容，加上内距与边框后实际宽度会变大；设为 `border-box` 时，`width` 已含内距与边框，计算直觉许多。因此几乎所有专案都会在开头做一次全域设定：

```css
*, *::before, *::after { box-sizing: border-box; }
```

外距还有一个常踩的坑：**垂直相邻的两个区块，外距会合并（margin collapse）**，取较大者而非相加；但 Flexbox 与 Grid 容器内的子项不会合并。

:::tip[💡 小技巧]
 专案一开始就设 `box-sizing: border-box`，并用简写如 `padding: 1rem 2rem`（上下、左右）控制留白。想让卡片对齐容器的 100% 宽度又要有内距时，border-box 能避免「加了内距就爆版」的困扰。
:::

:::warning[⚠️ 常见错误]
给元素设 `width: 100%` 又加 `padding: 20px`，在预设 `content-box` 下总宽会变成「100% ＋ 40px」，因而溢出容器。改用 `border-box` 即可让宽度固定在 100%，内距往内缩。
:::

:::example[📝 例题 1：计算盒子的实际宽度]
**题目**：一个 `<div>` 设 `width: 300px; padding: 20px; border: 5px solid #000;`。请分别在 `content-box` 与 `border-box` 下，算出它占用的总宽度。

**步骤**：

1. `content-box`：内容 300px，左右内距各 20px，左右边框各 5px。
2. 总宽 ＝ 300 ＋ 20×2 ＋ 5×2 ＝ 350px。
3. `border-box`：300px 已包含内距与边框，总宽就是 300px（内容区剩下 300 − 40 − 10 ＝ 250px）。

**解答**：`content-box` 为 350px，`border-box` 为 300px。这正是为什么实务偏好 border-box，设定宽度时不必再手动扣掉内距与边框。
:::

:::example[📝 例题 2：让两段文字间距符合预期]
**题目**：两个相邻 `<p>` 各有 `margin-bottom: 20px` 与 `margin-top: 30px`。开发者以为间距是 50px，实际却是 30px。请解释原因。

**步骤**：

1. 两个区块元素在垂直方向相邻。
2. 一般文件流中，垂直外距会合并，取较大值而非相加。
3. 因此取 max(20, 30) ＝ 30px。

**解答**：这是外距合并（margin collapse）所致，实际间距为 30px。若不想合并，可把它们放进 Flexbox／Grid 容器，或只用单一方向的外距（例如统一设 `margin-bottom`）并以 `gap` 控制间隔。
:::

:::quiz[🧠 小测 3-2]
**1. 盒子模型由内而外的正确顺序是何者？**
- [x] 内容 → 内距 → 边框 → 外距
- [ ] 外距 → 边框 → 内距 → 内容
- [ ] 内容 → 外距 → 边框 → 内距

> 解析：padding 在边框内、环绕内容；border 在外；margin 最外且透明，负责与其他元素的间隔。

**2. 设定 `box-sizing: border-box` 后，`width: 200px` 代表什么？**
- [x] 含内距与边框在内，盒子总宽为 200px
- [ ] 仅内容宽 200px，内距与边框另行外加
- [ ] 只包含外距

> 解析：border-box 让指定的宽度涵盖内容、内距与边框，尺寸计算更直觉。

**3. 一般文件流中，两个垂直相邻区块的外距会如何处理？**
- [x] 合并，取较大者
- [ ] 相加
- [ ] 取较小者

> 解析：此即外距合并；Flexbox／Grid 子项则不合并，常改用 `gap` 控制间距。
:::

## 3-3 Flexbox 与 Grid

现代版面靠两套工具：**Flexbox 管一维（一列或一栏），Grid 管二维（同时排行列）**。

使用 Flexbox 时，先给父元素 `display: flex`，它便成为 flex 容器，直接子项成为 flex 项目：

| 属性 | 套用对象 | 作用 |
| --- | --- | --- |
| `flex-direction` | 容器 | 主轴方向：`row`（横）或 `column`（纵） |
| `justify-content` | 容器 | 沿主轴对齐与分配空间 |
| `align-items` | 容器 | 沿交叉轴对齐 |
| `gap` | 容器 | 项目之间的间隔 |
| `flex: 1` | 项目 | 平均分配剩余空间 |

Grid 则先宣告行列，再把项目放进格子：

```css
.layout { display: grid; grid-template-columns: 240px 1fr; gap: 1.5rem; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
```

`1fr` 代表「平分剩余空间的一份」，`repeat(3, 1fr)` 即三等分栏宽。两者选用原则很单纯：导览列、按钮组、单排卡片用 Flexbox；整页骨架、卡片矩阵、仪表板用 Grid。两者也能嵌套并用。

:::tip[💡 小技巧]
与其用浮动（float）或绝对定位硬凑版面，优先用 Flexbox 与 Grid。想让一排项目垂直置中，只要 `display: flex; align-items: center;`；想让卡片自动等宽并留间距，`grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))` 一行就能办到。
:::

:::warning[⚠️ 常见错误]
把 `justify-content` 与 `align-items` 搞反。记得先确定主轴方向：`flex-direction: row` 时，主轴是水平的，`justify-content` 管左右、`align-items` 管上下；改成 `column` 后，两者的方向也跟著对调。
:::

:::example[📝 例题 1：做一个置中导览列]
**题目**：页首左侧是网站名称，右侧是一排选单连结，且垂直置中。请用 Flexbox 完成。

**步骤**：

1. 容器设 `display: flex`，以 `justify-content: space-between` 把前后两块推到两端。
2. 以 `align-items: center` 让垂直置中。
3. 选单本身也用 flex 并加 `gap` 控制连结间距。

**解答**：

```css
.header { display: flex; justify-content: space-between; align-items: center; padding: 1rem; }
.nav { display: flex; gap: 1.5rem; }
```

短短几行即可取代过去繁琐的浮动与清除浮动，且在不同萤幕宽度下仍稳定对齐。
:::

:::example[📝 例题 2：排出三栏卡片并自动换行的网格]
**题目**：希望卡片每栏至少 220px、自动填满可用宽度，栏数随萤幕变化，间距 1rem。请写出 Grid 设定。

**步骤**：

1. 用 `display: grid` 建立二维网格。
2. `repeat(auto-fit, minmax(220px, 1fr))` 让浏览器自动计算可容纳栏数，每栏至少 220px。
3. `gap: 1rem` 统一间隔。

**解答**：

```css
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
```

此写法不必逐一写 media query，就能从手机一栏平滑过渡到桌面多栏，是响应式卡片的常见解法。
:::

:::quiz[🧠 小测 3-3]
**1. Flexbox 与 Grid 分别擅长什么？**
- [x] Flexbox 擅长一维排列，Grid 擅长二维行列版面
- [ ] Flexbox 只管颜色，Grid 只管字体
- [ ] 两者功能完全相同，可随意互换

> 解析：Flexbox 沿单一主轴分配空间；Grid 同时定义行列，适合整体版面与矩阵。

**2. `flex-direction: row` 时，`justify-content` 控制哪个方向？**
- [x] 水平主轴方向的对齐与分配
- [ ] 垂直交叉轴方向
- [ ] 字体大小

> 解析：`justify-content` 永远沿主轴，row 时主轴为水平；`align-items` 才管交叉轴。

**3. `repeat(3, 1fr)` 的意义为何？**
- [x] 建立三栏，平分可用空间
- [ ] 重复三行固定 1px
- [ ] 把内容重复三次

> 解析：`fr` 是分数单位，三个 `1fr` 让三栏等分容器的可用宽度。
:::

## 3-4 响应式设计与设计系统

同一份网站会在手机、平板与桌上型电脑被打开。**响应式设计**让版面随视窗宽度调整，而不是替每种装置各写一个版本。

核心工具是**媒体查询（media query）**：只有在条件成立时才套用里面的规则。

```css
.menu { flex-direction: column; }
@media (min-width: 768px) {
  .menu { flex-direction: row; }
}
```

| 观念 | 做法 |
| --- | --- |
| 流动尺寸 | 用 `%`、`fr`、`max-width` 取代固定像素宽度 |
| 断点（breakpoint） | 在版面开始挤压处切换，如 768px、1024px |
| 行动优先 | 先写手机样式，再用 `min-width` 逐步增强 |
| 弹性图片 | `img { max-width: 100%; height: auto; }` 避免溢出 |

当网站变大，零散的颜色与字级会难以统一。**设计系统**把共用决策集中成可复用的变数（俗称设计代币）：

```css
:root {
  --color-primary: #2563eb;
  --color-text: #1f2937;
  --space-md: 1rem;
  --radius: 8px;
}
.button { background: var(--color-primary); padding: var(--space-md); border-radius: var(--radius); }
```

改一次 `--color-primary`，全站主色同步更新，既一致又方便日后换主题或支援深色模式。

:::tip[💡 小技巧]
采用「行动优先」：先让最小萤幕好用，再以 `@media (min-width: ...)` 一层层加上更宽萤幕的排法。这样 CSS 通常更短，也比较不会出现「桌面挤爆手机」的逆向覆盖问题。
:::

:::warning[⚠️ 常见错误]
只针对特定手机型号写死宽度（例如 `@media (max-width: 390px)`），或忘了在第 2 章提到的 viewport 中继标签。少了 `<meta name="viewport">`，手机会把页面当成宽桌面缩小显示，媒体查询也就无法正确触发。
:::

:::example[📝 例题 1：让两栏在手机变一栏]
**题目**：桌面为「侧栏 240px ＋ 主内容」两栏，手机改为上下一栏。请用行动优先的媒体查询实作。

**步骤**：

1. 先写手机预设：单栏 `display: block`（或一栏 grid）。
2. 在 `min-width: 768px` 时切换为 `grid-template-columns: 240px 1fr`。
3. 加上 `gap` 让两种排法都有间距。

**解答**：

```css
.page { display: grid; gap: 1rem; }
@media (min-width: 768px) {
  .page { grid-template-columns: 240px 1fr; }
}
```

手机为单栏、宽萤幕自动变两栏，不需替每个尺寸另写一份样式。
:::

:::example[📝 例题 2：用变数统一主色]
**题目**：网站有按钮、连结与标签都使用同一个主色 `#2563eb`，如今品牌改色为 `#0d9488`。请说明如何用 CSS 变数让改动只是一个地方。

**步骤**：

1. 在 `:root` 定义 `--color-primary: #2563eb;`。
2. 三个组件都以 `var(--color-primary)` 取色，不再各自写死色码。
3. 换色时只改 `:root` 那一行为 `#0d9488`。

**解答**：

```css
:root { --color-primary: #2563eb; }
a, .button, .tag { color: var(--color-primary); }
```

日后仅需修改 `--color-primary` 一处，三个组件同步更新；若再搭配 `--color-primary-dark` 等变数，也能轻松扩充 hover 状态与深色主题。
:::

:::quiz[🧠 小测 3-4]
**1. `@media (min-width: 768px)` 的含义是什么？**
- [x] 视窗宽度至少 768px 时套用内部规则
- [ ] 视窗宽度小于 768px 时套用
- [ ] 限定解析度为 768 像素

> 解析：`min-width` 表示「不小于」，常配合行动优先，由小萤幕一路向上增强。

**2. 为了让图片在窄萤幕不溢出容器，常用哪段设定？**
- [x] `img { max-width: 100%; height: auto; }`
- [ ] `img { width: 999px; }`
- [ ] `img { display: none; }`

> 解析：最大宽度不超过父容器、高度自动等比缩放，即可避免横向溢出与变形。

**3. 设计系统中使用 CSS 变数（如 `--color-primary`）的主要好处是？**
- [x] 集中管理共用的值，一处修改全站生效
- [ ] 让浏览器不支援 CSS
- [ ] 取代 HTML 标签

> 解析：设计代币让色彩、间距与圆角一致且易于维护，也方便换主题。
:::

:::try[🧪 试试看]
把第 2 章做的个人简介页加上 CSS：先用 `.card` 与 `:root` 变数定出主色和圆角，再用 Flexbox 排出置中导览列，用 Grid 排出三栏专长卡片。接著缩小浏览器视窗，观察卡片如何挤压，再补上一条 `@media` 让窄萤幕变成单栏；别忘了确认 `<meta name="viewport">` 是否还在。
:::

:::challenge[🔥 挑战题]
设计一个「书单仪表板」：桌上型为左侧固定 240px 导览、右侧三栏书卡；平板为两栏书卡；手机为单栏且导览收成上方横列。全部配色、间距与圆角集中定义于 `:root` 变数，并只读取这些变数。完成后在 375px、768px、1280px 三种宽度下检查有无横向卷轴或文字挤压，并说明你选择的断点理由。
:::

:::key[🔑 名词卡]
**CSS（阶层式样式表）**：描述 HTML 外观与版面的样式语言。**选择器（selector）**：指定样式套用对象的规则开头。**层叠（cascade）**：浏览器综合来源顺序、具体度与重要性决定最终样式。**具体度（specificity）**：选择器精确程度的比较依据。**盒子模型（box model）**：内容、内距、边框、外距组成的矩形结构。**`box-sizing`**：决定 `width` 是否含内距与边框。**Flexbox**：一维版面模型，沿主轴分配空间。**Grid**：二维版面模型，同时定义行列。**主轴／交叉轴**：Flexbox 中与 `flex-direction` 并行／垂直的方向。**响应式设计（responsive design）**：让版面随视窗调整的设计方式。**媒体查询（media query）**：依条件套用样式的规则。**断点（breakpoint）**：切换版面的宽度临界点。**设计系统（design system）**：集中管理色彩、间距与组件的可复用规范。**设计代币（design token）**：以变数表示的设计决策值。
:::

:::exam[🏆 大测：第 3 章]
**1. 想选取所有 `class="tag"` 的元素，应使用哪个选择器？**
- [x] `.tag`
- [ ] `#tag`
- [ ] `tag`

> 解析：句点为类别选择器，可重复套用；`#` 是唯一识别码。

**2. 关于 CSS 层叠与具体度，下列何者正确？**
- [x] 识别码选择器比类别选择器更具体
- [ ] 类别选择器比识别码更具体
- [ ] 所有选择器优先权完全相同

> 解析：具体度顺序为识别码 ＞ 类别／属性／虚拟类别 ＞ 元素。

**3. 盒子模型中，位于边框外、与其他元素相隔的透明区域是？**
- [x] 外距（margin）
- [ ] 内距（padding）
- [ ] 内容（content）

> 解析：margin 在最外层且透明，负责与其他盒子的间隔。

**4. 设 `box-sizing: border-box` 且 `width: 250px; padding: 15px;`，盒子总宽为何？**
- [x] 250px
- [ ] 280px
- [ ] 235px

> 解析：border-box 的宽度已含内距与边框，故总宽即 250px。

**5. 在 `display: flex; flex-direction: row` 的容器中，水平对齐与空间分配由哪个属性控制？**
- [x] `justify-content`
- [ ] `align-items`
- [ ] `flex-wrap`

> 解析：`justify-content` 沿主轴（row 时为水平）分配；`align-items` 管交叉轴。

**6. 想要「三栏等宽」的 Grid，哪个写法正确？**
- [x] `grid-template-columns: repeat(3, 1fr)`
- [ ] `grid-template-rows: 3px`
- [ ] `display: flex; flex: 3`

> 解析：`1fr` 平分剩余空间，三个 `1fr` 即三栏等宽。

**7. 若一维按钮组要水平排列并垂直置中，最简洁的做法是？**
- [x] `display: flex; align-items: center;`
- [ ] `display: grid; grid-template-columns: 1fr 1fr;`
- [ ] `position: absolute;`

> 解析：Flexbox 适合单轴排列，`align-items: center` 让项目沿交叉轴置中。

**8. `@media (min-width: 1024px)` 会在何时生效？**
- [x] 视窗宽度大于或等于 1024px 时
- [ ] 仅在小于 1024px 时
- [ ] 仅在列印时

> 解析：`min-width` 为「至少」，是行动优先渐进增强的常用条件。

**9. 让图片不超出容器且保持比例的常见设定是？**
- [x] `max-width: 100%; height: auto;`
- [ ] `width: 100%; height: 100%;`
- [ ] `min-width: 100%;`

> 解析：最大宽度受限于容器、高度自动，可同时防溢出与变形。

**10. 在设计系统中集中定义 `--color-primary` 的主要目的为何？**
- [x] 一处修改即可同步全站，维持一致性
- [ ] 让每个组件有不同主色
- [ ] 取代媒体查询

> 解析：设计代币集中管理共用值，便于维护、换主题与确保视觉一致。
:::
