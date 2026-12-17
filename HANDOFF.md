# BitStudy 交接文件（2026-12-16 v3.15）

給下一個接手嘅 AI／開發者。專案＝「位元書房 BitStudy」：開放的電腦知識電子書庫。
背景細節見 `AGENTS.md`、`docs/planning.md`（§1–§27）、`docs/feature-backlog.md`。

## 一、現在狀態（2026-12-16 v3.15）

- GitHub repo：<https://github.com/alanchan20121201-prog/bitstudy>（public，`main`）
- 主站（Cloudflare Worker）：<https://bitstudy.plaid-seeker.workers.dev>；Worker 版本 **0.8.0**（v3.13）；`/api/health` 回 `version: 0.8.0`、`features.suggestPr`（是否已設 Worker secret `GITHUB_TOKEN`）
- 鏡像：<https://alanchan20121201-prog.github.io/bitstudy/>（每次 push 自動更新）
- 建置：`npm run build` 通過（驗證時含本章與同時段其他新書為 **665 頁**；含 `404.html`、章節測驗頁 `/[lang]/books/<book>/<chapter>/quiz/`、書本測驗總覽 `/[lang]/books/<book>/quiz/`、`dist/_headers` CSP、`/<lang>/search-index/*.json`、`/<lang>/feed.xml`、`/sw.js`、`manifest.webmanifest`）
- 內容：《Python 入門》10 章 × 4 語（L1–L2）、《Python 進階》10 章 × 4 語（L3–L4）、《Python 專案實戰：自動化、資料與 API》10 章 × 4 語（L2–L3，v3.11）、《電腦的第一堂課：從開機到上網》10 章 × 4 語（L1，v3.14 新上架）、《用試算表做資料分析》10 章 × 4 語（L1，v3.16 新上架）、《JavaScript 入門》10 章 × 4 語（L2，v3.17 新上架）、《版本控制與 Git：從第一個 commit 到 GitHub 協作》10 章 × 4 語（L2，v3.18 新上架）、《安全上網、密碼與防詐入門》10 章 × 4 語（L1，v3.21 新上架；`track: basics`＋`extraTracks: [security]`）、《SQL 與關聯式資料庫》10 章 × 4 語（L2，v3.19 新上架）、《用 AI 工具提升工作效率》10 章 × 4 語（L1，v3.24 新上架）、《拆開一台電腦：零件總覽》10 章 × 4 語（L1，v3.24 新上架）、《什麼是網站：第一個 HTML/CSS 頁面》10 章 × 4 語（L1，v3.25 新上架）、《加密與網路安全：對稱、非對稱、雜湊與 VPN》10 章 × 4 語（L2，v3.26 新上架）、《大型語言模型與生成式 AI》10 章 × 4 語（L2，v3.27 新上架）
- 版本紀錄：`docs/planning.md` §16–§37（v3.5→v3.27）
- **沒有讀者帳號**：v3.9 已整組移除讀者登入（帳號頁、Email OTP、D1 同步、`/api/auth/*`、`/api/me`、`/api/sync`）。匿名回饋＋本機收藏／進度為準；站長後台（`/admin/`，用 `ADMIN_TOKEN`）照舊。舊 D1 表 `otp_codes`／`user_data`／`signup_events` 只留歷史資料。

## 二、自動化（以後唔使手動）

push `main` 會觸發 3 個 GitHub Actions：

- `.github/workflows/ci.yml`：validate、check-content、check-code、worker tests、build、check-links、check-a11y
- `.github/workflows/pages-mirror.yml`：`npm run build:mirror` → GitHub Pages
- `.github/workflows/deploy-worker.yml`：`npm ci` → 套用 `migrations/*.sql`（全部 IF NOT EXISTS，可重跑）→ `npm run build` → `wrangler deploy` → 同步 Worker secret `GITHUB_TOKEN`（由 repo secret `BITSTUDY_GITHUB_TOKEN`）；需要 repo secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`BITSTUDY_GITHUB_TOKEN`

其他 workflows：`health-check.yml`（每 6 小時）、`d1-backup.yml`（每週一 03:00 UTC，D1 export → artifact 保留 90 天）。
想手動 deploy：GitHub → Actions →「Deploy Worker to Cloudflare」→ Run workflow；或本機 `npm run deploy`。

## 三、Cloudflare / GitHub 資料

