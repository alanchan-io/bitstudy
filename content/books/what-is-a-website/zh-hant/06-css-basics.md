---
title: 'CSS 入門：樣式與選擇器'
order: 6
level: 1
minutes: 20
summary: '認識 CSS 的三種寫法與外部樣式表，學會元素、class、id 選擇器，設定顏色、字體與對齊，並理解層疊、繼承與優先順序。'
---

:::note[📌 本章重點]
前五章都在寫 HTML：把內容放上網頁。但純 HTML 的頁面是白底黑字，醜醜的。從這章開始學 **CSS**，讓網頁有顏色、有字體、有大小。CSS 的語法很簡單：選一個（或一些）元素，然後告訴瀏覽器「它們要長什麼樣子」。
:::

## 6-1 CSS 是什麼：三種寫法與外部樣式表

CSS 規則的基本長相是這樣：

```css
h1 {
  color: #0c6b5d;
  font-size: 32px;
}
```

| 部分 | 名稱 | 說明 |
| --- | --- | --- |
| `h1` | 選擇器（selector） | 指定要套用樣式的元素 |
| `{ ... }` | 規則區塊 | 裡面放一條一條的宣告 |
| `color` | 屬性（property） | 要調整的項目，例如顏色 |
| `#0c6b5d` | 值（value） | 這個屬性的設定 |
| `color: #0c6b5d;` | 宣告 | 屬性與值，後面要加分號 `;` |

CSS 有三種寫在 HTML 裡的方法：

**方法一：行內樣式**，寫在元素的 `style` 屬性裡。

```html
<p style="color: red;">這一段是紅字。</p>
```

**方法二：內部樣式表**，寫在 `<head>` 的 `<style>` 標籤裡。

```html
<head>
  <meta charset="UTF-8">
  <title>我的頁面</title>
  <style>
    p { color: red; }
  </style>
</head>
```

**方法三：外部樣式表**，把 CSS 寫在另一個 `.css` 檔，再用 `<link>` 接進來。

```html
<head>
  <meta charset="UTF-8">
  <title>我的頁面</title>
  <link rel="stylesheet" href="style.css">
</head>
```

```css
/* style.css */
p { color: red; }
```

這本書主要使用**方法三：外部樣式表**。原因很簡單：一個 CSS 檔可以同時服務多個 HTML 檔；改一次顏色，全部頁面都跟著變。方法一的行內樣式會讓 HTML 變得又長又亂，盡量避免。

`<link>` 這一行要記牢：`rel="stylesheet"` 表示「這是一個樣式表」，`href` 寫 CSS 檔的路徑。它和 `<a>` 一樣用 `href`，但 `<link>` 放在 `<head>` 裡、沒有結尾標籤。

:::tip[💡 小技巧]
CSS 檔存檔時也選 **UTF-8**。把 `style.css` 和 `index.html` 放在同一個資料夾，`href` 就寫 `style.css`；如果放在 `css` 資料夾裡，就寫 `css/style.css`。檔案改完、存檔，切到瀏覽器按 `F5` 重新整理：HTML 和 CSS 都要存檔，畫面才會更新。
:::

:::warning[⚠️ 常見錯誤]
CSS 漏寫分號 `;` 是最常見的錯誤。每一條宣告的結尾都要有分號（最後一條可以省略，但建議也寫上）。另外，CSS 的屬性名稱大小寫有差（`color` 不可以寫成 `Color`），屬性與值之間用**冒號** `:`，不是等號。
:::

:::example[📝 例題 1：這條 CSS 會做什麼？]
**題目**：請看下面這條 CSS，說出它選了什麼、改了什麼。

```css
p {
  color: #0c6b5d;
  font-size: 18px;
}
```

**步驟**：

1. 選擇器是 `p`，代表頁面上所有的 `<p>` 段落。
2. 第一條宣告：`color` 設為 `#0c6b5d`，文字顏色變成深綠色。
3. 第二條宣告：`font-size` 設為 `18px`，字體大小變成 18 像素。

**解答**：它把頁面上所有 `<p>` 的文字改成深綠色，字體大小設為 18 像素。
:::

