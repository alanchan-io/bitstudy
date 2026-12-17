---
title: '盒子模型：内边距、外边距与边框'
order: 7
level: 1
minutes: 18
summary: '理解每个元素都是一个盒子：内容、内边距、边框与外边距的组成，学会设置 padding、margin、border 与 box-sizing，认识 display 的显示方式与背景装饰。'
---

:::note[📌 本章重点]
在 CSS 眼里，网页上的每个元素都是一个**长方形盒子**。这个盒子有内容、有内边距、有边框、有外边距。把盒子模型搞懂，你就能精准控制元素的距离、大小与位置。这一章是 CSS 最重要的一课，动手慢慢做。
:::

## 7-1 每个元素都是一个盒子

CSS 把每个元素画成一个长方形的盒子，由内到外分成四层：

```text
┌─────────────── margin 外边距 ────────────────┐
│  ┌──────────── border 边框 ────────────┐   │
│  │  ┌──────── padding 内边距 ────────┐   │   │
│  │  │      content 内容            │   │   │
│  │  │        （文字/图片）          │   │   │
│  │  └─────────────────────────────┘   │   │
│  └────────────────────────────────────┘   │
└────────────────────────────────────────────┘
```

| 层 | 英文 | 是什么 | 用在哪里 |
| --- | --- | --- | --- |
| 内容 | content | 文字、图片、或子元素本身 | 由元素的内容与 `width`／`height` 决定 |
| 内边距 | padding | 内容与边框之间的**内侧空间** | 让内容不要贴着边框 |
| 边框 | border | 盒子四周的线 | 框出一个卡片、按钮 |
| 外边距 | margin | 盒子与**其他盒子**之间的距离 | 段落之间的空隙 |

用一句话记：**padding 是“盒子内的空白”，margin 是“盒子外的空白”**。padding 会把边框往外推（盒子变大），margin 不会改变盒子本身的大小，只是把它跟别的元素推开。

```css
.card {
  padding: 20px;     /* 内容与边框之间留 20px */
  border: 2px solid #0c6b5d;
  margin: 16px;      /* 与外面其他元素的距离 */
}
```

你可以用浏览器的开发者工具（`F12` → Elements），把鼠标移到任何元素上，就会看到一个彩色的方盒图：蓝色是内容、绿色是 padding、黄橙色是 border、橙色是 margin。这个图就是盒子模型。

:::tip[💡 小技巧]
写 CSS 时先把 `* { box-sizing: border-box; }` 放在样式表最前面（`*` 是“所有元素”的选择器），之后设置 `width` 就包含 padding 与 border，算大小会轻松很多。下一节会说明为什么。
:::

:::warning[⚠️ 常见错误]
**margin 与 padding 的方向常常搞反**。想让“按钮里的字”不要贴到按钮边缘 → 用 `padding`。想让“两个按钮之间”有距离 → 用 `margin`。记不住时就想：padding 在里面、margin 在外面。
:::

:::example[📝 例题 1：这个盒子有多宽？]
**题目**：一个 `<div>` 设了 `width: 200px; padding: 10px; border: 2px solid black; margin: 20px;`。请问盒子在画面上“实际占的宽度”是多少？它的外边距总共占多少？

**步骤**：

1. 在默认的 `content-box` 模式下，`width` 只算内容的宽：200px。
2. 加上左右 padding（10 × 2 = 20px）与左右 border（2 × 2 = 4px）→ 200 + 20 + 4 = 224px。
3. margin 不算在盒子本身，但左右各 20px 会让它跟旁边的距离变多，整体占位是 224 + 40 = 264px。

**解答**：盒子本身宽 224px；含左右外边距则占了 264px 的宽度。
:::

:::example[📝 例题 2：padding 还是 margin？]
**题目**：小美想完成两件事：(A) 让卡片里面的文字离边框 16px；(B) 让两张卡片之间有 24px 的距离。她该分别用哪一个属性？

**步骤**：

1. (A) 是“卡片内部的空间”→ 用 `padding: 16px;`。
2. (B) 是“卡片与卡片之间”→ 用 `margin: 24px;`（或 `margin-bottom`）。
3. 两个字别弄反：padding 在内、margin 在外。

**解答**：(A) `padding: 16px;`；(B) `margin: 24px;`。
:::

:::quiz[🧠 小测 7-1]
**1. 盒子模型中，内容与边框之间的空间称为什么？**
- [x] padding（内边距）
- [ ] margin（外边距）
- [ ] border（边框）

