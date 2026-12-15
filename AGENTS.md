# AGENTS.md — 給任何 AI 接手者的說明

> 這份文件是為了讓**任何 AI**（不只原來的 Claude）接手「位元書房 BitStudy」時，能立即知道：這是什麼、怎麼跑、怎麼改、有什麼規則。
> 請先讀完本檔，再讀 `docs/planning.md`（完整規劃）與 `docs/learning-map.md`（學習地圖）。

---

## 1. 這是什麼

**位元書房（BitStudy）**：開放的電腦知識電子書庫。
- 12 個方向（Track）、4 個等級（L1 入門 → L4 專業）、4 種語言（繁中 `zh-hant`／簡中 `zh-hans`／English `en`／日本語 `ja`）。
- 第一本書《Python 入門》：12 章完整版（L1→L4）× 4 語。
- 第二本書《Python 進階》：8 章（L2→L4）× 4 語。
- 免登入可看全部內容；讚／收藏／進度存 localStorage。**可選登入（Email OTP）＋ Cloudflare D1 雲端同步已實作**（`worker/index.js`、`/[lang]/account/`）。尚未實作：admin 後台、GitHub PR 修改建議、Durable Objects 即時人數。
- 授權：內容 CC BY-SA 4.0、程式 MIT。

- GitHub repo：<https://github.com/alanchan20121201-prog/bitstudy>（`main`）
- 部署網址：<https://bitstudy.friendly-stretch-f9e.workers.dev>（Cloudflare Workers：Static Assets＋Worker API＋D1；2026-12-15 重新以 temporary account 部署，claim URL 60 分鐘內有效。舊站 <https://bitstudy.cooked-guarantee.workers.dev> 是上一版）
- 擁有者：Alan（GitHub `alanchan20121201-prog`），以**繁體中文**溝通；偏好先做 MVP、分段交付；**不想自己打字執行指令**，希望 AI 直接改、直接上傳。

---

## 2. 快速指令（Node 22）

```bash
npm install          # 第一次
npm run dev          # 開發 http://localhost:4321
npm run build        # 產出 dist/（目前 157 頁）
npm run preview
npx astro build      # 同上

python3 scripts/validate-content.py         # 內容結構檢查（frontmatter／節號／例題／小測／大測）
python3 scripts/validate-translations.py    # 四語譯文與 zh-hant 結構一致

npx wrangler d1 execute bitstudy-db --local --file=migrations/0001_init.sql   # 本機 D1 建表
npx wrangler dev     # Worker＋D1＋靜態網站（http://localhost:8787；未設 RESEND_API_KEY 時 /api/auth/request-code 回 503）
```

