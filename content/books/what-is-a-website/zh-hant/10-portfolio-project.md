---
title: '實作專案：個人作品集首頁'
order: 10
level: 1
minutes: 30
summary: '把前十章的 HTML 與 CSS 整合起來，從規劃、寫語意結構、設計樣式到手機適配，一步一步做出一個完整的個人作品集首頁。'
---

:::note[📌 本章重點]
這是最後一章，也是總驗收。我們要把前面學到的東西合起來，做出一個**真的可以給別人看**的個人作品集首頁：有頁首、導覽、關於我、作品卡片、聯絡方式、頁尾；有 CSS 的顏色與版面；在手機上也好看。請打開編輯器跟著做，一步一步來。
:::

## 10-1 專案規劃：先想清楚再動手

寫網頁之前，先花十分鐘規劃。要準備的東西有四樣：

**1. 內容清單**——這一頁要有什麼？

| 區塊 | 內容 |
| --- | --- |
| 頁首 | 網站名稱（你的名字）、導覽列（關於、作品、聯絡） |
| 首屏（hero） | 一句自我介紹、大頭貼 |
| 關於我 | 兩三句自我介紹、幾個關鍵字 |
| 作品 | 三張卡片：作品名稱、一句說明、連結 |
| 聯絡 | 電子郵件、GitHub 連結 |
| 頁尾 | 著作權 |

**2. 線框圖（wireframe）**——用紙筆畫出每個區塊的位置，不需要顏色與細節：

```text
┌─────────────────────────────────────┐
│  小美的小天地       關於 作品 聯絡   │  ← header
├─────────────────────────────────────┤
│                                     │
│   你好，我是小美          [大頭貼]   │  ← hero
│   一位喜歡寫網頁的高中生               │
│                                     │
├─────────────────────────────────────┤
│  關於我                              │
│  兩三句自我介紹                       │  ← section
├─────────────────────────────────────┤
│  作品                                │
│  ┌──────┐ ┌──────┐ ┌──────┐        │
│  │ 作品1 │ │ 作品2 │ │ 作品3 │        │  ← section
│  └──────┘ └──────┘ └──────┘        │
├─────────────────────────────────────┤
│  聯絡我：mei@example.com             │  ← section
├─────────────────────────────────────┤
│  © 2026 小美                         │  ← footer
└─────────────────────────────────────┘
```

**3. 配色**——挑 3 到 4 個顏色，不要太多：

| 用途 | 顏色 | 色碼 |
| --- | --- | --- |
| 主色（按鈕、連結） | 深翡翠綠 | `#0c6b5d` |
| 強調色（標籤、亮點） | 螢光黃 | `#f2c14e` |
| 深色文字 | 墨色 | `#16212a` |
| 背景 | 紙白 | `#f7f7f2` |

**4. 字體**——用系統內建或網路上免費的字體就夠了：

```css
font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
```

**資料夾結構**：

```text
my-website/
├─ index.html
├─ style.css
└─ images/
   ├─ avatar.jpg
   └─ work-1.jpg
```

:::tip[💡 小技巧]
第一次做專案，**範圍要小**：三張作品卡片就夠了，不要一開始就想做五個頁面。先把一頁做到「自己看了會笑」的程度，再擴充。線框圖畫在紙上，比直接開編輯器亂寫快十倍。
:::

:::warning[⚠️ 常見錯誤]
直接打開編輯器就開始寫 HTML，寫到一半才發現「不知道要做什麼」，結果做了一個小時還在改來改去。請先用 10 分鐘把內容清單和線框圖寫下來，再打開編輯器——這 10 分鐘會替你省下半個小時。
:::

:::example[📝 例題 1：把內容整理成規劃表]
**題目**：小華想做一個「攝影作品集」首頁。他手上有一張大頭照、六張照片、一句自我介紹、一個 IG 連結。請幫他列出一份簡單的內容清單（哪些區塊、各放什麼）。

**步驟**：

1. 首屏：一句自我介紹＋大頭照。
2. 作品區：六張照片，每張加標題與一句說明（可用卡片）。
3. 聯絡區：IG 連結。
4. 加上頁首與頁尾，所以頁首有網站名稱與導覽。