:::example[📝 例題 2：連結 CSS 檔寫在哪一行？]
**題目**：小美把 CSS 寫在 `style.css`，和 `index.html` 放在同一個資料夾。請寫出 `<head>` 裡應該加的連結。

**步驟**：

1. 外部樣式表用 `<link>` 標籤。
2. `rel` 填 `stylesheet`。
3. `href` 填 CSS 檔的相對路徑 `style.css`。

**解答**：`<link rel="stylesheet" href="style.css">`，放在 `<head>` 裡的 `<title>` 後面。
:::

:::quiz[🧠 小測 6-1]
**1. 想把 CSS 寫在獨立的檔案裡，應該用哪一個標籤接進 HTML？**
- [x] `<link rel="stylesheet" href="style.css">`
- [ ] `<style href="style.css">`
- [ ] `<script src="style.css"></script>`

> 解析：外部樣式表用 `<link>` 加上 `rel="stylesheet"`；`<script>` 是 JavaScript，`<style>` 是內部樣式的寫法。

**2. 在 CSS 的宣告 `color: red;` 中，`color` 是什麼？**
- [x] 屬性
- [ ] 選擇器
- [ ] 值

> 解析：`color` 是要調整的屬性（顏色），`red` 是值，`h1` 這類才是選擇器。

**3. 下面哪一段 CSS 寫法正確？**
- [x] `p { color: blue; }`
- [ ] `p { color = blue; }`
- [ ] `p ( color: blue; )`

> 解析：CSS 規則用大括號包住宣告，屬性與值之間用冒號、不是等號；括號要用 `{}` 不是 `()`。
:::

## 6-2 選擇器：元素、class 與 id

選擇器決定「哪些元素要套用這條樣式」。常用的有這幾種：

| 選擇器 | 寫法 | 選到誰 |
| --- | --- | --- |
| 元素選擇器 | `p { ... }` | 所有 `<p>` 元素 |
| class 選擇器 | `.intro { ... }` | `class="intro"` 的元素 |
| id 選擇器 | `#contact { ... }` | `id="contact"` 的那一個元素 |
| 群組選擇器 | `h1, h2 { ... }` | 所有的 `<h1>` 和 `<h2>` |
| 後代選擇器 | `nav a { ... }` | 只在 `<nav>` 裡面的 `<a>` |

**class** 和 **id** 寫在 HTML 的屬性裡：

```html
<p class="intro">我是小美，正在學做網頁。</p>
<p>這是一般的段落。</p>
<p id="special">這段有特別的 id。</p>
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

注意 CSS 裡的寫法：class 前面要加.**點** `.`，id 前面要加**井號** `#`。

**class 和 id 的差別**：

| | class | id |
| --- | --- | --- |
| 一頁裡可以用幾次？ | 很多次，可重複 | 只能一個（不能重複） |
| 一個元素可以有多個嗎？ | 可以，用空格隔開 `class="card highlight"` | 不行，只能一個 |
| 用途 | 定義「一種樣式」給很多元素共用 | 標記頁面上獨一無二的那一個元素 |

**大部分時候請偏用 class**。id 留給「頁面內錨點連結」或獨特的區塊，例如在 `<main>` 上加一個 id。class 名稱要有意義，例如 `.card`、`.nav-link`、`.btn-primary`，不要取 `.red-box` 這種描述外觀的名字（之後想把顏色改掉，名字就尷尬了）。

**後代選擇器**很好用：`nav a { color: white; }` 表示「只有在 `<nav>` 裡的 `<a>` 變白色」，頁面其他地方（例如文章內文）的連結不會受影響。

:::tip[💡 小技巧]
一個元素可以同時使用多個 class。例如 `<div class="card highlight">` 就同時擁有 `.card` 和 `.highlight` 兩種樣式。寫 CSS 時，先用 class 把「共用的樣式」抽出來，再寫小小的修飾 class 加減，這是很常用的寫法。
:::

:::warning[⚠️ 常見錯誤]
最常見的錯誤是**忘記寫 `.` 或 `#`**：寫成 `intro { ... }` 會選到 `<intro>` 這個根本不存在的標籤；寫成 `contact { ... }` 也一樣。請記住：`.intro` 選 class、`#contact` 選 id、`p` 選 `<p>` 元素。另外，class 名稱**有分大小寫**，`.Intro` 和 `.intro` 是不同的。
:::

