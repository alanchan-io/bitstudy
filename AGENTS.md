# AGENTS.md — 給任何 AI 接手者的說明

> 這份文件是為了讓**任何 AI**（不只原來的 Claude）接手「位元書房 BitStudy」時，能立即知道：這是什麼、怎麼跑、怎麼改、有什麼規則。
> 書架目前有 29 本書（v3.31，2026-12-26 新增《資料庫入門》《資料庫進階》《資訊安全實務》《做一個自己的網站》《演算法》《網路原理》《網站開發》《WebGPU 進階》八本，加上 v3.30 的《如何使用 AI》《AI Agent》《開源參與實戰》《開源維護》四本）。
---

## 1. 這是什麼

**位元書房（BitStudy）**：開放的電腦知識電子書庫。
- 7 個方向（Track）、4 個等級（L1 入門 → L4 專業）、4 種語言（繁中 `zh-hant`／簡中 `zh-hans`／English `en`／日本語 `ja`）。
- 《Python 入門》`python-intro`：**10 章 × 4 語，只含 L1–L2**（依官方 Python 教學順序：第一行程式 → 變數 → 輸出輸入 → 條件 → 迴圈 → 函式 → 資料結構 → 模組套件 → 檔案與資料 → 例外除錯）。
- 《Python 進階》`python-advanced`：**10 章 × 4 語，只含 L3–L4**（類別 → 迭代器／生成器 → 型別註記 → 測試 → CPython 內部 → 並行 → 非同步 → 效能 → 直譯器 → CLI 專案）。
- 《Python 專案實戰：自動化、資料與 API》`python-projects`：**10 章 × 4 語，L2–L3**（專案思維 → 檔案自動化 → CSV／Excel → 文字・PDF・正規表達式 → Web API → 網頁擷取 → 自動寄信與排程 → 命令列工具 → Tkinter 與 pytest → 整合專案）。prereq: python-intro。
- 《電腦的第一堂課：從開機到上網》`first-computer-lesson`：**10 章 × 4 語，L1**（認識電腦 → 開機與桌面 → 滑鼠與鍵盤 → 視窗與程式 → 檔案與資料夾 → 安裝應用程式 → 瀏覽器與搜尋 → 帳號密碼 → 雲端與備份 → 數位安全與求助）。`track: basics`、`type: literacy`、`prereq: []`。
- 《用試算表做資料分析》`spreadsheet-data-analysis`：**10 章 × 4 語，L1**（試算表是什麼 → 輸入與格式化 → 公式入門 → 常用函式 → 查表與參照 → 清理資料 → 排序與篩選 → 圖表 → 樞紐分析表 → 實作分析報告）。`track: data`、`type: devdata`、`prereq: []`。
- 《JavaScript 入門》`javascript-intro`：**10 章 × 4 語，L2**（第一行程式 → 值與型別 → 運算子與條件 → 迴圈 → 函式 → 陣列 → 物件 → 字串與模組 → DOM 與事件 → 非同步與 fetch）。`track: programming`、`type: language`、`prereq: []`。
- 《版本控制與 Git：從第一個 commit 到 GitHub 協作》`git-version-control`：**10 章 × 4 語，L2**（為什麼要版本控制＋開啟終端機 → 第一個儲存庫 → diff／restore／.gitignore → 分支與合併 → GitHub 遠端 → Pull Request 與 Code Review → stash／amend／rebase／reflog → 標籤與 bisect → hooks／Actions／LFS／金鑰安全 → 開源貢獻）。`track: programming`、`type: language`、`prereq: []`。終端機的開啟方式分 Windows／macOS／Linux 說明。
- 《AI 是什麼：不用數學也能懂》`what-is-ai`：**10 章 × 4 語，L1**（生活裡的 AI → 規則式程式與機器學習 → 資料如何變成答案 → 分類 → 預測 → 模型與訓練 → 神經網路與深度學習 → 生成式 AI 與大型語言模型 → 偏誤、幻覺與安全 → 怎麼和 AI 一起工作）。`track: ai`、`type: ai`、`prereq: []`，全書不使用數學公式。
- 《安全上網、密碼與防詐入門》`internet-safety-basics`：**10 章 × 4 語，L1**（網路風險與四字口訣 → 密碼與密碼句 → 密碼管理器、兩步驟驗證與通行金鑰 → 釣魚網站與假訊息 → 常見詐騙手法 → 惡意程式與可疑下載 → 個人資料與隱私 → 裝置、Wi-Fi 與備份 → 出事之後的處理 → 每月的安全習慣）。`track: basics`、`extraTracks: [security]`（與方向 8 共用，見下方 `extraTracks`）、`type: literacy`、`prereq: []`。
- 《SQL 與關聯式資料庫》`sql-relational-databases`：**10 章 × 4 語，L2**（資料庫是什麼 → 建立資料表與寫入資料 → 條件篩選與排序 → 函式、彙總與分組 → JOIN → 子查詢、CTE 與檢視表 → 新增、修改、刪除與交易 → 資料表設計與正規化 → 索引、效能與 SQL 注入 → 實戰專案：書店資料庫）。`track: data`、`type: devdata`、`prereq: []`；範例以 SQLite 為主，附 MySQL／PostgreSQL 差異。
- 《加密與網路安全：對稱、非對稱、雜湊與 VPN》`cryptography-network-security`：**10 章 × 4 語，L2**（威脅模型與古典密碼 → 對稱式加密：AES 與區塊模式 → 金鑰交換：Diffie–Hellman → 公開金鑰密碼學：RSA 與橢圓曲線 → 雜湊與密碼儲存 → 數位簽章與憑證 → TLS 與 HTTPS → Wi-Fi 安全：WEP／WPA2／WPA3 → VPN 與 WireGuard → 實務、金鑰管理與後量子密碼）。`track: security`、`type: security`、`prereq: []`。
- 《大型語言模型與生成式 AI》`llm-generative-ai`：**10 章 × 4 語，L2**（大型語言模型是什麼 → 分詞、詞向量與上下文 → Transformer 與注意力 → 預訓練與對齊 → 提示工程 → 檢索增強與工具呼叫 → 文字生圖 → 語音、影片與多模態 → 幻覺、偏誤與評測 → 提示注入、安全與模型生態）。`track: ai`、`type: ai`、`prereq: [what-is-ai]`。
- 《用 AI 工具提升工作效率》`ai-tools-productivity`：**10 章 × 4 語，L1**（認識 AI 工具 → 提示詞基本功 → 摘要與閱讀長文件 → 寫信、回覆與報告 → 試算表、公式與資料整理 → 簡報大綱、投影片與講稿 → 圖片與視覺素材 → 會議紀錄與逐字稿 → 查資料與事實查核 → 工作流、隱私與 30 天導入計畫）。`track: ai`、`type: ai`、`prereq: []`。
- 《拆開一台電腦：零件總覽》`inside-a-pc`：**10 章 × 4 語，L1**（電腦裡有什麼 → CPU → 主機板 → 記憶體 → 硬碟與固態硬碟 → 顯示卡與螢幕 → 電源、機殼與散熱 → 連接埠與周邊 → 筆電、手機與迷你電腦的零件 → 看懂規格、升級與選購）。`track: hardware`、`type: systems`、`prereq: []`。
- 《什麼是網站：第一個 HTML/CSS 頁面》`what-is-a-website`：**10 章 × 4 語，L1**（網站與網頁 → 第一個 HTML 頁面 → 文字與清單 → 連結與圖片 → 表格與語意標籤 → CSS 入門 → 盒子模型 → Flexbox 與 Grid 版面 → 響應式設計 → 實作專案：個人作品集首頁）。`track: web`、`type: devdata`、`prereq: []`；不用框架、不用終端機，記事本＋瀏覽器即可。
- 兩本書合起來涵蓋 L1–L4，且跨書難度不倒退（入門 L1–L2 → 進階 L3–L4）。**不可再把 L3–L4 內容放回《Python 入門》**（使用者明確要求：入門只教 L1–L2）。
- **沒有讀者帳號**：全部內容免登入可讀；讚／收藏／進度存 localStorage。2026-12-16 v3.9 已整組移除讀者登入（Email OTP、`/api/auth/*`、`/api/me`、`/api/sync`）與 D1 同步。
- **匿名回饋**（免登入）：章節頁「建議修改／回報問題」開啟對話框 → `POST /api/feedback` → D1 `feedback` 表（IP 雜湊限流每日 100 則）。
- **建議修改 → 自動開 GitHub Pull Request**（v3.13，Worker 0.8.0）：章節頁「建議修改」開啟 Markdown 編輯器（`GET /api/suggest/source`）、送出 `POST /api/suggest` → Worker 用 GitHub API 建 `suggestion/<短碼>` 分支與 PR（需 Worker secret `GITHUB_TOKEN`）；站長後台可看 diff、合併（squash）或關閉（`GET /api/admin/proposals`、`POST /api/admin/proposal-action`）；限流每 IP 每日 5 件、全站每日 30 件（D1 `proposals`，migration `0006_proposals.sql`）。
- **在線人數**（後台顯示）：前端 `POST /api/presence` 心跳（隨機訪客 ID ＋ 目前路徑，每 2 分鐘；D1 `presence` 表，5 分鐘內視為在線）。不顯示於公開頁面。
- **站長後台** `/admin/`（`src/pages/admin.astro`，noindex）：以 `ADMIN_TOKEN` 金鑰登入（`POST /api/admin/login` → HttpOnly session `bs_session`，角色 `admin`）；顯示即時在線人數、線上頁面、註冊數、匿名回饋清單（可改狀態 new／reviewed／resolved／spam）與使用者清單。
- **全站 toast**：回饋的 API 錯誤（429、5xx、網路）以 `window.BitStudyToast` 顯示四語訊息。在線心跳失敗不顯示提示。
- **GitHub Pages 靜態鏡像備援**（`MIRROR=1`，`base: '/bitstudy/'`，無 API；見 `docs/hosting-fallback.md`）。
- **站內搜尋** `/[lang]/search/`（四語）：建置時由 `src/pages/[lang]/search-index.json.ts` 產生 `/<lang>/search-index.json`（每語 305 筆，章首／`##`／`###` 為單位，含內文與程式碼）；前端支援多關鍵字（空格＝AND）、範圍（全部／文字／程式碼）、高亮與小節錨點跳轉；零後端，鏡像亦可用。
- **AI 生成內容聲明**：全站頁尾（`Footer.astro` 的 `aiNoticeShort`）與「關於」頁（`aboutAiTitle`／`aboutAiText`）註明教材與網站內容由 AI 工具協助生成、整理、翻譯，經站長審閱後仍可能有錯誤；四語同步。
- 尚未實作：即時按讚（Durable Objects）、Turnstile、直接線上編輯書、PDF 下載。
- 授權：內容 CC BY-SA 4.0、程式 MIT。