**解答**：頁首（網站名稱＋導覽）、首屏（自我介紹＋大頭照）、作品區（六張照片卡片）、聯絡區（IG 連結）、頁尾（著作權）。
:::

:::example[📝 例題 2：為什麼要畫線框圖？]
**題目**：小美說：「線框圖又不能直接變成網頁，畫它幹什麼？」請用兩點回答她。

**步驟**：

1. 線框圖先確定「有什麼區塊、各在哪裡」，寫 HTML 時不用邊想邊改。
2. 它讓你先想清楚大小螢幕的版面：大螢幕是幾欄、手機是幾欄。
3. 畫線框圖比改程式碼快。

**解答**：先確定結構與版面，寫程式時不必邊寫邊想；也方便事先想好手機版的樣子。
:::

:::quiz[🧠 小測 10-1]
**1. 開始寫網頁前，第一步最適合做什麼？**
- [x] 列出內容清單、畫線框圖
- [ ] 先買網域
- [ ] 先安裝 Photoshop

> 解析：先規劃內容與版面，才不會寫到一半才發現不知道要做什麼。

**2. 線框圖（wireframe）是什麼？**
- [x] 用線條畫出頁面區塊位置的草圖
- [ ] 最終的彩色設計稿
- [ ] 一種圖片格式

> 解析：線框圖是頁面的骨架草圖，只表示區塊的擺放位置，不含顏色與細節。

**3. 關於配色，哪一個說法比較好？**
- [x] 挑 2–4 個主要顏色，其餘用黑白灰
- [ ] 每個區塊都選一種鮮豔的顏色
- [ ] 配色完全不重要

> 解析：顏色少而一致，頁面才會看起來有設計感；顏色太多會很亂。
:::

## 10-2 寫 HTML：語意結構

依照線框圖，先把 HTML 寫好。注意我們用了第 5 章的語意標籤：`<header>`、`<nav>`、`<main>`、`<section>`、`<article>`、`<footer>`，還有第 4 章的 `<a>` 與 `<img>`。

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>小美的小天地｜個人作品集</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="site-header">
    <h1 class="site-title">小美的小天地</h1>
    <nav>
      <ul class="nav-list">
        <li><a href="#about">關於</a></li>
        <li><a href="#works">作品</a></li>
        <li><a href="#contact">聯絡</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <section class="hero">
      <div class="hero-text">
        <h2>你好，我是小美</h2>
        <p>一位喜歡寫網頁的高中生，正在用 HTML 和 CSS 做出自己的小角落。</p>
        <a class="btn" href="#works">看看我的作品</a>
      </div>
      <img class="avatar" src="images/avatar.jpg" alt="小美的自拍照片" width="180" height="180">
    </section>

    <section id="about" class="section">
      <h2>關於我</h2>
      <p>我是一個高中生，從國中開始對電腦有興趣。上了高中之後，在圖書館借了一本 HTML 的書，就一頭栽進了網頁的世界。</p>
      <p>我喜歡用最簡單的工具做事情：記事本、瀏覽器、和一點點好奇心。</p>
    </section>

    <section id="works" class="section">
      <h2>作品</h2>
      <div class="cards">
        <article class="card">
          <h3>第一個網頁</h3>
          <p>用記事本寫出的第一個 HTML 檔，只有一行大標題和一句話。</p>
          <a href="projects/first.html">看看作品 →</a>
        </article>
        <article class="card">
          <h3>個人介紹頁</h3>
          <p>加上圖片、清單與連結的自我介紹頁面。</p>
          <a href="projects/about.html">看看作品 →</a>
        </article>
        <article class="card">
          <h3>這個網站</h3>
          <p>你正在看的這一頁：用 HTML 與 CSS 做的響應式作品集。</p>
          <a href="index.html">就是這裡 →</a>
        </article>
      </div>
    </section>

    <section id="contact" class="section">
      <h2>聯絡我</h2>
      <p>有問題、想聊天，或想給我一點建議，都歡迎寫信給我。</p>
      <ul class="contact-list">
        <li>Email：<a href="mailto:mei@example.com">mei@example.com</a></li>
        <li>GitHub：<a href="https://github.com/">github.com</a></li>
      </ul>
    </section>
  </main>

  <footer class="site-footer">
    <p>&copy; 2026 小美．用 HTML 和 CSS 親手做的。</p>
  </footer>