:::example[📝 例題 1：這條 CSS 選中了誰？]
**題目**：看下面 HTML，`.note` 這條樣式會套用在哪些段落上？`#top` 呢？

```html
<p class="note">第一段</p>
<p>第二段</p>
<p class="note highlight">第三段</p>
<p id="top">第四段</p>
```

**步驟**：

1. `.note` 選的是 `class` 裡含有 `note` 的元素 → 第一段和第三段。
2. 第三段有兩個 class（`note` 和 `highlight`），也算含有 `note`。
3. `#top` 選的是 `id="top"` 的元素 → 只有第四段。

**解答**：`.note` 套用在第一段和第三段；`#top` 套用在第四段。
:::

:::example[📝 例題 2：後代選擇器的範圍]
**題目**：下面 CSS 會把哪些連結變成白色？

```css
nav a {
  color: white;
}
```

```html
<nav><a href="index.html">首頁</a></nav>
<p>請看<a href="about.html">關於我</a></p>
```

**步驟**：

1. `nav a` 是後代選擇器：只選「在 `<nav>` 裡面的 `<a>`」。
2. `<nav>` 裡的「首頁」連結符合。
3. 段落裡的「關於我」連結不在 `<nav>` 裡，不會被選到。

**解答**：只有 `<nav>` 裡面的「首頁」連結會變白色；段落裡的連結不變。
:::

:::quiz[🧠 小測 6-2]
**1. 在 CSS 裡，要選取 `class="card"` 的元素，選擇器要怎麼寫？**
- [x] `.card`
- [ ] `#card`
- [ ] `card`

> 解析：class 選擇器用點 `.` 開頭；`#card` 是選 id，`card` 是選 `<card>` 標籤。

**2. `id="top"` 的元素要用哪一個選擇器選取？**
- [x] `#top`
- [ ] `.top`
- [ ] `<top>`

> 解析：id 選擇器用井號 `#` 開頭，所以是 `#top`。

**3. CSS 寫成 `h1, h2 { color: blue; }` 是什麼意思？**
- [x] 所有的 `<h1>` 和 `<h2>` 都變成藍色
- [ ] 只有 `<h1>` 裡面的 `<h2>` 變藍色
- [ ] 第一個 `<h1>` 和第二個 `<h2>` 變藍色

> 解析：逗號是「群組選擇器」，代表兩者都選，分別套用同一條樣式。
:::

## 6-3 顏色、字體與文字樣式

最常調整的 CSS 屬性都跟文字有關。先學**顏色**的三種寫法：

| 寫法 | 例子 | 說明 |
| --- | --- | --- |
| 關鍵字 | `red`、`navy`、`gray` | 常用的顏色名稱 |
| 十六進位色碼 | `#0c6b5d` | `#` 加 6 位數（紅、綠、藍各兩位） |
| rgb() | `rgb(12, 107, 93)` | 紅、綠、藍各自的數值（0–255） |

網路上找色碼很方便：搜尋「HTML 顏色碼」或「color picker」就會有一堆工具。例如 `#0c6b5d` 是深翡翠綠、`#f2c14e` 是螢光黃。

**文字**的屬性：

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

| 屬性 | 作用 | 常用值 |
| --- | --- | --- |
| `color` | 文字顏色 | 色碼 |
| `font-family` | 字體 | `"楷體", serif` 等 |
| `font-size` | 字體大小 | `16px`、`1.2rem` |
| `font-weight` | 字重 | `normal`、`bold`、`700` |
| `line-height` | 行高（行距） | `1.6`（字高的 1.6 倍） |
| `text-align` | 對齊 | `left`、`center`、`right` |
| `text-decoration` | 底線 | `none`、`underline` |
| `letter-spacing` | 字距 | `1px` |

**`font-family` 可以寫好幾個字體**，用逗號隔開：瀏覽器會用第一個找得到的字體。最後放的 `sans-serif` 是「通用字體家族」，它一定是系統最後的保底，確保不會沒有字體可用。

想加顏色到「背景」上，用 `background-color`。`body { background-color: #f7f7f2; }` 就會替整頁加上淡淡的米色。

