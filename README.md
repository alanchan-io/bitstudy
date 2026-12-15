# 位元書房 BitStudy

> 開放的電腦知識電子書庫：12 個方向、4 個等級（L1 入門 → L4 專業）、4 種語言（繁中／簡中／英文／日文）。
> 內容 CC BY-SA 4.0・程式碼 MIT。

目前是 **v3.2 內容版**：Astro 靜態網站 + 《Python 入門》12 章完整版（四語）+ 《Python 進階》8 章（四語）＋ Cloudflare Worker 的可選登入（Email OTP）與 D1 同步。線上測試站：<https://bitstudy.friendly-stretch-f9e.workers.dev>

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

建置成功會產出 `dist/`（約 157 頁）。

```bash
python3 scripts/validate-content.py        # 內容結構檢查
python3 scripts/validate-translations.py   # 譯文與原文結構一致
npx wrangler d1 execute bitstudy-db --local --file=migrations/0001_init.sql  # 本機 D1 建表
npx wrangler dev                           # Worker＋D1＋靜態網站（http://localhost:8787）
```

---

## 目錄結構

```
bitstudy/
├─ content/books/
│  ├─ python-intro/                 # 《Python 入門》12 章
│  │  ├─ zh-hant/  book.md + 01…12 .md
│  │  ├─ zh-hans/  …
│  │  ├─ en/       …
│  │  └─ ja/       …
│  └─ python-advanced/              # 《Python 進階》8 章
│     ├─ zh-hant/  book.md + 01…08 .md
│     └─ …（zh-hans / en / ja）
├─ public/
│  ├─ favicon.svg
│  ├─ _redirects                    # 舊章節網址 301
│  └─ covers/python-intro.svg, python-advanced.svg
├─ worker/index.js                  # Cloudflare Worker：/api/*（可選登入＋同步）
├─ migrations/0001_init.sql         # D1 schema
├─ scripts/validate-content.py, validate-translations.py
├─ src/
│  ├─ pages/[lang]/…                # 4 語系路由
│  │  ├─ index.astro                # 首頁
│  │  ├─ tracks/[track].astro       # 方向頁
│  │  ├─ books/[book]/index.astro   # 書本頁
│  │  ├─ books/[book]/[chapter].astro # 閱讀頁
│  │  ├─ paths/index.astro          # 學習路徑
│  │  ├─ library.astro              # 我的收藏（本機）
│  │  ├─ account.astro              # 我的帳號（可選登入）
│  │  └─ about.astro
│  ├─ components/  Header / Footer / LevelBadge
│  ├─ layouts/BaseLayout.astro      # head、hreflang、全站 script
│  ├─ data/tracks.ts, paths.ts      # 12 方向、7 路徑（四語）
│  ├─ i18n/ui.ts                    # 介面字串（四語）
│  ├─ plugins/remark-callouts.mjs   # :::tip / :::quiz … 外掛
│  ├─ lib/content.ts                # 內容查詢工具
│  └─ styles/global.css             # 設計系統
├─ docs/planning.md, learning-map.md, optional-login.md
├─ astro.config.mjs
├─ wrangler.jsonc                   # Workers：main + assets + D1 binding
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

## 目前有什麼

- 4 語系首頁（含「所有書本」）、方向頁（12 方向皆有）、書本頁、章節閱讀頁、學習路徑頁、我的收藏頁、帳號頁、關於頁。
- 《Python 入門》12 章 × 4 語（48 篇）：L1 3 章、L2 4 章、L3 2 章、L4 3 章。
- 《Python 進階》8 章 × 4 語（32 篇）：L2 3 章、L3 2 章、L4 3 章。
- 每章：例題（每節至少 2 個）、小技巧、常見錯誤、試試看、挑戰題、名詞卡、互動小測、大測（12 題）。
- 深色模式、語言切換（記住選擇）、閱讀進度條、閱讀進度紀錄、讚／收藏（存 localStorage）。
- **可選登入**（Email 6 位數驗證碼）＋ Cloudflare D1 同步：讚、收藏、閱讀進度可跨裝置；不登入仍可看全部內容。
- 響應式手機／平板／電腦版面；SEO 基礎：`hreflang`、canonical、meta。

### 還沒有（下一階段）

站長 admin 後台 + 直接編輯書、GitHub PR 修改建議、Issue 回報、Durable Objects（在線人數／即時按讚）、Pagefind 搜尋、推薦系統、Turnstile／OAuth、Resend 寄信設定、《Python 進階》擴充到 12 章、其他方向的書。詳見 `docs/planning.md` 第 10–11 節與 `docs/optional-login.md`。

---

## 部署（Cloudflare Workers + D1）

```bash
npm run build
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0001_init.sql   # 第一次
npx wrangler deploy
```

- `wrangler.jsonc`：`main: worker/index.js`、`assets.directory: ./dist`、D1 binding `DB`、`vars.MAIL_FROM`；寄信需 `wrangler secret put RESEND_API_KEY`（未設定時登入功能停用）。
- 沒有 Cloudflare 登入時可用 `npx wrangler deploy --temporary`（temporary account，60 分鐘內以 claim URL 認領）。
- 可選登入的設定、API、環境變數詳見 `docs/optional-login.md`。
- 上線前記得改 `astro.config.mjs` 的 `site` 與 `src/config.ts` 的 `SITE.github`。

---

## 版權

- 內容：CC BY-SA 4.0
- 程式碼：MIT