</body>
</html>
```

**為什麼這樣寫 HTML？** 幾個重點：

- `<head>` 裡有 `charset`、`viewport`、`title` 與連結 `style.css` 的四行——一個都不能少。
- 標題階層是 `h1`（網站名稱）→ `h2`（區塊標題）→ `h3`（卡片標題），沒有跳級。
- 每個 `<section>` 都有自己的標題與 `id`，讓導覽列的 `#about`、`#works`、`#contact` 可以跳過去。
- 圖片有 `alt`，按鈕是 `<a class="btn">` 不是 `<div onclick>`，語意清楚。
- 所有資料夾路徑都是相對路徑：`style.css`、`images/avatar.jpg`。

:::tip[💡 小技巧]
先把 HTML 寫完、用瀏覽器打開，會看到一個「沒穿衣服」的頁面：白底黑字、一大串連結、圖片很大張。這是正常的。**先有內容、再套樣式**，這樣你才能確認內容與結構都對，再去管美觀。
:::

:::warning[⚠️ 常見錯誤]
請留意幾件容易漏掉的事：`<meta name="viewport">` 有寫嗎？`<link rel="stylesheet">` 的路徑對嗎？`id` 有沒有重複（`about`、`works`、`contact` 各一個）？導覽連結的 `href="#works"` 有沒有對到 `id="works"`？這四個沒問題，HTML 才算完成。
:::

:::example[📝 例題 1：找出這個 HTML 的問題]
**題目**：小華在 `<head>` 裡只寫了 `<meta charset="UTF-8">` 和 `<title>`，忘了兩行。他的網頁在手機上出現什麼問題？新的 CSS 檔怎麼也套不上？

**步驟**：

1. 忘掉的一行是 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`，所以手機上會被縮成小小一張。
2. 另一行是 `<link rel="stylesheet" href="style.css">`，所以 CSS 完全沒套用。
3. 補回這兩行即可。

**解答**：少了 viewport 的 `meta`（手機上字很小）與 `<link rel="stylesheet">`（CSS 沒有載入）。
:::

:::example[📝 例題 2：把區塊對應到語意標籤]
**題目**：10-2 的 HTML 裡，網站名稱與導覽列被包在哪個標籤？「關於我」這一整塊呢？最下面的著作權呢？

**步驟**：

1. 網站名稱與導覽列在 `<header class="site-header">` 裡。
2. 「關於我」是一個 `<section>`，id 設成 `about`、class 設成 `section`。
3. 著作權在 `<footer class="site-footer">` 裡。

**解答**：網站名稱與導覽在 `<header>`；「關於我」是 id 為 `about` 的 `<section>`；著作權在 `<footer>`。
:::

:::quiz[🧠 小測 10-2]
**1. 這個專案的 `<head>` 裡，哪一行是讓手機正確排版用的？**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta charset="UTF-8">`
- [ ] `<title>小美的小天地</title>`

> 解析：viewport 的 `meta` 讓手機用裝置寬度排版；`charset` 是編碼，`title` 是網頁標題。

**2. 導覽列裡的 `<a href="#works">` 要對到哪一個元素？**
- [x] `id="works"` 的元素
- [ ] `class="works"` 的元素
- [ ] `<works>` 標籤

> 解析：`#works` 是頁內錨點，對應的是 `id="works"` 的那個元素。

**3. 什麼時候適合用 `<article>` 而不是 `<section>`？**
- [x] 那塊內容可以獨立拿出來看，像一篇貼文、一個作品卡片
- [ ] 任何區塊都可以
- [ ] 頁尾的著作權

> 解析：`<article>` 代表可以獨立閱讀的內容（如卡片、貼文）；一般的主題區塊用 `<section>`。
:::

## 10-3 寫 CSS：顏色、版面與互動

HTML 好了，現在來「穿衣服」。把上面整段 HTML 當成固定內容，新增一個 `style.css` 如下：

