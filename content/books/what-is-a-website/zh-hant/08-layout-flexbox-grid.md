---
title: '版面配置：Flexbox 與 Grid 入門'
order: 8
level: 1
minutes: 20
summary: '用 Flexbox 把元素排成一列或一欄，用 Grid 排出二維格線版面，並認識 position 定位與 z-index 圖層的基本用法。'
---

:::note[📌 本章重點]
前面幾章的網頁都是「由上往下」一個接一個排。但真實的網頁需要**並排**：選單項目排成一列、作品卡片排成兩欄、側欄在右邊。這一章要學兩種現代的版面配置工具：**Flexbox**（一維排列）與 **Grid**（二維網格），再加上一點 `position` 定位。
:::

## 8-1 版面配置的概念：容器與項目

做版面配置之前，先建立兩個名詞：

- **容器（container）**：負責排版的那一層元素，例如 `<header>`、`<main>`、一個 `<div class="cards">`。
- **項目（item）**：容器裡面的小孩，例如選單裡的每個 `<li>`、每個作品卡片。

Flexbox 與 Grid 都是「在容器上宣告版面配置方式」，項目會自動跟著排：

```css
.cards {
  display: flex;   /* 這個容器裡的項目要並排 */
}
```

兩種工具的差別：

| 工具 | 方向 | 什麼時候用 |
| --- | --- | --- |
| Flexbox | **一維**：一列或一行 | 選單列、按鈕列、卡片內部（圖＋文字） |
| Grid | **二維**：同時有列與欄 | 整個頁面的欄位、卡片牆、儀表板 |

**現代網頁的版面配置幾乎都用這兩種**，不再用 `float`、`table` 或 `position: absolute` 硬排。先學 Flexbox。

:::tip[💡 小技巧]
拿到一張設計圖，先問：「這塊主要是一列，還是很多列又有欄？」是一列（或少數幾列）就用 Flexbox；是整齊的多欄多列格線，就用 Grid。不是只有一種對錯，很多時候兩者交替使用，例如用 Grid 排卡片牆，卡片內部用 Flexbox 排圖與文字。
:::

:::warning[⚠️ 常見錯誤]
`display: flex` 要設在**容器**上，不是設在項目上。例如想讓 `<li>` 並排，是把 `display: flex` 寫在 `<ul>` 上，不是寫在 `<li>`。

```css
/* 正確：設在容器 ul */
nav ul { display: flex; }
```

:::

:::example[📝 例題 1：找到容器與項目]
**題目**：看下面 HTML，小美想在桌面版讓三個 `<article>` 並排。她應該把 `display: flex;` 寫在哪一個元素的 CSS 上？

```html
<section class="works">
  <article class="card">作品一</article>
  <article class="card">作品二</article>
  <article class="card">作品三</article>
</section>
```

**步驟**：

1. 要並排的是三個 `<article class="card">`，它們是「項目」。
2. 它們的父元素是 `<section class="works">`，是「容器」。
3. `display: flex;` 要寫在 `.works` 上。

**解答**：寫在 `.works`，也就是容器的 CSS 上：`.works { display: flex; }`。
:::

:::example[📝 例題 2：Flexbox 還是 Grid？]
**題目**：下面三個需求，分別比較適合 Flexbox 還是 Grid？(A) 網站的導覽列，五個連結排成一列 (B) 兩欄的頁面：左邊是文章、右邊是側欄 (C) 一個 3 欄 × 2 列的作品卡片牆

**步驟**：

1. (A) 是一列 → Flexbox。
2. (B) 是左右欄 → Flexbox（一列兩欄）或 Grid（兩欄）都行，先以單純的一列兩欄來說 Flexbox 最直接。
3. (C) 是明確的 3 欄 × 2 列格線 → Grid。

**解答**：(A) Flexbox、(B) Flexbox（或 Grid 兩欄）、(C) Grid。
:::

:::quiz[🧠 小測 8-1]
**1. 想讓容器裡的三個 `<li>` 並排成一行，`display: flex;` 要寫在哪裡？**
- [x] 寫在 `<ul>` 的 CSS 上
- [ ] 寫在每個 `<li>` 的 CSS 上
- [ ] 寫在 `<body>` 的 `<title>` 上

> 解析：`display: flex` 是設在「容器」上，容器是 `<ul>`，項目 `<li>` 就會自動並排。

**2. Flexbox 最適合處理的版面是？**
- [x] 一維：一列或一行
- [ ] 三維立體
- [ ] 只處理顏色