- GitHub repo：<https://github.com/alanchan-io/bitstudy>（`main`）
- 部署網址：<https://bitstudy.plaid-seeker.workers.dev>（Cloudflare Workers：Static Assets＋Worker API＋D1；2026-12-15 第四輪以 temporary account「Plaid Seeker」部署，claim URL 見 ../.secrets/cloudflare-temp.md（60 分鐘內有效）。舊站 <https://bitstudy.cooked-guarantee.workers.dev> 是上一版）
- 擁有者：Alan（GitHub `alanchan-io`），以**繁體中文**溝通；偏好先做 MVP、分段交付；**不想自己打字執行指令**，希望 AI 直接改、直接上傳。

---

## 2. 快速指令（Node 22）

```bash
npm install          # 第一次
npm run dev          # 開發 http://localhost:4321
npm run build        # 產出 dist/（目前 186 頁＋CSP 的 dist/_headers＋搜尋 manifest/分片＋sitemap.xml／robots.txt＋feed.xml＋sw.js）；= astro build && postbuild-headers
npm run build:mirror # GitHub Pages 靜態鏡像（base=/bitstudy/，停用 API）
npm run preview
npx astro build      # 同上

python scripts/validate-content.py         # 內容結構檢查（frontmatter／節號／例題／小測／大測）
python scripts/validate-translations.py    # 四語譯文與 zh-hant 結構一致
python scripts/check-content.py            # metadata／track／type／cover／prereq／i18n key／dunder／md 內鏈
python scripts/check-code.py               # python／json 程式碼區塊語法
npm run test:worker                        # Worker 測試（node:sqlite 模擬 D1＋mock GitHub API，12 tests）
node scripts/check-links.mjs               # 建置後內部連結＋#id 檢查
node scripts/check-a11y.mjs                # 建置後靜態無障礙檢查

npx wrangler d1 execute bitstudy-db --local --file=migrations/0001_init.sql   # 本機 D1 建表（已含全部表，含 audit_log）
npx wrangler d1 execute bitstudy-db --local --file=migrations/0004_admin_audit.sql  # 舊資料庫升級（audit_log）
npx wrangler d1 execute bitstudy-db --local --file=migrations/0005_feedback_reply.sql  # 舊資料庫升級（feedback_replies）
npx wrangler d1 execute bitstudy-db --local --file=migrations/0006_proposals.sql  # 舊資料庫升級（proposals）
npx wrangler dev     # Worker＋D1＋靜態網站（http://localhost:8787；./dev.vars 可設 ADMIN_TOKEN）
```

