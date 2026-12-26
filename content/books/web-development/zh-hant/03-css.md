---
title: 'CSS：外觀與版面'
order: 3
level: 2
minutes: 23
summary: '從一條樣式規則出發，認識選擇器與優先權、盒子模型與尺寸計算，接著掌握 Flexbox 與 Grid 兩套版面工具，最後學會以媒體查詢做到響應式設計，並用設計系統讓整站風格一致、易於維護。'
---

:::note[📌 本章重點]
上一章寫出的 HTML 有清楚骨架，但預設長相很樸素：文字靠左、藍色連結、沒有間距。CSS（階層式樣式表）決定這些內容「長什麼樣、排在哪裡」。讀完本章，你會用選擇器精準指定元素、用盒子模型算清尺寸、用 Flexbox 與 Grid 排出一維與二維版面，並讓同一個網站在手機與電腦上都好看，還能靠設計系統避免樣式越改越亂。
:::

## 3-1 選擇器與樣式規則

一條 CSS 規則由「選擇器」與「宣告區塊」組成：選擇器決定套用到誰，宣告區塊指定要改哪些屬性。

```css
h1 {
  color: #1a1a1a;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}
```

| 選擇器 | 寫法 | 選中對象 |
| --- | --- | --- |
| 元素 | `p` | 所有 `<p>` 元素 |
| 類別 | `.card` | 所有 `class="card"` 的元素 |
| 識別碼 | `#header` | `id="header"` 的單一元素 |
| 子代 | `nav a` | `<nav>` 內的所有 `<a>` |
| 虛擬類別 | `a:hover` | 滑鼠懸停時的連結 |
| 屬性 | `input[required]` | 具備 `required` 的輸入欄位 |

樣式可以寫在三個地方：外部檔案（`<link rel="stylesheet">`，最推薦）、`<style>` 標籤、或元素的 `style` 屬性。實務上幾乎都放外部檔案，方便快取與複用。

當多條規則同時命中一個元素，瀏覽器依**層疊（cascade）**決定誰勝出：位置越後面、選擇器越具體、或加上 `!important` 者優先。其中 `!important` 會打破正常順序，讓除錯變難，應盡量避免。

:::tip[💡 小技巧]
優先靠「類別」套樣式，而非到處用 `id` 或 `!important`。類別可以重複使用、也能同時掛多個，例如 `class="card featured"`；當需要覆蓋時，寫一個更具體的類別，比加 `!important` 更好維護。
:::

:::warning[⚠️ 常見錯誤]
把 CSS 全部塞進元素的 `style` 屬性（行內樣式）。這不只讓 HTML 變得雜亂、無法跨頁複用，優先權還高到難以覆蓋；除了動態計算的少數數值，樣式都應寫在樣式表裡。
:::

:::example[📝 例題 1：替卡片寫選擇器]
**題目**：頁面有 `<article class="card"><h2>標題</h2><a href="#">閱讀</a></article>`。請寫出：① 所有卡片加圓角與邊框 ② 卡片內標題變深藍 ③ 卡片內連結懸停時加底線。

**步驟**：

1. 卡片本身用 `.card`。
2. 卡片內標題用後代選擇器 `.card h2`。
3. 懸停用虛擬類別 `.card a:hover`。

**解答**：

```css
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1rem; }
.card h2 { color: #1d4ed8; }
.card a:hover { text-decoration: underline; }
```

由通用到更具體的選擇器逐層限定，樣式只影響卡片內部，不會波及其他區塊。
:::

:::example[📝 例題 2：判斷誰勝出]
**題目**：同時有 `p { color: gray; }`、`.note { color: blue; }` 與 `#tip { color: green; }`，若元素是 `<p id="tip" class="note">`，文字會是什麼顏色？為什麼？

**步驟**：

