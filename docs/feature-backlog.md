# 功能待辦建議（給功能 AI／下一位開發者）

> 2026-12-16 建立。此檔只列「網站功能」待辦，教材撰寫規劃見 `docs/book-plan.md`、`docs/next-book-plan.md`。
> 狀態皆為「建議、未實作」；動手前請先取得使用者同意，並遵守 `AGENTS.md` 的先本地驗證→commit→push→部署流程。

## 已上線基線（2026-12-16）

- 站內搜尋（`/[lang]/search/`、四語靜態索引）：文字＋程式碼、多關鍵字、範圍篩選、高亮、小節錨點。
- 站長後台回饋：狀態篩選、關鍵字搜尋、筆數統計、一鍵複製。
- AI 生成內容聲明（頁尾＋關於頁，四語）。
- Python 兩書四語審查修正；`astro build` 166 頁；主站與鏡像已部署。

## P1：高價值、近期可做

### 1. 隱私權政策與資料說明頁 `/[lang]/privacy/`（四語）
- **為什麼**：網站已有匿名回饋（含 IP 雜湊、可選聯絡方式）、在線心跳（隨機 visitorId、目前頁面）、可選 Email 登入（Email 雜湊、session cookie）、localStorage，以及 Cloudflare／GitHub Pages 託管；目前沒有集中的資料說明頁。
- **做什麼**：說明收集哪些資料、用途、保存期限、Cookie／localStorage 使用、第三方（Cloudflare、Resend 若啟用）、使用者如何要求刪除或更正（聯絡方式）、不蒐集未滿 13 歲資料等；Footer 新增連結。
- **備註**：非法律意見，必要時請使用者找專業人士確認。

### 2. 學習路徑進度追蹤
- **現況**：`/[lang]/paths/` 目前仍顯示「完整步驟與進度功能籌備中」。
- **做什麼**：每條路徑的步驟可打勾（localStorage，例如 `bitstudy:path-progress`），顯示完成百分比與「繼續」按鈕；可選：登入後併入 D1 同步（可放進現有 `user_data.progress` 的自訂 key 或新欄位，需改 Worker 時先測試）。
- **注意**：`src/data/paths.ts` 的步驟之後需對應 `docs/book-plan.md` 的新書名與 slug。

### 3. 書本頁先修連結與版本／審閱資訊
- **現況**：書本頁 `book.prereq` 直接輸出 slug（例如 `python-intro`）並用「、」串接，不是可點選的本地化書名。
- **做什麼**：把 prereq 轉成連到該書本地化書名頁的連結；在 frontmatter/schema 增加可選 `reviewedAt`、`appliesTo`（適用版本），書本頁顯示「最後審閱」與版本資訊。

### 4. 寫書輔助工具（給教材 AI／維護者）
- `scripts/new-book.mjs`：輸入 book slug／中英文書名／track／level，產生四語 `book.md` 與章節骨架（含 callout 範本）。
- `scripts/content-report.py`：列出各書章數、字數、缺檔語言、缺小節；方便追蹤 82 本核心進度。
- 先確認使用者需要，避免增加太多工具。

### 5. 後台回饋分頁與匯出
- **現況**：`GET /api/admin/overview` 的 feedback 固定 `LIMIT 100`，無分頁；篩選只在目前載入的 100 筆內。
- **做什麼**：加 `limit/offset`（或 `page`）與 `status` 查詢參數，後台加分頁控制；加「匯出 CSV」按鈕（前端由已載入資料產生，不需新 API）。

## P2：中長期

### 6. SEO 基礎建設
- `sitemap-index.xml`／`sitemap-0.xml`（含四語 `hreflang` 或每語 sitemap）、`robots.txt`、書籍頁 JSON-LD（`Book`／`LearningResource`）、`og:image`。目前只有 title／description／canonical／hreflang。

### 7. 健康監控與 D1 備份
- GitHub Actions 定時（例如每 6 小時）curl `/api/health` 與鏡像首頁，失敗建立 issue 或通知；每週 `wrangler d1 export` 上傳為 artifact（需把 Cloudflare API token 放 GitHub Secrets，先取得使用者同意）。
- 目的：Cloudflare 額度或部署異常時及早知道，D1 資料可還原。

### 8. Worker 自動化測試放入 repo
- 目前 Worker（`worker/index.js` 720 行）先前以臨時 Node 腳本模擬 D1 測試，未見持久化測試檔。
- 做什麼：新增 `scripts/test-worker.mjs`（Node 模擬 D1 最小實作，測 auth／sync／feedback／presence／admin／限流），納入 `package.json` script 與 GitHub Actions。

### 9. 無障礙與安全標頭巡檢
- 檢查鍵盤操作（選單、dialog focus trap、quiz）、色彩對比、`prefers-reduced-motion`、圖片 alt／`aria-label`；在 `worker/index.js` 或 `_headers` 加 CSP、`X-Content-Type-Options`、`Referrer-Policy`、`Permissions-Policy` 等基本標頭（注意不要影響 Astro inline script 與 Cloudflare 注入）。

### 10. 教材類型標籤與搜尋篩選
- 依 `docs/book-plan.md` 的六大類型（程式語言與工程、系統與原理、開發與資料、安全與隱私、AI 與新科技、應用與素養），在 book frontmatter/schema 加可選 `type` 欄位；書架／方向頁可篩選，搜尋頁可加類型選項（索引端點帶類型）。

### 11. 使用者管理（停權／角色）
- **現況**：Worker 的 `currentUser` 已會擋 `status='suspended'`，但沒有後台 API 可切換。
- **做什麼**：`POST /api/admin/user-status`（限站長、防誤鎖自己）與後台按鈕。需使用者明確要求再做，避免濫權風險。

### 12. Email OTP 啟用（等 Resend API key）
- 取得 `RESEND_API_KEY` 後：`wrangler secret put RESEND_API_KEY`、設定 `MAIL_FROM`（目前是 `onboarding@resend.dev` 測試寄件者，正式寄信需驗證網域）；驗證 request-code／verify／login；更新帳號頁「登入功能尚未開放」文案（四語）。

## P3：可選、長期

- 術語字典頁 `/[lang]/glossary/`：彙整各節 `:::key` 名詞卡（可先做半自動抽取＋人工校對）。
- 搜尋增強：依書／章分組、同義詞或別名表、零結果建議；不引入外部服務。
- 首頁與書架規模化：未來 82 本書時的方向頁分組／篩選、最後更新時間、每本書封面（`public/covers/*.svg`）。
- Admin：回饋回覆狀態以外的聯絡紀錄、批次操作（全部標為已讀）。
- PWA／離線閱讀、內容更新 RSS、公開內容更新日誌。
- 即時按讚／推薦系統：需 Durable Objects 或額外額度，先評估免費額度，暫不建議。
- 多語言 UI 檢查工具：自動比對 `src/i18n/ui.ts` 四語 key 是否缺漏（可加進 validate 腳本）。
- 自動化 `content report` 的 build 警告：缺封面、缺章節、四語字數落差過大時提示。

## 建議執行順序（功能 AI）

1. 隱私權政策頁（P1-1）
2. 書本先修連結／版本資訊（P1-3）
3. 學習路徑進度追蹤（P1-2）
4. 後台分頁與 CSV（P1-5）
5. Worker 自動化測試、SEO、健康監控與備份（P2-6～8）
6. 其餘依使用者要求。
