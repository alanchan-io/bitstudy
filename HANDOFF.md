# BitStudy 交接文件（2026-12-17 v3.28）

給下一個接手嘅 AI／開發者。專案＝「位元書房 BitStudy」：開放的電腦知識電子書庫。
背景細節見 `AGENTS.md`。

## 一、現在狀態（2026-12-17 v3.28）

- GitHub repo：<https://github.com/alanchan-io/bitstudy>（public，`main`）
- 主站（Cloudflare Worker）：<https://bitstudy.plaid-seeker.workers.dev>；Worker 版本 **0.8.0**（v3.13）；`/api/health` 回 `version: 0.8.0`、`features.suggestPr`
- 鏡像：<https://alanchan-io.github.io/bitstudy/>（每次 push 自動更新）
- 建置：`npm run build` 通過；含 `404.html`、章節測驗頁 `/[lang]/books/<book>/<chapter>/quiz/`、書本測驗總覽 `/[lang]/books/<book>/quiz/`、`dist/_headers` CSP、`/<lang>/search-index/*.json`、`/<lang>/feed.xml`、`/sw.js`、`manifest.webmanifest`。
- 內容：**25 本書 × 10 章 × 4 語**（zh-hant／zh-hans／en／ja），**7 個方向**、**6 條學習路徑**；書單見 `AGENTS.md` §4.5 或 `content/books/`。v3.30（2026-12-26）新增 `database-basics`、`database-advanced`、`security-in-practice`、`website-deployment-seo` 四本。
- **書架現況（v3.30）**：書架為 25 本書（v3.28 定案 15 本，v3.29 新增 GitHub 兩本，v3.30 新增 AI／開源四本，v3.31 新增資料庫／資安／網站部署四本）；未出版的書單、路線圖、功能待辦、規劃方案等文件已刪除（見 §四）。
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
- push 範例：`TOKEN=$(cat .secrets/github_token); git push "https://x-access-token:${TOKEN}@github.com/alanchan-io/bitstudy.git" main`
- 敏感資料提示：Cloudflare token、GitHub token 唔好貼去公開地方或寫入文件。

## 四、v3.28 收尾改動（2026-12-17）

- 方向頁移除「規劃中書目」清單與統計，只顯示已上線冊數；`src/lib/plan.ts` 已刪。
- 學習路徑只保留已上架的書；`src/data/paths.ts` 刪走冇書嘅步驟與「伺服器與雲端管理」路徑；路徑頁不再顯示「即將推出」。
- 移除 5 個冇書嘅方向（`os`、`network`、`productivity`、`sysadmin`、`cs`）；`src/data/tracks.ts` 只剩 7 個有書方向；首頁／關於頁／i18n 的「12 個方向」改為「7 個方向」，學習路徑 7 條改為 6 條。
- 刪除 `docs/planning.md`、`docs/learning-map.md`、`docs/book-plan.md`、`docs/next-book-plan.md`、`docs/roadmap.md`、`docs/feature-backlog.md`（未出版的規劃文件）。
- i18n 移除 `comingSoon`／`trackPlannedTitle`／`trackPlanBadge`／`pathsComing`；`global.css` 移除 `.track-planned*` 與 `.path-step--soon`。
- changelog 加 v3.28。

## 五、注意

- 每個新 session 的沙箱可能見唔到之前嘅 token → 由已連接的 `Desktop/BitStudy/.secrets/github_token` 讀。
- Cloudflare 有 4 個 account，部署／設 token 唔好揀錯（要 4be33… Plaid Seeker）。
- 本機 build：`Desktop\BitStudy` 冇 `node_modules`，先 `npm install`。

## 六、快速交接清單

1. `cd C:\Users\alanc\Desktop\BitStudy`
2. `npm install`（一次）
3. `npm run validate && npm run build`、`npm run test:worker`（12/12）
4. `git log --oneline -5`
5. 改完 → commit → push（用 `.secrets/github_token`）→ 等 GitHub Actions（CI、mirror、deploy-worker）
6. 線上驗證：<https://bitstudy.plaid-seeker.workers.dev/api/health>（version 0.8.0、`features.suggestPr: true`）