> 解析：Flexbox 是一維配置（一列或一行）；同時有欄有列的格線交給 Grid 更合適。

**3. 用 Flexbox 時，「項目」指的是什麼？**
- [x] 容器裡面的子元素
- [ ] 整個網頁
- [ ] CSS 檔案

> 解析：容器是負責排版的那層，容器裡面的小孩就是項目。
:::

## 8-2 Flexbox：把項目排成一列

Flexbox 的基本步驟：**在容器上寫 `display: flex;`**，裡面的項目預設就會排成一列。

```css
.nav-list {
  display: flex;
  gap: 24px;                  /* 項目之間的間距 */
  justify-content: center;    /* 主軸（水平）的對齊 */
  align-items: center;        /* 交叉軸（垂直）的對齊 */
  list-style: none;           /* 去掉清單的黑點 */
  padding: 0;
  margin: 0;
}
```

最常用的四個屬性：

| 屬性 | 作用 | 常用值 |
| --- | --- | --- |
| `gap` | 項目之間的間距 | `16px`、`1rem` |
| `justify-content` | **水平**方向的對齊（主軸） | `flex-start`、`center`、`space-between` |
| `align-items` | **垂直**方向的對齊 | `flex-start`、`center`、`stretch` |
| `flex-wrap` | 排不下時要不要換行 | `nowrap`（預設）、`wrap` |

`justify-content` 的幾個值很好記：

- `flex-start`：靠左（起點）。
- `center`：置中。
- `flex-end`：靠右（終點）。
- `space-between`：兩端貼齊，中間平均分散（做導覽列最好用：左邊 logo、右邊選單）。

另外還有兩個常常搭配的屬性：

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

/* 讓某一個項目撐滿剩下的空間 */
.grow {
  flex: 1;
}

/* 讓項目換行，用於螢幕比較小的時候 */
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cards .card {
  flex: 1 1 260px;   /* 至少 260px 寬，空間夠就長大 */
}
```

`flex-direction: column;` 可以把方向改成「直排」而不是橫排。

:::tip[💡 小技巧]
「水平置中 + 垂直置中」是 CSS 的經典難題，但 Flexbox 三行就解決：

```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
```

這個方法常用在做「首頁的大標題置中」或「彈出視窗置中」。
:::

:::warning[⚠️ 常見錯誤]
`justify-content` 和 `align-items` 經常被搞反：**`justify-content` 管水平（主軸）**，`align-items` 管垂直（交叉軸）。記法：預設的 flex 方向是由左到右，所以沿著那一條線叫「主軸」，用它來置中就是 `justify-content: center;`。
:::

:::example[📝 例題 1：這個導覽列會長怎樣？]
**題目**：下面 CSS 套在 `<nav class="nav">`（裡面有一個 `<h1>` 和一個 `<ul>`）之後，看起來會是什麼樣子？

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

**步驟**：

1. `display: flex`：`<h1>` 和 `<ul>` 並排成一列。
2. `justify-content: space-between`：兩者分別靠左右兩端，中間空出來。
3. `align-items: center`：兩者在垂直方向置中對齊。

**解答**：網站標題在左邊、選單在右邊，兩者在同一列且垂直置中。
:::

:::example[📝 例題 2：卡片排不下時要換行]
**題目**：小美用 `display: flex;` 排了六張卡片，在寬螢幕上排成一列沒問題，但手機上擠成一團。她應該加哪一個屬性？加了之後還要設定什麼嗎？

**步驟**：

1. 加 `flex-wrap: wrap;`，讓項目排不下時自動換到下一行。
2. 再加 `gap: 16px;` 讓卡片之間有間距。
3. 需要的話，給卡片設定「最小寬度」：`.card { flex: 1 1 260px; }`。

**解答**：在容器加 `flex-wrap: wrap;`（加上 `gap` 與卡片的最小寬度），就會自動換行。
:::

:::quiz[🧠 小測 8-2]
**1. 只想讓 Flexbox 的項目「水平置中」，要設哪一個屬性？**
- [x] `justify-content: center;`
- [ ] `align-items: center;`
- [ ] `text-align: center;`

> 解析：`justify-content` 對齊主軸（預設是水平）；`align-items` 是垂直方向。

**2. 想讓項目之間有間距，現在最推薦用哪一個屬性？**
- [x] `gap`
- [ ] `border`
- [ ] `font-size`

> 解析：`gap` 直接設定項目之間的間距，不用再幫每個項目加 margin。

**3. 一個導覽列要「logo 靠左、選單靠右」，`justify-content` 該用哪個值？**
- [x] `space-between`
- [ ] `center`
- [ ] `flex-start`

> 解析：`space-between` 讓第一項靠左、最後一項靠右，中間平均分配空間。
:::

## 8-3 Grid：排出二維的欄與列

**Grid** 適合「同時有欄和列」的版面。先看最基本的兩欄版面：

```css
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;  /* 左欄 2 份、右欄 1 份 */
  gap: 24px;
}
```

```html
<div class="layout">
  <main>文章內容</main>
  <aside>側欄</aside>