> 解析：padding 是内容与边框之间的内侧空间；margin 是盒子外面的距离。

**2. “两个段落之间的距离”应该用哪一个属性调整？**
- [x] `margin`
- [ ] `padding`
- [ ] `color`

> 解析：元素与元素之间的距离是外边距 `margin`；`padding` 是元素内部的空间。

**3. 盒子模型由内到外，正确的顺序是什么？**
- [x] content → padding → border → margin
- [ ] margin → border → padding → content
- [ ] content → border → padding → margin

> 解析：最内是内容（content），往外依序是内边距、边框、外边距。
:::

## 7-2 padding、margin、border 与 box-sizing

**padding 与 margin 的简写**（四边一样时）：

```css
.box {
  padding: 16px;      /* 四边都是 16px */
  margin: 0;          /* 四边都是 0，常用来把浏览器默认值归零 */
}
```

四边不同时，有两种写法：

```css
.box {
  padding: 10px 20px;        /* 上下 10px、左右 20px */
  padding: 10px 20px 30px 40px;  /* 上、右、下、左（顺时针） */
  margin-top: 8px;           /* 只调上面那一边 */
  margin-bottom: 16px;
}
```

四值的顺序是**上 → 右 → 下 → 左**（可以想成“顺时针”：上、右、下、左）。只写两值就是“上下、左右”。也可以只设单边：`padding-left`、`margin-top` 等。

**border** 的简写一次写三件事：

```css
.box {
  border: 2px solid #0c6b5d;   /* 粗细、样式、颜色 */
  border-radius: 12px;         /* 圆角 */
  border-bottom: 3px solid #f2c14e;  /* 只有下面那一条线 */
}
```

边框样式常用 `solid`（实线）、`dashed`（虚线）、`dotted`（点线）。

**box-sizing**：这个属性决定 `width` 算的是“内容”还是“含 padding 与 border 的总宽”。

| 值 | `width: 200px` 代表什么 |
| --- | --- |
| `content-box`（默认） | 只有内容 200px；padding 与 border 再加上去 → 实际变大 |
| `border-box` | 内容＋padding＋border 合计 200px |

实务上几乎都会在样式表最前面加这条：

```css
* {
  box-sizing: border-box;
}
```

加了之后，说 `width: 200px` 就是 200px，不会被 padding 弄得越来越宽。这个技巧一定要学会。

**文字的对齐**也可以用 `margin`：`div { width: 400px; margin: 0 auto; }` 会把一个固定宽度的区块水平居中（`auto` 左右平分剩下的空间）。

:::tip[💡 小技巧]
`margin: 0 auto;` 是“水平居中”的经典写法：给元素一个固定的 `width`（或 `max-width`），左右 margin 设 `auto`，它就会居中。搭配 `max-width: 800px;` 让它在手机上也不会超出画面。
:::

:::warning[⚠️ 常见错误]
两个上下相邻的区块都设了 `margin` 时，浏览器会让它们的 **margin 合并**（collapse）：取比较大的那一个，而不是相加。例如上方的区块 `margin-bottom: 20px`、下方的 `margin-top: 30px`，两者之间的距离是 30px 而不是 50px。这不是 bug，是 CSS 的规则。想让两者都生效，可以用 padding 或改变布局方式。
:::

:::example[📝 例题 1：四边的 padding 怎么写？]
**题目**：一个区块要“上 8px、右 16px、下 24px、左 16px”，请用四值简写写出来。

**步骤**：

1. 四值的顺序是“上、右、下、左”。
2. 上 8、右 16、下 24、左 16。
3. 写成 `padding: 8px 16px 24px 16px;`。

**解答**：`padding: 8px 16px 24px 16px;`（也可以用两值简写：`padding: 8px 16px 24px;`，因为左右相同时可以省成三值）。
:::

:::example[📝 例题 2：加了 border-box 之后多宽？]
**题目**：加上 `* { box-sizing: border-box; }` 之后，一个 `width: 200px; padding: 10px; border: 2px solid black;` 的区块，实际占的宽度是多少？

**步骤**：

1. `border-box` 让 `width` 包含 content、padding 与 border。
2. 所以整体宽度就是设置的 200px。
3. 其中内容实际能用的宽度是 200 − 20（padding）− 4（border）= 176px。

**解答**：整体宽 200px；内容区宽 176px。
:::

:::quiz[🧠 小测 7-2]
**1. `padding: 10px 20px;` 代表什么意思？**
- [x] 上下 10px、左右 20px
- [ ] 上 10px、下 20px
- [ ] 四边都是 30px

