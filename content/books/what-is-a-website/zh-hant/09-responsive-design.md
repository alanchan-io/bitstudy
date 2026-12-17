---
title: '手機也能看：響應式設計'
order: 9
level: 1
minutes: 18
summary: '認識 viewport 與裝置寬度，學會用百分比、rem、vw 等相對單位，用 media query 讓頁面在不同螢幕寬度下改用不同版面，並處理圖片與按鈕的可讀性。'
---

:::note[📌 本章重點]
你做的網站，會有一半以上的人用手機打開。**響應式設計**（responsive design）就是同一個網頁，在電腦上是一套版面、在手機上自動變成另一套。靠的是三樣東西：`viewport` 宣告、相對單位、以及 `@media` 查詢。學完這章，你的作品集在手機上也會好看。
:::

## 9-1 為什麼需要響應式設計

電腦螢幕可能寬 1920px，手機螢幕只有 390px。如果網頁寫死了寬度，手機讀者就得「左右滑」才能把一行看完。

在手機上打開一個沒有做響應式的網頁，瀏覽器會假裝自己是一個 980px 寬的「小電腦」，再把整頁縮小塞進手機螢幕，結果字體小到幾乎看不清楚。

要告訴瀏覽器「這頁真的有做手機版」，請在 `<head>` 裡加上這一行：

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

- `width=device-width`：讓頁面的寬度等於裝置的寬度（手機就是 390px，不是 980px）。
- `initial-scale=1.0`：一開始就用 1 倍比例顯示，不要縮小。

**響應式設計的三個基本原則**：

1. **改用相對單位**：不要寫死 `width: 1000px`，改用百分比或 `max-width`。
2. **用 `@media` 查詢**：螢幕比較窄的時候，換另一套版面配置。
3. **圖片和內容有彈性**：圖片最多 100% 寬、文字行長不要太長、按鈕要夠大好按。

市面上把這種做法叫「行動優先（mobile first）」：先寫手機版的樣式，再用 `min-width` 的 media query 把大螢幕的樣式加上去。另一種寫法是「桌面優先」：先寫電腦版，再用 `max-width` 把小的時候改掉。兩種都可以，這本書先學「桌面優先」，因為比較直覺。

:::tip[💡 小技巧]
用電腦的 Chrome 或 Edge 就能模擬手機：按 `F12` 打開開發者工具，點左上角的「手機／平板」圖示（Toggle device toolbar），就可以選 iPhone、Pixel 等機型，一邊改 CSS 一邊看手機上的效果。
:::

:::warning[⚠️ 常見錯誤]
**忘了加 `<meta name="viewport">`** 是新手最常犯的錯：明明寫了 media query，在手機上卻完全沒反應，因為手機瀏覽器還是用 980px 的假視窗在排版。請確認每個 HTML 檔的 `<head>` 裡都有這一行。
:::

:::example[📝 例題 1：沒有 viewport 會怎樣？]
**題目**：小美的網頁在手機上看起來「整個縮小、字很小，要放大才看得到」，她說她有寫 media query。最可能是什麼原因？

**步驟**：

1. 手機瀏覽器預設假裝寬度是 980px。
2. 如果 `<head>` 裡沒有 `<meta name="viewport" ...>`，media query 的條件（例如 `max-width: 600px`）就不會被觸發。
3. 解法：在 `<head>` 加上 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。

**解答**：少了 viewport 的 `<meta>` 宣告，加上之後 media query 就會生效。
:::

:::example[📝 例題 2：這些寫法哪個比較有彈性？]
**題目**：比較下面兩個寫法，哪一個在手機上比較不會出問題？(A) `.box { width: 900px; }` (B) `.box { width: 100%; max-width: 900px; }`

**步驟**：

1. (A) 寫死 900px，手機螢幕（390px）放不下，會出現水平捲軸。
2. (B) 先說「最多 900px」，在手機上就用 100% 的寬度。
3. 有彈性的寫法是「百分比＋`max-width`」。

**解答**：(B)；`width: 100%; max-width: 900px;` 在大螢幕上最多 900px、小螢幕上自動縮小。
:::