> Windows 注意：本交接包的 `node_modules` 可能來自 Linux；在 Windows 請先執行 `npm install` 取得 win32 二進位（esbuild／rollup／sharp），或直接使用 `node node_modules/astro/astro.js build`（需已具備對應平台套件）。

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
├─ worker/index.js             Cloudflare Worker：/api/*（匿名回饋、在線心跳、站長後台）；其他交給 env.ASSETS
├─ migrations/0001_init.sql    D1 schema（users / otp_codes / sessions / signup_events / user_data / feedback / feedback_replies / presence / audit_log / proposals）；0006_proposals.sql = proposals 增量
├─ migrations/0002_feedback.sql、0003_presence.sql、0004_admin_audit.sql  舊資料庫增量升級（0001 已包含）
├─ .github/workflows/pages-mirror.yml  GitHub Pages 靜態鏡像自動部署
├─ .github/workflows/ci.yml            push／PR：內容檢查 → Worker 測試 → build → 連結／無障礙檢查
├─ .github/workflows/health-check.yml  每 6 小時主站／鏡像健康檢查
├─ .github/workflows/d1-backup.yml     每週 D1 匯出備份（需 repo secrets）
├─ scripts/validate-content.py       內容結構驗證
├─ scripts/validate-translations.py  譯文與 zh-hant 結構一致驗證
├─ scripts/check-content.py          跨檔一致性（metadata、prereq、i18n、dunder、內鏈）
├─ scripts/check-code.py             python／json 程式碼語法
├─ scripts/check-links.mjs、check-a11y.mjs  建置後連結與靜態無障礙檢查
├─ scripts/test-worker.mjs           Worker 測試（node:test + node:sqlite）
├─ scripts/postbuild-headers.mjs     產生 dist/_headers（安全標頭＋CSP hash）
├─ scripts/new-book.mjs、new-chapter.mjs、content-report.py  寫書工具
├─ scripts/build-mirror.mjs          跨平台鏡像建置（MIRROR=1、PUBLIC_NO_API=1）
├─ src/
│  ├─ config.ts                SITE、CONTENT_DIR、BASE／withBase()、API_ENABLED
│  ├─ pages/index.astro        根路徑：依瀏覽器語言轉向 /zh-hant/ 等（支援 base）
│  ├─ pages/[lang]/…           四語系頁面（見下）
│  ├─ pages/[lang]/index.astro          首頁
│  ├─ pages/[lang]/tracks/[track].astro  方向頁（7 個）
│  ├─ pages/[lang]/books/index.astro      書庫目錄（搜尋、方向／類型／等級／閱讀狀態篩選）
│  ├─ pages/[lang]/books/[book]/index.astro  書本頁（含繼續閱讀、目錄已讀標記）
│  ├─ pages/[lang]/books/[book]/[chapter].astro  閱讀頁（含匿名回饋 dialog、字體大小）
│  ├─ pages/[lang]/glossary.astro        術語字典（彙整 :::key 名詞卡）
│  ├─ pages/[lang]/search-index/[book].json.ts  每書搜尋索引分片
│  ├─ pages/[lang]/paths/index.astro     學習路徑
│  ├─ pages/[lang]/library.astro         我的收藏（localStorage）
│  ├─ pages/[lang]/about.astro
│  ├─ components/  Header.astro / Footer.astro / LevelBadge.astro / BookCover.astro（無封面時自動文字封面）
│  ├─ layouts/BaseLayout.astro   head、hreflang、全站 <script>（測驗、toast、PWA）
│  ├─ data/tracks.ts            7 方向（四語名稱／描述、hue、icon）
│  ├─ data/paths.ts             7 條學習路徑（四語）
│  ├─ i18n/ui.ts                介面字串（四語）＋ LOCALES、LEVEL_NAMES…
│  ├─ plugins/remark-callouts.mjs  :::tip / :::quiz 等外掛
│  ├─ lib/content.ts            內容查詢工具（splitId、getChapterEntries…）
│  ├─ lib/search.ts             搜尋索引解析（cleanInline、parseChapter）
│  └─ styles/global.css         設計系統（tokens、版面、callout、響應式）
├─ docs/
│  ├─ hosting-fallback.md       免費額度與備援部署（GitHub Pages 鏡像）
│  ├─ preview-home-desktop.png  預覽截圖（另有 mobile、chapter-quiz）
│  └─ preview-chapter-quiz.png
├─ astro.config.mjs             remarkPlugins 設定、site
├─ wrangler.jsonc               Cloudflare Workers：main=worker/index.js、assets→./dist、D1 binding `DB`、vars `GITHUB_REPO`／`GITHUB_BRANCH`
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
- **測驗已搬出閱讀頁（v3.15）**：`:::quiz`／`:::exam` 在章節閱讀頁不再輸出（`remarkStripQuizzes`）；閱讀頁只有章尾「本章測驗」入口卡同章首／側欄／本頁目錄連結。測驗全部集中在章節測驗頁 `/[lang]/books/<book>/<chapter>/quiz/` 與書本測驗總覽 `/[lang]/books/<book>/quiz/`（建置時由 `src/lib/quiz.ts` 從章節 Markdown 抽出區塊、用同一套 remark 管線渲染）。搜尋索引（`src/lib/search.ts`）不收錄 quiz／exam 區塊。
- **每題解析（v3.15）**：在該題選項清單（task list）之後**空一行**，加一段 blockquote：

  ```markdown
  **1. 問題？**
  - [x] 正確選項
  - [ ] 錯的選項

  > 解析：為什麼是這個答案。
  ```

  `remark-callouts.mjs` 會把 `:::quiz`／`:::exam` 內的 blockquote 轉成 `<blockquote class="quiz-explain" hidden>`；前端按「核對答案」後才顯示**已作答**題目的解析，「重新作答」／改選項會再收起。一個 blockquote 對應緊接在它前面（以選項清單為界）的那一題；可寫多段；四語都要有解析（目前舊內容 812 個 quiz/exam 區塊全部未有解析，要補寫）。
- 每個 `##` 標題 = 一「節」。請讓每節結尾都有一個 `quiz`。
- 章末用 `:::exam[🏆 大測：第 N 章]`。
- 不要在 code fence 內寫 `:::`。`:::` 開頭的那一行不能有縮排。

### 4.4 內容標準（使用者要求）
- 難度光譜要**極端**：L1 極簡（例：`print("Hello, world!")` 一步一步）、L4 極難（asyncio 事件迴圈、CPython 內部）。
- 「不只入門」：每本書或每方向要有 L1→L4；每章標 `level`，書卡會顯示等級範圍（例 L1–L4）。
- 每節：重點摘要 → 內文＋圖表 → 📝例題（逐步解題）→ 🧪試試看 → 💡小技巧 → 🔑名詞卡 → 🧠小測 → 延伸閱讀；**每節至少 2 個例題**。
- 每章（大部份）末尾：🏆 大測 10–15 題（MVP 章節目前 6–7 題，擴充時可加長）。
- 每本書要有 **🧰 工具推薦**（工具名、用途、免費/付費、怎麼選，例：IDLE、Thonny、VS Code、Google Colab、PyCharm）。
- 完整版目標：一本書約 **250–300 頁、12 章**。MVP 6 章是精簡版；擴充章節時保留既有 `order`/slug 規則。
- 使用者說「不要缺任何東西，可以詳細一些」：內容要完整、循序、有常見錯誤與考試常見題型。
- 四語內容要同步（zh-hant 為原文，其餘三個語系是完整翻譯，不是 placeholder）。

### 4.5 目前的內容（2026-12-15 第三輪重整）

**寫作規範補充：全站文案（含 UI、教材正文、回饋表單、錯誤訊息）一律使用標準書面語**；zh-hant 與 zh-hans 不得出現粵語口語或隨意口語化表達，新增字串須四語齊備。

- 《Python 入門》`python-intro`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 212 分鐘）**，僅 L1–L2：
  `01-first-program`(L1)、`02-variables`(L1)、`03-io`(L1)、`04-branches`(L2)、`05-loops`(L2)、`06-functions`(L2)、
  `07-data-structures`(L2)、`08-modules-packages`(L2)、`09-files-data`(L2)、`10-exceptions-debugging`(L2)。
  章節順序對照官方 Python 教學：直譯器／第一程式 → 非正式導論（變數）→ 基本輸出輸入 → 控制流程（條件、迴圈、函式）→ 資料結構 → 模組 → 檔案 I/O → 例外。
- 《Python 進階》`python-advanced`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 278 分鐘）**，僅 L3–L4：
  `01-oop`(L3)、`02-iterators-generators`(L3)、`03-typing-dataclasses`(L3)、`04-testing`(L3)、`05-cpython`(L4)、
  `06-concurrency`(L4)、`07-asyncio`(L4)、`08-performance`(L4)、`09-interpreter`(L4)、`10-cli-project`(L4)。
- 舊網址（原 intro 03/04/05/06 重編、intro 08–12 移到進階、advanced 01–05/07/08 移到 intro 或重編）全部列在 `public/_redirects` 301。
- 《Python 專案實戰：自動化、資料與 API》`python-projects`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 240 分鐘）**，L2–L3（2026-12-16 v3.11 上架）：
  `01-project-setup`、`02-files-automation`、`03-csv-excel`、`04-text-pdf-regex`、`05-web-api`、
  `06-web-scraping`、`07-email-scheduling`、`08-cli-tools`、`09-gui-testing`、`10-capstone-pipeline`。
  先修：`python-intro`；封面 `/covers/python-projects.svg`；屬於學習路徑「後端與資料庫」第 3 步。
- 《電腦的第一堂課：從開機到上網》`first-computer-lesson`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 200 分鐘）**，L1（2026-12-16 v3.14 上架）：
  `01-meet-the-computer`、`02-power-on-desktop`、`03-mouse-keyboard`、`04-windows-apps`、`05-files-folders`、
  `06-install-apps`、`07-internet-browser`、`08-accounts-passwords`、`09-cloud-backup`、`10-digital-safety-help`。
  方向 `basics`（數位入門與電腦素養）；封面 `/covers/first-computer-lesson.svg`；學習路徑「電腦新手 14 天」第 1 步。
- 《用試算表做資料分析》`spreadsheet-data-analysis`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 200 分鐘）**，L1（2026-12-16 v3.16 上架）：
  `01-spreadsheet-basics`、`02-enter-format-data`、`03-formulas`、`04-functions-text-logic`、`05-lookup`、
  `06-clean-data`、`07-sort-filter`、`08-charts`、`09-pivot`、`10-analysis-project`。
  方向 `data`（資料與資料庫）；封面 `/covers/spreadsheet-data-analysis.svg`；`appliesTo: 'Microsoft Excel 365／Google 試算表'`；先修：無。
- 《JavaScript 入門》`javascript-intro`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 228 分鐘）**，L2（2026-12-16 v3.17 上架）：
  `01-first-program`、`02-values-variables`、`03-operators-conditions`、`04-loops`、`05-functions`、
  `06-arrays`、`07-objects`、`08-strings-modules`、`09-dom-events`、`10-async-project`。
  方向 `programming`（程式設計基礎）；封面 `/covers/javascript-intro.svg`；`appliesTo: 'ECMAScript 2023+（現代瀏覽器、Node.js 20+）'`；先修：無；學習路徑「網頁前端工程師」第 2 步。
  每題小測／大測都附解析（`> 解析：…` blockquote，答完才顯示，v3.15 測驗頁格式）。
- 《版本控制與 Git：從第一個 commit 到 GitHub 協作》`git-version-control`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 240 分鐘）**，L2（2026-12-16 v3.18 上架）：
  `01-why-version-control`、`02-first-repository`、`03-changes-restore-ignore`、`04-branching-merging`、`05-github-remote`、
  `06-collaboration-pr`、`07-stash-amend-rebase`、`08-tags-history-debug`、`09-hooks-ci-advanced`、`10-capstone-open-source`。
  方向 `programming`（程式設計基礎）；封面 `/covers/git-version-control.svg`；`appliesTo: 'Git 2.40+／GitHub'`；先修：無；學習路徑「網頁前端工程師」第 3 步。
  操作以終端機指令為主（終端機的開啟方式 Windows／macOS／Linux 各自說明），並附 VS Code 圖形介面的對照；每題小測／大測都附解析（`> 解析：…` blockquote，答完才顯示，v3.15 測驗頁格式）。
- 《AI 是什麼：不用數學也能懂》`what-is-ai`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 180 分鐘）**，L1（2026-12-16 v3.20 上架）：
  `01-what-is-ai`、`02-rules-vs-learning`、`03-data-to-answers`、`04-classification`、`05-prediction`、
  `06-model-and-training`、`07-neural-networks`、`08-generative-ai-llm`、`09-limits-and-risks`、`10-work-with-ai`。
  方向 `ai`（人工智慧與新科技）；封面 `/covers/what-is-ai.svg`；`appliesTo: '以 2025–2026 年的 AI 工具與服務為例'`；先修：無；學習路徑「AI 素養與應用」第 1 步。
  全書不使用數學公式；每題小測／大測都附解析（`> 解析：…` blockquote，答完才顯示，v3.15 測驗頁格式）。
- 《安全上網、密碼與防詐入門》`internet-safety-basics`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 200 分鐘）**，L1（2026-12-16 v3.21 上架）：
  `01-know-the-risks`、`02-passwords`、`03-password-manager-2fa`、`04-phishing`、`05-scams`、`06-malware`、`07-privacy`、`08-devices`、`09-when-hacked`、`10-habits`。
  方向 `basics`（數位入門與電腦素養）、`type: literacy`、`extraTracks: [security]`（與方向 8 資訊安全與隱私共用）；封面 `/covers/internet-safety-basics.svg`；先修：無；學習路徑「電腦新手 14 天」第 3 步與「資安入門到實務」第 1 步。
  每題小測／大測都附解析（`> 解析：…` blockquote，答完才顯示，v3.15 測驗頁格式）；章末大測 10 題。
- 《SQL 與關聯式資料庫》`sql-relational-databases`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 220 分鐘）**，L2（2026-12-16 v3.19 上架）：
  `01-database-basics`、`02-tables-and-data`、`03-filter-and-sort`、`04-functions-and-groups`、`05-joins`、
  `06-subqueries-views`、`07-modify-and-transactions`、`08-schema-design`、`09-indexes-performance-security`、`10-project-bookstore`。
  方向 `data`（資料與資料庫）；封面 `/covers/sql-relational-databases.svg`；`appliesTo: 'SQLite 3.35+（主要）／MySQL 8／PostgreSQL 14+'`；先修：無；學習路徑「後端與資料庫」第 4 步。
  範例資料庫「書香書店」五張表貫穿全書，所有範例 SQL 皆實際以 SQLite 執行過；每題小測／大測都附解析。
- 《加密與網路安全：對稱、非對稱、雜湊與 VPN》`cryptography-network-security`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 230 分鐘）**，L2（2026-12-17 v3.26 上架）：
  `01-why-encryption`、`02-symmetric-encryption`、`03-key-exchange`、`04-public-key-cryptography`、`05-hashing-passwords`、
  `06-signatures-certificates`、`07-tls-https`、`08-wifi-security`、`09-vpn-wireguard`、`10-crypto-in-practice`。
  方向 `security`（資訊安全與隱私）；封面 `/covers/cryptography-network-security.svg`；`appliesTo: '以 2026 年的 TLS 1.3、WPA3、WireGuard 與 OpenSSL 3 為例'`；先修：無；學習路徑「資安入門到實務」第 2 步。
  每節 2 個例題＋小測 4 題、章末大測 10 題，每題附解析。
- 《大型語言模型與生成式 AI》`llm-generative-ai`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 222 分鐘）**，L2（2026-12-17 v3.27 上架）：
  `01-what-are-llms`、`02-tokens-and-embeddings`、`03-transformer-attention`、`04-pretraining-alignment`、`05-prompt-engineering`、
  `06-rag-and-tools`、`07-image-generation`、`08-speech-video-multimodal`、`09-hallucinations-evaluation`、`10-safety-ai-ecosystem`。
  方向 `ai`（人工智慧與新科技）；封面 `/covers/llm-generative-ai.svg`；先修：《AI 是什麼：不用數學也能懂》（`what-is-ai`）；學習路徑「AI 素養與應用」第 2 步。
  每節 2 個例題＋小測 3–4 題、章末大測 10 題，每題附解析。
- 《用 AI 工具提升工作效率》`ai-tools-productivity`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 190 分鐘）**，L1（2026-12-17 v3.24 上架）：
  `01-ai-tools-landscape`、`02-prompt-basics`、`03-summarize-documents`、`04-writing-email-reports`、`05-spreadsheets-formulas`、
  `06-presentations`、`07-images-design`、`08-meetings-notes`、`09-research-factcheck`、`10-workflow-safety`。
  方向 `ai`（人工智慧與新科技）；封面 `/covers/ai-tools-productivity.svg`；`appliesTo: '以 2025–2026 年的 AI 助理與辦公室工具為例'`；先修：無；學習路徑「AI 素養與應用」第 2 步。每題小測／大測都附解析。
- 《拆開一台電腦：零件總覽》`inside-a-pc`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 190 分鐘）**，L1（2026-12-17 v3.24 上架）：
  `01-inside-a-computer`、`02-cpu`、`03-motherboard`、`04-memory`、`05-storage`、
  `06-gpu-display`、`07-power-case-cooling`、`08-ports-peripherals`、`09-laptop-phone`、`10-specs-buying`。
  方向 `hardware`（硬體與電腦組成）；封面 `/covers/inside-a-pc.svg`；`appliesTo: '以 2025–2026 年的桌上型電腦與筆記型電腦為例'`；先修：無；學習路徑「硬體 DIY 玩家」第 1 步。每題小測／大測都附解析。
- 《什麼是網站：第一個 HTML/CSS 頁面》`what-is-a-website`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 200 分鐘）**，L1（2026-12-17 v3.25 上架）：
  `01-what-is-a-website`、`02-first-html-page`、`03-text-and-lists`、`04-links-and-images`、`05-tables-and-semantic-tags`、
  `06-css-basics`、`07-box-model`、`08-layout-flexbox-grid`、`09-responsive-design`、`10-portfolio-project`。
  方向 `web`（網頁與應用開發）；封面 `/covers/what-is-a-website.svg`；`appliesTo: 'HTML5／CSS3（現代瀏覽器：Chrome、Edge、Firefox、Safari）'`；先修：無；學習路徑「網頁前端工程師」第 1 步。
  每節 2 個例題＋小測 3 題、章末大測 10 題，每題附解析；第 10 章為完整專案（個人作品集首頁）。
- 《如何使用 AI：提問、驗證與協作的方法》`ai-ask-verify-collaborate`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 210 分鐘）**，L2（2026-12-26 v3.30 上架）：
  `01-mindset`、`02-ask-clearly`、`03-ask-iterate`、`04-verify-why`、`05-verify-how`、
  `06-verify-high-risk`、`07-collaborate-workflow`、`08-collaborate-context`、`09-collaborate-responsibility`、`10-capstone`。
  方向 `ai`；封面 `/covers/ai-ask-verify-collaborate.svg`（另有四語版）；先修：無；學習路徑「AI 素養與應用」第 4 步。每節 2 個例題＋小測 3 題、章末大測 10 題，每題附解析。
- 《AI Agent：從聊天機器人到自主工作》`ai-agent`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 230 分鐘）**，L2–L3（2026-12-26 v3.30 上架）：
  `01-from-chatbot-to-agent`、`02-agent-loop`、`03-tool-use`、`04-memory-context`、`05-prompts-guardrails`、
  `06-planning-reasoning`、`07-multi-agent`、`08-workflows-integration`、`09-reliability-safety`、`10-capstone`。
  方向 `ai`、`type: ai`；封面 `/covers/ai-agent.svg`（另有四語版）；先修：無（建議先讀《大型語言模型與生成式 AI》）；學習路徑「AI 素養與應用」第 5 步。
- 《開源參與實戰：從第一個 Pull Request 開始》`open-source-contribute`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 200 分鐘）**，L2（2026-12-26 v3.30 上架）：
  `01-why-contribute`、`02-find-issue`、`03-fork-setup`、`04-read-code`、`05-first-fix`、
  `06-tests-ci`、`07-pull-request`、`08-code-review`、`09-non-code`、`10-sustain`。
  方向 `programming`、`type: devdata`；封面 `/covers/open-source-contribute.svg`（另有四語版）；先修：無；學習路徑「後端與資料庫」第 7 步。每章含 1–3 個 bash／git／md 程式碼區塊，四語程式碼相同。
- 《開源維護：社群、版本與治理》`open-source-maintain`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 210 分鐘）**，L3（2026-12-26 v3.30 上架）：
  `01-maintainer-role`、`02-project-foundation`、`03-triage`、`04-review-quality`、`05-versioning`、
  `06-automation`、`07-security`、`08-community`、`09-governance`、`10-sustainability`。
  方向 `programming`、`type: devdata`；封面 `/covers/open-source-maintain.svg`（另有四語版）；先修：無；學習路徑「後端與資料庫」第 8 步。每章含 1–3 個 bash／md／yaml 程式碼區塊，四語程式碼相同。
- 《演算法：排序、搜尋與解題思維》`algorithms`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 225 分鐘）**，L2–L3（2026-12-26 v3.31 上架）：
  `01-what-is-algorithm`、`02-complexity`、`03-sorting-basic`、`04-sorting-divide-conquer`、`05-searching`、
  `06-recursion`、`07-hashing`、`08-data-structures`、`09-problem-solving`、`10-capstone`。
  方向 `programming`、`type: language`；封面 `/covers/algorithms.svg`（另有四語版）；先修：無；學習路徑「電腦科學基本功」第 1 步。
- 《網路原理：從瀏覽器到伺服器》`networking-basics`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 220 分鐘）**，L2–L3（2026-12-26 v3.31 上架）：
  `01-journey-of-a-request`、`02-ip-dns`、`03-tcp-udp`、`04-http`、`05-https-tls`、
  `06-browser`、`07-server`、`08-cache-cdn`、`09-troubleshooting`、`10-capstone`。
  方向 `programming`、`type: systems`；封面 `/covers/networking-basics.svg`（另有四語版）；先修：無；學習路徑「電腦科學基本功」第 2 步。
- 《網站開發：從零到上線》`web-development`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 230 分鐘）**，L2–L3（2026-12-26 v3.31 上架）：
  `01-overview`、`02-html`、`03-css`、`04-javascript`、`05-backend-api`、
  `06-database-integration`、`07-auth-security`、`08-testing`、`09-performance-deploy`、`10-capstone`。
  方向 `web`、`type: devdata`；封面 `/covers/web-development.svg`（另有四語版）；先修：無；學習路徑「網頁前端工程師」第 3 步。
- 《WebGPU 進階：著色器與運算》`webgpu-advanced`，**10 章 × 4 語（40 章節檔 + 4 book.md；合計 220 分鐘）**，L3（2026-12-26 v3.31 上架）：
  `01-pipeline-revisited`、`02-wgsl-deep-dive`、`03-shader-geometry`、`04-lighting`、`05-texturing`、
  `06-memory-layout`、`07-compute-intro`、`08-compute-practice`、`09-performance`、`10-capstone`。
  方向 `web`、`type: devdata`；封面 `/covers/webgpu-advanced.svg`（另有四語版）；先修：無；學習路徑「網頁前端工程師」第 5 步。每章含 2–4 個 wgsl／js 程式碼區塊，四語程式碼完全相同。

- 《資料庫入門：表格、查詢與設計》`database-basics`：**10 章 × 4 語，L1–L2**（2026-12-26 v3.30 上架）：`01-data-and-tables`、`02-create-tables`、`03-insert-update-delete`、`04-select-basics`、`05-functions-aggregates`、`06-joins`、`07-subqueries-cte`、`08-data-modeling`、`09-normalization`、`10-project-library`。`track: data`、`type: devdata`、`prereq: []`；封面 `/covers/database-basics.svg`（四語）；範例以 SQLite 為主；「後端與資料庫」路徑第 4 步。
- 《資料庫進階：索引、交易與效能》`database-advanced`：**10 章 × 4 語，L3–L4**（2026-12-26 v3.30 上架）：`01-query-execution`、`02-indexes-btree`、`03-explain-optimization`、`04-transactions-acid`、`05-isolation-levels`、`06-locking-concurrency`、`07-schema-migration`、`08-performance-tuning`、`09-security-backup`、`10-capstone-tuning`。`track: data`、`type: devdata`、`prereq: [database-basics]`；封面 `/covers/database-advanced.svg`（四語）；「後端與資料庫」路徑第 7 步。
- 《資訊安全實務：保護帳號與資料》`security-in-practice`：**10 章 × 4 語，L2–L3**（2026-12-26 v3.30 上架）：`01-threat-model-assets`、`02-account-hygiene`、`03-mfa-passkeys`、`04-oauth-sessions`、`05-secrets-api-keys`、`06-data-encryption`、`07-backup-recovery`、`08-web-app-defenses`、`09-device-cloud-privacy`、`10-incident-response`。`track: security`、`type: security`、`prereq: [internet-safety-basics]`；封面 `/covers/security-in-practice.svg`（四語）；「資安入門到實務」路徑第 2 步。
- 《做一個自己的網站：域名、部署與搜尋引擎》`website-deployment-seo`：**10 章 × 4 語，L2–L3**（2026-12-26 v3.30 上架）：`01-plan-your-site`、`02-domain-dns`、`03-choose-hosting`、`04-first-deploy`、`05-https-security`、`06-performance-cdn`、`07-seo-basics`、`08-seo-technical`、`09-analytics-monitoring`、`10-launch-maintain`。`track: web`、`type: devdata`、`prereq: [what-is-a-website]`；封面 `/covers/website-deployment-seo.svg`（四語）；「網頁前端工程師」路徑第 4 步。

- 書架目前有 29 本書（v3.31）。
---

## 5. 前端行為（改 UI 時要知道）

- 設計 tokens 在 `src/styles/global.css` 的 `:root` 與 `[data-theme='dark']`：
  紙白 `#f3f4ef`、墨色 `#16212a`、翡翠綠 `#0c6b5d`、螢光黃 `#f2c14e`；四級色 `--lv1…--lv4`。
- 首頁書架：7 本直立書脊（`writing-mode: vertical-rl`，顏色用 `hsl(var(--hue) …)` 來自 `tracks.ts` 的 `hue`）。
- 響應式：`clamp()`、`@media (max-width: 900px)` 等；`<900px` 閱讀頁側欄隱藏、出現 `.mobile-toc`。
- `BaseLayout.astro` 的 `<script>` 是全站 client script，做：
  1. 深色模式（localStorage `bitstudy:theme`）
  2. 語言記憶（`bitstudy:lang`）
  3. 小測／大測互動（選擇 → 對答案 → 分數 → 每題解析答完才顯示）— 只在章節測驗頁 `/[lang]/books/<book>/<chapter>/quiz/` 出現（該頁用 `<script id="bs-quiz-progress">` 同一組進度 key，不影響閱讀進度）；`refreshQuizUI()` 更新測驗頁 chips／總分、書本測驗總覽同閱讀頁入口卡的最佳成績。測驗成績存 `bitstudy:quiz-results`＋`bitstudy:progress[<lang>/<book>/<chapter>].quizzes`（鍵：`<key>#<boxIndex>`，與 v3.14 前相同）。
  4. 讚（`bitstudy:likes`）、收藏（`bitstudy:favorites`）— 只存本機
  5. 閱讀進度條 + 紀錄（`bitstudy:progress`，章節頁有 `<script id="bs-progress" type="application/json">`）
  6. ~~可選登入同步~~：2026-12-16 v3.9 已移除（`window.BitStudySync`、`/api/sync`、`/api/me` 與相關 i18n key 全部刪除）。
- 帳號頁 `/[lang]/account/`、Email OTP、`/api/auth/*` 與 D1 同步已於 2026-12-16 v3.9 **整組刪除**；站長後台改用 `POST /api/admin/logout` 登出。
- 章節頁「建議修改／回報問題」為**匿名回饋 dialog**（`POST /api/feedback`，免登入；限流：同 IP 每日 100 則），不再連到 GitHub edit／issues。回饋存於 D1 `feedback` 表，由站長於 `/admin/` 審核。`aboutP2`／`aboutOpenText` 已同步改為匿名回饋說明。
- API 錯誤提示：`BaseLayout.astro` 提供 `window.BitStudyToast(message)` 與底部 toast（`#bs-toast`）；回饋表單在 429、5xx、網路失敗時顯示四語訊息（8 秒內相同訊息去重）。
- base 路徑：`src/config.ts` 的 `withBase()` 處理所有站內連結與資源（含 `/favicon.svg`、封面 `/covers/*.svg`、`progress.url`、`/api` 前綴）；`altLinks()` 已使用 `withBase`。
- 靜態鏡像模式：`API_ENABLED=false`（`PUBLIC_NO_API=1`）；章節頁不顯示回饋按鈕（改顯示 `mirrorReadOnly` 提示），帳號頁顯示唯讀提示；同步與回饋 fetch 均停用。
- UI 字串：`src/i18n/ui.ts` 的 `ui[locale]`（型別 `UiStrings` 由 zh-hant 推導，新增 key 要四語都補）。
- 頁面 `altLinks`（語言切換）：每個頁面自己傳 `LOCALES.map(l => ({lang, href}))`（或使用 `altLinks(path)`）。

---

## 6. 部署 / Git / 秘密

- **GitHub**：repo `alanchan-io/bitstudy`（public、`main`）。
  - Token 存於（勿 commit）：`../.secrets/github_token`（即 `outputs/.secrets/github_token`，相對 repo 資料夾的上層）。
  - push 範例：
    ```bash
    TOKEN=$(cat ../.secrets/github_token)
    git push "https://x-access-token:${TOKEN}@github.com/alanchan-io/bitstudy.git" main
    ```
    （或 remote 已設定；不要 token 寫進 repo 檔案。）
  - commit 後不需要使用者手動做任何事。
- **Cloudflare**：`wrangler.jsonc`：`name: bitstudy`、`main: worker/index.js`、`assets.directory: ./dist`（binding `ASSETS`）、`d1_databases`（binding `DB`，database `bitstudy-db`，id `54cc9073-20d0-49f4-af3a-727114349263`）、`vars`（`GITHUB_REPO`、`GITHUB_BRANCH`）。Worker secrets：`ADMIN_TOKEN`、`GITHUB_TOKEN`（v3.13「建議修改」自動開 PR；deploy-worker workflow 由 repo secret `BITSTUDY_GITHUB_TOKEN` 推送）。
  - 使用者帳號：`npx wrangler login` → `npx wrangler deploy`。2026-12-16 已透過 OAuth 登入使用者帳號（憑據在 `~/AppData/Roaming/xdg.config/.wrangler/config/default.toml`，勿提交）；同時有多個帳號，部署主站要指定 `CLOUDFLARE_ACCOUNT_ID=4be33144d35bc6fddd51f4bd86bce426`（Plaid Seeker）：
    `CLOUDFLARE_ACCOUNT_ID=4be33144d35bc6fddd51f4bd86bce426 node "C:/Users/alanc/AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/bin/wrangler.js" deploy`
  - 沙箱內若沒有 Cloudflare 憑證：`npx wrangler deploy --temporary` 可免登入部署到 temporary account（60 分鐘內要打開 claim URL 認領）。**temporary account 的 `apiToken`／account id 會存在 `~/.config/.wrangler/wrangler-temporary-account.toml`**，可拿來 `CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… npx wrangler d1 create bitstudy-db`、`d1 execute --remote` 等（實測可行）。部署後新 URL 可能先回 `error code: 1042` 一兩分鐘才生效。
  - 目前網站部署在 temporary account「Plaid Seeker」：<https://bitstudy.plaid-seeker.workers.dev>（claim URL 見 `~/.config/.wrangler/wrangler-temporary-account.toml` 的 `[claim]`）。
  - D1 schema：`migrations/0001_init.sql`（含已無程式使用的歷史登入表 `otp_codes`／`user_data`／`signup_events`；v3.13 加 `proposals`，另有 `0006_proposals.sql`）。
- **網域**：未定。

---

## 7. 目前狀態與下一步

**已完成（2026-12-17，v3.24：新書《用 AI 工具提升工作效率》與《拆開一台電腦：零件總覽》兩本同時上架）**
- `ai-tools-productivity`（`track: ai`、`type: ai`、`level: 1`、`order: 11`、190 分鐘）與 `inside-a-pc`（`track: hardware`、`type: systems`、`level: 1`、`order: 12`、190 分鐘）：各 10 章 × 4 語（40 章節檔＋4 `book.md`），每節 2 例題＋3 題小測、章末大測 10 題，每題附解析；封面 `public/covers/ai-tools-productivity.svg`、`public/covers/inside-a-pc.svg`。
- `src/data/paths.ts`：「AI 素養與應用」新增第 2 步 `ai-tools-productivity`（後續步驟順延）；「硬體 DIY 玩家」第 1 步接上 `inside-a-pc`。`src/data/changelog.ts` 加 v3.24。
- README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate／validate-translations／check-content／check-code 通過；`npm run build` 通過；check-links／check-a11y 通過。

**已完成（2026-12-16，v3.21：新書《安全上網、密碼與防詐入門》；`extraTracks` 跨方向共用書）**
- `internet-safety-basics`：**10 章 × 4 語，L1**，共 200 分鐘（每章 16–22 分鐘）；四語 `book.md`、40 個章節檔（全部含每題解析）、封面 `/covers/internet-safety-basics.svg`；`track: basics`、`extraTracks: [security]`、`type: literacy`、`order: 9`。
- 網站支援跨方向共用書：`src/content.config.ts` 新增 `extraTracks`（`z.array(z.string()).default([])`）；`src/pages/[lang]/tracks/[track].astro` 與 `src/pages/[lang]/books/index.astro`（`data-tracks` 篩選）會把共用的書列進多個方向；書庫卡片主要方向名稱仍用 `track`。
- `src/data/paths.ts`：「電腦新手 14 天」第 3 步與「資安入門到實務」第 1 步接上本書。`src/data/changelog.ts` 加 v3.21。
- 驗證：`validate-content.py`、`validate-translations.py`、`check-content.py`、`check-code.py` 通過；`npm run build` 969 頁（含同期其他新書）；`check-a11y` 0 警；`check-links` 無本書相關壞連結。

**已完成（2026-12-16，v3.15：測驗獨立成章節測驗頁＋書本測驗總覽；每題解析答完才顯示）**
- 閱讀頁 `[lang]/books/[book]/[chapter].astro`：`remarkStripQuizzes` 移走 `:::quiz`／`:::exam`；章尾新增 `.chapter-quiz-card`「本章測驗」入口卡（小測／大測數、題數、最佳成績〔`data-chapter-quiz="best"`〕）；章首 `[data-chapter-quiz]` 改連測驗頁；sidebar 加 `.sidebar-quiz-link`；本頁目錄加 `.page-toc__quiz`。
- 新頁 `src/pages/[lang]/books/[book]/[chapter]/quiz.astro`：`getChapterQuizzes()` 抽取並渲染全部測驗（`.quiz-block`＋原 `.callout--quiz/.callout--exam`）、chips 跳轉（`[data-quiz-chip]`）、頁首最佳總分、前後章節測驗導覽。
- 新頁 `src/pages/[lang]/books/[book]/quiz.astro`：書本測驗總覽（每章一列 `[data-quiz-row]`、最佳分、進度條、已完成章數）；書本頁 `book-actions` 加「測驗總覽」按鈕。
- `src/lib/quiz.ts`（新）：`parseQuizBlocks`／`countQuizQuestions`／`countExplainedQuestions`／`summarizeQuizzes`／`getChapterQuizzes`；unified＋remark-gfm＋remark-directive＋`remarkCallouts`＋remark-rehype＋rehype-stringify＋shiki（`package.json` 新增 unified／remark-parse／remark-rehype／rehype-stringify／shiki 直接相依）。
- `src/plugins/remark-callouts.mjs`：quiz/exam 內 blockquote → `<blockquote class="quiz-explain" hidden>`；新增 `remarkStripQuizzes`（`astro.config.mjs` 加入，放在 remarkCallouts 之前）。`BaseLayout.astro`：解析「答完才顯示」（`explainEls`，只顯示已作答題目；重作答／改選項收起）、`refreshQuizUI()`、`updateChapterQuizSummary()` 支援多個 `[data-chapter-quiz]` 與 `data-chapter-quiz="best"`（用 `quizBest` 字串）、`readProgressMeta()` 讀 `#bs-progress` 或 `#bs-quiz-progress`。
- i18n 新增 4 語 key：`quizEntryTitle`、`quizStart`、`quizEntryMeta`、`quizHeading`、`quizBackToChapter`、`quizNextChapter`、`quizOverviewTitle`、`quizOverviewLead`、`quizOverviewSummary`、`quizEmpty`。
- `src/lib/search.ts`：`parseChapter` 跳過 quiz/exam 區塊；`sitemap.xml.ts` 加章節測驗頁與書本測驗總覽；`changelog.ts` 加 v3.15；`global.css` 加 `.quiz-*`、`.chapter-quiz-card`、`.quiz-explain`、`.sidebar-quiz-link`、`.page-toc__quiz` 樣式。
- 驗證：`npm run build` = **447 頁**（原 271 + 160 章節測驗頁 + 16 書本測驗總覽）；check-a11y 0 警；validate／check-code／test:worker 通過；Playwright 實測（測驗頁作答→解析顯示→重新作答隱藏→最佳成績顯示喺 chips、閱讀頁入口卡與總覽）通過。
- 注意：寫書格式「每題解析」見 §4.3；舊內容 812 個 quiz/exam 區塊全部未寫解析（待內容 AI 補）。**同時間另一個 session 喺 Desktop repo 寫新書 `javascript-intro`、`spreadsheet-data-analysis`（未追蹤），commit 時唔好包佢哋嘅檔案。**

**已完成（2026-12-16，v3.13：讀者「建議修改」→ 自動開 GitHub Pull Request；Worker 0.8.0）**
- Worker：`GET /api/suggest/source`（讀 `content/books/<book>/<locale>/<chapter>.md` 原文＋sha）、`POST /api/suggest`（驗證＋限流每 IP 每日 5／全站 30＋GitHub API 建 `suggestion/<8 hex>` 分支、PUT Markdown、開 PR、標籤 `suggestion`、寫 D1 `proposals`）、`GET /api/suggest/mine`（GitHub 刷新狀態）；`GET /api/admin/proposals`、`POST /api/admin/proposal-action`（squash merge／close＋留言＋`audit_log`）；`/api/health` 0.8.0＋`features.suggestPr`。
- DB：`migrations/0006_proposals.sql`（`proposals`）＋ `0001_init.sql` 同步；`wrangler.jsonc` vars `GITHUB_REPO`、`GITHUB_BRANCH`；Worker secret `GITHUB_TOKEN`（deploy-worker.yml 由 repo secret `BITSTUDY_GITHUB_TOKEN` 推上去）。
- 前端：章節頁「建議修改」→ `<dialog class="suggest-dialog">`（Markdown textarea、LCS 行級 diff、暱稱＋說明、PR 連結、localStorage `bitstudy:proposals` 我的提案狀態）；`src/styles/global.css` 新增 `.suggest-*` 樣式。
- 後台：`admin.astro` 新增「修改建議（GitHub Pull Request）」卡片（diff 上色、合併並上線、關閉不採用＋留言 dialog）與「待審修改建議」統計。
- i18n：29 個 `suggest*` key × 4 語；隱私權政策四語補資料說明；changelog v3.13。
- 測試：`npm run test:worker` **12/12**（新增 GitHub mock 5 個測試）；Playwright E2E（對話框載入／diff／送出／我的提案、admin 登入／合併／關閉）全通過；validate、build 227 頁、check-links 8886、check-a11y 0 警。

**已完成（2026-12-16，v3.9：移除讀者登入與列印樣式、Service Worker 快取修正）**
- 刪除 `src/pages/[lang]/account.astro`、`LOGIN_ENABLED`、`BitStudySync`、worker `/api/auth/*`／`/api/me`／`/api/sync`、寄信（Resend／Brevo）程式、`vars.MAIL_FROM`、25 個相關 i18n key × 4 語、sitemap 的 `account/`、`docs/optional-login.md`；新增 `POST /api/admin/logout`；`/api/health` 移除 `features.emailLogin`（version 0.7.0）；`privacy.ts` 四語改寫（沒有讀者帳號，只有站長後台 `bs_session`）。
- 移除列印樣式（`global.css` 的 `@media print`）；`public/sw.js` `CACHE` → `bitstudy-v2`，`_astro/` 才 cache-first，`covers/`／`icons/`／`favicon.svg`／manifest 改 network-first。
- `changelog.ts` 補 v3.8.1＋v3.9（四語）；`test-worker` 7/7；`npm run build` = **182 頁**；check-links 6559、check-a11y 0 警。

**已完成（2026-12-16 晚，v3.8：搜尋同義詞、推薦、更新日誌／RSS、回饋回覆、PWA 離線、axe 修錯）**
- 搜尋同義詞：`src/data/search-synonyms.ts`（40 組四語同義詞）、`search.astro` 詞組展開、四語 `searchSynonymHint`。
- 推薦：書本頁「相關書本」（`recNext`／`recPrereq`／`recSameTrack`／`recSameTag`）、書庫目錄「為你推薦」（localStorage 收藏＋進度，裝置端計算，`forYou*` 四語）。
- 更新日誌 `/[lang]/changelog/`（`src/data/changelog.ts`，v3.1–v3.8）、RSS `/[lang]/feed.xml`、BaseLayout `<link rel="alternate" type="application/rss+xml">`、頁尾連結、sitemap。
- 後台回饋回覆：`migrations/0005_feedback_reply.sql`（`feedback_replies` 表，0001 亦已加入）、`POST /api/admin/feedback-reply`、`adminOverview`／CSV 加 `reply`／`replied_at`、`admin.astro` 回覆欄＋`<dialog>` 編輯器。
- PWA／離線閱讀：`public/manifest.webmanifest`、`public/sw.js`、`public/icons/*`、`/[lang]/offline/`、BaseLayout `<link rel="manifest">`／`apple-touch-icon`／`data-sw-url`、SW 註冊、CSP `worker-src 'self'`。
- axe 瀏覽器巡檢修錯（Playwright + axe-core 16 頁含深色）：`--lv1` 改 `#1b6a49`、`.spine` 亮度 30%／取消 `.spine__num` opacity、callout tip `#8a6000`／warning `#a04618`、`.path-step--soon` 移除 opacity、`summary` aria-label 加可見語言、字體按鈕 aria-label 加 `A−／A／A+`、移除 `li.reader-tools` 的 `role=group`。
- 驗證：`npm run build` = **186 頁**（CSP 8 hashes）；validate／check 系列、check-links、check-a11y、`test:worker` 9/9 通過；Playwright 功能＋axe 35/35 通過；鏡像 `/bitstudy/` 路徑與 SW scope 通過。**部署注意**：正式 D1 要先跑 `migrations/0005_feedback_reply.sql` 再 `wrangler deploy`（sandbox 無 Cloudflare 憑據，Worker 尚未部署；鏡像由 push 後 GitHub Actions 更新）。v3.8 另加 `.github/workflows/deploy-worker.yml`：設定好 repo secrets（`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`）後，push main／手動 workflow 會自動套用 migrations 並 `wrangler deploy`（未設 secrets 時 warning 略過）。
- **v3.8.1（2026-12-16 晚）**：Worker 0.6.0 加 Brevo 免費寄信（`BREVO_API_KEY`＋`BREVO_FROM`，用已驗證 Gmail sender、免網域；test:worker 10/10）；`SITE.author = 'Alan Chan'` 作者署名（頁尾／首頁／關於／書本頁／封面 SVG／meta／JSON-LD）。

**已完成（2026-12-16 晚，小修）**
- 帳號頁：`request-code` 回 502 `send_failed` 時顯示四語訊息 `accountSendFailed`（「驗證碼未能寄出：登入功能目前僅限站長測試…」）＋ toast，不再誤顯示「伺服器繁忙」；`account.astro` 新增 `data-msg-send-failed`。
- 文件同步：`README.md`、AGENTS.md 等更新 Resend 現況（API key 已設定；`MAIL_FROM` 測試寄件者限制）。

**已完成（2026-12-16 第二批，v3.7，commit `9a4098a`，主站 Version `55fc4d21-6552-4ffd-843d-6bf2f5599de0`，`npm run build` = 178 頁）**
- 內容品質 CI＋寫書工具：`scripts/check-content.py`、`check-code.py`、`check-links.mjs`、`new-chapter.mjs`、升級 `new-book.mjs`／`content-report.py`；`.github/workflows/ci.yml`；修掉 `ui.ts` zhHans 缺 9 個 key。`validate`／`check:content`／`check:links`／`check:a11y`／`test:worker` npm scripts。
- 搜尋分片：`/<lang>/search-index.json` 為 manifest，`/<lang>/search-index/<book>.json` 為每書分片；`search.astro` 按類型篩選後以最多 6 並行載入、快取、進度與部分失敗提示、結果按書分組、`/` 聚焦、↑↓ 移動。
- 互動測驗成績：`bitstudy:quiz-results` 最佳成績＋章節進度 `quizzes`（可同步）；章節頁顯示章內測驗最佳；修正 progress 存檔保留其他欄位。
- Worker 測試：`scripts/test-worker.mjs`（`node:sqlite` D1 mock、Resend mock；9 tests 全通過）＋ `npm run test:worker`；修 presence `//`、sync 空 key。
- 後台使用者管理＋審計：`migrations/0004_admin_audit.sql`（已套用到正式 D1）；`GET /api/admin/users`、`POST /api/admin/user-action`、`GET /api/admin/audit`；後台使用者分頁篩選、停權／恢復／設為站長／取消站長、操作紀錄卡片；保護 admin-local、不可改自己、停權即刪 sessions。
- 無障礙＋CSP：`scripts/check-a11y.mjs`（178 頁 0 錯 0 警）；root／admin skip-link、Header aria-current、dialog 焦點返回、全域 `[hidden]`；`scripts/postbuild-headers.mjs` 自動產生 `dist/_headers` 的 CSP（9 個 inline script sha256 hash）。**注意：直接跑 `astro build` 後要補跑 `node scripts/postbuild-headers.mjs`（`npm run build` 已整合）。**
- 術語字典 `/[lang]/glossary/`（每語 150 術語，頁尾連結）；先修依賴圖（書本頁「讀完可以接著讀」＋路徑頁「書本先修關係」）；書庫目錄 `/[lang]/books/`（BookCover 自動封面、搜尋＋方向／類型／等級／閱讀狀態篩選、URL 同步）；方向頁統計（「規劃中書目」已於 v3.28 移除）；首頁只列前 4 本＋連結；Header 加「書庫」。
- 閱讀體驗：程式碼複製按鈕、字體大小 A−／A／A+（`bitstudy:fontsize`，`--prose-scale`）、書本頁「繼續閱讀」與目錄已讀標記、列印樣式。
- 運維：`/api/health` 版本 `0.5.0` 加 `features.emailLogin`；`.github/workflows/d1-backup.yml`（每週一 03:00 UTC；需 repo secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`，缺少時 warning 略過）；health-check 改檢查 manifest／分片。
- 線上驗證：主站／鏡像 200；CSP 標頭 9 hashes；`/api/admin/users`、`/api/admin/audit`、`/api/admin/user-action` 守門、CSV 匯出、`request-code` 503 正常；GitHub Actions `CI`、`pages-mirror`、`health-check`、`d1-backup`（缺 secrets 正常略過）皆 success。

**已完成（2026-12-16 功能批次，v3.6）**
- 隱私權政策與資料說明頁 `/[lang]/privacy/`（四語，`src/data/privacy.ts`）；頁尾連結。
- 書本頁先修連結（`prereq` slug → 本地化書名）＋版本／審閱資訊（schema 可選 `reviewedAt`、`appliesTo`，`reviewedAt` 接受 YAML 日期並轉字串）；Python 書已填。
- 學習路徑進度追蹤（localStorage `bitstudy:paths-progress`、進度條、重設）。
- 站長後台：`GET /api/admin/overview` 支援 `limit`／`offset`／`status`／`q`、`feedbackMeta`；新增 `GET /api/admin/feedback-export`（CSV、BOM、≤5000 筆）；後台每頁 20 筆分頁、篩選、debounce 搜尋、匯出 CSV。
- 寫書輔助：`scripts/new-book.mjs`（四語 `book.md` 骨架、`--dry-run`）、`scripts/content-report.py`（四語章節／字數報告）。
- SEO：`/sitemap.xml`、`/robots.txt`、`WebSite`／`Book`／`LearningResource` JSON-LD（`BaseLayout` 新增可選 `jsonLd` prop）。
- 安全與運維：`public/_headers`（Cloudflare 靜態資產實際套用 nosniff、Referrer-Policy、X-Frame-Options、Permissions-Policy、HSTS；`dist/_headers` 由 build 產生、部署必帶）＋ Worker `withSecurityHeaders` 備援（靜態資產直接由邊緣提供，通常不經 Worker）；`.github/workflows/health-check.yml` 每 6 小時檢查主站／鏡像。
- 教材類型：schema 可選 `type`（`language`／`systems`／`devdata`／`security`／`ai`／`literacy`）；搜尋索引 `ty`；搜尋頁「教材類型」下拉（`?subject=`）。
- `astro build` = **170 頁**。

**已完成（2026-12-16 第五輪，v3.5）**
- 站內搜尋（文字＋程式碼）：`src/pages/[lang]/search.astro`、`src/pages/[lang]/search-index.json.ts`；Header 新增「搜尋」；`github-slugger` 已列為直接相依（package.json）。
- 站長後台回饋小改進：狀態篩選、關鍵字搜尋、筆數統計、一鍵複製（`admin.astro`，後端未改）。
- Python 兩本教材四語審查與修正（技術錯誤、學習順序說明、題目／輸出／交叉引用）。
- 角色分工：第二位 AI 負責**教材撰寫**；功能 AI 負責**網站功能／後台／Worker／部署**。
- AI 生成內容聲明：頁尾＋關於頁（四語）。
- `astro build` 166 頁；內容／譯文驗證通過。

**已完成（2026-12-15 第三輪）**
- 4 語系首頁、方向頁、書本頁、閱讀頁、學習路徑、我的收藏、關於。
- 教材重整：《Python 入門》10 章 × 4 語（L1–L2，212 分鐘）；《Python 進階》10 章 × 4 語（L3–L4，278 分鐘）；依官方 Python 教學順序排列，跨書難度 L2 → L3 連貫，舊網址 301。
- 全站文案（UI＋教材 zh-hant／zh-hans）改為標準書面語；新增字串四語齊備。
- 匿名回饋（`POST /api/feedback` → D1 `feedback`、限流每日 100 則）＋章節頁 `<dialog>` 表單。
- 站長後台 `/admin/`：`ADMIN_TOKEN` 登入、即時在線人數（`POST /api/presence` 心跳 → D1 `presence`，5 分鐘窗）、回饋狀態管理、使用者清單；`GET /api/admin/overview`、`POST /api/admin/login`、`POST /api/admin/feedback-status`。
- 全站錯誤 toast（`window.BitStudyToast`）：同步、帳號、回饋的 429／5xx／401／網路錯誤。
- GitHub Pages 靜態鏡像（`npm run build:mirror`、`withBase()`、`.nojekyll`、Actions workflow）。
- `astro build` 157 頁通過；`scripts/validate-*.py` 通過；Worker 邏輯以 Node 模擬 D1 測試通過。

**專案收尾（2026-12-17，v3.28）**
- 專案已收尾：書架為現有的 29 本書（10 章 × 4 語）、7 個方向、7 條學習路徑；未出版的書單、路線圖、功能待辦、規劃方案等文件已刪除。
- 以下功能未實作，也不在計劃內：Turnstile、線上編輯書（GitHub commit）、即時按讚（Durable Objects）、PDF 下載。

**使用者第三輪回饋（已全部處理）**
- 跟進第二輪待做：①匿名回饋 ②API 錯誤 toast ③GitHub Pages 靜態鏡像 ④學習順序由易到難（參考官方順序）⑤保持輕量。
- 追加要求：全站使用書面語；《Python 入門》不可包含 L1–L4 全部等級（入門只到 L2），L3–L4 屬《Python 進階》。

**做這些時要記得**
- 使用者的偏好：先做 MVP、分段交付；不要叫他打指令——你直接幫他做並上傳。
- 所有新增的可見文字一律使用標準書面語（繁體／簡體），不得使用粵語口語。

---

**交接入口（2026-12-16 最新）**
- **2026-12-16 v3.8 交接（最新）**：功能批次（搜尋同義詞、推薦、更新日誌／RSS、後台回饋回覆、PWA 離線閱讀、axe 修錯）；`npm run build` = **186 頁**；新增 `migrations/0005_feedback_reply.sql`（**部署 Worker 前要先對正式 D1 執行**）；`public/sw.js`／`manifest.webmanifest`／`icons/`；Playwright + axe 巡檢 35 項通過；Worker 與 D1 尚未部署（沙箱無 Cloudflare 憑據），鏡像自動更新。
- **2026-12-16 v3.7 交接**：提交 `9a4098a`（功能）／`2af8605`（文件）／`144ac21`（Resend 狀態說明）；`npm run build` = **178 頁**；主站與鏡像已部署驗證；v3.7 功能批次見 §7；`RESEND_API_KEY` 已設定（測試寄件者限制：只有站長信箱收得到驗證碼）。
- **2026-12-16 第五輪交接**：提交 `de6808b`；`astro build` = **166 頁**；主站與鏡像已部署驗證；新增站內搜尋（`/[lang]/search/`、`/<lang>/search-index.json`）、後台回饋篩選／搜尋／複製、AI 生成內容聲明（頁尾＋關於頁）。
- **2026-12-15 第四輪交接**：提交 `b834fc9`（功能）／`a956a18`（文件）；主站 <https://bitstudy.plaid-seeker.workers.dev>；鏡像 <https://alanchan-io.github.io/bitstudy/>；後台 `/admin/`（`ADMIN_TOKEN` 值見 `../.secrets/admin_token`）。
- 本輪新增：`src/pages/admin.astro`（站長後台）、`src/pages/[lang]/tools.astro` ＋ `src/data/tools.ts`（四語工具指南）、`migrations/0003_presence.sql`（在線心跳）、`docs/hosting-fallback.md`；`src/pages/[lang]/books/[book]/[chapter].astro` 匿名回饋 dialog；`BaseLayout.astro` toast＋presence；`worker/index.js` 0.4.0。
- 新手路線：《Python 入門》第 1 章四語改為「第一步：選擇寫程式的 App（不用終端機）」（Thonny／線上直譯器），第 8 章 8-3 新增可略過終端機的提示。
- 目前 Cloudflare 為 temporary account「Plaid Seeker」，claim 期限 `2026-12-15T16:01:07Z`（資訊在 `../.secrets/cloudflare-temp.md`）；未認領則主站失效，改用鏡像或依 `../HANDOFF.md` 重新部署。
- 詳細交接：`../HANDOFF.md`。

---

## 8. 已知坑

- YAML：含 `: ` 的字符串一定加單引號（見 §4.2）。
- 新增章節若只放部分語系，該語系的書本頁只會列到已存在的章節；其他語系 404。**四語要一起加**。
- `content/books/<book>/<locale>/book.md` 不存在 → 該語系的 `/books/<book>/` 與其章節都不會產出（`getBookEntry` 找不到會 throw）。
- `npm run build` 時 Astro 會先 sync content；frontmatter 出錯的訊息會指到檔案行號。
- 沒有讀者帳號（v3.9 起）：所有讚／收藏／進度只在當前瀏覽器有效（localStorage），沒有 D1 同步。
- 搜尋索引：`search-index.json.ts` 的 `cleanInline()` 不要移除反引號再處理 `__xxx__`（會把 `__main__`、`__slots__` 吃成粗體）；標題 slug 要模擬 Astro「去掉結尾一個 `-`」；內容標題中的 dunder 名稱務必用反引號包起來（`` `__slots__` ``），否則 Markdown 會把雙底線當粗體且錨點會對不上。
- 搜尋索引端點是建置時產物，不提交；若 `dist` 缺少 `/<lang>/search-index.json` 請確認 build 有成功跑完。
- wrangler：`node "C:/Users/alanc/AppData/Local/npm-cache/_npx/32026684e21afda6/node_modules/wrangler/bin/wrangler.js" whoami/login/deploy`（需先 OAuth 登入；CLI 與瀏覽器 dashboard 登入是分開的）。
- `wrangler dev` 的 D1 local 資料在 `.wrangler/state/`；`d1 execute --local` 要先用 migration 建表。
- Node 需 18+（本次 Node 22）。Windows 上 emoji 正常；headless 截圖環境可能顯示 □（字型問題，非 bug）。
- 截圖驗證可用 playwright（沙箱可用；`docs/` 有預覽圖）。