```css
/* ===== 小美的作品集樣式 ===== */

/* 1. 基本重置：讓寬度包含 padding 與 border */
* {
  box-sizing: border-box;
}

/* 2. 全站的字體與顏色 */
body {
  margin: 0;
  font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  color: #16212a;
  background-color: #f7f7f2;
  line-height: 1.7;
}

/* 3. 導覽列與頁首 */
.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px 32px;
  background-color: #16212a;
  color: #f7f7f2;
}

.site-title {
  margin: 0;
  font-size: 1.5rem;
}

.nav-list {
  display: flex;
  gap: 24px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-list a {
  color: #f7f7f2;
  text-decoration: none;
}

.nav-list a:hover {
  color: #f2c14e;
}

/* 4. 主要內容的寬度與留白 */
main {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 5. 首屏：圖文並排 */
.hero {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 48px 0;
}

.hero-text h2 {
  margin-top: 0;
  font-size: 2rem;
}

.avatar {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #0c6b5d;
}

/* 6. 按鈕 */
.btn {
  display: inline-block;
  padding: 12px 24px;
  background-color: #0c6b5d;
  color: #fff;
  border-radius: 8px;
  text-decoration: none;
}

.btn:hover {
  background-color: #094f45;
}

/* 7. 每個區塊的間距 */
.section {
  padding: 40px 0;
  border-top: 1px solid #d8d8cf;
}

.section h2 {
  color: #0c6b5d;
}

/* 8. 作品卡片牆：三欄網格 */
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.card {
  background-color: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card h3 {
  margin-top: 0;
}

/* 9. 聯絡清單 */
.contact-list {
  padding-left: 1.2rem;
}

/* 10. 頁尾 */
.site-footer {
  margin-top: 40px;
  padding: 24px;
  text-align: center;
  background-color: #16212a;
  color: #f7f7f2;
  font-size: 0.9rem;
}

/* 11. 手機版：螢幕寬度 700px 以下 */
@media (max-width: 700px) {
  .site-header {
    justify-content: center;
    padding: 20px;
  }

  .hero {
    flex-direction: column;
    text-align: center;
    padding: 32px 0;
  }

  .cards {
    grid-template-columns: 1fr;
  }
}
```

存檔後重新整理瀏覽器。你會看到：深色的頁首、左右排開的導覽；首屏是「左邊文字、右邊圓形大頭照」；作品區是三張白色卡片並排；頁尾是深色的一條。把視窗拉窄到 700px 以下，首屏變成上下排列、卡片變成單欄。

**這段 CSS 用到了哪些章節學的東西？**

| 這一段 | 用到的觀念 |
| --- | --- |
| `* { box-sizing: border-box; }` | 盒子模型（第 7 章） |
| `body` 的字體與顏色 | 繼承、文字樣式（第 6 章） |
| `.site-header` 的 `display: flex` | Flexbox（第 8 章） |
| `.nav-list a:hover` | 選擇器（第 6 章） |
| `.avatar` 的 `border-radius: 50%` | 圓角與圖片裁切（第 7 章） |
| `.cards` 的 `display: grid` | Grid（第 8 章） |
| `@media (max-width: 700px)` | 響應式設計（第 9 章） |

:::tip[💡 小技巧]
CSS 的設計順序可以照這樣寫：**重置 → 全站字體顏色 → 版面配置 → 各區塊樣式 → 響應式**。在每個區塊前面加一行註解（例如 `/* 8. 作品卡片牆 */`），之後回來改的時候就知道每一段在做什麼。
:::

:::warning[⚠️ 常見錯誤]
`style.css` 和 `index.html` 要放在**同一個資料夾**，`href="style.css"` 才找得到。圖片放在 `images/` 資料夾，`src="images/avatar.jpg"` 也對應好。若某段 CSS 沒生效，先按 `F12` 看 Elements 裡有沒有這條規則——多半是選擇器名字打錯（例如 `.nav-list` 寫成 `.navlist`）或少了點 `.`。
:::

:::example[📝 例題 1：這段 CSS 為什麼沒效？]
**題目**：小美想讓卡片有白底，她寫了 `card { background-color: #fff; }`，但是沒有效果。為什麼？

**步驟**：

1. HTML 是 `<article class="card">`，這是一個 class。
2. CSS 寫成 `card { ... }`，會被當成選擇 `<card>` 這個元素的標籤選擇器，當然找不到。
3. 改法：加上點，`.card { background-color: #fff; }`。