:::quiz[🧠 小測 9-1]
**1. 哪一行是讓手機正確顯示響應式網頁的宣告？**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta charset="UTF-8">`
- [ ] `<link rel="stylesheet" href="viewport.css">`

> 解析：viewport 的 `meta` 告訴手機「頁面寬度就是你的寬度」；`charset` 是編碼宣告。

**2. 為什麼不要把區塊的寬度寫死成 `width: 1000px`？**
- [x] 手機螢幕比較窄，會出現水平捲軸、要左右滑
- [ ] 寫死寬度瀏覽器會當機
- [ ] CSS 不允許數字

> 解析：固定寬度在窄螢幕上放不下，會超出畫面；用百分比與 `max-width` 更有彈性。

**3. 想在電腦上預覽手機版畫面，可以用瀏覽器的哪一個工具？**
- [x] 開發者工具（`F12`）的裝置模擬
- [ ] 印表機
- [ ] 工作管理員

> 解析：`F12` 開發者工具可以切換成手機機型尺寸，模擬手機上的顯示。
:::

## 9-2 相對單位：讓大小隨螢幕調整

CSS 的單位分成「絕對」與「相對」兩種：

| 單位 | 是什麼 | 例子 |
| --- | --- | --- |
| `px` | 像素，固定大小 | `font-size: 16px;` |
| `%` | 相對於父元素的大小 | `width: 100%;` |
| `rem` | 相對於**根元素**（`<html>`）的字體大小 | `font-size: 1.2rem;` |
| `em` | 相對於**自己元素**的字體大小 | `padding: 1em;` |
| `vw`／`vh` | 相對於視窗寬度／高度的 1% | `width: 50vw;` |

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

用 `rem` 的好處：如果之後把 `html` 的 `font-size` 改成 18px，全站的字體會跟著比例放大。讀者如果用瀏覽器的「放大字體」功能，`rem` 也會跟著放大。

**`max-width` 與 `width: 100%` 的組合**，是讓內容不超出畫面的基本招式：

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

`img { max-width: 100%; height: auto; }` 幾乎是每個網站都會寫的兩行：圖片永遠不會超出它的容器，而且會保持比例。

**`clamp()`** 讓字體大小在一個範圍內自動縮放：

```css
h1 {
  font-size: clamp(1.6rem, 5vw, 3rem);
}
```

意思是：最小 1.6rem、最大 3rem、中間依 `5vw`（視窗寬度的 5%）自動調整。

:::tip[💡 小技巧]
行長也會影響閱讀。一行中文不要太長，大約 30–40 個字。給文章容器設 `max-width: 42rem;`，在大螢幕上閱讀起來最舒服。
:::

:::warning[⚠️ 常見錯誤]
`width: 100%` 加上 `padding` 很容易讓元素超出畫面（把 padding 也算進 100% 了）。請記得在樣式表最前面加上 `* { box-sizing: border-box; }`，或者在 `width: 100%` 的容器上加 `padding` 時改用 `width: auto`。
:::

:::example[📝 例題 1：這樣設定，行寬是多少？]
**題目**：一個容器設了 `width: 100%; max-width: 800px; margin: 0 auto;`。在寬 1400px 的電腦上，容器實際多寬？在寬 390px 的手機上呢？

**步驟**：

1. 電腦：`width: 100%` 是 1400px，但 `max-width: 800px` 限制了上限 → 800px，並且 `margin: 0 auto` 會置中。
2. 手機：100% = 390px，沒有超過上限 → 390px。
3. 所以容器會依螢幕寬度在 800px 以下自動縮放。

**解答**：電腦上 800px、手機上 390px。
:::

:::example[📝 例題 2：圖片為什麼超出畫面？]
**題目**：小美放了一張 2000px 寬的照片，在手機上照片寬得超出畫面。請寫兩行 CSS 解決。

**步驟**：

1. 設 `max-width: 100%;`，照片最多和容器一樣寬。
2. 設 `height: auto;`，高度依比例自動算，圖片才不會變形。
3. 建議補上 `display: block;`（圖片不是文字，預設下方會留一點空隙）。

**解答**：`img { max-width: 100%; height: auto; }`。
:::

:::quiz[🧠 小測 9-2]
**1. `1rem` 是相對於什麼？**
- [x] 根元素（`<html>`）的字體大小
- [ ] 圖片的寬度
- [ ] 瀏覽器的視窗高度

> 解析：`rem` 是 root em，相對於 `<html>` 的 `font-size`；`em` 是相對於自己的字體大小。

**2. 如果要讓圖片永遠不超出容器，最常用的兩行 CSS 是什麼？**
- [x] `max-width: 100%; height: auto;`
- [ ] `width: 2000px; height: 2000px;`
- [ ] `display: none;`

> 解析：`max-width: 100%` 限制圖片不超過容器，`height: auto` 保持比例不變形。

**3. `clamp(1.6rem, 5vw, 3rem)` 的意思是什麼？**
- [x] 字體在 1.6rem 到 3rem 之間依視窗寬度自動縮放
- [ ] 字體固定 5vw
- [ ] 分別設定三個元素

> 解析：`clamp(最小值, 偏好值, 最大值)` 讓數值在範圍內依 `5vw` 自動調整。
:::

## 9-3 Media query：不同寬度用不同樣式

**media query** 的寫法是把 CSS 包在 `@media` 裡，先寫條件、再寫樣式：

```css
/* 預設（電腦版）：兩欄 */
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