> 解析：两值简写的第一个值管上下、第二个值管左右。

**2. `border: 2px solid #0c6b5d;` 的 `solid` 是什么？**
- [x] 边框样式（实线）
- [ ] 颜色
- [ ] 粗细

> 解析：依序是粗细 `2px`、样式 `solid`（实线）、颜色 `#0c6b5d`。

**3. 加上 `box-sizing: border-box;` 之后，`width: 200px` 的区块实际宽度是多少？**
- [x] 200px（包含 padding 与 border）
- [ ] 200px，再分别加上 padding 与 border
- [ ] 100px

> 解析：`border-box` 让 `width` 包含 padding 与 border 在内，整体就固定是 200px。
:::

## 7-3 display：元素是怎么排的

每个元素都有一个 `display` 值，决定它在画面上“怎么占位置”：

| `display` | 行为 | 例子 |
| --- | --- | --- |
| `block` | 独占一行、可设宽高 | `<h1>`、`<p>`、`<div>`、`<section>` |
| `inline` | 跟着文字排在同一行、不能设宽高 | `<a>`、`<span>`、`<strong>`、`<em>` |
| `inline-block` | 跟文字排在同一行，但可以设宽高 | 按钮、标签 |
| `none` | 完全不显示，也不占空间 | 想暂时隐藏的元素 |

区块（block）元素和行内（inline）元素的差别：

```html
<p>这是一段文字。</p>
<p>这是第二段文字。</p>
```

两个 `<p>` 会**各占一行**，因为 `<p>` 是 block。如果换成两个 `<span>`，它们会**并排在同一行**，因为 `<span>` 是 inline。

`<span>` 是一个“没有语义的行内容器”：它本身不换行，只是方便你用 CSS 把一小段文字包起来上颜色，例如：

```html
<p>价格是<span class="price">300 元</span>，今天特价。</p>
```

```css
.price {
  color: #c0392b;
  font-weight: bold;
}
```

想调整元素的显示方式，可以在 CSS 里直接改 `display`：

```css
nav li {
  display: inline-block;   /* 让清单项目并排，就可以做成水平菜单 */
  margin-right: 12px;
}

.hidden {
  display: none;           /* 不想显示就设 none */
}
```

:::tip[💡 小技巧]
`display: inline` 的元素**不能**设置 `width`、`height`，上下方向的 `margin` 也不一定有效；如果设了却没反应，先把 `display` 改成 `inline-block` 或 `block` 试试看。
:::

:::warning[⚠️ 常见错误]
用 `display: none` 隐藏的元素，屏幕阅读器**也读不到**（连带影响无障碍）。如果只是想“视觉上隐藏、但让辅助工具知道”，之后学到更进阶的写法；这一章先知道：要让东西完全消失就 `display: none`，要让它跟别人排一排就 `display: inline-block`。
:::

:::example[📝 例题 1：为什么三个 div 各占一行？]
**题目**：小美写了三个 `<div>1</div><div>2</div><div>3</div>`，它们都各占一行，她想要三个并排。该怎么改？

**步骤**：

1. `<div>` 默认是 `display: block`，所以独占一行。
2. 想在 CSS 把它们并排，可以先让 `div { display: inline-block; }`。
3. 或者之后用 Flexbox 的 `display: flex;` 放在外层容器上（下一章会学，是最常用的现代做法）。

**解答**：把 `div` 的 `display` 设成 `inline-block`，或在它们的外层容器加 `display: flex;`。
:::

:::example[📝 例题 2：span 和 div 差在哪里？]
**题目**：“请把这句话里的‘免费’标成红色。”小金用 `<div class="red">免费</div>` 包住这两个字，结果整句被断成两行。为什么？该用什么标签？

**步骤**：

1. `<div>` 是区块（block）元素，会独占一行，所以把句子断开了。
2. 只想标记句子里的一小段文字，要用行内（inline）容器 `<span>`。
3. 改写成 `<span class="red">免费</span>`。

**解答**：`<div>` 是 block 元素会换行；改用 `<span>`（inline）就不会断行。
:::

:::quiz[🧠 小测 7-3]
**1. 哪一种元素的 `display` 默认是 `block`（独占一行）？**
- [x] `<p>`
- [ ] `<a>`
- [ ] `<span>`

> 解析：`<p>`、`<div>`、`<h1>` 等都是 block 元素；`<a>`、`<span>`、`<strong>` 是 inline。

