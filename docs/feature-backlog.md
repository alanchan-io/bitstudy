# 功能待辦與完成紀錄（給功能 AI／下一位開發者）

> 2026-12-16 建立、同日更新（v3.7 功能批次、v3.8 功能批次）。此檔只列「網站功能」，教材撰寫規劃見 `docs/book-plan.md`、`docs/next-book-plan.md`。
> 動手前先取得使用者同意，並遵守 `AGENTS.md` 的先本地驗證→commit→push→部署流程。

## 已實作（2026-12-16 v3.13：讀者「建議修改」→ 自動開 GitHub Pull Request）

| # | 項目 | 內容摘要 |
| --- | --- | --- |
| 1 | Worker `/api/suggest*` | `GET /api/suggest/source`（讀原文＋sha）、`POST /api/suggest`（驗證、限流每 IP 每日 5 件／全站 30 件、GitHub API 建 `suggestion/<8 hex>` 分支、PUT Markdown、開 PR＋標籤 `suggestion`、寫 D1 `proposals`）、`GET /api/suggest/mine`（以 GitHub 刷新狀態）；Worker 0.8.0、`features.suggestPr` |
| 2 | 站長後台審核 | `GET /api/admin/proposals`（D1 待審＋GitHub diff patch；順便同步在 GitHub 側已合併／關閉的狀態）、`POST /api/admin/proposal-action`（squash merge／close＋留言，寫 `audit_log` `proposal.merge`／`proposal.close`）；`admin.astro` 新增「修改建議（GitHub Pull Request）」卡片＋「待審修改建議」統計＋留言 dialog |
| 3 | 閱讀頁編輯器 | 章節頁「建議修改」改開 `<dialog>`：載入 Markdown 原文、textarea 編輯、行級 LCS diff（`+N −M`）、暱稱／修改說明、送出後顯示 PR 連結；localStorage `bitstudy:proposals` 記錄並顯示待審核／已合併／已關閉 |
| 4 | D1／設定 | `migrations/0006_proposals.sql`（`proposals` 表）＋ `0001_init.sql` 同步；`wrangler.jsonc` vars `GITHUB_REPO`、`GITHUB_BRANCH`；Worker secret `GITHUB_TOKEN`（deploy-worker workflow 由 repo secret `BITSTUDY_GITHUB_TOKEN` 推送） |
| 5 | i18n／文件／測試 | `ui.ts` 29 個 `suggest*` key × 4 語；隱私權政策四語補資料說明；changelog v3.13、planning §26；`test-worker` 12/12（mock GitHub）；Playwright E2E 全通過 |

## 已實作（2026-12-16 v3.9：移除讀者登入與列印樣式、快取修正）

| # | 項目 | 內容摘要 |
| --- | --- | --- |
| 1 | 移除讀者登入（整組） | 刪 `src/pages/[lang]/account.astro`、`LOGIN_ENABLED`、`BitStudySync`、worker `/api/auth/*`、`/api/me`、`/api/sync`、寄信（Resend／Brevo）程式、`wrangler.jsonc` 的 `vars.MAIL_FROM`、25 個相關 i18n key × 4 語、sitemap 的 `account/`、`docs/optional-login.md`；新增 `POST /api/admin/logout`；`/api/health` 移除 `features.emailLogin`（version 0.7.0）；`privacy.ts` 四語改寫（沒有讀者帳號，只保留站長後台 `bs_session`） |
| 2 | 移除列印樣式 | `src/styles/global.css` 刪除整個 `@media print`（已有離線閱讀／PWA） |
| 3 | Service Worker 快取修正 | `CACHE` v1 → v2；只有 content-hash 的 `/_astro/` 是 cache-first；`covers/`、`icons/`、`favicon.svg`、`manifest.webmanifest` 改為 network-first |
| 4 | 更新日誌與文件 | `src/data/changelog.ts` 補 v3.8.1＋v3.9（四語）；HANDOFF、NEXT-STEPS、AGENTS、README、roadmap、planning §22 |
| 5 | Worker 測試 | `scripts/test-worker.mjs` 7/7：移除 4 個登入／寄信測試，改用 DB seed helper 測 admin users／audit，新增「已移除端點回 404」測試 |

## 已實作（2026-12-16 晚，v3.8.1：免費寄信＋作者署名）

| # | 項目 | 內容摘要 |
| --- | --- | --- |
| 1 | Brevo 免費寄信 | Worker 0.6.0：`sendOtpEmail()` 支援 Brevo（`BREVO_API_KEY` ＋ `BREVO_FROM`，可用已驗證 Gmail 寄件者、免費每日 300 封、不必買網域；Brevo 優先於 Resend）；`features.emailLogin` 改認兩者；test-worker 加 Brevo 測試（共 10 tests）；docs/optional-login.md 補「不用買網域的免費做法」 |
| 2 | 作者署名 Alan Chan | `SITE.author = 'Alan Chan'`、`SITE.authorUrl`；頁尾 `© 2026 位元書房 BitStudy · Alan Chan`、首頁 hero、關於頁作者卡、書本頁維護者、封面 SVG（修正 L1→L2／L3→L4／10 chapters）、`<meta name="author">`、WebSite／Book JSON-LD author |
| 3 | 一鍵部署 workflow | `.github/workflows/deploy-worker.yml`（commit `0040869`）：push main／手動 → migrations → build → wrangler deploy；需 repo secrets（已有）；第一次 run：migrations 成功、deploy 失敗（token 缺 Workers Scripts:Edit，待使用者更新） |