**解答**：class 選擇器前面要加 `.`，改成 `.card` 就會生效。
:::

:::example[📝 例題 2：給每張卡片加不同的顏色？]
**題目**：小美想把三張卡片的標題顏色分別設成不同顏色，但不想改 HTML。該怎麼做？

**步驟**：

1. 可以用 `:nth-child()` 選擇器：`.card:nth-child(1) { ... }`。
2. 或用後代選擇器搭配 `:nth-child`。
3. 不過最好的做法是：「一致比花俏重要」，三張卡片用同一個顏色就好；真的要區分，就用 class 加在 HTML。

**解答**：可以用 `.card:nth-child(1) { ... }` 這種寫法；但建議三張卡片統一色調，版面會更整齊。
:::

:::quiz[🧠 小測 10-3]
**1. 讓 `.site-header` 的標題與導覽「左右分開」的 CSS 是哪一組？**
- [x] `display: flex; justify-content: space-between;`
- [ ] `display: block; margin: 0 auto;`
- [ ] `position: fixed; z-index: 1;`

> 解析：Flexbox 的 `justify-content: space-between` 會把第一項與最後一項推到左右兩端。

**2. `.cards { display: grid; grid-template-columns: repeat(3, 1fr); }` 的結果是什麼？**
- [x] 三欄、每欄等寬的卡片牆
- [ ] 一欄、三個卡片疊起來
- [ ] 兩欄的版面

> 解析：`repeat(3, 1fr)` 是三個等寬的欄。

**3. 在 `@media (max-width: 700px)` 裡寫 `.cards { grid-template-columns: 1fr; }` 是為什麼？**
- [x] 手機上把三欄改成單欄
- [ ] 讓卡片變大張
- [ ] 把卡片隱藏起來

> 解析：窄螢幕上三欄太擠，所以改成單欄（`1fr`）讓卡片一張一張往下排。
:::

## 10-4 響應式、檢查與完成

最後一步是**檢查**。在電腦上做完，也要確認手機、平板、大螢幕都沒問題。

**檢查清單**：

| 檢查項目 | 怎麼檢查 |
| --- | --- |
| 手機版 | 按 `F12` → 手機模式 → 選 iPhone、Pixel 等機型，捲動看一遍 |
| 有沒有水平捲軸 | 拉窄視窗，看下方有沒有出現橫向捲軸（不該有） |
| 圖片 | 有沒有破圖、有沒有變形、是否超出容器 |
| 連結 | 每個導覽連結都能跳到對應的 `id`；外部連結寫完整網址 |
| 標題階層 | 有沒有跳級？`<h1>` 只有一個嗎？ |
| `alt` | 每張圖片都有 `alt`（裝飾圖片用 `alt=""`） |
| 對比 | 文字與背景的顏色對比夠不夠（深色字配淺色底、淺色字配深色底） |
| 鍵盤 | 按 `Tab` 能不能依序停在每個連結、按鈕上 |
| HTML 驗證 | 用 W3C validator 檢查，應該沒有錯誤 |

**修飾與加分（有時間再做）**：

- 在你的 CSS 裡加 `html { scroll-behavior: smooth; }`，讓 `#works` 的錨點跳轉會「滑順地捲過去」。
- 用 `:focus-visible` 做鍵盤焦點樣式：`a:focus-visible { outline: 3px solid #f2c14e; outline-offset: 2px; }`。
- 在頁尾的著作權符號用 `&copy;`（HTML 實體），不要直接打「©」。

**用瀏覽器的開發者工具看懂網頁**：

1. `F12` → Elements：看 HTML 結構，滑鼠移上去會看到盒子模型圖。
2. `F12` → Console：如果畫面壞了，先看這裡有沒有紅字錯誤。
3. 在 Elements 裡點兩下可以**即時改文字**，用來測試某個文案長了好不好看；但這只是暫時的，真正的修改要回編輯器改原始檔。

