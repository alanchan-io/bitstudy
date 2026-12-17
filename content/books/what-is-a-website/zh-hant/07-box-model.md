---
title: '盒子模型：邊距、內距與邊框'
order: 7
level: 1
minutes: 18
summary: '理解每個元素都是一個盒子：內容、內距、邊框與外距的組成，學會設定 padding、margin、border 與 box-sizing，認識 display 的顯示方式與背景裝飾。'
---

:::note[📌 本章重點]
在 CSS 眼裡，網頁上的每個元素都是一個**長方形盒子**。這個盒子有內容、有內距、有邊框、有外距。把盒子模型搞懂，你就能精準控制元素的距離、大小與位置。這一章是 CSS 最重要的一課，動手慢慢做。
:::

## 7-1 每個元素都是一個盒子

CSS 把每個元素畫成一個長方形的盒子，由內到外分成四層：

```text
┌─────────────── margin 外距 ────────────────┐
│  ┌──────────── border 邊框 ────────────┐   │
│  │  ┌──────── padding 內距 ────────┐   │   │
│  │  │      content 內容            │   │   │
│  │  │        （文字/圖片）          │   │   │
│  │  └─────────────────────────────┘   │   │
│  └────────────────────────────────────┘   │
└────────────────────────────────────────────┘
```

| 層 | 英文 | 是什麼 | 用在哪裡 |
| --- | --- | --- | --- |
| 內容 | content | 文字、圖片、或子元素本身 | 由元素的內容與 `width`／`height` 決定 |
| 內距 | padding | 內容與邊框之間的**內側空間** | 讓內容不要貼著邊框 |
| 邊框 | border | 盒子四周的線 | 框出一個卡片、按鈕 |
| 外距 | margin | 盒子與**其他盒子**之間的距離 | 段落之間的空隙 |

用一句話記：**padding 是「盒子內的空白」，margin 是「盒子外的空白」**。padding 會把邊框往外推（盒子變大），margin 不會改變盒子本身的大小，只是把它跟別的元素推開。

```css
.card {
  padding: 20px;     /* 內容與邊框之間留 20px */
  border: 2px solid #0c6b5d;
  margin: 16px;      /* 與外面其他元素的距離 */
}
```

你可以用瀏覽器的開發者工具（`F12` → Elements），把滑鼠移到任何元素上，就會看到一個彩色的方盒圖：藍色是內容、綠色是 padding、黃橘色是 border、橘色是 margin。這個圖就是盒子模型。

:::tip[💡 小技巧]
寫 CSS 時先把 `* { box-sizing: border-box; }` 放在樣式表最前面（`*` 是「所有元素」的選擇器），之後設定 `width` 就包含 padding 與 border，算大小會輕鬆很多。下一節會說明為什麼。
:::

:::warning[⚠️ 常見錯誤]
**margin 與 padding 的方向常常搞反**。想讓「按鈕裡的字」不要貼到按鈕邊緣 → 用 `padding`。想讓「兩個按鈕之間」有距離 → 用 `margin`。記不住時就想：padding 在裡面、margin 在外面。
:::

:::example[📝 例題 1：這個盒子有多寬？]
**題目**：一個 `<div>` 設了 `width: 200px; padding: 10px; border: 2px solid black; margin: 20px;`。請問盒子在畫面上「實際佔的寬度」是多少？它的外距總共佔多少？

**步驟**：

1. 在預設的 `content-box` 模式下，`width` 只算內容的寬：200px。
2. 加上左右 padding（10 × 2 = 20px）與左右 border（2 × 2 = 4px）→ 200 + 20 + 4 = 224px。
3. margin 不算在盒子本身，但左右各 20px 會讓它跟旁邊的距離變多，整體佔位是 224 + 40 = 264px。

**解答**：盒子本身寬 224px；含左右外距則佔了 264px 的寬度。
:::