## 已實作（2026-12-16 晚，v3.8）

| # | 項目 | 內容摘要 |
| --- | --- | --- |
| 1 | 搜尋同義詞 | `src/data/search-synonyms.ts`（40 組跨語系同義詞，例如 函式／函數／函数／function／関数）；`search.astro` 按詞組展開（每組任一詞命中即算），抽換高亮、片段與相關度計分；狀態列顯示「已套用同義詞：…」（四語 `searchSynonymHint`） |
| 2 | 推薦系統 | 書本頁「相關書本」（規則：先修／後續 20／12 分、同方向 3 分、同類型 2 分、標籤重疊、等級相近 1 分；顯示理由 `recNext`／`recPrereq`／`recSameTrack`／`recSameTag`）；書庫目錄「為你推薦」依 `bitstudy:favorites` 與 `bitstudy:progress` 在裝置端計算（最多 3 本，理由「因為你收藏了《…》／因為你正在讀《…》」，不上傳）；`data-prereq` 作為加權 |
| 3 | 更新日誌＋RSS | `src/data/changelog.ts`（v3.1–v3.8，四語）、`/[lang]/changelog/` 頁、`/[lang]/feed.xml` RSS（含 `atom:link`）、BaseLayout `<link rel="alternate" type="application/rss+xml">`、頁尾「更新日誌」連結、sitemap 加入 |
| 4 | 後台回饋回覆 | `migrations/0005_feedback_reply.sql`＋`0001_init.sql` 新增 `feedback_replies` 表；`POST /api/admin/feedback-reply`（requireAdmin；`id` 驗證、`reply` ≤2000、查無回饋 404、空字串清除）；`adminOverview` 以 LEFT JOIN 回傳 `reply`／`replied_at`；`feedback-export` CSV 加 `reply,replied_at`；`feedbackFilter` 搜尋含回覆；`admin.astro` 表格新增「回覆」欄＋「回覆／編輯回覆」按鈕＋ `<dialog>` 編輯器（`#feedback-reply-dialog`） |
| 5 | PWA／離線閱讀 | `public/manifest.webmanifest`、`public/icons/icon-192.png`／`icon-512.png`／`apple-touch-icon.png`、`public/sw.js`（導覽 network-first → 快取 → 離線頁；靜態資源 cache-first；其他同源 GET network-first；跳過 `/api/`、`/admin/`；快取上限 400 筆；以 `registration.scope` 計算 base，支援鏡像 `/bitstudy/`）；`/[lang]/offline/` 離線頁（四語）；BaseLayout `<link rel="manifest">`、`apple-touch-icon`、`<html data-sw-url>` 與 service worker 註冊；CSP 加 `worker-src 'self'` |
| 6 | 瀏覽器 Lighthouse／axe 巡檢修錯 | 用 Playwright + axe-core 於 16 個頁面（含深色模式）檢查並修正：顏色對比（`--lv1` 改 `#1b6a49`、`.spine` 背景亮度 30%＋取消 `.spine__num` opacity、callout tip `#8a6000`／warning `#a04618`、`.path-step--soon` 移除 opacity）、`summary` aria-label 含可見文字、字體大小按鈕 aria-label 含 `A−／A／A+`、移除 `li.reader-tools` 的 `role=group`；另以 Playwright 驗證搜尋同義詞、為你推薦、相關書本、更新日誌、RSS、service worker、離線導覽、鏡像 base 路徑（共 35 項全通過；預覽環境的 404 僅為 `/api/*`，正式 Worker 有對應 API） |

## 已實作（2026-12-16 第二批，v3.7）

