# AGENTS.md — 給任何 AI 接手者的說明

> 這份文件是為了讓**任何 AI**（不只原來的 Claude）接手「位元書房 BitStudy」時，能立即知道：這是什麼、怎麼跑、怎麼改、有什麼規則。
> 請先讀完本檔，再讀 `docs/planning.md`（完整規劃）與 `docs/learning-map.md`（學習地圖）。

---

## 1. 這是什麼

**位元書房（BitStudy）**：開放的電腦知識電子書庫。
- 12 個方向（Track）、4 個等級（L1 入門 → L4 專業）、4 種語言（繁中 `zh-hant`／簡中 `zh-hans`／English `en`／日本語 `ja`）。
- 第一本書《Python 入門》MVP 收錄 6 章（L1→L4）× 4 語。
- 免登入可看全部內容；讚／收藏／進度存 localStorage。**後端（D1 登入、admin 後台、GitHub PR 修改建議、即時人數）尚未實作**。
- 授權：內容 CC BY-SA 4.0、程式 MIT。

- GitHub repo：<https://github.com/alanchan20121201-prog/bitstudy>（`main`）
- 暫存部署網址：<https://bitstudy.cooked-guarantee.workers.dev>（Cloudflare Workers Static Assets）
- 擁有者：Alan（GitHub `alanchan20121201-prog`），以**繁體中文**溝通；偏好先做 MVP、分段交付；**不想自己打字執行指令**，希望 AI 直接改、直接上傳。

---

## 2. 快速指令（Node 22）

```bash
npm install          # 第一次
npm run dev          # 開發 http://localhost:4321
npm run build        # 產出 dist/（目前 93 頁）
npm run preview
npx astro build      # 同上
```

改完東西**一定要 build 通過**才算完成。`node_modules`、`dist`、`.astro` 不要 commit（已在 `.gitignore`）。

---

## 3. 專案結構

```
bitstudy/
├─ AGENTS.md / CLAUDE.md       ← 本文件（任何 AI 先讀）
├─ content/books/<book>/<locale>/   ← 教材原文
│     ├─ book.md               （kind: book，書的 metadata）
│     └─ NN-slug.md            （章節；檔名即 slug → 網址）
│     例：content/books/python-intro/zh-hant/01-first-program.md
│         → /zh-hant/books/python-intro/01-first-program/
├─ public/                     favicon.svg、covers/*.svg（書封）
├─ src/
│  ├─ pages/index.astro        根路徑：依瀏覽器語言轉向 /zh-hant/ 等
│  ├─ pages/[lang]/…           四語系頁面（見下）
│  ├─ pages/[lang]/index.astro          首頁
│  ├─ pages/[lang]/tracks/[track].astro  方向頁（12 個）
│  ├─ pages/[lang]/books/[book]/index.astro  書本頁
│  ├─ pages/[lang]/books/[book]/[chapter].astro  閱讀頁
│  ├─ pages/[lang]/paths/index.astro     學習路徑
│  ├─ pages/[lang]/library.astro         我的收藏（localStorage）
│  ├─ pages/[lang]/about.astro
│  ├─ components/  Header.astro / Footer.astro / LevelBadge.astro
│  ├─ layouts/BaseLayout.astro   head、hreflang、全站 <script>
│  ├─ data/tracks.ts            12 方向（四語名稱／描述、hue、icon）
│  ├─ data/paths.ts             7 條學習路徑（四語）
│  ├─ i18n/ui.ts                介面字串（四語）＋ LOCALES、LEVEL_NAMES…
│  ├─ plugins/remark-callouts.mjs  :::tip / :::quiz 等外掛
│  ├─ lib/content.ts            內容查詢工具（splitId、getChapterEntries…）
│  └─ styles/global.css         設計系統（tokens、版面、callout、響應式）
├─ docs/
│  ├─ planning.md               規劃方案 v3.1（第 10 節：可選登入/後台/多帳號/內容深度/MVP）
│  ├─ learning-map.md           學習地圖（12 方向書單、7 路徑）
│  ├─ preview-home-desktop.png  預覽截圖（另有 mobile、chapter-quiz）
│  └─ preview-chapter-quiz.png
├─ astro.config.mjs             remarkPlugins 設定、site
├─ wrangler.jsonc               Cloudflare Workers assets → ./dist
└─ package.json
```

### 內容如何被組裝

- `astro.config.mjs` 註冊 `remark-gfm`、`remark-directive`、本專案的 `remark-callouts`。
- content collection 在 `src/content.config.ts`（`glob` loader，base `./content/books`）。
- 檔案 id 格式：`<book>/<locale>/<file>`（`file === 'book'` 是書、其他是章）。工具在 `src/lib/content.ts`。
- 章節排序靠 frontmatter 的 `order`；書的排序靠 `book.md` 的 `order`。
- 頁面的 `getStaticPaths` 都直接枚舉內容檔案；**新增內容不用改路由**。
- 書本頁、導覽列等會用 `splitId` 從 id 解出 book / locale。

---