/* 當螢幕寬度 <= 700px 時，改成單欄 */
@media (max-width: 700px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
```

`@media (max-width: 700px) { ... }` 的意思是：**當視窗寬度小於或等於 700px 時，才套用大括號裡的樣式**。

常見的條件寫法：

| 寫法 | 意思 |
| --- | --- |
| `@media (max-width: 700px)` | 寬度 ≤ 700px（常用於手機） |
| `@media (min-width: 701px)` | 寬度 ≥ 701px |
| `@media (min-width: 701px) and (max-width: 1024px)` | 平板範圍 |
| `@media (prefers-color-scheme: dark)` | 使用者的系統設定為深色模式 |

**斷點**（breakpoint）是「切換版面的那個寬度」。常見的參考值：手機大約 600px 以下、平板 600–1024px、桌機 1024px 以上。不用背數字，重點是**在內容真的擠不下的時候**才加斷點。

手機版常常要做的幾件事：

```css
@media (max-width: 600px) {
  /* 選單改成直排 */
  .nav-list {
    flex-direction: column;
    gap: 8px;
  }

  /* 字體縮小一點 */
  h1 {
    font-size: 1.6rem;
  }

  /* 兩欄變一欄 */
  .layout {
    grid-template-columns: 1fr;
  }
}
```

還要記得在最上面寫好 mobile 也要看的 `viewport`。還有一個好用的屬性：`@media (hover: hover)` 可以偵測裝置「有沒有滑鼠」；手機沒有 hover，所以只寫給電腦的滑鼠效果可以包在裡面。

:::tip[💡 小技巧]
把瀏覽器視窗從寬拉到窄，觀察內容是什麼時候開始「擠得難看」，那個寬度就是你的斷點。如果想要「桌機優先」，用 `max-width`；如果想要「行動優先」，先用手機版樣式，再用 `@media (min-width: 700px)` 讓它在大螢幕變成多欄。
:::

:::warning[⚠️ 常見錯誤]
media query **寫在 CSS 的越後面越優先**（後面的蓋前面的）。所以通常是「先寫一般樣式，最後才寫 `@media`」。如果 `@media` 寫在最前面，很容易被後面的一般樣式蓋掉。另外，media query 的括號裡不要寫分號：`@media (max-width: 600px)` 才是對的。
:::

:::example[📝 例題 1：這段 CSS 在手機上的樣子]
**題目**：看下面的 CSS 與 HTML，當視窗寬度是 500px 時，導覽列會長什麼樣子？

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

**步驟**：

1. 視窗寬 500px ≤ 600px → `@media` 裡的樣式生效。
2. `flex-direction: column;` 把排列方向從橫的改成直的。
3. `gap: 8px;` 讓直排的項目距離 8px。

**解答**：選單項目變成由上往下直排，間距是 8px。
:::

:::example[📝 例題 2：為什麼我的 media query 沒反應？]
**題目**：小美在 CSS 的最上面寫了 `@media (max-width: 600px) { h1 { font-size: 14px; } }`，下面又寫了 `h1 { font-size: 40px; }`。她拿手機（寬 390px）看，標題還是 40px。為什麼？

**步驟**：

1. 兩條規則都符合（媒體查詢符合、`h1` 也選到同一個元素）。
2. 具體度一樣，比「後面寫的贏」→ `h1 { font-size: 40px; }` 在後面，蓋掉了 media query 裡的設定。
3. 解法：把 `@media` 移到 CSS 的最後面。

**解答**：`@media` 寫在最前面被後面的 `h1` 規則蓋掉了；把媒體查詢移到最後面就會生效。
:::

:::quiz[🧠 小測 9-3]
**1. `@media (max-width: 600px) { ... }` 是什麼意思？**
- [x] 視窗寬度小於或等於 600px 時才套用裡面的樣式
- [ ] 螢幕寬度一定 600px
- [ ] 只在手機上才讀取這個 CSS 檔案

> 解析：`max-width: 600px` 是「最大寬度不超過 600px」的條件，也就是寬度 ≤ 600px 時套用。

**2. CSS 的 media query 應該寫在哪裡最不容易出錯？**
- [x] 一般樣式的後面、檔案的最下面
- [ ] 檔案的最前面
- [ ] 另一份 HTML 裡

> 解析：後面的規則優先；media query 寫在後面才不會被前面的同名規則蓋掉。

**3. 想讓手機版（螢幕較窄）的兩欄版面變成單欄，該在 media query 寫什麼？**
- [x] `grid-template-columns: 1fr;`
- [ ] `grid-template-columns: 2fr 1fr;`
- [ ] `display: none;`

> 解析：單欄就是一個 `1fr` 的欄；`2fr 1fr` 是兩欄版，`display: none` 是把內容藏起來。
:::

## 9-4 圖片、按鈕與小細節

把頁面變成響應式的最後一哩路，是一些常被忽略的小地方。

**圖片**：

```css
img {
  max-width: 100%;
  height: auto;
  display: block;
}
```

**按鈕與連結**：手機用手指按，目標要夠大。建議可點的按鈕、連結至少 **44×44px**（Apple 的人機介面指南用 44px，Google 用 48px）。

```css
.btn {
  display: inline-block;
  padding: 12px 24px;      /* 上下 12px、左右 24px，按起來很舒服 */
  font-size: 1rem;
  min-height: 44px;
}
```

**內文**：手機上不要把字縮得太小，`16px`（1rem）是底線。段落之間的間距用 `line-height: 1.6;` 看起來比較舒服。

**表格**：五欄以上的大表格在手機上一定會擠。可以讓它包在一個可橫向捲動的容器裡：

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

**測試手機版的檢查清單**：

1. 在瀏覽器拉窄視窗，或按 `F12` 切到手機模式。
2. 有沒有水平捲軸（不該有）。
3. 字是否還看得清楚。
4. 選單、按鈕好不好按。
5. 圖片有沒有破圖或變形。

:::tip[💡 小技巧]
上線前把瀏覽器複製一份「手機寬度」的視窗，從頭到尾滑一遍，這比想一堆理論有用。真的手機也可以用「分享網址」或區網 IP 預覽，但初學階段用開發者工具就夠了。
:::

:::warning[⚠️ 常見錯誤]
**不要用 `user-scalable=no` 把使用者的放大功能關掉**（例如 `<meta name="viewport" content="width=device-width, user-scalable=no">`）。眼睛不好的人要靠手勢放大，禁止縮放是很不友善的做法。
:::

:::example[📝 例題 1：表格在手機上被切掉了]
**題目**：小美的課表有 6 欄，在手機上超出畫面、右邊被切掉。在不改表格內容的前提下，可以怎麼處理？

**步驟**：

1. 把 `<table>` 包進一個 `<div class="table-wrap">`。
2. CSS 給 `.table-wrap { overflow-x: auto; }`。
3. 這樣表格會在容器裡左右捲動，不會把整頁撐開。

**解答**：用一個 `overflow-x: auto;` 的容器包住表格，讓它自己橫向捲動。
:::

:::example[📝 例題 2：按鈕太小不好按]
**題目**：小美的手機版選單連結只有文字大小，手指常常按到旁邊。請建議能讓它變好按的寫法。

**步驟**：

1. 給連結 `display: inline-block;` 才能設寬高與 padding。
2. 加 `padding: 12px 16px;`，讓可點範圍變大。
3. 設定 `min-height: 44px;`，符合手指觸控建議的 44px。

**解答**：例如 `.nav a { display: inline-block; padding: 12px 16px; min-height: 44px; }`。
:::

:::quiz[🧠 小測 9-4]
**1. 手機上按鈕的建議最小尺寸大約是多少？**
- [x] 44×44px
- [ ] 10×10px
- [ ] 200×200px

> 解析：手指的觸控目標要夠大，一般建議至少 44×44px（或 48px）。

**2. 一個很寬的表格在手機上會超出畫面，可以怎麼處理？**
- [x] 用 `overflow-x: auto;` 的容器包住，讓它橫向捲動
- [ ] 把表格刪掉
- [ ] 把字縮到 5px

> 解析：`overflow-x: auto` 讓表格在自己的容器裡左右捲動，不會撐開整個頁面。

**3. 為什麼不建議在 viewport 設定裡加 `user-scalable=no`？**
- [x] 會阻止使用者用雙指放大，對視力不好的人不友善
- [ ] 瀏覽器會因此無法載入 CSS
- [ ] 這樣首頁會變慢

> 解析：禁止縮放會讓需要放大閱讀的人無法使用；請保留使用者的縮放能力。
:::

:::try[🧪 試試看]
把第 8 章的兩欄版面（`grid-template-columns: 2fr 1fr`）改成響應式：在 `style.css` 最下面加上 `@media (max-width: 700px) { .layout { grid-template-columns: 1fr; } }`。接著按 `F12` 切換手機模式，選一支 iPhone，從上到下滑一遍，看看有沒有水平捲軸。
:::

:::challenge[🔥 挑戰題]
替你的個人網站做一版「手機優先」的 CSS：先寫手機版樣式（單欄、字體 1rem、選單直排），再用 `@media (min-width: 700px) { ... }` 把桌機版的多欄樣式加進去。最後在瀏覽器裡把視窗從 320px 慢慢拉寬到 1400px，確認任何寬度都不會出現水平捲軸、文字也不會太長或太小。
:::

:::key[🔑 名詞卡]
**響應式設計**：同一份網頁依螢幕寬度自動調整版面。**viewport**：可視區域；用 `<meta name="viewport">` 告訴手機頁面寬度等於裝置寬度。**相對單位**：`%`、`rem`、`em`、`vw`、`vh`。**`rem`**：相對於根元素字體大小。**`max-width`**：最大寬度。**`clamp()`**：在最小值與最大值之間自動縮放。**media query**：`@media (條件) { ... }`，依裝置條件套用不同樣式。**斷點**：切換版面的寬度。**行動優先**：先寫手機樣式，再用 `min-width` 加大螢幕樣式。**`overflow-x: auto`**：容器太窄時可以橫向捲動。**觸控目標**：可點擊區域，建議至少 44×44px。
:::

:::exam[🏆 大測：第 9 章]
**1. 要讓手機以裝置實際寬度排版，`<head>` 裡要加哪一行？**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta name="viewport" content="width=980">`
- [ ] `<link rel="viewport" href="style.css">`

> 解析：`width=device-width` 讓頁面寬度等於裝置寬度；`initial-scale=1.0` 是一開始的縮放比例。

**2. 哪一種單位最適合讓字體跟著「根元素」的設定一起縮放？**
- [x] `rem`
- [ ] `px`
- [ ] `cm`

> 解析：`rem` 相對於 `<html>` 的 `font-size`，改根元素設定就能全站一起縮放。

**3. `img { max-width: 100%; height: auto; }` 的作用是什麼？**
- [x] 圖片不會超出容器，且保持原本比例
- [ ] 圖片一定會變成正方形
- [ ] 圖片自動變成黑白

> 解析：`max-width: 100%` 限制寬度不超過容器，`height: auto` 依比例自動算高度。

**4. `@media (max-width: 700px)` 會在什麼時候套用？**
- [x] 視窗寬度小於或等於 700px 時
- [ ] 視窗寬度大於 700px 時
- [ ] 只有列印的時候

> 解析：`max-width: 700px` 是「最大寬度 700px」的條件，就是寬度 ≤ 700px 時。

**5. 為什麼 media query 通常放在 CSS 檔案的最後面？**
- [x] 因為後面的規則優先，放在後面才不會被一般樣式蓋掉
- [ ] 因為放在前面瀏覽器不會讀
- [ ] 因為這樣檔案比較小

> 解析：相同具體度時，後寫的規則勝出；media query 放在後面才能正確覆蓋。

**6. 想讓手機版的三欄卡片牆變成單欄，可以在 media query 裡寫什麼？**
- [x] `grid-template-columns: 1fr;`
- [ ] `grid-template-columns: repeat(3, 1fr);`
- [ ] `font-size: 1fr;`

> 解析：`1fr` 就是一個欄，把三欄改成 `1fr` 就變單欄。

**7. `clamp(1.6rem, 5vw, 3rem)` 的「5vw」代表什麼？**
- [x] 視窗寬度的 5%
- [ ] 固定 5 像素
- [ ] 5 倍的字體大小

> 解析：`vw` 是 viewport width，`5vw` 就是視窗寬度的 5%。

**8. 哪一個寫法能讓寬容器裡的內容在小螢幕上不超出畫面？**
- [x] `width: 100%; max-width: 1000px;`
- [ ] `width: 1000px;`
- [ ] `width: 50cm;`

> 解析：`width: 100%` 讓它在小螢幕上縮小，`max-width` 限制大螢幕上的上限。

**9. 手機上按鈕與連結的可點範圍，建議至少多大？**
- [x] 44×44px
- [ ] 10×10px
- [ ] 隨意，沒有建議值

> 解析：手指觸控需要足夠大的目標，常見建議是至少 44×44px。

**10. 哪一種做法對需要放大閱讀的使用者最不友善？**
- [x] 在 viewport 設定 `user-scalable=no`
- [ ] 用 `rem` 設定字體
- [ ] 使用 `max-width: 100%` 的圖片

> 解析：`user-scalable=no` 禁止雙指縮放，讓需要放大的使用者無法使用。
:::