:::example[📝 例題 2：padding 還是 margin？]
**題目**：小美想完成兩件事：(A) 讓卡片裡面的文字離邊框 16px；(B) 讓兩張卡片之間有 24px 的距離。她該分別用哪一個屬性？

**步驟**：

1. (A) 是「卡片內部的空間」→ 用 `padding: 16px;`。
2. (B) 是「卡片與卡片之間」→ 用 `margin: 24px;`（或 `margin-bottom`）。
3. 兩個字別弄反：padding 在內、margin 在外。

**解答**：(A) `padding: 16px;`；(B) `margin: 24px;`。
:::

:::quiz[🧠 小測 7-1]
**1. 盒子模型中，內容與邊框之間的空間稱為什麼？**
- [x] padding（內距）
- [ ] margin（外距）
- [ ] border（邊框）

> 解析：padding 是內容與邊框之間的內側空間；margin 是盒子外面的距離。

**2. 「兩個段落之間的距離」應該用哪一個屬性調整？**
- [x] `margin`
- [ ] `padding`
- [ ] `color`

> 解析：元素與元素之間的距離是外距 `margin`；`padding` 是元素內部的空間。

**3. 盒子模型由內到外，正確的順序是什麼？**
- [x] content → padding → border → margin
- [ ] margin → border → padding → content
- [ ] content → border → padding → margin

> 解析：最內是內容（content），往外依序是內距、邊框、外距。
:::

## 7-2 padding、margin、border 與 box-sizing

**padding 與 margin 的簡寫**（四邊一樣時）：

```css
.box {
  padding: 16px;      /* 四邊都是 16px */
  margin: 0;          /* 四邊都是 0，常用來把瀏覽器預設值歸零 */
}
```

四邊不同時，有兩種寫法：

```css
.box {
  padding: 10px 20px;        /* 上下 10px、左右 20px */
  padding: 10px 20px 30px 40px;  /* 上、右、下、左（順時針） */
  margin-top: 8px;           /* 只調上面那一邊 */
  margin-bottom: 16px;
}
```

四值的順序是**上 → 右 → 下 → 左**（可以想成「順時針」：上、右、下、左）。只寫兩值就是「上下、左右」。也可以只設單邊：`padding-left`、`margin-top` 等。

**border** 的簡寫一次寫三件事：

```css
.box {
  border: 2px solid #0c6b5d;   /* 粗細、樣式、顏色 */
  border-radius: 12px;         /* 圓角 */
  border-bottom: 3px solid #f2c14e;  /* 只有下面那一條線 */
}
```

邊框樣式常用 `solid`（實線）、`dashed`（虛線）、`dotted`（點線）。

**box-sizing**：這個屬性決定 `width` 算的是「內容」還是「含 padding 與 border 的總寬」。

| 值 | `width: 200px` 代表什麼 |
| --- | --- |
| `content-box`（預設） | 只有內容 200px；padding 與 border 再加上去 → 實際變大 |
| `border-box` | 內容＋padding＋border 合計 200px |

實務上幾乎都會在樣式表最前面加這條：

```css
* {
  box-sizing: border-box;
}
```

加了之後，說 `width: 200px` 就是 200px，不會被 padding 弄得愈來愈寬。這個技巧一定要學會。

**文字的對齊**也可以用 `margin`：`div { width: 400px; margin: 0 auto; }` 會把一個固定寬度的區塊水平置中（`auto` 左右平分剩下的空間）。

:::tip[💡 小技巧]
`margin: 0 auto;` 是「水平置中」的經典寫法：給元素一個固定的 `width`（或 `max-width`），左右 margin 設 `auto`，它就會置中。搭配 `max-width: 800px;` 讓它在手機上也不會超出畫面。
:::

