# 位元書房 BitStudy

> 開放的電腦知識電子書庫：12 個方向、4 個等級（L1 入門 → L4 專業）、4 種語言（繁中／簡中／英文／日文）。
> 內容 CC BY-SA 4.0・程式碼 MIT。

目前是 **v3.9 功能版（2026-12-16）**：Astro 靜態網站 + 《Python 入門》10 章（L1–L2，四語）+ 《Python 進階》10 章（L3–L4，四語）+ 《Python 專案實戰》10 章（L2–L3，四語）+ 《電腦的第一堂課》10 章（L1，四語）＋ 分片式站內搜尋（文字＋程式碼，可按教材類型篩選；四語同義詞）＋ 書庫目錄 `/[lang]/books/`＋術語字典 `/[lang]/glossary/`＋測驗成績保存／閱讀工具（程式碼複製、字體大小、繼續閱讀）＋ 書本先修依賴圖＋ 相關書本／為你推薦＋ 更新日誌 `/[lang]/changelog/` 與 RSS `/[lang]/feed.xml`＋ PWA 離線閱讀＋ Cloudflare Worker 的匿名回饋與站長後台（回饋分頁／篩選／CSV／回覆紀錄；使用者管理／停權／角色調整＋操作紀錄）＋ 學習路徑進度＋隱私權政策頁＋SEO（sitemap／robots／JSON-LD）＋ CSP 安全標頭＋ GitHub Pages 靜態鏡像。全站頁尾與「關於」頁附 **AI 生成內容聲明**。主站：<https://bitstudy.plaid-seeker.workers.dev>；鏡像：<https://alanchan20121201-prog.github.io/bitstudy/>

> 預覽圖：`docs/preview-home-desktop.png`、`docs/preview-home-mobile.png`、`docs/preview-chapter-quiz.png`

---

## 快速開始

需要 Node.js 18 以上（本次用 Node 22 建置）。

```bash
npm install
npm run dev          # 本機開發： http://localhost:4321
npm run build        # 產出 dist/（182 頁＋CSP 的 dist/_headers＋搜尋 manifest/分片＋sitemap／robots＋feed.xml＋sw.js）
npm run build:mirror # GitHub Pages 靜態鏡像（base=/bitstudy/，停用 API）
npm run preview      # 預覽 build 結果
```

建置成功會產出 `dist/`（182 頁；另含 `/<lang>/search-index.json` manifest 與 `/<lang>/search-index/<book>.json` 分片、`/<lang>/feed.xml`、`/sw.js`、`/manifest.webmanifest`、`/_headers`（含 CSP hash）、`/sitemap.xml`、`/robots.txt`）。

```bash
python scripts/validate-content.py        # 內容結構檢查
python scripts/validate-translations.py   # 譯文與原文結構一致
python scripts/check-content.py           # 書本 metadata／prereq／i18n key／dunder／md 內鏈
python scripts/check-code.py              # 教材 python/json 程式碼語法
python scripts/content-report.py          # 各書四語章數／分鐘／字數與缺漏報告
node scripts/new-book.mjs <slug> --titles "繁中|简中|English|日本語" --dry-run  # 新書四語 book.md 骨架
node scripts/new-chapter.mjs <book> 01-files --titles "繁中|简中|English|日本語" --dry-run  # 章節骨架
npm run test:worker                       # Worker 測試（node:sqlite 模擬 D1）
node scripts/check-links.mjs              # 建置後內部連結＋#id
node scripts/check-a11y.mjs               # 建置後靜態無障礙檢查
npx wrangler d1 execute bitstudy-db --local --file=migrations/0001_init.sql  # 本機 D1 建表（含全部表）
npx wrangler d1 execute bitstudy-db --local --file=migrations/0004_admin_audit.sql  # 舊資料庫升級（audit_log）
npx wrangler dev                           # Worker＋D1＋靜態網站（http://localhost:8787）
```

---

## 目錄結構