**CSS 的註解**用 `/* ... */` 包起來，和 HTML 的 `<!-- ... -->` 不一樣。註解可以寫在檔案最上方說明這份樣式表在管什麼。

:::tip[💡 小技巧]
`line-height: 1.6;` 是讓中文文章看起來舒服的關鍵：行距太擠，讀起來很累。另外，中文字體請用「不留空白的寫法」：`font-family: "微軟正黑體", sans-serif;`，並在字體名稱有空格時用引號包起來，例如 `"Noto Sans TC"`。
:::

:::warning[⚠️ 常見錯誤]
**`color` 和 `background-color` 別搞混**：`color` 是「字」的顏色，`background-color` 是「背景」的顏色。想讓白字出現在深色底上，兩個都要設：`color: white; background-color: #16212a;`。只設其中一個，字和背景同色就會「看不見」。
:::

:::example[📝 例題 1：這段 CSS 會讓標題變成什麼樣子？]
**題目**：請說明下面這段 CSS 的效果。

```css
h1 {
  color: #f2c14e;
  background-color: #16212a;
  font-size: 36px;
  text-align: center;
}
```

**步驟**：

1. `color`：字是黃色（`#f2c14e`）。
2. `background-color`：背景是深藍黑色（`#16212a`）。
3. `font-size: 36px`：字很大。
4. `text-align: center`：文字置中。

**解答**：所有 `<h1>` 變成「深色底上面的大號黃字」，並且水平置中。
:::

:::example[📝 例題 2：為什麼我的字看不見？]
**題目**：小美寫了 `p { color: white; }`，結果頁面上的段落通通看不到了。為什麼？該怎麼改？

**步驟**：

1. `color: white` 把文字設成白色。
2. 頁面預設的背景也是白色，白字配白底，當然看不見。
3. 解法一：把文字顏色改成深色；解法二：同時加上深色的背景，例如 `background-color: #16212a;`。

**解答**：白字配白底所以看不見；改個深色的 `color`，或替段落加上 `background-color` 深色背景。
:::

:::quiz[🧠 小測 6-3]
**1. 要設定文字的顏色，要用哪一個屬性？**
- [x] `color`
- [ ] `background-color`
- [ ] `font-size`

> 解析：`color` 是文字的顏色；`background-color` 是背景色；`font-size` 是字的大小。

**2. 哪一個寫法是合法的十六進位色碼？**
- [x] `#0c6b5d`
- [ ] `0c6b5d`
- [ ] `color-0c6b5d`

> 解析：十六進位色碼以 `#` 開頭，後面接 6 位數（或 3 位數），例如 `#0c6b5d`、`#fff`。

**3. 想讓整段文字置中對齊，用哪一個屬性？**
- [x] `text-align: center;`
- [ ] `font-size: center;`
- [ ] `align-text: center;`

> 解析：對齊用 `text-align`，值是 `left`、`center`、`right`；CSS 沒有 `align-text` 這個屬性。
:::

## 6-4 層疊、繼承與優先順序

當好幾條 CSS 規則同時套在同一個元素上，瀏覽器要決定「聽誰的」。這叫做 **CSS 的層疊（cascade）**。有三個基本原則：

**1. 後面的蓋前面的**：同一份樣式表裡，後寫的規則會蓋掉前面的。

```css
p { color: blue; }
p { color: red; }   /* 這個在後面，所以段落是紅色 */
```

**2. 越具體的越優先**：元素選擇器 < class 選擇器 < id 選擇器。

```css
p { color: blue; }          /* 最不具體 */
.intro { color: green; }    /* 比 p 具體 */
#top { color: red; }        /* 最具體 */
```

同一個 `<p class="intro" id="top">` 三個都符合時，會用 `#top` 的紅色。

**3. 繼承**：有些屬性會從父元素「傳下來」給子元素。例如 `body { color: #16212a; }` 設好之後，底下的段落、標題、清單都會自動變成同一個文字顏色（因為 `color`、`font-family`、`line-height` 會繼承）。`margin`、`padding`、`border` 這些則不會繼承。

實務上還有兩個要注意：

- **行內樣式最優先**：寫在 `style="..."` 裡的樣式，優先於樣式表裡的規則。
- **`!important`**：在宣告後面加 `!important` 可以強迫它最優先，但會讓之後很難改，**新手先不要用**。