1. 比較選擇器具體度：元素（0,0,1）＜ 類別（0,1,0）＜ 識別碼（1,0,0）。
2. 三者都命中同一元素，識別碼最具體。
3. 因沒有 `!important`，直接依具體度決定。

**解答**：綠色。`#tip` 的具體度最高，壓過 `.note` 與 `p`。若日後想改卻改不動，先檢查是否有更高具體度或 `!important` 的規則。
:::

:::quiz[🧠 小測 3-1]
**1. 想一次替所有 `class="badge"` 的元素套樣式，應使用哪個選擇器？**
- [x] `.badge`
- [ ] `#badge`
- [ ] `badge`

> 解析：句點代表類別選擇器，可重複套用；`#` 是識別碼，只能對應唯一 `id`。

**2. `a:hover` 中的 `:hover` 屬於哪一類？**
- [x] 虛擬類別，表示滑鼠懸停狀態
- [ ] 選取所有名為 hover 的類別
- [ ] 設定元素子代

> 解析：冒號開頭的虛擬類別依元素狀態（懸停、聚焦、已造訪等）套用樣式。

**3. 過度使用 `!important` 的主要缺點是什麼？**
- [x] 打破層疊順序，使後續覆蓋與除錯變困難
- [ ] 讓樣式表無法儲存
- [ ] 使選擇器完全失效

> 解析：`!important` 會強制勝出，日後要調整往往需要更多 `!important` 層層疊加，形成難以維護的局面。
:::

## 3-2 盒子模型

瀏覽器把每個元素都當成一個矩形盒子。盒子模型由內而外是：**內容（content）→ 內距（padding）→ 邊框（border）→ 外距（margin）**。

| 部分 | 作用 | 是否算進背景 |
| --- | --- | --- |
| 內容 | 文字、圖片等實際內容 | 是 |
| 內距 `padding` | 內容與邊框之間的留白 | 是 |
| 邊框 `border` | 環繞內距的線 | 是 |
| 外距 `margin` | 與其他盒子之間的間隔 | 否，透明 |

關鍵觀念是 `box-sizing`。預設 `content-box` 時，`width` 只算內容，加上內距與邊框後實際寬度會變大；設為 `border-box` 時，`width` 已含內距與邊框，計算直覺許多。因此幾乎所有專案都會在開頭做一次全域設定：

```css
*, *::before, *::after { box-sizing: border-box; }
```

外距還有一個常踩的坑：**垂直相鄰的兩個區塊，外距會合併（margin collapse）**，取較大者而非相加；但 Flexbox 與 Grid 容器內的子項不會合併。

:::tip[💡 小技巧]
 專案一開始就設 `box-sizing: border-box`，並用簡寫如 `padding: 1rem 2rem`（上下、左右）控制留白。想讓卡片對齊容器的 100% 寬度又要有內距時，border-box 能避免「加了內距就爆版」的困擾。
:::

:::warning[⚠️ 常見錯誤]
給元素設 `width: 100%` 又加 `padding: 20px`，在預設 `content-box` 下總寬會變成「100% ＋ 40px」，因而溢出容器。改用 `border-box` 即可讓寬度固定在 100%，內距往內縮。
:::

:::example[📝 例題 1：計算盒子的實際寬度]
**題目**：一個 `<div>` 設 `width: 300px; padding: 20px; border: 5px solid #000;`。請分別在 `content-box` 與 `border-box` 下，算出它佔用的總寬度。

**步驟**：

1. `content-box`：內容 300px，左右內距各 20px，左右邊框各 5px。
2. 總寬 ＝ 300 ＋ 20×2 ＋ 5×2 ＝ 350px。
3. `border-box`：300px 已包含內距與邊框，總寬就是 300px（內容區剩下 300 − 40 − 10 ＝ 250px）。

**解答**：`content-box` 為 350px，`border-box` 為 300px。這正是為什麼實務偏好 border-box，設定寬度時不必再手動扣掉內距與邊框。
:::

