# 可選登入與雲端同步（Cloudflare D1 + Email OTP）

> 2026-12-15 實作。原則：**不登入也能看完全部書、按讚、收藏、看進度**（存 localStorage）；登入只是把讚、收藏、閱讀進度備份到雲端，換裝置也能帶著走。

## 架構

```
瀏覽器 ──(靜態頁面)──▶ Worker 的 env.ASSETS（Astro 的 dist/）
   │
   └──(fetch /api/*)──▶ worker/index.js ──▶ D1 (env.DB)
                                │
                                └──(寄信) Resend API（未設定 RESEND_API_KEY 時登入停用，回 503 email_not_configured）
```

- Worker 入口：`worker/index.js`（`wrangler.jsonc` 的 `main`）。
- 靜態資產：`assets.directory: ./dist`、`assets.binding: ASSETS`。沒被 asset 命中的 `/api/*` 會交給 Worker。
- 資料庫 schema：`migrations/0001_init.sql`。
- 前端：`src/pages/[lang]/account.astro`（登入／登出／同步頁）＋ `src/layouts/BaseLayout.astro` 第 6 段 script（自動同步）。

## API

| 方法 | 路徑 | 說明 |
| --- | --- | --- |
| GET | `/api/health` | 健康檢查 |
| POST | `/api/auth/request-code` | `{email}` → 寄 6 位數驗證碼（10 分鐘有效） |
| POST | `/api/auth/verify` | `{email, code}` → 成功時設定 HttpOnly cookie `bs_session`（30 天） |
| POST | `/api/auth/logout` | 刪除 session、清除 cookie |
| GET | `/api/me` | 目前登入者（沒登入回 `user: null`） |
| GET | `/api/sync` | 讀取 `{likes, favorites, progress, updatedAt}`（需登入） |
| PUT | `/api/sync` | 寫入 `{likes, favorites, progress}`（需登入） |
| POST | `/api/feedback` | 匿名回饋（免登入）：`{chapter, kind, message, contact?}`；`kind` 為 `edit`／`issue`／`other` |
| POST | `/api/presence` | 在線心跳（免登入）：`{visitorId, page}`；`visitorId` 為 localStorage 隨機 ID |
| POST | `/api/admin/login` | `{token}` 與 `ADMIN_TOKEN` 比對；成功設 HttpOnly cookie `bs_session`（12 小時，role=admin） |
| GET | `/api/admin/overview` | 後台資料（需 admin）：在線人數、在線頁面、註冊數、使用者清單（最近 50 筆）；回饋清單支援查詢參數 `limit`（1–200，預設 100）、`offset`（預設 0）、`status`（`new`／`reviewed`／`resolved`／`spam`）、`q`（比對章節／內容／聯絡方式／編號），另回傳 `feedbackMeta {total, limit, offset, status, q}` |
| GET | `/api/admin/feedback-export` | 匯出回饋 CSV（需 admin，`text/csv; charset=utf-8` 含 BOM）：支援與 overview 相同的 `status`、`q` 篩選，最多 5000 筆；欄位 id／created_at／status／kind／chapter／message／contact；檔名 `bitstudy-feedback-YYYY-MM-DD.csv` |
| POST | `/api/admin/feedback-status` | 更新回饋狀態（需 admin）：`{id, status}`，status 為 `new`／`reviewed`／`resolved`／`spam` |

### 匿名回饋（`POST /api/feedback`，2026-12-15 新增）

- 資料表：`feedback`（`migrations/0002_feedback.sql`，或直接執行已包含該表的 `migrations/0001_init.sql`）。
- 欄位限制：`chapter` 必填且須為站內章節路徑（最多 300 字元）；`message` 5–4000 字元；`contact` 選填（最多 200 字元）。
- 限流：同一個 IP 雜湊 24 小時內最多 100 則，超過回 `429 {"ok":false,"error":"rate_limited"}`。
- 只儲存 IP 雜湊（`SHA-256(IP:pepper)`），不儲存原始 IP。
- 章節頁的「建議修改／回報問題」按鈕會開啟回饋對話框；成功回傳 `{ok:true,id}`。
- 錯誤碼：`invalid_chapter`、`message_too_short`、`message_too_long`（400）、`rate_limited`（429）、`bad_json`、`bad_content_type`、`payload_too_large`、伺服器錯誤 `server_error`（500）。