:::warning[⚠️ 常見錯誤]
兩個上下相鄰的區塊都設了 `margin` 時，瀏覽器會讓它們的 **margin 合併**（collapse）：取比較大的那一個，而不是相加。例如上方的區塊 `margin-bottom: 20px`、下方的 `margin-top: 30px`，兩者之間的距離是 30px 而不是 50px。這不是 bug，是 CSS 的規則。想讓兩者都生效，可以用 padding 或改變版面配置方式。
:::

:::example[📝 例題 1：四邊的 padding 怎麼寫？]
**題目**：一個區塊要「上 8px、右 16px、下 24px、左 16px」，請用四值簡寫寫出來。

**步驟**：

1. 四值的順序是「上、右、下、左」。
2. 上 8、右 16、下 24、左 16。
3. 寫成 `padding: 8px 16px 24px 16px;`。

**解答**：`padding: 8px 16px 24px 16px;`（也可以用兩值簡寫：`padding: 8px 16px 24px;`，因為左右相同時可以省成三值）。
:::

:::example[📝 例題 2：加了 border-box 之後多寬？]
**題目**：加上 `* { box-sizing: border-box; }` 之後，一個 `width: 200px; padding: 10px; border: 2px solid black;` 的區塊，實際佔的寬度是多少？

**步驟**：

1. `border-box` 讓 `width` 包含 content、padding 與 border。
2. 所以整體寬度就是設定的 200px。
3. 其中內容實際能用的寬度是 200 − 20（padding）− 4（border）= 176px。

**解答**：整體寬 200px；內容區寬 176px。
:::

:::quiz[🧠 小測 7-2]
**1. `padding: 10px 20px;` 代表什麼意思？**
- [x] 上下 10px、左右 20px
- [ ] 上 10px、下 20px
- [ ] 四邊都是 30px

> 解析：兩值簡寫的第一個值管上下、第二個值管左右。

**2. `border: 2px solid #0c6b5d;` 的 `solid` 是什麼？**
- [x] 邊框樣式（實線）
- [ ] 顏色
- [ ] 粗細

> 解析：依序是粗細 `2px`、樣式 `solid`（實線）、顏色 `#0c6b5d`。

**3. 加上 `box-sizing: border-box;` 之後，`width: 200px` 的區塊實際寬度是多少？**
- [x] 200px（包含 padding 與 border）
- [ ] 200px，再分別加上 padding 與 border
- [ ] 100px

> 解析：`border-box` 讓 `width` 包含 padding 與 border 在內，整體就固定是 200px。
:::

## 7-3 display：元素是怎麼排的

每個元素都有一個 `display` 值，決定它在畫面上「怎麼佔位子」：

| `display` | 行為 | 例子 |
| --- | --- | --- |
| `block` | 獨佔一行、可設寬高 | `<h1>`、`<p>`、`<div>`、`<section>` |
| `inline` | 跟著文字排在同一行、不能設寬高 | `<a>`、`<span>`、`<strong>`、`<em>` |
| `inline-block` | 跟文字排在同一行，但可以設寬高 | 按鈕、標籤 |
| `none` | 完全不顯示，也不佔空間 | 想暫時隱藏的元素 |

區塊（block）元素和行內（inline）元素的差別：

```html
<p>這是一段文字。</p>
<p>這是第二段文字。</p>
```

兩個 `<p>` 會**各佔一行**，因為 `<p>` 是 block。如果換成兩個 `<span>`，它們會**並排在同一行**，因為 `<span>` 是 inline。

`<span>` 是一個「沒有語意的行內容器」：它本身不換行，只是方便你用 CSS 把一小段文字包起來上顏色，例如：

```html
<p>價格是<span class="price">300 元</span>，今天特價。</p>
```

```css
.price {
  color: #c0392b;
  font-weight: bold;
}
```

想調整元素的顯示方式，可以在 CSS 裡直接改 `display`：

```css
nav li {
  display: inline-block;   /* 讓清單項目並排，就可以做成水平選單 */
  margin-right: 12px;
}

.hidden {
  display: none;           /* 不想顯示就設 none */
}
```