用瀏覽器的開發者工具（`F12` → Elements → Styles）可以一步步看到「最後是哪條規則生效」——被劃掉的規則，就是被蓋掉的。

```css
/* 不知道誰會贏？教你自己看 */
body {
  color: #16212a;
  font-family: "Noto Sans TC", sans-serif;
}

.intro {
  color: #0c6b5d;
}
```

:::tip[💡 小技巧]
寫 CSS 的順序建議：先寫「整個頁面」的設定（`body` 的字體與顏色），再寫「共同的樣式」（`.card`），最後才寫「個別的微調」。另外，樣式表越短越不容易互相蓋來蓋去；看到某個顏色明明寫了卻沒生效，就先按 `F12` 看是不是被別的規則蓋掉了。
:::

:::warning[⚠️ 常見錯誤]
不要把 `!important` 當成萬用解。它只會讓問題「看起來解決了」，之後想改樣式時會發現怎麼寫都蓋不掉。看到自己的 CSS 有一堆 `!important`，八成是選擇器的順序或具體度沒考慮清楚。
:::

:::example[📝 例題 1：最後是什麼顏色？]
**題目**：看下面 HTML 與 CSS，這段文字最後會是什麼顏色？

```html
<p class="intro" id="top">你好</p>
```

```css
p { color: black; }
.intro { color: green; }
#top { color: red; }
```

**步驟**：

1. 三條規則都符合這個 `<p>`。
2. 比具體度：`p` < `.intro` < `#top`。
3. 最具體的是 `#top`，所以用它的紅色。

**解答**：紅色。
:::

:::example[📝 例題 2：後面的規則會贏嗎？]
**題目**：同一份樣式表裡寫了下面兩條。`.intro` 的元素最後是什麼顏色？跟「後面的蓋前面的」有關嗎？

```css
.intro { color: green; }
p { color: black; }
```

**步驟**：

1. 第一條是 `.intro`（class），第二條是 `p`（元素）。
2. 雖然 `p` 寫在後面，但 class 比元素選擇器更具體。
3. 所以 `.intro` 的綠色還是會贏。

**解答**：綠色；「後面蓋前面」只在兩條規則**具體度相同**時才比先後。
:::

:::quiz[🧠 小測 6-4]
**1. 下面哪一個選擇器最「具體」、優先順序最高？**
- [x] `#top`
- [ ] `.intro`
- [ ] `p`

> 解析：優先順序是 id (`#`) > class (`.`) > 元素；所以 `#top` 最優先。

**2. 什麼是「繼承」？**
- [x] 父元素的某些樣式（例如文字顏色）會傳給子元素
- [ ] CSS 檔案會自動備份
- [ ] HTML 標籤會自動變成 CSS

> 解析：像 `color`、`font-family` 這類文字屬性會從父元素傳給子元素，稱為繼承。

**3. 小明的 CSS 怎麼改都蓋不掉某個顏色，最可能是什麼原因？**
- [x] 有一條更具體的規則（例如 id 或行內樣式）蓋掉了它
- [ ] 電腦壞了
- [ ] CSS 不能改顏色

> 解析：先按 `F12` 看是哪條規則生效；多半是更具體的選擇器（id、行內樣式）優先度高於自己的規則。
:::

:::try[🧪 試試看]
在 `my-website` 資料夾新增 `style.css`，並用 `<link>` 接進第 5 章寫的 `index.html`。寫一條 `body { font-family: "Noto Sans TC", sans-serif; color: #16212a; background-color: #f7f7f2; line-height: 1.6; }`，再加一條 `h1 { color: #0c6b5d; }`。存檔後到瀏覽器按 `F5`，看看有什麼不同。
:::

:::challenge[🔥 挑戰題]
替你的個人網站設計配色：在 `style.css` 用 CSS 註解 `/* ... */` 寫上「這是我的網站配色」；定義三個 class（例如 `.accent` 主色、`.muted` 次要文字、`.center` 置中），並在 HTML 分別用到它們。再證明一次「優先順序」：寫一條 `p { color: gray; }` 和一條 `.intro { color: #0c6b5d; }`，觀察哪一個顏色生效，並在筆記本寫下原因。
:::