**接下來呢？** 你已經完成了第一個網站。想讓它「上線」給別人看，需要一個告訴大家網址的地方：可以在 GitHub Pages 或 Cloudflare Pages 免費放一個靜態網站（把 `my-website` 資料夾的檔案上傳上去），這部分屬於「部署與上線」那份教材。想看更多 HTML 與 CSS，可以到 MDN Web Docs 查詢（搜尋「MDN 元素 說明」）。想讓網頁「動起來」——按鈕會展開、表單會檢查——接著可以讀《JavaScript 入門》。

:::tip[💡 小技巧]
把整個 `my-website` 資料夾壓縮成一個 zip 檔，另存一份在雲端，這就是你的第一個「作品備份」。之後每改完一個版本就備份一次，需要時可以隨時退回去——這是你最早學到的「版本控制」。
:::

:::warning[⚠️ 常見錯誤]
專案「做完」不是「寫完最後一行」，而是「**在別人的裝置上也能正常打開**」。上傳或傳檔案給別人之前，先做三件事：在手機模式看一遍、把資料夾改個名字再打開確認路徑沒問題、把整個資料夾一起分享（不能只傳 `index.html`，CSS 和圖片都要）。
:::

:::example[📝 例題 1：手機上卡片變一欄了，但字太長？]
**題目**：小美的網頁在手機上，卡片是單欄，但文字一行太長、讀起來很累。她可以在 `@media` 裡加什麼？

**步驟**：

1. 行長太長是因為沒有寬度限制。
2. 可以在手機的 media query 裡加 `main { padding: 0 16px; }` 或給 `p { max-width: 36em; }`。
3. 也可以在桌機版就給 `main` 設 `max-width: 960px`（她已經有了）。

**解答**：在 media query 裡限制段落行長（例如 `p { max-width: 36em; }`），或把 `main` 的左右 padding 設定好。
:::

:::example[📝 例題 2：這份檢查清單哪裡沒過？]
**題目**：小華交出來的網頁：導覽列的連結點下去沒反應；圖片有 `alt="圖片"`；按下 `Tab` 什麼都停不下來。請指出兩個應該修的問題。

**步驟**：

1. 導覽連結可能沒寫 `href="#works"`，或 `id` 拼錯 → 檢查兩者是否一致。
2. `alt="圖片"` 沒有說明圖片內容 → 改成具體的描述或 `alt=""`。
3. `Tab` 停不下來 → 可能把連結寫成 `<div>` 而不是 `<a>`，或把連結的顏色和背景設成一樣。

**解答**：修好導覽的 `href` 與 `id`；把 `alt` 改成有意義的描述；確認可點的元素是 `<a>` 或 `<button>`。
:::

:::quiz[🧠 小測 10-4]
**1. 檢查手機版最方便的辦法是什麼？**
- [x] 按 `F12` 打開開發者工具，切換手機模式
- [ ] 把電腦重新開機
- [ ] 把視窗縮到最小

> 解析：開發者工具提供多種手機機型的模擬，可以即時看到 media query 的效果。

**2. 下列哪一個是「該修」的問題？**
- [x] 手機上出現水平捲軸
- [ ] 頁面用深色背景
- [ ] 卡片有圓角

> 解析：出現水平捲軸代表有元素超出畫面，是版面錯誤；深色背景與圓角只是設計選擇。

**3. 如果想讓頁尾的著作權符號正確顯示，應該用哪一種寫法？**
- [x] `&copy;`
- [ ] `©` 直接在 HTML 裡打
- [ ] `(c)`

> 解析：`&copy;` 是 HTML 實體字元參照，瀏覽器會顯示出 ©，四語系與各種編碼都好讀。
:::

:::try[🧪 試試看]
照著 10-2 與 10-3 把作品集做出來（可以改成你自己的內容：名字、自我介紹、三個作品）。做到能打開看到深色頁首、首屏圖文並排、三欄卡片之後，按 `F12` 切到手機模式，用兩種不同的手機尺寸各測一次。
:::

:::challenge[🔥 挑戰題]
把作品集升級成一個**小型多頁網站**：新增 `about.html` 和 `projects.html`，三個檔案都用同一份 `style.css`。導覽列改成連到真正的頁面（而不是 `#錨點`）。最後把資料夾壓縮成 `my-website.zip`，拿給一位朋友，請他在自己的電腦上解開並打開 `index.html`，看看能不能正常顯示——如果他那邊圖片或樣式不見了，就是路徑寫錯了。
:::