:::tip[💡 小技巧]
`display: inline` 的元素**不能**設定 `width`、`height`，上下方向的 `margin` 也不一定有效；如果設了卻沒反應，先把 `display` 改成 `inline-block` 或 `block` 試試看。
:::

:::warning[⚠️ 常見錯誤]
用 `display: none` 隱藏的元素，螢幕閱讀器**也讀不到**（連帶影響無障礙）。如果只是想「視覺上隱藏、但讓輔助工具知道」，之後學到更進階的寫法；這一章先知道：要讓東西完全消失就 `display: none`，要讓它跟別人排一排就 `display: inline-block`。
:::

:::example[📝 例題 1：為什麼三個 div 各佔一行？]
**題目**：小美寫了三個 `<div>1</div><div>2</div><div>3</div>`，它們都各佔一行，她想要三個並排。該怎麼改？

**步驟**：

1. `<div>` 預設是 `display: block`，所以獨佔一行。
2. 想在 CSS 把它們並排，可以先讓 `div { display: inline-block; }`。
3. 或者之後用 Flexbox 的 `display: flex;` 放在外層容器上（下一章會學，是最常用的現代做法）。

**解答**：把 `div` 的 `display` 設成 `inline-block`，或在它們的外層容器加 `display: flex;`。
:::

:::example[📝 例題 2：span 和 div 差在哪裡？]
**題目**：「請把這句話裡的『免費』標成紅色。」小金用 `<div class="red">免費</div>` 包住這兩個字，結果整句被斷成兩行。為什麼？該用什麼標籤？

**步驟**：

1. `<div>` 是區塊（block）元素，會獨佔一行，所以把句子斷開了。
2. 只想標記句子裡的一小段文字，要用行內（inline）容器 `<span>`。
3. 改寫成 `<span class="red">免費</span>`。

**解答**：`<div>` 是 block 元素會換行；改用 `<span>`（inline）就不會斷行。
:::

:::quiz[🧠 小測 7-3]
**1. 哪一種元素的 `display` 預設是 `block`（獨佔一行）？**
- [x] `<p>`
- [ ] `<a>`
- [ ] `<span>`

> 解析：`<p>`、`<div>`、`<h1>` 等都是 block 元素；`<a>`、`<span>`、`<strong>` 是 inline。

**2. 想讓清單項目變成水平排成一列，可以在 CSS 做什麼？**
- [x] 把 `li` 設成 `display: inline-block;`
- [ ] 把 `li` 設成 `display: none;`
- [ ] 把 `ul` 的顏色改掉

> 解析：`inline-block` 讓項目並排在同一行；`display: none` 會讓它們完全消失。

**3. 下列哪一個是「沒有語意的行內容器」？**
- [x] `<span>`
- [ ] `<div>`
- [ ] `<section>`

> 解析：`<span>` 是沒有語意的行內容器；`<div>` 是區塊容器；`<section>` 有語意。
:::

## 7-4 背景、圓角與陰影

盒子的外觀可以再美化。

**背景**：

```css
.box {
  background-color: #16212a;                    /* 背景顏色 */
  background-image: url("images/pattern.png"); /* 背景圖片 */
  background-size: cover;                       /* 圖片鋪滿整個盒子 */
  background-repeat: no-repeat;                 /* 不重複平鋪 */
  background-position: center;                 /* 置中 */
}
```

**圓角**：`border-radius` 設 8px 會有一點圓潤的感覺；設 `50%` 可以把正方形變成圓形。

```css
.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;     /* 正圓形的大頭貼 */
  border: 3px solid #fff;
}
```

**陰影**：

- `box-shadow`: 長方形盒子的陰影。
- `text-shadow`: 文字的陰影。

```css
.card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

h1 {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}
```

`0 2px 8px rgba(0, 0, 0, 0.15)` 的順序是：水平位移 0、垂直位移 2px、模糊 8px、顏色是 15% 透明度的黑色。`rgba()` 的 `a` 是透明度（alpha），1 是不透明、0 是全透明。