## 4. 內容規則（寫作規範，必須遵守）

### 4.1 多語系同步
- 每個新章節、新書、新 UI 字串，**4 個語系都要有**：`zh-hant`（原文）、`zh-hans`、`en`、`ja`。
- 語系資料夾名用小寫：`zh-hant`、`zh-hans`、`en`、`ja`。
- 翻譯寫法：繁中為原文，简中＝简体，英文、日文自然語句（不是逐字）。
- UI 字串集中在 `src/i18n/ui.ts`；方向／路徑名稱在 `src/data/tracks.ts`、`src/data/paths.ts`。

### 4.2 Frontmatter

**book.md**
```yaml
---
kind: book
title: Python 入門
subtitle: 從第一行程式到 CPython 內部
summary: 一句話簡介
track: programming      # 必對應 src/data/tracks.ts 的 id
level: 1                # 起點等級 1–4
order: 1
minutes: 124
tags: [Python, 程式設計, L1–L4]
cover: /covers/python-intro.svg
prereq: []
status: published
translation: source     # source | translated | outdated
---
```

**章節 `NN-slug.md`**
```yaml
---
title: 安裝 Python 與第一行程式
order: 1
level: 1       # 1–4
minutes: 12
summary: 一句話說明
---
```

⚠️ **YAML 陷阱**：字串值中若有 `:`（冒號＋空格），整段要用單引號包起來，例如
`summary: 'Install Python: your first program.'`，否則 build 會 `bad indentation of a mapping entry`。
全形冒號「：」不受影響。標題和 summary 一律建議加單引號。

### 4.3 提示框（`:::` 語法；由 `remark-callouts.mjs` 轉成 `<aside class="callout callout--xxx">`）

| kind | 用途 |
| --- | --- |
| `note` | 📌 本節重點 |
| `tip` | 💡 小技巧（每章至少 1 個） |
| `warning` | ⚠️ 常見錯誤 |
| `danger` / `info` | 警告 / 補充 |
| `try` | 🧪 試試看 |
| `challenge` | 🔥 挑戰題 |
| `key` | 🔑 名詞卡 |
| `example` | 📝 例題（題目 → 步驟 → 解答；每節至少 2 個） |
| `quiz` | 🧠 小測（**每個 `##` 節最後一定要有一個**） |
| `exam` | 🏆 大測（**每章最後一定要有一個**） |

寫法：
```markdown
:::tip[💡 小技巧]
這段文字…
:::

:::quiz[🧠 小測 1-1]
**1. 問題？**
- [ ] 錯的選項
- [x] 正確選項
- [ ] 錯的選項
:::
```

- `quiz` / `exam` 的選項是 GFM task list；**`- [x]` 是正確答案**，網站前端會把勾選框變成可點擊、按「對答案」後標示對錯與分數（`BaseLayout.astro` 的全站 script）。
- 每個 `##` 標題 = 一「節」。請讓每節結尾都有一個 `quiz`。
- 章末用 `:::exam[🏆 大測：第 N 章]`。
- 不要在 code fence 內寫 `:::`。`:::` 開頭的那一行不能有縮排。

### 4.4 內容標準（使用者要求）
- 難度光譜要**極端**：L1 極簡（例：`print("Hello, world!")` 一步一步）、L4 極難（asyncio 事件迴圈、CPython 內部）。
- 「不只入門」：每本書或每方向要有 L1→L4；每章標 `level`，書卡會顯示等級範圍（例 L1–L4）。
- 每節：重點摘要 → 內文＋圖表 → 📝例題（逐步解題）→ 🧪試試看 → 💡小技巧 → 🔑名詞卡 → 🧠小測 → 延伸閱讀；**每節至少 2 個例題**。
- 每章（大部份）末尾：🏆 大測 10–15 題（MVP 章節目前 6–7 題，擴充時可加長）。
- 每本書要有 **🧰 工具推薦**（工具名、用途、免費/付費、怎麼選，例：IDLE、Thonny、VS Code、Google Colab、PyCharm）。
- 完整版目標：一本書約 **250–300 頁、12 章**（完整章節藍圖見 `docs/planning.md` §10.5）。MVP 6 章是精簡版；擴充章節時保留既有 `order`/slug 規則。
- 使用者說「不要缺任何東西，可以詳細一些」：內容要完整、循序、有常見錯誤與考試常見題型。
- 四語內容要同步（zh-hant 為原文，其餘三個語系是完整翻譯，不是 placeholder）。

### 4.5 目前的內容
- 《Python 入門》`python-intro`，6 章 × 4 語（24 章節檔 + 4 book.md）：
  `01-first-program`(L1)、`02-variables`(L1)、`03-branches`(L2)、`04-oop`(L3)、`05-asyncio`(L4)、`06-cpython`(L4)。
- 規劃中還有 6 章（見 `docs/planning.md` §10.5）與其他 11 個方向的書（`docs/learning-map.md`）。

---

## 5. 前端行為（改 UI 時要知道）