:::example[📝 例題 2：讓兩段文字間距符合預期]
**題目**：兩個相鄰 `<p>` 各有 `margin-bottom: 20px` 與 `margin-top: 30px`。開發者以為間距是 50px，實際卻是 30px。請解釋原因。

**步驟**：

1. 兩個區塊元素在垂直方向相鄰。
2. 一般文件流中，垂直外距會合併，取較大值而非相加。
3. 因此取 max(20, 30) ＝ 30px。

**解答**：這是外距合併（margin collapse）所致，實際間距為 30px。若不想合併，可把它們放進 Flexbox／Grid 容器，或只用單一方向的外距（例如統一設 `margin-bottom`）並以 `gap` 控制間隔。
:::

:::quiz[🧠 小測 3-2]
**1. 盒子模型由內而外的正確順序是何者？**
- [x] 內容 → 內距 → 邊框 → 外距
- [ ] 外距 → 邊框 → 內距 → 內容
- [ ] 內容 → 外距 → 邊框 → 內距

> 解析：padding 在邊框內、環繞內容；border 在外；margin 最外且透明，負責與其他元素的間隔。

**2. 設定 `box-sizing: border-box` 後，`width: 200px` 代表什麼？**
- [x] 含內距與邊框在內，盒子總寬為 200px
- [ ] 僅內容寬 200px，內距與邊框另行外加
- [ ] 只包含外距

> 解析：border-box 讓指定的寬度涵蓋內容、內距與邊框，尺寸計算更直覺。

**3. 一般文件流中，兩個垂直相鄰區塊的外距會如何處理？**
- [x] 合併，取較大者
- [ ] 相加
- [ ] 取較小者

> 解析：此即外距合併；Flexbox／Grid 子項則不合併，常改用 `gap` 控制間距。
:::

## 3-3 Flexbox 與 Grid

現代版面靠兩套工具：**Flexbox 管一維（一列或一欄），Grid 管二維（同時排行列）**。

使用 Flexbox 時，先給父元素 `display: flex`，它便成為 flex 容器，直接子項成為 flex 項目：

| 屬性 | 套用對象 | 作用 |
| --- | --- | --- |
| `flex-direction` | 容器 | 主軸方向：`row`（橫）或 `column`（縱） |
| `justify-content` | 容器 | 沿主軸對齊與分配空間 |
| `align-items` | 容器 | 沿交叉軸對齊 |
| `gap` | 容器 | 項目之間的間隔 |
| `flex: 1` | 項目 | 平均分配剩餘空間 |

Grid 則先宣告行列，再把項目放進格子：

```css
.layout { display: grid; grid-template-columns: 240px 1fr; gap: 1.5rem; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
```

`1fr` 代表「平分剩餘空間的一份」，`repeat(3, 1fr)` 即三等分欄寬。兩者選用原則很單純：導覽列、按鈕組、單排卡片用 Flexbox；整頁骨架、卡片矩陣、儀表板用 Grid。兩者也能嵌套並用。

:::tip[💡 小技巧]
與其用浮動（float）或絕對定位硬湊版面，優先用 Flexbox 與 Grid。想讓一排項目垂直置中，只要 `display: flex; align-items: center;`；想讓卡片自動等寬並留間距，`grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))` 一行就能辦到。
:::

:::warning[⚠️ 常見錯誤]
把 `justify-content` 與 `align-items` 搞反。記得先確定主軸方向：`flex-direction: row` 時，主軸是水平的，`justify-content` 管左右、`align-items` 管上下；改成 `column` 後，兩者的方向也跟著對調。
:::

:::example[📝 例題 1：做一個置中導覽列]
**題目**：頁首左側是網站名稱，右側是一排選單連結，且垂直置中。請用 Flexbox 完成。

**步驟**：

1. 容器設 `display: flex`，以 `justify-content: space-between` 把前後兩塊推到兩端。
2. 以 `align-items: center` 讓垂直置中。
3. 選單本身也用 flex 並加 `gap` 控制連結間距。