### 在線人數（`POST /api/presence`，2026-12-15 新增）

- 資料表：`presence`（`migrations/0003_presence.sql`，`migrations/0001_init.sql` 亦已包含）。
- 前端（`BaseLayout.astro`）在 localStorage 產生隨機 `visitorId`，每次載入頁面送出一次，頁面可見時每 2 分鐘心跳一次；後台統計 5 分鐘內 `last_seen` 的訪客數（`PRESENCE_WINDOW_SEC = 300`）。
- 不記錄 IP、電子郵件或瀏覽器指紋；心跳失敗不顯示錯誤提示，避免干擾閱讀。

### 站長後台（`/admin/`，2026-12-15 新增）

- 頁面：`src/pages/admin.astro`（noindex,nofollow；單頁靜態頁，所有資料由 API 取得）。
- 登入：在後台輸入 `ADMIN_TOKEN`；`POST /api/admin/login` 以 SHA-256 比對、設定 HttpOnly cookie（12 小時），並建立／更新 `users` 表內 `admin-local` 帳號（role `admin`）。
- 儀表板：每 20 秒自動更新在線人數、線上頁面前 10 名、註冊用戶數、近 24 小時新註冊、待處理／總回饋數。
- 回饋管理：伺服器端分頁（每頁 20 筆，上一頁／下一頁）、狀態篩選、關鍵字搜尋（章節／內容／聯絡方式／編號，250ms debounce）、顯示「顯示 X–Y / 共 Z 筆」、逐則更改狀態、逐則複製、匯出目前篩選條件的 CSV。
- 使用者：顯示最近 50 筆（名稱、電子郵件提示、角色、狀態、建立與最近登入時間）。
- 未登入回 `401 unauthorized`；非 admin 帳號回 `403 forbidden`；未設定 `ADMIN_TOKEN` 時登入回 `503 admin_not_configured`。
- 靜態鏡像（`PUBLIC_NO_API=1`）沒有後台 API，`/admin/` 只顯示提示。
- 靜態資源安全標頭：`public/_headers`（複製到 `dist/_headers`，Cloudflare Workers 靜態資產會套用）：`X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy` 關閉相機／麥克風／定位、`Strict-Transport-Security: max-age=31536000`。`worker/index.js` 的 `withSecurityHeaders()` 保留作為走 Worker 的備援（Cloudflare 靜態資產預設直接由邊緣提供，不經 Worker）。GitHub Pages 鏡像不支援 `_headers`。

- Email 正規化：小寫、去掉 `+別名`；Gmail 另外去掉點號並把 `googlemail.com` 視為 `gmail.com`。
- 只存 `email_hash`（SHA-256）與 `email_hint`（`a***@example.com`），不存原始 email。
- 驗證碼與 session token 都只存 SHA-256 雜湊；cookie 是 `HttpOnly; SameSite=Lax; Secure`（https 時）。
- 限流：同一 email 10 分鐘最多 3 次；同一 IP 1 小時最多 10 次；同一驗證碼最多試 5 次。
- 同步資料形狀（與 localStorage 相同）：
  - `likes`: `{ [bookSlug]: true }`
  - `favorites`: `string[]`
  - `progress`: `{ [lang/book/chapter]: { title, book, url, pct, ts } }`

## 環境變數 / secrets