- 設計 tokens 在 `src/styles/global.css` 的 `:root` 與 `[data-theme='dark']`：
  紙白 `#f3f4ef`、墨色 `#16212a`、翡翠綠 `#0c6b5d`、螢光黃 `#f2c14e`；四級色 `--lv1…--lv4`。
- 首頁書架：12 本直立書脊（`writing-mode: vertical-rl`，顏色用 `hsl(var(--hue) …)` 來自 `tracks.ts` 的 `hue`）。
- 響應式：`clamp()`、`@media (max-width: 900px)` 等；`<900px` 閱讀頁側欄隱藏、出現 `.mobile-toc`。
- `BaseLayout.astro` 的 `<script>` 是全站 client script，做：
  1. 深色模式（localStorage `bitstudy:theme`）
  2. 語言記憶（`bitstudy:lang`）
  3. 小測／大測互動（選擇 → 對答案 → 分數）
  4. 讚（`bitstudy:likes`）、收藏（`bitstudy:favorites`）— 只存本機
  5. 閱讀進度條 + 紀錄（`bitstudy:progress`，章節頁有 `<script id="bs-progress" type="application/json">`）
- 章節頁「建議修改／這頁有問題」目前連到 `SITE.github` 的 edit / issues URL（`src/config.ts` 的 `SITE.github`，現為 alanchan20121201-prog/bitstudy）——正式 PR／Issue 流程未做。
- UI 字串：`src/i18n/ui.ts` 的 `ui[locale]`（型別 `UiStrings` 由 zh-hant 推導，新增 key 要四語都補）。
- 頁面 `altLinks`（語言切換）：每個頁面自己傳 `LOCALES.map(l => ({lang, href}))`。

---

## 6. 部署 / Git / 秘密

- **GitHub**：repo `alanchan20121201-prog/bitstudy`（public、`main`）。
  - Token 存於（勿 commit）：`../.secrets/github_token`（即 `outputs/.secrets/github_token`，相對 repo 資料夾的上層）。
  - push 範例：
    ```bash
    TOKEN=$(cat ../.secrets/github_token)
    git push "https://x-access-token:${TOKEN}@github.com/alanchan20121201-prog/bitstudy.git" main
    ```
    （或 remote 已設定；不要 token 寫進 repo 檔案。）
  - commit 後不需要使用者手動做任何事。
- **Cloudflare**：`wrangler.jsonc`：`name: bitstudy`、`assets.directory: ./dist`。
  - 使用者帳號：`npx wrangler login`（使用者本機已登入過）→ `npx wrangler deploy`。
  - 沙箱內若沒有 Cloudflare 憑證：`npx wrangler deploy --temporary` 可免登入部署到暫存帳號（60 分鐘內要打開 claim URL 認領）。目前網站就是這樣部署、已經認領：<https://bitstudy.cooked-guarantee.workers.dev>。
  - 之後接 D1 / Durable Objects 時修改同一個 Worker（見規劃 §10）。
- **網域**：未定。

---

## 7. 目前狀態與下一步

**已完成（MVP）**
- 4 語系首頁、12 方向頁、書本頁、閱讀頁、學習路徑、我的收藏、關於。
- 《Python 入門》6 章 × 4 語；例題／小測／大測／小技巧／工具推薦；互動測驗；深色模式；響應式。
- `astro build` 93 頁通過；GitHub 已 push；Cloudflare 暫存站已上線。

**下一步（優先順序，詳見 `docs/planning.md` §10.7）**
1. Cloudflare D1 + 可選登入（Email OTP；不登入可看全部）。
2. 站長 admin 後台（數據儀表板、註冊數、提案審核 diff、使用者、**直接線上編輯書** → GitHub commit）。
3. GitHub PR 建議修改流程 + Issue 回報。
4. Durable Objects 即時在線人數 / 即時按讚。
5. Pagefind 搜尋、推薦系統。
6. 內容：補完《Python 入門》12 章完整版；再寫下一本書（方向見 `docs/learning-map.md`）。

**做這些時要記得**
- 規劃文件要更新（`docs/planning.md` 增段落／版本）。
- 使用者的偏好：先做 MVP、分段交付；不要叫他打指令——你直接幫他做並上傳。

---

## 8. 已知坑

- YAML：含 `: ` 的字符串一定加單引號（見 §4.2）。
- 新增章節若只放部分語系，該語系的書本頁只會列到已存在的章節；其他語系 404。**四語要一起加**。
- `content/books/<book>/<locale>/book.md` 不存在 → 該語系的 `/books/<book>/` 與其章節都不會產出（`getBookEntry` 找不到會 throw）。
- `npm run build` 時 Astro 會先 sync content；frontmatter 出錯的訊息會指到檔案行號。
- 沒有後端：所有讚／收藏／進度只在當前瀏覽器有效（localStorage）。
- Node 需 18+（本次 Node 22）。Windows 上 emoji 正常；headless 截圖環境可能顯示 □（字型問題，非 bug）。
- 截圖驗證可用 playwright（沙箱可用；`docs/` 有預覽圖）。