**2. 想让清单项目变成水平排成一排，可以在 CSS 做什么？**
- [x] 把 `li` 设成 `display: inline-block;`
- [ ] 把 `li` 设成 `display: none;`
- [ ] 把 `ul` 的颜色改掉

> 解析：`inline-block` 让项目并排在同一行；`display: none` 会让它们完全消失。

**3. 下列哪一个是“没有语义的行内容器”？**
- [x] `<span>`
- [ ] `<div>`
- [ ] `<section>`

> 解析：`<span>` 是没有语义的行内容器；`<div>` 是区块容器；`<section>` 有语义。
:::

## 7-4 背景、圆角与阴影

盒子的外观可以再美化。

**背景**：

```css
.box {
  background-color: #16212a;                    /* 背景颜色 */
  background-image: url("images/pattern.png"); /* 背景图片 */
  background-size: cover;                       /* 图片铺满整个盒子 */
  background-repeat: no-repeat;                 /* 不重复平铺 */
  background-position: center;                 /* 居中 */
}
```

**圆角**：`border-radius` 设 8px 会有一点圆润的感觉；设 `50%` 可以把正方形变成圆形。

```css
.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;     /* 正圆形的头像 */
  border: 3px solid #fff;
}
```

**阴影**：

- `box-shadow`: 长方形盒子的阴影。
- `text-shadow`: 文字的阴影。

```css
.card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

h1 {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}
```

`0 2px 8px rgba(0, 0, 0, 0.15)` 的顺序是：水平位移 0、垂直位移 2px、模糊 8px、颜色是 15% 透明度的黑色。`rgba()` 的 `a` 是透明度（alpha），1 是不透明、0 是全透明。

**透明度**也可以用 `opacity` 属性：

```css
.muted {
  opacity: 0.6;   /* 整个元素（含文字与背景）变成 60% 不透明 */
}
```

要注意区分：`opacity` 是整个元素都变淡，包括底下的背景；`rgba()` 只影响你写的那个颜色。

:::tip[💡 小技巧]
做处理照片的头像时：`border-radius: 50%;` 加上 `object-fit: cover;` 可以让不是正方形的照片填满圆框而不会变形。`object-fit: cover` 的意思是“裁切填满、不变形”。
:::

:::warning[⚠️ 常见错误]
`box-shadow` 的数字不能只写两个。`box-shadow: 0 2px;` 是错的（只有位移、没有模糊与颜色也可以，但颜色会默认成黑色，样子很怪）。常用的四值写法是“水平、垂直、模糊、颜色”，另外也可以在某个位置加 `inset` 变成内阴影。
:::

:::example[📝 例题 1：做一个圆形头像]
**题目**：小美想让 `images/avatar.jpg` 显示成一个 120×120 的正圆形。请写出 HTML 与 CSS。

**步骤**：

1. HTML 用 `<img class="avatar" src="images/avatar.jpg" alt="头像">`。
2. CSS 设 `width: 120px; height: 120px;`。
3. 加 `border-radius: 50%;` 变成圆形，`object-fit: cover;` 避免照片变形。

**解答**：CSS：`.avatar { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; }`
:::

:::example[📝 例题 2：这个影子怎么写？]
**题目**：请写一行 CSS，让 `.card` 有一个“往下一点、淡淡柔边”的阴影。

**步骤**：

1. 阴影的顺序：水平位移、垂直位移、模糊半径、颜色。
2. 向下位移 2px → `0 2px`。
3. 模糊 8px、淡黑色 → `8px rgba(0, 0, 0, 0.15)`。
4. 合起来：`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);`。

**解答**：`.card { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); }`
:::

:::quiz[🧠 小测 7-4]
**1. 想让正方形的图片变成正圆形，`border-radius` 要设多少？**
- [x] `50%`
- [ ] `10px`
- [ ] `solid`

> 解析：`border-radius: 50%` 会把正方形变成正圆；`10px` 只是小小的圆角。

**2. 哪一个属性是用来加“盒子的阴影”？**
- [x] `box-shadow`
- [ ] `text-shadow`
- [ ] `background-color`

> 解析：`box-shadow` 是盒子的阴影；`text-shadow` 是文字的阴影。

**3. `rgba(0, 0, 0, 0.15)` 最后的 `0.15` 代表什么？**
- [x] 透明度（alpha），越大越不透明
- [ ] 阴影的宽度
- [ ] 字体大小

> 解析：`rgba` 的 a 是 alpha 透明度，0 是全透明、1 是不透明，`0.15` 是很淡的黑色。
:::