| 名稱 | 類型 | 用途 |
| --- | --- | --- |
| `DB` | D1 binding | `wrangler.jsonc` 的 `d1_databases` |
| `ASSETS` | assets binding | 靜態檔案 |
| `AUTH_PEPPER` | secret（建議） | 雜湊 IP／驗證碼／admin 帳號用的鹽；沒設時用預設值（正式環境請設定） |
| `ADMIN_TOKEN` | secret（後台必要） | 站長後台 `/admin/` 的管理金鑰；建議 32 位元以上隨機字串 |
| `RESEND_API_KEY` | secret（可選） | 設定後會用 [Resend](https://resend.com) 寄驗證碼信 |
| `MAIL_FROM` | var（可選） | 寄件者，例如 `BitStudy <login@你的網域>` |
| ~~`AUTH_DEV_MODE`~~ | — | **已移除（2026-12-15 晚）**：呢個 var 會令 API 直接把驗證碼回傳前端，等於任何人都可以用別人的 email 登入；現在冇 `RESEND_API_KEY` 就一律回 503 `email_not_configured`（登入功能停用）。 |

> **目前狀態（2026-12-15 晚）**：`RESEND_API_KEY` 尚未設定，所以測試站的登入功能停用 —— 在帳號頁按「寄送驗證碼」會見到「登入功能尚未開放：站長還沒有設定寄信服務。」（503 `email_not_configured`）。
>
> 要開啟真正的 Email 驗證碼：
> 1. 到 [resend.com](https://resend.com) 註冊（免費，每日 100 封），建立 API key。
> 2. `npx wrangler secret put RESEND_API_KEY`，貼上 key。
> 3. （可選）設定寄件者：`wrangler.jsonc` 的 `vars.MAIL_FROM`（用 Resend 測試網域可先用 `BitStudy <onboarding@resend.dev>`，寄去註冊 Resend 那個 email）。
> 4. `npx wrangler deploy` 重新部署。

## 第一次部署（或換帳號）的步驟

```bash
# 1) 建 D1（會印出 database_id，填進 wrangler.jsonc 的 d1_databases[0].database_id）
npx wrangler d1 create bitstudy-db

# 2) 建表（遠端；0001 已包含 feedback 與 presence，舊資料庫可單獨執行 0002／0003）
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0001_init.sql
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0002_feedback.sql
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0003_presence.sql

# 2b) 設定站長後台金鑰（建議同時設定 AUTH_PEPPER）
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put AUTH_PEPPER

# 3) 建置靜態網站
npm run build

# 4) 部署（有登入 Cloudflare 時）
npx wrangler deploy

# 沒有 Cloudflare 登入時（沙箱）：
npx wrangler deploy --temporary   # 會建立／重用 temporary account，印出 claim URL（60 分鐘內要認領）
```

本機測試（不需要 Cloudflare 帳號）：

```bash
npx wrangler d1 execute bitstudy-db --local --file=migrations/0001_init.sql
npx wrangler d1 execute bitstudy-db --local --file=migrations/0003_presence.sql
npx wrangler dev            # http://localhost:8787 （未設 RESEND_API_KEY 時 /api/auth/request-code 會回 503；./dev.vars 可設 ADMIN_TOKEN）
```

> GitHub Pages 靜態鏡像（`npm run build:mirror`）沒有 Worker API：登入、同步與匿名回饋均停用；詳見 `docs/hosting-fallback.md`。

## 前端行為

- 登入後：`localStorage["bitstudy:auth"]` 記住使用者資料（`{id, displayName, emailHint, role}`）。
- 每次載入頁面：若有登入，先 `GET /api/sync` → 與本機合併（讚／收藏取聯集；進度取 `ts` 較新的）→ 寫回 localStorage → `PUT /api/sync`。合併後如果本機資料有變，會自動重新載入一次讓按鈕狀態更新（用 `sessionStorage["bitstudy:sync-pulled"]` 防止重複）。
- 按讚／收藏／閱讀進度變動時：800ms debounce 後 `PUT /api/sync` 上傳整份狀態。
- 登出：`POST /api/auth/logout`，清除 `localStorage["bitstudy:auth"]` 與 `sessionStorage` 旗標。

## 還沒做（後續）

- 後台擴充：並排 diff、線上編輯書（規劃 §10.2、§10.4）、使用者管理操作（停權／改角色）。
- 防多帳號的完整四層（目前只做了：email 正規化、OTP、基本限流；`signup_events` 已開始記錄 IP 雜湊）。
- Turnstile 人機驗證、Google／GitHub OAuth。
- 即時按讚（Durable Objects）。在線人數目前以 D1 心跳（5 分鐘窗）實作，已顯示於 `/admin/`。