- **現時主站 account**：`4be33144d35bc6fddd51f4bd86bce426`（Plaid Seeker）→ `bitstudy.plaid-seeker.workers.dev`
- **舊 account（唔好搞錯）**：`1b1b96f58bdd78024fba111925929bec`（Cooked Guarantee）→ `bitstudy.cooked-guarantee.workers.dev`（舊版）
- 其他 accounts：`d9a009487297d10d32a69ec13e500d9c`（Edit Cloudflare Workers）、`b57431ae711652b29d650769307715ea`（Alanchan20121201@gmail.com's Account）
- D1：`bitstudy-db`，id `54cc9073-20d0-49f4-af3a-727114349263`；migrations `0001`–`0006`（`0005` = `feedback_replies`、`0006` = `proposals`）
- GitHub repo secrets：`CLOUDFLARE_API_TOKEN`（Workers Scripts Edit + D1 Edit + Account read）、`CLOUDFLARE_ACCOUNT_ID`、`BITSTUDY_GITHUB_TOKEN`（＝GitHub token，deploy workflow 會推成 Worker secret `GITHUB_TOKEN`，供「建議修改」自動開 PR）
- 本機 secrets（勿 commit；`.secrets/` 已 gitignore）：
  - `Desktop\BitStudy\.secrets\github_token`（scope `public_repo,workflow`）
- push 範例：`TOKEN=$(cat .secrets/github_token); git push "https://x-access-token:${TOKEN}@github.com/alanchan20121201-prog/bitstudy.git" main`
- 敏感資料提示：Cloudflare token、GitHub token 唔好貼去公開地方或寫入文件。

## 四、v3.9 做咗嘅改動（2026-12-16）

- **刪除讀者登入**：刪 `src/pages/[lang]/account.astro`；`src/config.ts` 移除 `LOGIN_ENABLED`；Header 移除帳號連結；`BaseLayout.astro` 移除 `BitStudySync` 同步程式；`worker/index.js` 移除 `/api/auth/*`、`/api/me`、`/api/sync` 及寄信（Resend／Brevo）程式，新增 `POST /api/admin/logout`（後台登出改用它）；`wrangler.jsonc` 移除 `vars.MAIL_FROM`；`src/i18n/ui.ts` 移除 25 個登入相關 key × 4 語；`sitemap.xml.ts` 移除 `account/`；隱私權政策四語改寫（沒有讀者帳號，只有站長後台 session cookie）；`scripts/test-worker.mjs` 改寫（7 tests：health、feedback、presence、admin login/回饋、admin users/audit、非 admin 403、已移除端點 404）。刪 `docs/optional-login.md`。
- **移除列印樣式**：`src/styles/global.css` 刪 `@media print` 整段（已有離線閱讀／PWA）。
- **修正 Service Worker 快取**：`public/sw.js` `CACHE` 由 `bitstudy-v1` → `bitstudy-v2`；cache-first 只保留 content-hash 的 `/_astro/`，`covers/`、`icons/`、`favicon.svg`、`manifest.webmanifest` 改為 network-first（解決更新後見到舊封面）。
- **changelog**：`src/data/changelog.ts` 補 v3.8.1、新增 v3.9 條目（四語）。
- **文件**：本檔、`docs/planning.md` §22、`docs/feature-backlog.md`、`AGENTS.md`、`README.md`、`docs/roadmap.md`、`NEXT-STEPS-zh-TW.md` 同步。
- 驗證：`npm run validate`、`npm run build` = **182 頁**、check-links、check-a11y 0 警、`npm run test:worker` 7/7。

## 四之二、v3.10 小改（2026-12-16）

- `src/pages/404.astro` 自訂 404 頁＋ `wrangler.jsonc` 的 `assets.not_found_handling: "404-page"`。
- `BaseLayout.astro` 加 og:url／og:site_name／og:locale／og:image／Twitter card；`public/og-image.png`（1200×630）。
- 章節標題加「複製本節連結」按鈕（`.heading-link`、i18n `copySectionLink`／`copiedSectionLink`）。
- 新增 `LICENSE`（程式碼 MIT、內容 CC BY-SA 4.0）；changelog 加 v3.10。
- 驗證：build 183 頁、check-links 6585、a11y 0 警、test:worker 7/7。

## 四之三、v3.11 新書（2026-12-16）

- 新書 `python-projects`《Python 專案實戰：自動化、資料與 API》10 章 × 4 語（L2–L3，240 分鐘）：`01-project-setup` … `10-capstone-pipeline`；封面 `public/covers/python-projects.svg`。
- `paths.ts`「後端與資料庫」加入 `python-projects` 第 3 步；changelog v3.11；docs 更新；`check-links.mjs` 忽略 `<pre>/<code>` 內的 href。
- 驗證：build **227 頁**、check-links 8885、a11y 0 警、validate 通過、test:worker 7/7。

## 四之四、v3.12 小技巧（2026-12-16）

- 《Python 入門》與《Python 進階》20 章，每章在 `:::exam` 前加一個 `:::tip[💡 小技巧]`（四語同步，validate-translations 通過）。
- changelog 加 v3.12。

## 四之五、v3.13：讀者「建議修改」→ 自動開 GitHub Pull Request（2026-12-16）