:::try[🧪 试试看]
在 `style.css` 最前面加上 `* { box-sizing: border-box; }`，然后替 `<section>` 加上一个 `class="card"`，试试看：`padding: 24px; border: 2px solid #0c6b5d; border-radius: 12px; margin-bottom: 24px; background-color: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);`。保存后刷新，看看卡片有没有“浮起来”的感觉。
:::

:::challenge[🔥 挑战题]
做一个“按钮”：在 HTML 用 `<a class="btn" href="#">点我</a>`，在 CSS 替 `.btn` 设 `display: inline-block; padding: 12px 24px; background-color: #0c6b5d; color: white; border-radius: 8px; text-decoration: none;`。再用 `:hover` 做鼠标移上去变色的效果：`.btn:hover { background-color: #094f45; }`。最后试着改 `padding` 与 `border-radius` 的数字，观察按钮的变化。
:::

:::key[🔑 名词卡]
**盒子模型**：每个元素都是一个由内容、内边距、边框、外边距组成的长方盒。**content**：内容区。**padding**：内边距，内容与边框之间的空间。**border**：边框。**margin**：外边距，盒子与其他元素的距离。**`border-radius`**：圆角。**`box-sizing: border-box`**：让 `width` 包含 padding 与 border。**`display`**：元素如何占位。**`block`**：独占一行的区块元素。**`inline`**：跟着文字排的行内元素。**`inline-block`**：并排但可设宽高。**`display: none`**：完全隐藏。**`<span>`**：没有语义的行内容器。**`background-color`**：背景色。**`box-shadow`／`text-shadow`**：盒子的阴影／文字的阴影。**`rgba()`**：带透明度的颜色。**`opacity`**：整个元素的透明度。
:::

:::exam[🏆 大测：第 7 章]
**1. 盒子模型中，最外层的空间称为什么？**
- [x] margin（外边距）
- [ ] padding（内边距）
- [ ] border（边框）

> 解析：由内到外是 content → padding → border → margin，最外层是 margin。

**2. `padding: 10px 20px 30px 40px;` 的“上”是多少？**
- [x] 10px
- [ ] 20px
- [ ] 40px

> 解析：四值顺序是上、右、下、左；第一个值是上面 10px。

**3. `border: 2px solid #0c6b5d;` 中，哪一部分是“粗细”？**
- [x] `2px`
- [ ] `solid`
- [ ] `#0c6b5d`

> 解析：顺序是粗细、样式、颜色：`2px` 是粗细，`solid` 是样式，`#0c6b5d` 是颜色。

**4. 加上 `box-sizing: border-box;` 的主要好处是什么？**
- [x] `width` 会包含 padding 与 border，算大小比较简单
- [ ] 元素就不能被隐藏
- [ ] 字体自动变大

> 解析：`border-box` 让设置的宽高包含 padding 与 border，不用再自己加来加去。

**5. 下列哪一个元素默认是 `display: block`？**
- [x] `<div>`
- [ ] `<a>`
- [ ] `<span>`

> 解析：`<div>`、`<p>`、`<h1>` 都是 block；`<a>`、`<span>`、`<strong>` 是 inline。

**6. 想让三个 `<li>` 并排成水平菜单，可以怎么做？**
- [x] `li { display: inline-block; }`
- [ ] `li { display: none; }`
- [ ] `li { color: red; }`

> 解析：`inline-block` 让元素并排、又能设置宽高；`display: none` 是隐藏。

**7. 哪一个写法能把图片变成正圆形？**
- [x] `border-radius: 50%;`
- [ ] `border: 50px solid;`
- [ ] `margin: 50%;`

> 解析：`border-radius: 50%` 把正方形的四个角都削成圆弧，成为正圆。

**8. `margin: 0 auto;` 搭配固定的 `width` 会有什么效果？**
- [x] 元素水平居中
- [ ] 元素往下移动
- [ ] 元素变成圆形

> 解析：左右 margin 设 auto 会平分剩下的空间，让固定宽度的元素水平居中。

**9. 哪一个属性可以让“整个元素”（包含背景）变半透明？**
- [x] `opacity: 0.6;`
- [ ] `color: 0.6;`
- [ ] `font-size: 0.6;`

> 解析：`opacity` 控制整个元素的透明度；`color` 只能改文字颜色。

**10. 上下两个区块都设了 margin（下方 20px、上方 30px），它们之间的距离会是多少？**
- [x] 30px（取较大的那个）
- [ ] 50px（两者相加）
- [ ] 20px（取较小的那个）

> 解析：相邻区块的垂直 margin 会合并（collapse），取较大的 30px，而不是相加。
:::