</div>
```

上面的 `2fr 1fr` 意思是：把空間分成 3 份，左邊拿 2 份、右邊拿 1 份。`fr` 是「fraction（比例）」單位，是 Grid 最好用的地方。

再來是一個 3 欄的卡片牆：

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);  /* 3 欄，每欄一樣寬 */
  gap: 20px;
}
```

`repeat(3, 1fr)` 等於 `1fr 1fr 1fr`。想讓卡片牆在螢幕變窄時自動變成 2 欄、1 欄，用下面這招（配合第 9 章的響應式）：

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
```

`repeat(auto-fit, minmax(260px, 1fr))` 的意思是：「每一欄最少 260px、最多平分剩下的空間；能擠幾欄就擠幾欄，擠不下就換行。」這一招在手機與桌面上都不需要另外寫 media query，非常實用。

其他較少用的 Grid 屬性先知道名字就好：`grid-template-rows`（列高）、`grid-column`／`grid-row`（指定某個項目佔哪幾欄幾列）。

:::tip[💡 小技巧]
「先 Grid 外框、再 Flex 內裝」是常見的搭配：用 `<main class="layout">` 的 `display: grid` 分出「主文＋側欄」兩欄，再用 Flexbox 排每個區塊裡面的按鈕或圖文。
:::

:::warning[⚠️ 常見錯誤]
Grid 的 `gap` 跟 Flexbox 的 `gap` 一樣，寫在**容器**上。不要寫在項目上。另外，`grid-template-columns` 的值要寫**欄數**，不是寫「欄的寬度」（寫 `100px` 是固定寬度，寫 `1fr` 是平分）。想平均分配就用 `repeat(3, 1fr)`。
:::

:::example[📝 例題 1：這個 Grid 總共有幾欄？]
**題目**：寫了 `grid-template-columns: 200px 1fr 2fr; gap: 20px;` 的容器，總共幾欄？哪一欄最寬？

**步驟**：

1. 有三個值 → 3 欄。
2. 第一欄固定 200px；剩下的空間扣掉兩道 gap 後，分成 1 + 2 = 3 份。
3. 右邊那一欄是 2fr，拿 2 份，所以最寬。

**解答**：3 欄；第三欄（`2fr`）最寬。
:::

:::example[📝 例題 2：為什麼卡片牆自動換行了？]
**題目**：小美寫了 `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`，在 1200px 寬的螢幕上出現了幾欄？（先不管 gap）

**步驟**：

1. 每一欄最少 260px。
2. 1200 ÷ 260 ≈ 4.6 → 最多可以塞 4 欄。
3. 剩下的空間由這 4 欄平分 → 每欄大約 300px。

**解答**：4 欄（1200 ÷ 260 取整數）。
:::

:::quiz[🧠 小測 8-3]
**1. 想做出「左欄 2 份、右欄 1 份」的兩欄版面，`grid-template-columns` 要寫什麼？**
- [x] `2fr 1fr`
- [ ] `2px 1px`
- [ ] `grid: 2, 1`

> 解析：`fr` 是比例單位，`2fr 1fr` 表示左邊拿 2 份、右邊拿 1 份。

**2. `repeat(3, 1fr)` 代表什麼？**
- [x] 3 欄，每欄一樣寬
- [ ] 3 列，每列一樣高
- [ ] 重複 3 次同一個元素

> 解析：`repeat(3, 1fr)` 等於 `1fr 1fr 1fr`，就是 3 個等寬的欄。

**3. Grid 的 `gap: 20px;` 要寫在哪裡？**
- [x] 寫在設定 `display: grid` 的容器上
- [ ] 寫在每一個項目上
- [ ] 寫在 `<body>` 的 `font-size` 裡

> 解析：`gap` 是容器層級的屬性，管理容器內項目之間的間距。
:::

## 8-4 position：把元素放到指定位置

一般元素照著前面的排版自動流動。但有些時候，我們想讓某個元素「離開隊伍」、放在指定的位置：例如固定在畫面右上角的「回到頂端」按鈕、貼在卡片角落的「特價」標籤。

`position` 屬性有五個常用的值：

| 值 | 行為 |
| --- | --- |
| `static` | 預設值，照正常排版流動 |
| `relative` | 相對自己原本的位置微調（用 `top`、`left` 等） |
| `absolute` | 相對「最近的已定位祖先」自由定位 |
| `fixed` | 固定在瀏覽器視窗的某個位置，捲動畫面也不動 |
| `sticky` | 平常正常流動，捲到某個位置後「黏」在畫面上方 |

搭配使用的屬性：`top`、`right`、`bottom`、`left`（離邊界多遠）與 `z-index`（誰在上層）。

範例：**固定在右下角的「回到頂端」按鈕**。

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

範例：**卡片右上角的「特價」標籤**（`absolute` 配 `relative` 的經典組合）。

```css
.card {
  position: relative;   /* 讓 absolute 的項目以這張卡片為基準 */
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

請注意：要使用 `absolute` 時，它的父層要加 `position: relative`，否則它會跑到整個頁面的角落去。

**`z-index`** 決定誰蓋在誰上面：數字越大越在上層，只對「有設 `position`（不是 static）」的元素有效。

:::tip[💡 小技巧]
一個很常見的「置中」小技巧：用 `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);` 可以把元素放到父層的正中央。現在 Flexbox 更常用，但看到別人的程式碼寫這樣時，要知道它是在做置中。
:::

:::warning[⚠️ 常見錯誤]
`position: absolute` 的元素**會離開原本的排版**，不再佔空間，所以下方元素會往上擠。做「卡片角落小標籤」這種不會影響其他內容的裝飾很適合；但如果是主要內容，請用 Flexbox 或 Grid 排，不要用 `absolute` 硬放，否則畫面一縮放就全亂了。
:::

:::example[📝 例題 1：這個標籤會以誰為基準？]
**題目**：`.card` 設了 `position: relative;`，裡面的 `.badge` 設 `position: absolute; top: 10px; right: 10px;`。這個標籤會出現在哪裡？

**步驟**：

1. `absolute` 會找「最近的有定位祖先」，也就是 `.card`（因為它設了 `relative`）。
2. `top: 10px; right: 10px;` 表示距離卡片上緣 10px、右緣 10px。
3. 所以標籤會出現在卡片的右上角。

**解答**：在卡片裡面、靠右上角 10px 的位置。
:::

:::example[📝 例題 2：選對 position 值]
**題目**：下列情況該用 `position` 的哪個值？(A) 網頁右下角「客服」按鈕，捲動時一直看得到 (B) 表格的標題列，捲動到它上面時就黏在畫面頂端 (C) 一個卡片角落的特價標籤

**步驟**：

1. (A) 固定在視窗上、不隨捲動移動 → `fixed`。
2. (B) 捲到頂端就黏住 → `sticky`。
3. (C) 放在卡片角落、以卡片為基準 → `absolute`（搭配父層 `relative`）。

**解答**：(A) `fixed`、(B) `sticky`、(C) `absolute`。
:::

:::quiz[🧠 小測 8-4]
**1. 想讓「回到頂端」按鈕固定在畫面右下角，不隨捲動移動，要用哪一個值？**
- [x] `position: fixed;`
- [ ] `position: static;`
- [ ] `position: relative;`

> 解析：`fixed` 是固定在瀏覽器視窗上的定位方式；`static` 是預設、會跟著捲動。

**2. 使用 `position: absolute;` 時，它的父層常會加哪一個設定，讓位置以父層為準？**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `font-weight: bold;`

> 解析：`absolute` 會以「最近的有定位祖先」為基準，父層加 `relative` 就成為那個基準。

**3. `z-index` 的數字代表什麼？**
- [x] 數字越大，層級越在上面
- [ ] 數字越大，字體越大
- [ ] 數字越小，越優先顯示

> 解析：`z-index` 控制重疊時的上下順序，數字大者在上層。
:::

:::try[🧪 試試看]
把第 5 章首頁的 `<nav>` 改成 Flexbox 選單：`.nav ul { display: flex; gap: 20px; list-style: none; padding: 0; }`。接著把 `<main>` 設成兩欄：`display: grid; grid-template-columns: 2fr 1fr; gap: 24px;`，並在 `<main>` 裡多加一個 `<aside>` 當側欄。縮放瀏覽器視窗，看看欄位怎麼變。
:::

:::challenge[🔥 挑戰題]
做一個三欄的「作品卡片牆」：HTML 用一個 `<div class="cards">` 包住六個 `<article class="card">`，每個卡片有一個 `<h3>` 標題與一段 `<p>`。CSS 用 `display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;`。再替其中一張卡片加上 `position: relative;`，並在裡面放一個 `<span class="badge">NEW</span>`（`position: absolute; top: 8px; right: 8px;`）。把瀏覽器視窗拉寬拉窄，觀察欄數怎麼變化。
:::

:::key[🔑 名詞卡]
**容器／項目**：負責排版的那層元素，以及容器裡面的子元素。**Flexbox**：一維版面配置，`display: flex`。**`gap`**：項目之間的間距。**`justify-content`**：主軸（水平）對齊。**`align-items`**：交叉軸（垂直）對齊。**`flex-wrap`**：排不下時換行。**`flex: 1`**：讓項目撐滿剩下的空間。**Grid**：二維版面配置，`display: grid`。**`grid-template-columns`**：定義欄。**`fr`**：比例單位。**`repeat(auto-fit, minmax(260px, 1fr))`**：自動決定欄數的卡片牆寫法。**`position`**：定位方式。**`relative`**：以自己原本的位置為基準微調。**`absolute`**：以最近的有定位祖先為基準。**`fixed`**：固定在視窗。**`sticky`**：捲到某處就黏住。**`z-index`**：上下層級。
:::

:::exam[🏆 大測：第 8 章]
**1. 想讓三個 `<li>` 並排，`display: flex;` 應該寫在哪一個元素的 CSS 上？**
- [x] `<ul>`
- [ ] `<li>`
- [ ] `<a>`

> 解析：Flexbox 的 `display: flex` 是設定在容器（`<ul>`）上，裡面的項目就會並排。

**2. Flexbox 的 `justify-content` 主要管哪一個方向的對齊？**
- [x] 主軸（預設是水平）
- [ ] 垂直
- [ ] 字體大小

> 解析：`justify-content` 對齊主軸，預設 flex 方向是由左到右；垂直方向用 `align-items`。

**3. 想讓項目之間留出固定的間距，最直接的屬性是？**
- [x] `gap`
- [ ] `border`
- [ ] `text-decoration`

> 解析：`gap` 設定項目之間的間距，Flexbox 與 Grid 都適用。

**4. `grid-template-columns: 1fr 2fr;` 代表幾欄？**
- [x] 2 欄，寬度比例 1：2
- [ ] 2 列
- [ ] 3 欄

> 解析：兩個值 = 2 欄，`1fr` 與 `2fr` 表示寬度比例是 1 比 2。

**5. `repeat(3, 1fr)` 等於下面哪一個？**
- [x] `1fr 1fr 1fr`
- [ ] `3fr`
- [ ] `1fr 3fr`

> 解析：`repeat(3, 1fr)` 就是把 `1fr` 重複 3 次，等於 3 個等寬的欄。

**6. 想讓元素固定在瀏覽器視窗上、捲動頁面時也不會移動，要用哪一個 `position` 值？**
- [x] `fixed`
- [ ] `static`
- [ ] `relative`

> 解析：`fixed` 以瀏覽器視窗為基準，不會隨著頁面捲動而離開視窗。

**7. 使用 `position: absolute;` 時，父元素通常會設成什麼？**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `position: fixed;`

> 解析：`absolute` 會找最近的有定位祖先當基準；父元素設 `relative` 是最常見的做法。

**8. 想讓卡片牆「螢幕變窄時自動變成較少欄」，下列哪一個寫法最方便？**
- [x] `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`
- [ ] `grid-template-columns: 260px;`
- [ ] `display: block;`

> 解析：`auto-fit` 加 `minmax` 會依可用寬度自動決定欄數，不用另外寫 media query。

**9. `z-index` 的用途是什麼？**
- [x] 決定重疊元素的上下層級
- [ ] 設定字體的粗細
- [ ] 改變元素的寬度

> 解析：`z-index` 的數字越大表示越上層，常用於下拉選單、彈出視窗與標籤。

**10. 哪一種版面最適合用 Flexbox？**
- [x] 導覽列：一排連結
- [ ] 3 欄 4 列的相片牆
- [ ] 整頁的大型方格

> 解析：Flexbox 是一維的配置，導覽列這種「排成一列」的版面最適合；多欄多列的格線用 Grid。
:::