**透明度**也可以用 `opacity` 屬性：

```css
.muted {
  opacity: 0.6;   /* 整個元素（含文字與背景）變成 60% 不透明 */
}
```

要注意區分：`opacity` 是整個元素都變淡，包括底下的背景；`rgba()` 只影響你寫的那個顏色。

:::tip[💡 小技巧]
做處理照片的大頭貼時：`border-radius: 50%;` 加上 `object-fit: cover;` 可以讓不是正方形的照片填滿圓框而不會變形。`object-fit: cover` 的意思是「裁切填滿、不變形」。
:::

:::warning[⚠️ 常見錯誤]
`box-shadow` 的數字不能只寫兩個。`box-shadow: 0 2px;` 是錯的（只有位移、沒有模糊與顏色也可以，但顏色會預設成黑色，樣子很怪）。常用的四值寫法是「水平、垂直、模糊、顏色」，另外也可以在前面的某個位置加 `inset` 變成內陰影。
:::

:::example[📝 例題 1：做一個圓形大頭貼]
**題目**：小美想讓 `images/avatar.jpg` 顯示成一個 120×120 的正圓形。請寫出 HTML 與 CSS。

**步驟**：

1. HTML 用 `<img class="avatar" src="images/avatar.jpg" alt="大頭貼">`。
2. CSS 設 `width: 120px; height: 120px;`。
3. 加 `border-radius: 50%;` 變成圓形，`object-fit: cover;` 避免照片變形。

**解答**：CSS：`.avatar { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; }`
:::

:::example[📝 例題 2：這個影子怎麼寫？]
**題目**：請寫一行 CSS，讓 `.card` 有一個「往下一點、淡淡柔邊」的陰影。

**步驟**：

1. 陰影的順序：水平位移、垂直位移、模糊半徑、顏色。
2. 向下位移 2px → `0 2px`。
3. 模糊 8px、淡黑色 → `8px rgba(0, 0, 0, 0.15)`。
4. 合起來：`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);`。

**解答**：`.card { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); }`
:::

:::quiz[🧠 小測 7-4]
**1. 想讓正方形的圖片變成正圓形，`border-radius` 要設多少？**
- [x] `50%`
- [ ] `10px`
- [ ] `solid`

> 解析：`border-radius: 50%` 會把正方形變成正圓；`10px` 只是小小的圓角。

**2. 哪一個屬性是用來加「盒子的陰影」？**
- [x] `box-shadow`
- [ ] `text-shadow`
- [ ] `background-color`

> 解析：`box-shadow` 是盒子的陰影；`text-shadow` 是文字的陰影。

**3. `rgba(0, 0, 0, 0.15)` 最後的 `0.15` 代表什麼？**
- [x] 透明度（alpha），越大越不透明
- [ ] 陰影的寬度
- [ ] 字體大小

> 解析：`rgba` 的 a 是 alpha 透明度，0 是全透明、1 是不透明，`0.15` 是很淡的黑色。
:::

:::try[🧪 試試看]
在 `style.css` 最前面加上 `* { box-sizing: border-box; }`，然後替 `<section>` 加上一個 `class="card"`，試試看：`padding: 24px; border: 2px solid #0c6b5d; border-radius: 12px; margin-bottom: 24px; background-color: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);`。存檔後整理，看看卡片有沒有「浮起來」的感覺。
:::

:::challenge[🔥 挑戰題]
做一個「按鈕」：在 HTML 用 `<a class="btn" href="#">按我</a>`，在 CSS 替 `.btn` 設 `display: inline-block; padding: 12px 24px; background-color: #0c6b5d; color: white; border-radius: 8px; text-decoration: none;`。再用 `:hover` 做滑鼠移上去變色的效果：`.btn:hover { background-color: #094f45; }`。最後試著改 `padding` 與 `border-radius` 的數字，觀察按鈕的變化。
:::