```
bitstudy/
├─ content/books/
│  ├─ python-intro/                 # 《Python 入門》10 章（L1–L2）
│  │  ├─ zh-hant/  book.md + 01…10 .md
│  │  ├─ zh-hans/  …
│  │  ├─ en/       …
│  │  └─ ja/       …
│  └─ python-advanced/              # 《Python 進階》10 章（L3–L4）
│     ├─ zh-hant/  book.md + 01…10 .md
│     └─ …（zh-hans / en / ja）
├─ .github/workflows/  # pages-mirror.yml、ci.yml、health-check.yml、d1-backup.yml
├─ public/
│  ├─ favicon.svg
│  ├─ .nojekyll                     # GitHub Pages 停用 Jekyll
│  ├─ _redirects                    # 舊章節網址 301
│  └─ covers/python-intro.svg, python-advanced.svg
├─ worker/index.js                  # Cloudflare Worker：/api/*（匿名回饋、在線心跳、站長後台）
├─ migrations/0001_init.sql … 0005_feedback_reply.sql  # D1 schema（含 audit_log、feedback_replies）
├─ scripts/  # validate-*.py、check-content.py、check-code.py、check-links.mjs、check-a11y.mjs、test-worker.mjs、postbuild-headers.mjs、new-book.mjs、new-chapter.mjs、content-report.py、build-mirror.mjs
├─ src/
│  ├─ config.ts                     # SITE、BASE／withBase()、API_ENABLED
│  ├─ pages/[lang]/…                # 4 語系路由
│  │  ├─ index.astro                # 首頁
│  │  ├─ tracks/[track].astro       # 方向頁
│  │  ├─ books/[book]/index.astro   # 書本頁
│  │  ├─ books/[book]/[chapter].astro # 閱讀頁（含匿名回饋 dialog）
│  │  ├─ books/index.astro          # 書庫目錄（搜尋、篩選、閱讀狀態）
│  │  ├─ glossary.astro             # 術語字典（彙整 :::key 名詞卡）
│  │  ├─ search.astro               # 站內搜尋（分片載入、按書分組、鍵盤操作）
│  │  ├─ search-index.json.ts       # 搜尋 manifest（列出每書分片）
│  │  ├─ search-index/[book].json.ts # 每書搜尋索引分片
│  │  ├─ privacy.astro              # 隱私權政策與資料說明
│  │  ├─ paths/index.astro          # 學習路徑（含本機進度追蹤）
│  │  ├─ library.astro              # 我的收藏（本機）
│  │  └─ about.astro                # 關於（含 AI 生成內容聲明）
│  ├─ pages/sitemap.xml.ts, robots.txt.ts  # SEO 端點
│  ├─ pages/admin.astro             # 站長後台（分頁、篩選、搜尋、複製、CSV）
│  ├─ data/privacy.ts               # 四語隱私權政策內容
│  ├─ components/  Header / Footer / LevelBadge / BookCover（無封面時自動文字封面）
│  ├─ layouts/BaseLayout.astro      # head、hreflang、全站 script（測驗、toast、PWA）
│  ├─ data/tracks.ts, paths.ts      # 12 方向、7 路徑（四語）
│  ├─ i18n/ui.ts                    # 介面字串（四語）
│  ├─ plugins/remark-callouts.mjs   # :::tip / :::quiz … 外掛
│  ├─ lib/content.ts、search.ts、plan.ts  # 內容查詢／搜尋解析／book-plan 規劃解析
│  └─ styles/global.css             # 設計系統
├─ docs/planning.md, learning-map.md, hosting-fallback.md, next-book-plan.md, roadmap.md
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

- 4 語系首頁（含「所有書本」）、方向頁（12 方向皆有）、書本頁、章節閱讀頁、學習路徑頁、我的收藏頁、關於頁。
- 《Python 入門》10 章 × 4 語（40 篇）：L1 3 章、L2 7 章，依官方 Python 教學順序（第一程式 → 變數 → I/O → 控制流程 → 資料結構 → 模組 → 檔案 → 例外）。
- 《Python 進階》10 章 × 4 語（40 篇）：L3 4 章、L4 6 章（類別 → 迭代器 → 型別 → 測試 → CPython → 並行 → 非同步 → 效能 → 直譯器 → CLI 專案）。
- 《Python 專案實戰：自動化、資料與 API》10 章 × 4 語（40 篇）：L2–L3（專案思維 → 檔案自動化 → CSV／Excel → 文字、PDF 與正規表達式 → Web API → 網頁擷取 → 自動寄信與排程 → 命令列工具 → Tkinter 與 pytest → 整合專案）。
- 《電腦的第一堂課：從開機到上網》10 章 × 4 語（40 篇）：L1（認識電腦 → 開機與桌面 → 滑鼠與鍵盤 → 視窗與程式 → 檔案與資料夾 → 安裝應用程式 → 瀏覽器與搜尋 → 帳號與密碼 → 雲端與備份 → 數位安全與求助）。
- 《用試算表做資料分析》10 章 × 4 語（40 篇）：L1（試算表是什麼 → 輸入與格式化 → 公式入門 → 常用函式 → 查表與參照 → 清理資料 → 排序與篩選 → 圖表 → 樞紐分析表 → 實作分析報告）。
- 《JavaScript 入門》10 章 × 4 語（40 篇）：L2（第一行程式 → 值與型別 → 運算子與條件 → 迴圈 → 函式 → 陣列 → 物件 → 字串與模組 → DOM 與事件 → 非同步與 fetch）。
- 《版本控制與 Git：從第一個 commit 到 GitHub 協作》10 章 × 4 語（40 篇）：L2（為什麼要版本控制與開啟終端機 → 第一個儲存庫 → diff／restore／.gitignore → 分支與合併 → GitHub 遠端 → Pull Request 與 Code Review → stash／amend／rebase／reflog → 標籤與 bisect → hooks／Actions／LFS 與金鑰安全 → 開源貢獻）。
- 《安全上網、密碼與防詐入門》10 章 × 4 語（40 篇）：L1（網路風險與四字口訣 → 密碼與密碼句 → 密碼管理器、兩步驟驗證與通行金鑰 → 釣魚網站與假訊息 → 常見詐騙手法 → 惡意程式與可疑下載 → 個人資料與隱私 → 裝置、Wi-Fi 與備份 → 出事之後 → 每月的安全習慣）。
- 《SQL 與關聯式資料庫》10 章 × 4 語（40 篇）：L2（資料庫是什麼 → 建立資料表與寫入資料 → 條件篩選與排序 → 函式、彙總與分組 → JOIN → 子查詢、CTE 與檢視表 → 新增、修改、刪除與交易 → 資料表設計與正規化 → 索引、效能與 SQL 注入 → 實戰專案：書店資料庫）。
- 《加密與網路安全：對稱、非對稱、雜湊與 VPN》10 章 × 4 語（40 篇）：L2（威脅模型與古典密碼 → 對稱式加密：AES 與區塊模式 → 金鑰交換：Diffie–Hellman → 公開金鑰密碼學：RSA 與橢圓曲線 → 雜湊與密碼儲存 → 數位簽章與憑證 → TLS 與 HTTPS → Wi-Fi 安全：WEP、WPA2、WPA3 → VPN 與 WireGuard → 實務、金鑰管理與後量子密碼）。
- 《大型語言模型與生成式 AI》10 章 × 4 語（40 篇）：L2（大型語言模型是什麼 → 分詞、詞向量與上下文 → Transformer 與注意力 → 預訓練與對齊 → 提示工程 → 檢索增強與工具呼叫 → 文字生圖 → 語音、影片與多模態 → 幻覺、偏誤與評測 → 提示注入、安全與模型生態）。
- 《用 AI 工具提升工作效率》10 章 × 4 語（40 篇）：L1（認識 AI 工具 → 提示詞基本功 → 摘要與閱讀長文件 → 寫信、回覆與報告 → 試算表、公式與資料整理 → 簡報大綱、投影片與講稿 → 圖片與視覺素材 → 會議紀錄與逐字稿 → 查資料與事實查核 → 工作流、隱私與 30 天導入計畫）。
- 《拆開一台電腦：零件總覽》10 章 × 4 語（40 篇）：L1（電腦裡有什麼 → CPU → 主機板 → 記憶體 → 硬碟與固態硬碟 → 顯示卡與螢幕 → 電源、機殼與散熱 → 連接埠與周邊 → 筆電、手機與迷你電腦的零件 → 看懂規格、升級與選購）。
- 《什麼是網站：第一個 HTML/CSS 頁面》10 章 × 4 語（40 篇）：L1（網站與網頁 → 第一個 HTML 頁面 → 文字與清單 → 連結與圖片 → 表格與語意標籤 → CSS 入門 → 盒子模型 → Flexbox 與 Grid 版面 → 響應式設計 → 實作專案：個人作品集首頁）。
- 難度順序：入門 L1–L2 → 進階 L3–L4，書內與跨書皆由易到難。
- 每章：例題（每節至少 2 個）、小技巧、常見錯誤、試試看、挑戰題、名詞卡、互動小測、大測（12 題）。
- 全站文案採標準書面語（繁中／簡中）。
- 深色模式、語言切換（記住選擇）、閱讀進度條、閱讀進度紀錄、讚／收藏（存 localStorage）。
- **沒有讀者帳號**（v3.9 起已移除登入與雲端同步）：全部內容免登入可讀；讚、收藏與閱讀進度只儲存在瀏覽器（localStorage）。
- **匿名回饋**（免登入）：章節頁「建議修改／回報問題」→ `POST /api/feedback` → D1 `feedback` 表（同 IP 每日 100 則）。
- **建議修改 → GitHub Pull Request**（免登入，v3.13）：章節頁「建議修改」可編輯 Markdown 原文、檢視差異、填寫暱稱與說明，送出後自動建立 `suggestion/<短碼>` 分支與 Pull Request，由站長審核合併；站長後台可看 diff、合併或關閉。需要 Worker secret `GITHUB_TOKEN`（D1 `proposals` 表，migration 0006）。
- **站長後台** `/admin/`：以 `ADMIN_TOKEN` 登入；顯示即時在線人數（`POST /api/presence` 心跳）、匿名回饋管理（伺服器端每頁 20 筆分頁、狀態篩選、關鍵字搜尋、筆數統計、一鍵複製、CSV 匯出）、使用者管理（分頁、搜尋、角色／狀態篩選；停權／恢復、設為站長／取消站長，保護站長本人）與操作紀錄（稽核日誌）。
- **站內搜尋** `/[lang]/search/`：建置時產生 manifest（`/<lang>/search-index.json`）與每書分片（`/<lang>/search-index/<book>.json`），首次只載 manifest，搜尋時按類型篩選並以最多 6 並行載入分片（記憶體快取）；支援多關鍵字（空格分隔）、範圍（全部／文字／程式碼）、教材類型、按書分組結果、命中高亮、跳到小節、按 `/` 聚焦、↑↓ 移動；零後端、零外部服務，鏡像也可用。
- **書庫目錄** `/[lang]/books/`：全部已上架書卡片（封面、等級、類型、摘要、章數／時間），可搜尋與按方向／類型／等級／閱讀狀態（未開始／閱讀中／已完成）篩選；沒有封面圖的書由 `BookCover.astro` 自動產生漸層文字封面。
- **術語字典** `/[lang]/glossary/`：建置時彙整全部 `:::key` 名詞卡（目前每語 150 個術語），可用關鍵字與書本篩選，附原文出處連結；頁尾有連結。
- **先修依賴圖**：書本頁顯示先修書與「讀完可以接著讀」；學習路徑頁新增「書本先修關係」總覽；`check-content.py` 驗證 prereq。
- **互動測驗成績**：小測／大測核對後保存最佳成績（本機 `bitstudy:quiz-results`＋章節進度 `quizzes`），章節頁顯示章內測驗最佳。
- **閱讀工具**：程式碼區塊複製按鈕、字體大小 A−／A／A+（記憶於本機）、書本頁「繼續閱讀」與目錄已讀狀態。
- **學習路徑進度**：`/[lang]/paths/` 每步可勾選完成，顯示各路徑進度條與百分比、可重設；存於 localStorage。
- **書本頁資訊**：先修書名為可點擊連結；可顯示適用版本（`appliesTo`）與最後審閱日期（`reviewedAt`）；含 `Book`／`LearningResource` JSON-LD。
- **隱私權政策**：`/[lang]/privacy/`（四語）說明匿名回饋、在線心跳、localStorage 與第三方服務的資料處理方式；頁尾有連結。
- **SEO／安全**：`/sitemap.xml`、`/robots.txt`、全站 `WebSite` JSON-LD；`npm run build` 由 `scripts/postbuild-headers.mjs` 產生 `dist/_headers`：`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`、HSTS 與 `Content-Security-Policy`（inline script sha256 hash）；GitHub Actions：CI（push/PR）、每 6 小時健康檢查、每週 D1 備份（需 secrets）、鏡像自動部署。
- **AI 生成內容聲明**：全站頁尾與「關於」頁註明教材與網站內容由 AI 工具協助生成、整理、翻譯並經站長審閱，仍可能存在錯誤，歡迎回報。
- **全站錯誤 toast**：回饋的 429／5xx／網路錯誤會顯示四語提示。
- **GitHub Pages 靜態鏡像**：`npm run build:mirror`（無 API，閱讀、測驗、收藏、進度可用）；詳見 `docs/hosting-fallback.md`。
- **搜尋同義詞**：`/[lang]/search/` 自動把同義詞一併搜尋（四語，例：函式↔函數↔function）。
- **推薦**：書本頁「相關書本」；書庫目錄「為你推薦」（依收藏／閱讀進度，在裝置端計算）。
- **更新日誌與 RSS**：`/[lang]/changelog/`、`/[lang]/feed.xml`。
- **PWA／離線閱讀**：可安裝到主畫面；離線時可開啟已看過的頁面（`public/sw.js`、`/[lang]/offline/`）。
- **後台回饋回覆**：站長可在後台為匿名回饋加上回覆紀錄（D1 `feedback_replies`，migration 0005）。
- 響應式手機／平板／電腦版面；SEO 基礎：`hreflang`、canonical、meta。

### 還沒有（下一階段）

直接線上編輯書（GitHub commit）、即時按讚（Durable Objects）、Turnstile、PDF 下載、其他方向的書（下一本規劃見 `docs/next-book-plan.md`；冊數規劃見 `docs/book-plan.md`；功能待辦見 `docs/feature-backlog.md`）。詳見 `docs/planning.md` 第 12–26 節。

---

## 部署（Cloudflare Workers + D1）

```bash
npm run build
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0001_init.sql   # 第一次（含 feedback）
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0002_feedback.sql  # 舊資料庫升級
npx wrangler deploy
```

- `wrangler.jsonc`：`main: worker/index.js`、`assets.directory: ./dist`、D1 binding `DB`；站長後台需 secret `ADMIN_TOKEN`（`wrangler secret put ADMIN_TOKEN`）、可選 `AUTH_PEPPER`（IP 雜湊鹽）。
- 靜態鏡像：推送到 `main` 會觸發 `.github/workflows/pages-mirror.yml` 部署 GitHub Pages（需在 repo Settings → Pages → Source 選 GitHub Actions）；詳見 `docs/hosting-fallback.md`。
- 沒有 Cloudflare 登入時可用 `npx wrangler deploy --temporary`（temporary account，60 分鐘內以 claim URL 認領）。
- GitHub Actions 自動部署 Worker：`.github/workflows/deploy-worker.yml`（push `main` 或手動 Run workflow）會套用 `migrations/*.sql`、建置並 `wrangler deploy`；需要 repo secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`（與每週 D1 備份相同），未設定時 warning 略過。
- 上線前記得改 `astro.config.mjs` 的 `site` 與 `src/config.ts` 的 `SITE.github`。

---

## 版權

- 作者／維護者：Alan Chan（<https://github.com/alanchan20121201-prog>）
- 內容：CC BY-SA 4.0
- 程式碼：MIT