改完東西**一定要 build 通過**才算完成。`node_modules`、`dist`、`.astro`、`.wrangler`、`.dev.vars` 不要 commit（已在 `.gitignore`）。
⚠️ 新增／刪除內容檔案後如果 build 沒看到新頁面：Astro 的內容快取在 `node_modules/.astro/data-store.json`，刪掉 `node_modules/.astro` 與 `.astro` 再 build。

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
├─ public/                     favicon.svg、covers/*.svg（書封）、_redirects（舊網址 301）
├─ worker/index.js             Cloudflare Worker：/api/*（可選登入＋同步）；其他交給 env.ASSETS
├─ migrations/0001_init.sql    D1 schema（users / otp_codes / sessions / signup_events / user_data）
├─ scripts/validate-content.py       內容結構驗證
├─ scripts/validate-translations.py  譯文與 zh-hant 結構一致驗證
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
│  ├─ pages/[lang]/account.astro         我的帳號（可選登入／同步）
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
│  ├─ optional-login.md         可選登入（D1＋Email OTP）設定、API、前端行為
│  ├─ preview-home-desktop.png  預覽截圖（另有 mobile、chapter-quiz）
│  └─ preview-chapter-quiz.png
├─ astro.config.mjs             remarkPlugins 設定、site
├─ wrangler.jsonc               Cloudflare Workers：main=worker/index.js、assets→./dist、D1 binding `DB`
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
- 《Python 入門》`python-intro`，**12 章 × 4 語**（48 章節檔 + 4 book.md；合計 306 分鐘）：
  `01-first-program`(L1)、`02-variables`(L1)、`03-io`(L1)、`04-branches`(L2)、`05-loops`(L2)、`06-functions`(L2)、
  `07-data-structures`(L2)、`08-oop`(L3)、`09-iterators-generators`(L3)、`10-asyncio`(L4)、`11-cpython`(L4)、`12-interpreter`(L4)。
  舊 slug（03-branches→04-branches、04-oop→08-oop、05-asyncio→10-asyncio、06-cpython→11-cpython）已由 `public/_redirects` 301。
- 《Python 進階》`python-advanced`，**8 章 × 4 語**（32 章節檔 + 4 book.md；L2–L4）：
  `01-modules-packages`(L2)、`02-exceptions-debugging`(L2)、`03-files-data`(L2)、`04-typing-dataclasses`(L3)、
  `05-testing`(L3)、`06-concurrency`(L4)、`07-performance`(L4)、`08-cli-project`(L4)。
- 其他 11 個方向的書尚未寫（`docs/learning-map.md`）。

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
  6. 可選登入同步（`window.BitStudySync`）：登入後 `bitstudy:auth` 記住使用者；`GET/PUT /api/sync` 與 localStorage 合併（讚／收藏取聯集、進度取 ts 較新）；讚／收藏／進度變更後 800ms debounce 上傳
- 帳號頁 `/[lang]/account/`：Email → `POST /api/auth/request-code` → `POST /api/auth/verify`（HttpOnly cookie `bs_session`）→ 登入／登出／立即同步。**`AUTH_DEV_MODE` 已移除**：未設定 `RESEND_API_KEY` 時 request-code 回 503 `email_not_configured`，帳號頁顯示「登入功能尚未開放」。要啟用寄信：`wrangler secret put RESEND_API_KEY`（Resend）＋ `wrangler.jsonc` 的 `vars.MAIL_FROM`。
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
- **Cloudflare**：`wrangler.jsonc`：`name: bitstudy`、`main: worker/index.js`、`assets.directory: ./dist`（binding `ASSETS`）、`d1_databases`（binding `DB`，database `bitstudy-db`，id `18590fb2-57d2-43ff-8757-112f4e15c354`）、`vars.MAIL_FROM`（寄件者，要配合 `RESEND_API_KEY` secret）。
  - 使用者帳號：`npx wrangler login` → `npx wrangler deploy`。
  - 沙箱內若沒有 Cloudflare 憑證：`npx wrangler deploy --temporary` 可免登入部署到 temporary account（60 分鐘內要打開 claim URL 認領）。**temporary account 的 `apiToken`／account id 會存在 `~/.config/.wrangler/wrangler-temporary-account.toml`**，可拿來 `CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… npx wrangler d1 create bitstudy-db`、`d1 execute --remote` 等（實測可行）。部署後新 URL 可能先回 `error code: 1042` 一兩分鐘才生效。
  - 目前網站部署在 temporary account「Friendly Stretch」：<https://bitstudy.friendly-stretch-f9e.workers.dev>（claim URL 見 `~/.config/.wrangler/wrangler-temporary-account.toml` 的 `[claim]`）。
  - D1 schema：`migrations/0001_init.sql`；細節見 `docs/optional-login.md`。
- **網域**：未定。

---

## 7. 目前狀態與下一步

**已完成（2026-12-15 第二輪）**
- 4 語系首頁（新增「所有書本」區塊）、12 方向頁、書本頁、閱讀頁、學習路徑、我的收藏、關於、帳號頁。
- 《Python 入門》12 章 × 4 語 完整版；《Python 進階》8 章 × 4 語。
- 例題／小測／大測／小技巧／工具推薦；互動測驗；深色模式；響應式。
- 可選登入（Email OTP）＋ D1 同步：Worker API、D1 schema、帳號頁、localStorage 合併。
- `astro build` 157 頁通過；`scripts/validate-*.py` 通過；部署於 <https://bitstudy.friendly-stretch-f9e.workers.dev>。

**下一步（優先順序）**
1. 設定 Resend 寄信（`wrangler secret put RESEND_API_KEY`、`MAIL_FROM`）；設定 `AUTH_PEPPER`。
2. 站長 admin 後台（數據儀表板、註冊數、提案審核 diff、使用者、**直接線上編輯書** → GitHub commit）。
3. GitHub PR 建議修改流程 + Issue 回報。
4. Durable Objects 即時在線人數 / 即時按讚。
5. Pagefind 搜尋、推薦系統。
6. 內容：《Python 進階》補到 12 章；其他方向的書（`docs/learning-map.md`）。

**使用者第二輪回饋（2026-12-15 晚，詳見 docs/planning.md §11.5）**
- 已修（dd6cd5f）：小測預設顯示答案；字體（PMingLiU／宋體／mono 順序、`html[lang]` 分語系字型）；書脊 hover 被裁切；學習路徑可點（`paths.ts` 加 `track`／`book`）；移除 `AUTH_DEV_MODE`（未設 `RESEND_API_KEY` 時登入停用，回 503 `email_not_configured`）；加咗 view transition／scroll reveal／quiz transition。
- 未做：① 免登入的匿名 feedback（`POST /api/feedback` → D1 `feedback` 表）② API 錯誤要顯示（toast，例如伺服器繁忙）③ 免費額度用爆的備援 hosting（GitHub Pages 靜態 mirror）④ 「學習順序要先易後難」——待確認意思（入門書有 L4 但進階書由 L2 開始？）⑤ 保持輕量、唔好要求高設備。

**做這些時要記得**
- 規劃文件要更新（`docs/planning.md` 增段落／版本）。
- 使用者的偏好：先做 MVP、分段交付；不要叫他打指令——你直接幫他做並上傳。

---

## 8. 已知坑

- YAML：含 `: ` 的字符串一定加單引號（見 §4.2）。
- 新增章節若只放部分語系，該語系的書本頁只會列到已存在的章節；其他語系 404。**四語要一起加**。
- `content/books/<book>/<locale>/book.md` 不存在 → 該語系的 `/books/<book>/` 與其章節都不會產出（`getBookEntry` 找不到會 throw）。
- `npm run build` 時 Astro 會先 sync content；frontmatter 出錯的訊息會指到檔案行號。
- 未登入時：所有讚／收藏／進度只在當前瀏覽器有效（localStorage）；登入後才有 D1 同步。
- Account 頁在沒有後端（例如純靜態伺服器）時會停在訪客畫面（fetch 失敗被 catch）。
- `wrangler dev` 的 D1 local 資料在 `.wrangler/state/`；`d1 execute --local` 要先用 migration 建表。
- Node 需 18+（本次 Node 22）。Windows 上 emoji 正常；headless 截圖環境可能顯示 □（字型問題，非 bug）。
- 截圖驗證可用 playwright（沙箱可用；`docs/` 有預覽圖）。
