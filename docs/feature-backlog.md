# 功能待辦與完成紀錄（給功能 AI／下一位開發者）

> 2026-12-16 建立、同日更新。此檔只列「網站功能」，教材撰寫規劃見 `docs/book-plan.md`、`docs/next-book-plan.md`。
> 動手前先取得使用者同意，並遵守 `AGENTS.md` 的先本地驗證→commit→push→部署流程。

## 已實作（2026-12-16 功能批次）

| 項目 | 內容 |
| --- | --- |
| 隱私權政策頁 | `/[lang]/privacy/`（四語，`src/data/privacy.ts`＋`src/pages/[lang]/privacy.astro`）；頁尾連結 |
| 書本先修／版本資訊 | `prereq` slug 轉本地化書名連結；schema 可選 `reviewedAt`、`appliesTo`（YAML 日期自動轉字串）；Python 兩書已填 |
| 學習路徑進度 | `/[lang]/paths/` 每步 checkbox、localStorage `bitstudy:paths-progress`、進度條與百分比、重設按鈕 |
| 寫書工具 | `scripts/new-book.mjs`（四語 book.md 骨架、`--dry-run`）；`scripts/content-report.py`（各書四語章數／分鐘／字數與不一致警告） |
| 後台回饋分頁／篩選／CSV | `GET /api/admin/overview` 支援 `limit`（1–200）、`offset`、`status`、`q` 與 `feedbackMeta`；`GET /api/admin/feedback-export`（CSV 含 BOM、≤5000 筆）；後台每頁 20 筆、上一頁／下一頁、250ms debounce 搜尋、匯出按鈕 |
| SEO | `src/pages/sitemap.xml.ts`、`src/pages/robots.txt.ts`；`BaseLayout` 可選 `jsonLd` prop；`WebSite`／`Book`／`LearningResource` JSON-LD |
| 健康檢查 | `.github/workflows/health-check.yml`（每 6 小時檢查主站 `/api/health`、搜尋頁、鏡像首頁與鏡像搜尋索引；失敗由 GitHub 通知擁有者） |
| 安全標頭 | `public/_headers`（Cloudflare 靜態資產實際套用）＋ Worker `withSecurityHeaders` 備援：`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`、HSTS；已線上 curl 驗證 |
| 教材類型標籤 | schema 可選 `type`（language／systems／devdata／security／ai／literacy）；Python 兩書 `language`；搜尋索引加 `ty`；搜尋頁「教材類型」下拉（`?subject=`） |

## 仍待辦

### P1（高價值）
1. **Worker 自動化測試放入 repo**：`scripts/test-worker.mjs` 以 Node 模擬 D1，覆蓋 auth／sync／feedback／presence／admin（含新分頁、篩選、CSV）與限流；納入 `package.json` script 與 CI。
2. **D1 定期備份**：GitHub Actions 每週 `wrangler d1 export` 上傳 artifact（需先取得使用者同意把 Cloudflare API token 放 GitHub Secrets）。

### P2（中長期）
3. **使用者停權／角色管理 API＋後台按鈕**：Worker 的 `currentUser` 已擋 `suspended`，但尚無後台切換 API；需使用者明確要求再做，並防止誤鎖站長自己。
4. **Email OTP 啟用**（等 Resend API key）：`wrangler secret put RESEND_API_KEY`、設定正式 `MAIL_FROM` 網域、驗證 request-code／verify／login、更新帳號頁四語文案。
5. **無障礙／效能完整巡檢**：Lighthouse、鍵盤操作、dialog focus trap、色彩對比、列印樣式。
6. **搜尋增強**：類型標籤同時顯示在書本頁／方向頁；搜尋結果按書／章分組、同義詞或別名表、零結果建議。
7. **後台使用者搜尋／分頁**（目前仍固定最近 50 筆）。

### P3（可選長期）
- 術語字典頁 `/[lang]/glossary/`（彙整 `:::key` 名詞卡）。
- 首頁／書架對 82 本書的規模化：方向頁分組／篩選、每本書封面 `public/covers/*.svg`、最後更新時間。
- 內容更新 RSS、公開更新日誌、PWA／離線閱讀。
- 即時按讚／推薦系統（Durable Objects 或額外額度，先評估免費額度，暫不建議）。
- 內容檢查工具：四語 `ui.ts` key 缺漏自動檢查、缺封面／四語字數落差警告、build 時提醒 draft 書。
- 隱私政策／AI 內容聲明頁的無障礙與翻譯校對。