- Worker 0.8.0：`GET /api/suggest/source`、`POST /api/suggest`、`GET /api/suggest/mine`；`GET /api/admin/proposals`、`POST /api/admin/proposal-action`；`/api/health` 加 `features.suggestPr`。
- D1：`migrations/0006_proposals.sql`（`proposals` 表，已包含在 `0001_init.sql`）；`wrangler.jsonc` vars `GITHUB_REPO`、`GITHUB_BRANCH`。
- Worker secret `GITHUB_TOKEN`：`deploy-worker.yml` 新步驟「Sync Worker secrets (GITHUB_TOKEN)」用 repo secret `BITSTUDY_GITHUB_TOKEN` 自動推送。
- 閱讀頁：章節頁「建議修改」→ `<dialog class="suggest-dialog">`（Markdown 編輯、LCS 行級 diff、暱稱＋說明、PR 連結、localStorage `bitstudy:proposals` 我的提案狀態）。
- 後台：`admin.astro` 新增「修改建議（GitHub Pull Request）」卡片（diff 上色、合併並上線、關閉不採用＋留言）＋「待審修改建議」統計。
- i18n 29 個 `suggest*` key × 4 語；隱私權政策四語補資料說明；changelog v3.13；planning §26。
- 測試：`npm run test:worker` **12/12**（mock GitHub API）；Playwright E2E 全通過；validate、build 227 頁、check-links 8886、check-a11y 0 警。
- 注意：`GITHUB_TOKEN` 目前用站長的 classic token（scope `public_repo,workflow`）；正式可換 fine-grained token（只限此 repo 的 contents／pull requests）。

## 四之六、v3.15：測驗獨立成章節測驗頁＋書本測驗總覽；每題解析答完才顯示（2026-12-16）

- 閱讀頁：`remarkStripQuizzes` 把 `:::quiz`／`:::exam` 移走；章尾新增「本章測驗」入口卡（小測／大測數、題數、最佳成績）；章首最佳、側欄與本頁目錄加測驗連結。
- 新頁：章節測驗頁 `/[lang]/books/<book>/<chapter>/quiz/`（一頁到底、chips 跳轉、最佳成績）與書本測驗總覽 `/[lang]/books/<book>/quiz/`（每章最佳分／進度條）；書本頁加「測驗總覽」按鈕。
- 新模組 `src/lib/quiz.ts`：建置時從章節 Markdown 抽 quiz/exam 區塊，用 unified／remark 管線（＋shiki）渲染；`package.json` 新增 unified／remark-parse／remark-rehype／rehype-stringify／shiki 直接相依。
- 解析寫法：在該題選項後空一行寫 `> 解析：…`（blockquote → `<blockquote class="quiz-explain" hidden>`，按「核對答案」後只顯示已作答題目的解析；重新作答收起）。現有內容未有解析，待內容 AI 補。
- 搜尋索引跳過 quiz/exam；sitemap、changelog v3.15、AGENTS.md §4.3／§5／§7、docs/planning.md §28 更新。
- 驗證：build 447 頁、check-a11y 0 警、validate／check-code／test:worker 通過；Playwright 實測通過。
- ⚠️ 同時間另一個 session 喺 Desktop repo 寫新書（`javascript-intro`、`spreadsheet-data-analysis`，未追蹤）——commit 要逐個檔案 add，唔好包佢哋。

## 五、仍待做／注意

- **內容**：下一本《Python 專案實戰：自動化、資料與 API》（`docs/next-book-plan.md`，L2–L3，10 章）尚未開始；其餘 11 個方向未寫（`docs/book-plan.md`）。
- **可選功能未做**：Turnstile、線上編輯書（GitHub commit）、即時按讚（Durable Objects）、PDF 下載。（GitHub PR 建議已於 v3.13 實作，需 Worker secret `GITHUB_TOKEN`。）
- **D1 每週備份**：secrets 已齊；上次手動 run 在 secrets 更新前（Export 被 skip），新 token 之後要再手動 dispatch 一次驗證。
- **舊 D1 表**：`otp_codes`、`user_data`、`signup_events` 已無程式使用（保留歷史資料，未 DROP）。
- 每個新 session 的沙箱可能見唔到之前嘅 token → 由已連接的 `Desktop/BitStudy/.secrets/github_token` 讀。
- Cloudflare 有 4 個 account，部署／設 token 唔好揀錯（要 4be33… Plaid Seeker）。
- 本機 build：`Desktop\BitStudy` 冇 `node_modules`，先 `npm install`。

## 六、快速交接清單

1. `cd C:\Users\alanc\Desktop\BitStudy`
2. `npm install`（一次）
3. `npm run validate && npm run build`（227 頁）、`npm run test:worker`（12/12）
4. `git log --oneline -5`
5. 改完 → commit → push（用 `.secrets/github_token`）→ 等 GitHub Actions（CI、mirror、deploy-worker）
6. 線上驗證：<https://bitstudy.plaid-seeker.workers.dev/api/health>（version 0.8.0、`features.suggestPr: true`）