:::key[🔑 名詞卡]
**CSS**：負責網頁外觀與排版的樣式語言。**選擇器**：指定哪些元素要套用樣式的部分。**宣告**：`屬性: 值;` 的一行設定。**行內樣式**：寫在 `style="..."` 屬性裡的樣式。**內部樣式表**：寫在 `<style>` 裡的樣式。**外部樣式表**：寫在 `.css` 檔、用 `<link rel="stylesheet" href="...">` 接進來的樣式。**class 選擇器**：`.名稱`，可以套用在多個元素。**id 選擇器**：`#名稱`，只對應一頁裡唯一的那個元素。**後代選擇器**：`nav a`，選「在 `nav` 裡面的 `a`」。**群組選擇器**：`h1, h2`，同時選兩者。**層疊**：多條規則衝突時的決定順序。**繼承**：樣式從父元素傳給子元素。**`font-family`**：字體。**`text-align`**：文字對齊。**`line-height`**：行距。
:::

:::exam[🏆 大測：第 6 章]
**1. CSS 規則裡的 `p` 稱為什麼？**
- [x] 選擇器
- [ ] 屬性
- [ ] 值

> 解析：`p` 是選擇器，指定要套用樣式的元素，例如所有 `<p>`；`color` 才是屬性。

**2. 要把外部樣式表 `style.css` 接進 HTML，應該寫在哪裡？**
- [x] 在 `<head>` 裡寫 `<link rel="stylesheet" href="style.css">`
- [ ] 在 `<body>` 最後寫 `<a href="style.css">style</a>`
- [ ] 在 `<style>` 裡寫 `style.css`

> 解析：外部樣式表用 `<link>` 放在 `<head>`；`<a>` 是給讀者點的連結，不是給瀏覽器讀的樣式表。

**3. 要選取 `class="intro"` 的元素，CSS 選擇器怎麼寫？**
- [x] `.intro`
- [ ] `#intro`
- [ ] `intro`

> 解析：class 選擇器前面加 `.`；`#intro` 選的是 `id="intro"`。

**4. 哪一個 CSS 宣告可以讓文字變成深綠色？**
- [x] `color: #0c6b5d;`
- [ ] `background-color: #0c6b5d;`
- [ ] `font-size: #0c6b5d;`

> 解析：文字顏色用 `color`；`background-color` 改的是背景。

**5. 元素同時符合三條規則：`p`、`.intro`、`#top`，最後會聽哪一條？**
- [x] `#top`
- [ ] `p`
- [ ] 兩條一起混合

> 解析：優先順序是 id > class > 元素，最具體的 `#top` 勝出。

**6. 下面哪一組屬性會從父元素繼承給子元素？**
- [x] `color`、`font-family`
- [ ] `margin`、`border`
- [ ] `padding`、`border-radius`

> 解析：文字相關的屬性（顏色、字體、行高等）會繼承；盒子的距離與邊框不會。

**7. `<p class="note highlight">` 會套用哪一組樣式？**
- [x] `.note` 和 `.highlight` 都會
- [ ] 只有 `.note`
- [ ] 都不會，因為 class 不能有兩個

> 解析：一個元素可以有多個 class，用空格隔開，兩個都套用。

**8. 為什麼這本書推薦把 CSS 寫在外部檔案？**
- [x] 一份 CSS 可以共用給多個 HTML 檔，改一次全部更新
- [ ] 因為 HTML 不能寫樣式
- [ ] 因為外部檔案一定比較快

> 解析：外部樣式表最容易共用與維護；HTML 也能寫行內或內部樣式，不是不能寫。

**9. `nav a { color: white; }` 會選取哪些連結？**
- [x] 只有在 `<nav>` 裡的 `<a>`
- [ ] 頁面上所有的 `<a>`
- [ ] 所有的 `<nav>`

> 解析：後代選擇器 `nav a` 只選 `<nav>` 裡面的連結，範圍比單寫 `a` 小。

**10. 下面哪一個是 CSS 的註解？**
- [x] `/* 這是註解 */`
- [ ] `<!-- 這是註解 -->`
- [ ] `// 這是註解`

> 解析：CSS 註解用 `/* ... */`；`<!-- -->` 是 HTML 註解。
:::