:::key[🔑 名詞卡]
**線框圖**：用線條畫出頁面區塊位置的草圖。**斷點**：版面切換的寬度，例如 700px。**`:hover`**：滑鼠移上去時的樣式。**專案資料夾**：放著 HTML、CSS 與圖片的資料夾，分享時要整個帶走。**響應式檢查**：用開發者工具的手機模式確認版面。**HTML 驗證器**：檢查 HTML 結構的工具。**`scroll-behavior: smooth`**：讓錨點跳轉是平滑捲動。**`:focus-visible`**：鍵盤焦點時才顯示的樣式。
:::

:::exam[🏆 大測：第 10 章]
**1. 做一個網頁專案，第一步應該做什麼？**
- [x] 列內容清單、畫線框圖
- [ ] 先寫 CSS
- [ ] 先上線

> 解析：先確定內容與版面，再寫 HTML 與 CSS 才不會一直重做。

**2. 這份作品集的 `<head>` 裡，四行關鍵分別是什麼？**
- [x] `charset`、`viewport`、`title`、`link rel="stylesheet"`
- [ ] `<h1>`、`<h2>`、`<p>`、`<img>`
- [ ] `<header>`、`<nav>`、`<main>`、`<footer>`

> 解析：這四行在 `<head>`：編碼、視窗設定、網頁標題、CSS 連結；後兩者一個是 HTML 內容、一個是 body 的結構。

**3. 作品集頁首的「網站名稱在左、導覽在右」是用哪一個做法？**
- [x] `.site-header { display: flex; justify-content: space-between; }`
- [ ] `.site-header { display: block; }`
- [ ] `.site-header { position: fixed; }`

> 解析：Flexbox 的 `justify-content: space-between` 把兩個子元素推到左右兩端。

**4. `.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }` 是什麼版面？**
- [x] 三欄等寬、間距 20px 的卡片牆
- [ ] 三列等高的清單
- [ ] 只有一張卡片

> 解析：`repeat(3, 1fr)` 是三個等寬欄，`gap: 20px` 是欄與欄的間距。

**5. 在手機的 media query 裡，`.hero` 用哪一組樣式可以把「圖文並排」變成「上下排列」？**
- [x] `flex-direction: column;`
- [ ] `flex-direction: row;`
- [ ] `display: none;`

> 解析：`flex-direction: column` 讓 Flexbox 的項目從橫排變直排；`display: none` 是把內容藏起來。

**6. 為什麼在 CSS 最上面要寫 `* { box-sizing: border-box; }`？**
- [x] 讓設定的寬高包含 padding 與 border，大小比較好算
- [ ] 讓所有文字變粗
- [ ] 把所有元素隱藏起來

> 解析：`border-box` 讓寬度包含內距與邊框，`width` 設多少就是多少。

**7. 檢查響應式版面最方便的工具是什麼？**
- [x] 瀏覽器開發者工具（`F12`）的手機模式
- [ ] Word 的頁面設定
- [ ] 計算機

> 解析：開發者工具可以模擬多種手機尺寸，即時看到 media query 的效果。

**8. 下列哪一項**不是**完成作品集前該做的檢查？**
- [x] 把圖片全部刪掉
- [ ] 檢查手機版有沒有水平捲軸
- [ ] 確認每個導覽連結都跳到正確的 `id`

> 解析：刪掉圖片會讓作品集少內容；檢查捲軸、連結與圖片都是必要的確認。

**9. 想讓頁內錨點的跳轉是平滑捲動，可以加哪一行 CSS？**
- [x] `html { scroll-behavior: smooth; }`
- [ ] `html { overflow: hidden; }`
- [ ] `html { font-size: 0; }`

> 解析：`scroll-behavior: smooth` 讓錨點跳轉以平滑捲動的方式進行。

**10. 要讓作品集可以在別人的電腦上正常顯示，分享時應該怎麼做？**
- [x] 把整個專案資料夾（HTML、CSS、圖片）一起壓縮給對方
- [ ] 只傳 `index.html`
- [ ] 只傳 CSS 檔

> 解析：網頁需要 HTML、CSS 與圖片，缺一個就會破圖或沒樣式；整個資料夾一起分享才完整。
:::