:::key[🔑 名詞卡]
**盒子模型**：每個元素都是一個由內容、內距、邊框、外距組成的長方盒。**content**：內容區。**padding**：內距，內容與邊框之間的空間。**border**：邊框。**margin**：外距，盒子與其他元素的距離。**`border-radius`**：圓角。**`box-sizing: border-box`**：讓 `width` 包含 padding 與 border。**`display`**：元素如何佔位。**`block`**：獨佔一行的區塊元素。**`inline`**：跟著文字排的行內元素。**`inline-block`**：並排但可設寬高。**`display: none`**：完全隱藏。**`<span>`**：沒有語意的行內容器。**`background-color`**：背景色。**`box-shadow`／`text-shadow`**：盒子的陰影／文字的陰影。**`rgba()`**：帶透明度的顏色。**`opacity`**：整個元素的透明度。
:::

:::exam[🏆 大測：第 7 章]
**1. 盒子模型中，最外層的空間稱為什麼？**
- [x] margin（外距）
- [ ] padding（內距）
- [ ] border（邊框）

> 解析：由內到外是 content → padding → border → margin，最外層是 margin。

**2. `padding: 10px 20px 30px 40px;` 的「上」是多少？**
- [x] 10px
- [ ] 20px
- [ ] 40px

> 解析：四值順序是上、右、下、左；第一個值是上面 10px。

**3. `border: 2px solid #0c6b5d;` 中，哪一部分是「粗細」？**
- [x] `2px`
- [ ] `solid`
- [ ] `#0c6b5d`

> 解析：順序是粗細、樣式、顏色：`2px` 是粗細，`solid` 是樣式，`#0c6b5d` 是顏色。

**4. 加上 `box-sizing: border-box;` 的主要好處是什麼？**
- [x] `width` 會包含 padding 與 border，算大小比較簡單
- [ ] 元素就不能被隱藏
- [ ] 字體自動變大

> 解析：`border-box` 讓設定的寬高包含 padding 與 border，不用再自己加來加去。

**5. 下列哪一個元素預設是 `display: block`？**
- [x] `<div>`
- [ ] `<a>`
- [ ] `<span>`

> 解析：`<div>`、`<p>`、`<h1>` 都是 block；`<a>`、`<span>`、`<strong>` 是 inline。

**6. 想讓三個 `<li>` 並排成水平選單，可以怎麼做？**
- [x] `li { display: inline-block; }`
- [ ] `li { display: none; }`
- [ ] `li { color: red; }`

> 解析：`inline-block` 讓元素並排、又能設定寬高；`display: none` 是隱藏。

**7. 哪一個寫法能把圖片變成正圓形？**
- [x] `border-radius: 50%;`
- [ ] `border: 50px solid;`
- [ ] `margin: 50%;`

> 解析：`border-radius: 50%` 把正方形的四個角都削成圓弧，成為正圓。

**8. `margin: 0 auto;` 搭配固定的 `width` 會有什麼效果？**
- [x] 元素水平置中
- [ ] 元素往下移動
- [ ] 元素變成圓形

> 解析：左右 margin 設 auto 會平分剩下的空間，讓固定寬度的元素水平置中。

**9. 哪一個屬性可以讓「整個元素」（包含背景）變半透明？**
- [x] `opacity: 0.6;`
- [ ] `color: 0.6;`
- [ ] `font-size: 0.6;`

> 解析：`opacity` 控制整個元素的透明度；`color` 只能改文字顏色。

**10. 上下兩個區塊都設了 margin（下方 20px、上方 30px），它們之間的距離會是多少？**
- [x] 30px（取較大的那個）
- [ ] 50px（兩者相加）
- [ ] 20px（取較小的那個）

> 解析：相鄰區塊的垂直 margin 會合併（collapse），取較大的 30px，而不是相加。
:::
