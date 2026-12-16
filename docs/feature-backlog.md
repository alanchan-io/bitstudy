# 功能待辦與完成紀錄（給功能 AI／下一位開發者）

> 2026-12-16 建立、同日更新（v3.7 功能批次）。此檔只列「網站功能」，教材撰寫規劃見 `docs/book-plan.md`、`docs/next-book-plan.md`。
> 動手前先取得使用者同意，並遵守 `AGENTS.md` 的先本地驗證→commit→push→部署流程。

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

1. **Email OTP 開放給所有讀者**：`RESEND_API_KEY` 已設定（存在 `.secrets/resend_api_key`）；尚餘：到 Resend 驗證自有網域 → 把 `wrangler.jsonc` 的 `MAIL_FROM` 改成該網域地址 → 重新 `wrangler deploy`。完成後線上測試登入並更新帳號頁文案。
2. **D1 備份啟用**：在 GitHub repo Secrets 加 `CLOUDFLARE_API_TOKEN`（D1 讀寫）與 `CLOUDFLARE_ACCOUNT_ID`（`4be33144d35bc6fddd51f4bd86bce426`），手動 dispatch `D1 weekly backup` 驗證。
3. ~~正式 D1 遷移（`migrations/0004_admin_audit.sql`）~~：已完成（已套用到正式 D1）。
4. **可選**：Turnstile／OAuth、線上編輯書（GitHub commit）、即時按讚（Durable Objects）、推薦系統、PWA／離線閱讀、RSS／更新日誌、搜尋同義詞、後台回饋回覆、完整 Lighthouse／axe 瀏覽器巡檢。

## 已實作（2026-12-16 第一批，v3.6）

隱私權政策頁、書本先修連結與版本／審閱資訊、學習路徑進度、寫書工具、後台回饋分頁篩選／CSV、SEO（sitemap／robots／JSON-LD）、健康檢查 workflow、安全標頭、教材類型標籤與搜尋篩選。詳見 `docs/planning.md` §16。