**解答**：

```css
.header { display: flex; justify-content: space-between; align-items: center; padding: 1rem; }
.nav { display: flex; gap: 1.5rem; }
```

短短幾行即可取代過去繁瑣的浮動與清除浮動，且在不同螢幕寬度下仍穩定對齊。
:::

:::example[📝 例題 2：排出三欄卡片並自動换行的網格]
**題目**：希望卡片每欄至少 220px、自動填滿可用寬度，欄數隨螢幕變化，間距 1rem。請寫出 Grid 設定。

**步驟**：

1. 用 `display: grid` 建立二維網格。
2. `repeat(auto-fit, minmax(220px, 1fr))` 讓瀏覽器自動計算可容納欄數，每欄至少 220px。
3. `gap: 1rem` 統一間隔。

**解答**：

```css
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
```

此寫法不必逐一寫 media query，就能從手機一欄平滑過渡到桌面多欄，是響應式卡片的常見解法。
:::

:::quiz[🧠 小測 3-3]
**1. Flexbox 與 Grid 分別擅長什麼？**
- [x] Flexbox 擅長一維排列，Grid 擅長二維行列版面
- [ ] Flexbox 只管顏色，Grid 只管字體
- [ ] 兩者功能完全相同，可隨意互換

> 解析：Flexbox 沿單一主軸分配空間；Grid 同時定義行列，適合整體版面與矩陣。

**2. `flex-direction: row` 時，`justify-content` 控制哪個方向？**
- [x] 水平主軸方向的對齊與分配
- [ ] 垂直交叉軸方向
- [ ] 字體大小

> 解析：`justify-content` 永遠沿主軸，row 時主軸為水平；`align-items` 才管交叉軸。

**3. `repeat(3, 1fr)` 的意義為何？**
- [x] 建立三欄，平分可用空間
- [ ] 重複三行固定 1px
- [ ] 把內容重複三次

> 解析：`fr` 是分數單位，三個 `1fr` 讓三欄等分容器的可用寬度。
:::

## 3-4 響應式設計與設計系統

同一份網站會在手機、平板與桌上型電腦被打開。**響應式設計**讓版面隨視窗寬度調整，而不是替每種裝置各寫一個版本。

核心工具是**媒體查詢（media query）**：只有在條件成立時才套用裡面的規則。

```css
.menu { flex-direction: column; }
@media (min-width: 768px) {
  .menu { flex-direction: row; }
}
```

| 觀念 | 做法 |
| --- | --- |
| 流動尺寸 | 用 `%`、`fr`、`max-width` 取代固定像素寬度 |
| 斷點（breakpoint） | 在版面開始擠壓處切換，如 768px、1024px |
| 行動優先 | 先寫手機樣式，再用 `min-width` 逐步增強 |
| 彈性圖片 | `img { max-width: 100%; height: auto; }` 避免溢出 |

當網站變大，零散的顏色與字級會難以統一。**設計系統**把共用決策集中成可複用的變數（俗稱設計代幣）：

```css
:root {
  --color-primary: #2563eb;
  --color-text: #1f2937;
  --space-md: 1rem;
  --radius: 8px;
}
.button { background: var(--color-primary); padding: var(--space-md); border-radius: var(--radius); }
```

改一次 `--color-primary`，全站主色同步更新，既一致又方便日後換主題或支援深色模式。

:::tip[💡 小技巧]
採用「行動優先」：先讓最小螢幕好用，再以 `@media (min-width: ...)` 一層層加上更寬螢幕的排法。這樣 CSS 通常更短，也比較不會出現「桌面擠爆手機」的逆向覆蓋問題。
:::

:::warning[⚠️ 常見錯誤]
只針對特定手機型號寫死寬度（例如 `@media (max-width: 390px)`），或忘了在第 2 章提到的 viewport 中繼標籤。少了 `<meta name="viewport">`，手機會把頁面當成寬桌面縮小顯示，媒體查詢也就無法正確觸發。
:::

