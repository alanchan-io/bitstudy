# 位元書房 BitStudy — MVP

> 開放的電腦知識電子書庫：12 個方向、4 個等級（L1 入門 → L4 專業）、4 種語言（繁中／簡中／英文／日文）。
> 內容 CC BY-SA 4.0・程式碼 MIT。

目前這個資料夾是 **MVP（第一版）**：一個 Astro 靜態網站 + 第一本書《Python 入門》的 6 章四語內容。

> 預覽圖：`docs/preview-home-desktop.png`、`docs/preview-home-mobile.png`、`docs/preview-chapter-quiz.png`

---

## 快速開始

需要 Node.js 18 以上（本次用 Node 22 建置）。

```bash
npm install
npm run dev        # 本機開發： http://localhost:4321
npm run build      # 產出靜態網站到 dist/
npm run preview    # 預覽 build 結果
```

建置成功會產出 `dist/`（約 93 頁）。

---

## 目錄結構

```
bitstudy/
├─ content/books/python-intro/     # 教材原文
│  ├─ zh-hant/  book.md + 01…06 .md
│  ├─ zh-hans/  …
│  ├─ en/       …
│  └─ ja/       …
├─ public/
│  ├─ favicon.svg
│  └─ covers/python-intro.svg       # 書封
├─ src/
│  ├─ pages/[lang]/…                # 4 語系路由
│  │  ├─ index.astro                # 首頁
│  │  ├─ tracks/[track].astro       # 方向頁
│  │  ├─ books/[book]/index.astro   # 書本頁
│  │  ├─ books/[book]/[chapter].astro # 閱讀頁
│  │  ├─ paths/index.astro          # 學習路徑
│  │  ├─ library.astro              # 我的收藏（本機）
│  │  └─ about.astro
│  ├─ components/  Header / Footer / LevelBadge
│  ├─ layouts/BaseLayout.astro      # head、hreflang、全站 script
│  ├─ data/tracks.ts, paths.ts      # 12 方向、7 路徑（四語）
│  ├─ i18n/ui.ts                    # 介面字串（四語）
│  ├─ plugins/remark-callouts.mjs   # :::tip / :::quiz … 外掛
│  ├─ lib/content.ts                # 內容查詢工具
│  └─ styles/global.css             # 設計系統
├─ astro.config.mjs
├─ wrangler.jsonc                   # Cloudflare Workers 靜態資源設定
└─ package.json
```

---

## 內容怎麼寫

所有內容都在 `content/books/<書>/<語言>/`。語系資料夾：`zh-hant`、`zh-hans`、`en`、`ja`。

### 一本書：`book.md`

```yaml
---
kind: book
title: Python 入門
subtitle: 從第一行程式到 CPython 內部
summary: 一段簡介…
track: programming      # 必須對應 src/data/tracks.ts 的 id
level: 1                # 這本書的起點等級（1–4）
order: 1                # 書的排序
minutes: 124
tags: [Python, 程式設計, L1–L4]
cover: /covers/python-intro.svg
prereq: []
status: published
translation: source     # source | translated | outdated
---
```

### 章節：`NN-slug.md`

```yaml
---
title: 安裝 Python 與第一行程式
order: 1
level: 1        # 1–4
minutes: 12
summary: 一句話說明
---
```

檔名決定網址：`content/books/python-intro/zh-hant/01-first-program.md`
→ `/zh-hant/books/python-intro/01-first-program/`

### 內容元件（Markdown `:::` 語法）

| 寫法 | 變成什麼 |
| --- | --- |
| `:::note[📌 本節重點]` | 重點框 |
| `:::tip[💡 小技巧]` | 小技巧 |
| `:::warning[⚠️ 常見錯誤]` | 常見錯誤 |
| `:::danger[…]` / `:::info[…]` | 嚴重警告 / 補充 |
| `:::try[🧪 試試看]` | 動手練習 |
| `:::challenge[🔥 挑戰題]` | 進階難題 |
| `:::key[🔑 名詞卡]` | 名詞解釋 |
| `:::example[📝 例題 1：…]` | 例題（題目 → 步驟 → 解答） |
| `:::quiz[🧠 小測 1-1]` | 節末小測（互動） |
| `:::exam[🏆 大測：第 1 章]` | 章末大測（互動） |

寫法：

```markdown
:::quiz[🧠 小測 1-1]
**1. 問題文字？**
- [ ] 錯誤選項
- [x] 正確選項
- [ ] 錯誤選項
:::
```

`- [x]` 標記的選項是正確答案；網站會把勾選框變成可點的互動測驗（按「對答案」會顯示分數、標示對錯）。

---

## 設計

- 配色：紙白 `#f3f4ef`、墨色 `#16212a`、翡翠綠 `#0c6b5d`、螢光黃 `#f2c14e`；深色模式有獨立色票。
- 字體：標題與內文用襯線字（`--font-serif`）、介面用無襯線（`--font-sans`）、程式碼用等寬（`--font-mono`），皆走系統字體堆疊（免外部字體請求）。
- 招牌視覺：首頁的 **12 本直立書脊（書架）**，每本書脊＝一個方向。
- 響應式：流體字級（`clamp()`）、自動欄數；`< 900px` 閱讀頁隱藏側欄並出現可展開目錄。

---

## 目前 MVP 有什麼

- 4 語系首頁、方向頁（12 方向皆有）、書本頁、章節閱讀頁、學習路徑頁、我的收藏頁、關於頁。
- 《Python 入門》6 章 × 4 語（共 24 篇）：L1 2 章、L2 1 章、L3 1 章、L4 2 章。
- 每章：例題、小技巧、常見錯誤、試試看、挑戰題、名詞卡、互動小測、大測。
- 深色模式、語言切換（記住選擇）、閱讀進度條、閱讀進度紀錄、讚／收藏（存 localStorage）。
- 響應式手機／平板／電腦版面。
- SEO 基礎：`hreflang`、canonical、meta。

### MVP 還沒有（下一階段）

可選登入 + Cloudflare D1、站長後台 + 直接編輯書、GitHub PR 修改建議、Issue 回報、Durable Objects（在線人數／即時按讚）、Pagefind 搜尋、推薦系統、Cloudflare 部署設定、其餘 6 章與其他方向的書。詳見 `../電腦知識教材網站_規劃方案.md` 第 10 節。

---

## 部署（Cloudflare）

MVP 是純靜態輸出，兩種方式：

**A. Cloudflare Pages（最簡單）**
1. 把整個 `bitstudy/` 推到 GitHub。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → 連 GitHub repo。
3. Build command：`npm run build`；Output directory：`dist`。
4. 部署完成即有網址（例如 `bitstudy.pages.dev`）。

**B. Cloudflare Workers（Static Assets）**
```bash
npm run build
npx wrangler deploy        # 讀取 wrangler.jsonc 的 assets.directory = ./dist
```
（之後接 D1 / Durable Objects / API 時也是這個 Worker 專案延伸。）

上線前記得改 `astro.config.mjs` 的 `site`（目前是 `https://bitstudy.example` 佔位）與 `src/config.ts` 的 `SITE.github`。

---

## 版權

- 內容：CC BY-SA 4.0
- 程式碼：MIT