| # | 項目 | 內容摘要 |
| --- | --- | --- |
| 1 | 內容品質 CI＋寫書工具 | `scripts/check-content.py`（書本 metadata、track／type、cover 存在、prereq 有效、四語章節檔名一致、`ui.ts` key／placeholder 一致、dunder、md 內鏈）、`scripts/check-code.py`（Python ast／JSON 語法，1704 區塊）、`scripts/check-links.mjs`（建置後 href＋#id）、`scripts/new-chapter.mjs`、升級 `new-book.mjs`／`content-report.py`；`.github/workflows/ci.yml`；修掉 zh-hans 缺 9 個 key（原本 fallback 繁中） |
| 2 | 可擴展搜尋 | manifest `/<lang>/search-index.json` ＋每書分片 `/<lang>/search-index/<book>.json`；搜尋頁首次只載 manifest，按類型篩選後以 6 並行載入分片並快取、顯示進度、失敗部分提示、結果按書分組（書名＋類型＋筆數）、`/` 聚焦、↑↓ 移動；共用解析 `src/lib/search.ts` |
| 3 | 互動測驗成績 | 每題組最佳成績存 `bitstudy:quiz-results` 並寫入章節進度 `quizzes`（可同步 D1）；題組顯示最佳成績、章節頁顯示章內測驗最佳；閱讀進度存檔保留 quizzes |
| 4 | Worker 測試 | `scripts/test-worker.mjs`（`node:test`＋`node:sqlite` D1 mock＋Resend mock），9 個測試涵蓋 auth／OTP／sync／feedback／presence／admin 分頁篩選 CSV／使用者管理／限流；`npm run test:worker`；修正 presence `//` 與 sync 空 key |
| 5 | D1 備份 | `.github/workflows/d1-backup.yml`（每週一 03:00 UTC＋手動；需 repo secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`；缺 secrets 時 warning 並略過；`wrangler d1 export`、sha256、artifact 保留 90 天） |
| 6 | 無障礙巡檢 | `scripts/check-a11y.mjs`（174 頁、0 錯 0 警告）：html lang／skip-link／main#main／唯一 h1／img alt／表單 label／按鈕連結名稱／重複 id／dialog 名稱／tabindex；修正 root／admin skip-link、Header `aria-current`、dialog `aria-describedby`＋焦點返回、全域 `[hidden]{display:none!important}`（修復 hidden 按鈕仍顯示） |
| 7 | 術語字典 | `/[lang]/glossary/`：建置時解析所有 `:::key` 名詞卡（每語 150 個術語），書本 chips、關鍵字搜尋（`/`、`?q=`）、書本篩選、出處連結；頁尾與 sitemap 加入 |
| 8 | 先修依賴圖 | 書本頁「讀完可以接著讀」；`/[lang]/paths/` 新增「書本先修關係」；`check-content.py` 驗證 prereq 存在／非自己 |
| 9 | CSP | `scripts/postbuild-headers.mjs` 掃描 dist 內聯可執行 script 計算 sha256，寫入 `dist/_headers` 的 `Content-Security-Policy`（7 個 hash）；`npm run build` 自動執行 |
| 10 | Email OTP 準備 | `/api/health` 加 `features.emailLogin`；OTP 全流程測試覆蓋；2026-12-16 `RESEND_API_KEY` 已設定、可寄出驗證碼（`emailLogin: true`），但 `MAIL_FROM` 仍為測試寄件者 `onboarding@resend.dev`——只有站長信箱收得到（其他讀者 502 `send_failed`，帳號頁顯示「登入功能目前僅限站長測試」） |
| 11 | 後台使用者管理＋審計 | `migrations/0004_admin_audit.sql`（`audit_log`）；`GET /api/admin/users`、`POST /api/admin/user-action`（suspend／activate／promote／demote、不可改自己、保護 admin-local、停權即刪 sessions、寫審計）、`GET /api/admin/audit`；後台使用者篩選／分頁／操作按鈕＋操作紀錄卡片 |
| 12 | 82 本書規模化 | `src/lib/plan.ts` 解析 `book-plan.md` §4；`BookCover.astro` 自動文字封面；新書庫目錄 `/[lang]/books/`（搜尋、方向／類型／等級／閱讀狀態篩選、URL 同步）；首頁只列前 4 本＋連結；方向頁統計與規劃中書目；Header 加「書庫」 |
| 13 | 閱讀體驗 | 程式碼複製按鈕（`.code-copy`）、字體大小 A−／A／A+（`bitstudy:fontsize`）、書本頁「繼續閱讀」＋目錄已讀標記、列印樣式（白底黑字、隱藏介面） |

## 仍待辦（需要使用者提供或決定）

1. ~~Email OTP／讀者登入~~：2026-12-16 v3.9 已整組移除（見 `docs/planning.md` §22）。
2. **D1 每週備份**：repo secrets 已設好；上一次 `D1 weekly backup` 在 secrets 更新之前跑（Export 步驟被 skip），新 token 之後仍未驗證——到 Actions →「D1 weekly backup」→ Run workflow 跑一次。
3. ~~正式 D1 遷移（`migrations/0004_admin_audit.sql`、`0005_feedback_reply.sql`）~~：已完成並已部署。
4. **仍待使用者／憑據**：Turnstile、線上編輯書（GitHub commit，需要 Worker 內的 GitHub token）、即時按讚（Durable Objects，需 Cloudflare 部署設定）、PDF 下載。（~~GitHub PR 流程~~：v3.13 已實作，需要 Worker secret `GITHUB_TOKEN`。）
5. **內容**：下一本《Python 專案實戰：自動化、資料與 API》（`docs/next-book-plan.md`）及其他方向的書（`docs/book-plan.md`）。

## 已實作（2026-12-16 第一批，v3.6）

隱私權政策頁、書本先修連結與版本／審閱資訊、學習路徑進度、寫書工具、後台回饋分頁篩選／CSV、SEO（sitemap／robots／JSON-LD）、健康檢查 workflow、安全標頭、教材類型標籤與搜尋篩選。詳見 `docs/planning.md` §16。