:::example[📝 例題 1：讓兩欄在手機變一欄]
**題目**：桌面為「側欄 240px ＋ 主內容」兩欄，手機改為上下一欄。請用行動優先的媒體查詢實作。

**步驟**：

1. 先寫手機預設：單欄 `display: block`（或一欄 grid）。
2. 在 `min-width: 768px` 時切換為 `grid-template-columns: 240px 1fr`。
3. 加上 `gap` 讓兩種排法都有間距。

**解答**：

```css
.page { display: grid; gap: 1rem; }
@media (min-width: 768px) {
  .page { grid-template-columns: 240px 1fr; }
}
```

手機為單欄、寬螢幕自動變兩欄，不需替每個尺寸另寫一份樣式。
:::

:::example[📝 例題 2：用變數統一主色]
**題目**：網站有按鈕、連結與標籤都使用同一個主色 `#2563eb`，如今品牌改色為 `#0d9488`。請說明如何用 CSS 變數讓改動只是一個地方。

**步驟**：

1. 在 `:root` 定義 `--color-primary: #2563eb;`。
2. 三個元件都以 `var(--color-primary)` 取色，不再各自寫死色碼。
3. 換色時只改 `:root` 那一行為 `#0d9488`。

**解答**：

```css
:root { --color-primary: #2563eb; }
a, .button, .tag { color: var(--color-primary); }
```

日後僅需修改 `--color-primary` 一處，三個元件同步更新；若再搭配 `--color-primary-dark` 等變數，也能輕鬆擴充 hover 狀態與深色主題。
:::

:::quiz[🧠 小測 3-4]
**1. `@media (min-width: 768px)` 的含義是什麼？**
- [x] 視窗寬度至少 768px 時套用內部規則
- [ ] 視窗寬度小於 768px 時套用
- [ ] 限定解析度為 768 像素

> 解析：`min-width` 表示「不小於」，常配合行動優先，由小螢幕一路向上增強。

**2. 為了讓圖片在窄螢幕不溢出容器，常用哪段設定？**
- [x] `img { max-width: 100%; height: auto; }`
- [ ] `img { width: 999px; }`
- [ ] `img { display: none; }`

> 解析：最大寬度不超過父容器、高度自動等比縮放，即可避免橫向溢出與變形。

**3. 設計系統中使用 CSS 變數（如 `--color-primary`）的主要好處是？**
- [x] 集中管理共用的值，一處修改全站生效
- [ ] 讓瀏覽器不支援 CSS
- [ ] 取代 HTML 標籤

> 解析：設計代幣讓色彩、間距與圓角一致且易於維護，也方便換主題。
:::

:::try[🧪 試試看]
把第 2 章做的個人簡介頁加上 CSS：先用 `.card` 與 `:root` 變數定出主色和圓角，再用 Flexbox 排出置中導覽列，用 Grid 排出三欄專長卡片。接著縮小瀏覽器視窗，觀察卡片如何擠壓，再補上一條 `@media` 讓窄螢幕變成單欄；別忘了確認 `<meta name="viewport">` 是否還在。
:::

:::challenge[🔥 挑戰題]
設計一個「書單儀表板」：桌上型為左側固定 240px 導覽、右側三欄書卡；平板為兩欄書卡；手機為單欄且導覽收成上方橫列。全部配色、間距與圓角集中定義於 `:root` 變數，並只讀取這些變數。完成後在 375px、768px、1280px 三種寬度下檢查有無橫向捲軸或文字擠壓，並說明你選擇的斷點理由。
:::

:::key[🔑 名詞卡]
**CSS（階層式樣式表）**：描述 HTML 外觀與版面的樣式語言。**選擇器（selector）**：指定樣式套用對象的規則開頭。**層疊（cascade）**：瀏覽器綜合來源順序、具體度與重要性決定最終樣式。**具體度（specificity）**：選擇器精確程度的比較依據。**盒子模型（box model）**：內容、內距、邊框、外距組成的矩形結構。**`box-sizing`**：決定 `width` 是否含內距與邊框。**Flexbox**：一維版面模型，沿主軸分配空間。**Grid**：二維版面模型，同時定義行列。**主軸／交叉軸**：Flexbox 中與 `flex-direction` 平行／垂直的方向。**響應式設計（responsive design）**：讓版面隨視窗調整的設計方式。**媒體查詢（media query）**：依條件套用樣式的規則。**斷點（breakpoint）**：切換版面的寬度臨界點。**設計系統（design system）**：集中管理色彩、間距與元件的可複用規範。**設計代幣（design token）**：以變數表示的設計決策值。
:::

:::exam[🏆 大測：第 3 章]
**1. 想選取所有 `class="tag"` 的元素，應使用哪個選擇器？**
- [x] `.tag`
- [ ] `#tag`
- [ ] `tag`

> 解析：句點為類別選擇器，可重複套用；`#` 是唯一識別碼。

**2. 關於 CSS 層疊與具體度，下列何者正確？**
- [x] 識別碼選擇器比類別選擇器更具體
- [ ] 類別選擇器比識別碼更具體
- [ ] 所有選擇器優先權完全相同

> 解析：具體度順序為識別碼 ＞ 類別／屬性／虛擬類別 ＞ 元素。

**3. 盒子模型中，位於邊框外、與其他元素相隔的透明區域是？**
- [x] 外距（margin）
- [ ] 內距（padding）
- [ ] 內容（content）

> 解析：margin 在最外層且透明，負責與其他盒子的間隔。

**4. 設 `box-sizing: border-box` 且 `width: 250px; padding: 15px;`，盒子總寬為何？**
- [x] 250px
- [ ] 280px
- [ ] 235px

> 解析：border-box 的寬度已含內距與邊框，故總寬即 250px。

**5. 在 `display: flex; flex-direction: row` 的容器中，水平對齊與空間分配由哪個屬性控制？**
- [x] `justify-content`
- [ ] `align-items`
- [ ] `flex-wrap`

> 解析：`justify-content` 沿主軸（row 時為水平）分配；`align-items` 管交叉軸。

**6. 想要「三欄等寬」的 Grid，哪個寫法正確？**
- [x] `grid-template-columns: repeat(3, 1fr)`
- [ ] `grid-template-rows: 3px`
- [ ] `display: flex; flex: 3`

> 解析：`1fr` 平分剩餘空間，三個 `1fr` 即三欄等寬。

**7. 若一維按鈕組要水平排列並垂直置中，最簡潔的做法是？**
- [x] `display: flex; align-items: center;`
- [ ] `display: grid; grid-template-columns: 1fr 1fr;`
- [ ] `position: absolute;`

> 解析：Flexbox 適合單軸排列，`align-items: center` 讓項目沿交叉軸置中。

**8. `@media (min-width: 1024px)` 會在何時生效？**
- [x] 視窗寬度大於或等於 1024px 時
- [ ] 僅在小於 1024px 時
- [ ] 僅在列印時

> 解析：`min-width` 為「至少」，是行動優先漸進增強的常用條件。

**9. 讓圖片不超出容器且保持比例的常見設定是？**
- [x] `max-width: 100%; height: auto;`
- [ ] `width: 100%; height: 100%;`
- [ ] `min-width: 100%;`

> 解析：最大寬度受限於容器、高度自動，可同時防溢出與變形。

**10. 在設計系統中集中定義 `--color-primary` 的主要目的為何？**
- [x] 一處修改即可同步全站，維持一致性
- [ ] 讓每個元件有不同主色
- [ ] 取代媒體查詢

> 解析：設計代幣集中管理共用值，便於維護、換主題與確保視覺一致。
:::
