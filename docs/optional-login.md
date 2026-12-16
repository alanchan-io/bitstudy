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
| GET | `/api/health` | 健康檢查：`{ok, time, version, features:{emailLogin}}`（`emailLogin` 表示是否已設定 `RESEND_API_KEY` 或 `BREVO_API_KEY`） |
| POST | `/api/auth/request-code` | `{email}` → 寄 6 位數驗證碼（10 分鐘有效） |
| POST | `/api/auth/verify` | `{email, code}` → 成功時設定 HttpOnly cookie `bs_session`（30 天） |
| POST | `/api/auth/logout` | 刪除 session、清除 cookie |
| GET | `/api/me` | 目前登入者（沒登入回 `user: null`） |
| GET | `/api/sync` | 讀取 `{likes, favorites, progress, updatedAt}`（需登入） |
| PUT | `/api/sync` | 寫入 `{likes, favorites, progress}`（需登入） |
| POST | `/api/feedback` | 匿名回饋（免登入）：`{chapter, kind, message, contact?}`；`kind` 為 `edit`／`issue`／`other` |
| POST | `/api/presence` | 在線心跳（免登入）：`{visitorId, page}`；`visitorId` 為 localStorage 隨機 ID |
| POST | `/api/admin/login` | `{token}` 與 `ADMIN_TOKEN` 比對；成功設 HttpOnly cookie `bs_session`（12 小時，role=admin） |
| GET | `/api/admin/overview` | 後台資料（需 admin）：在線人數、在線頁面、註冊數、使用者清單（最近 50 筆）；回饋清單支援查詢參數 `limit`（1–200，預設 100）、`offset`（預設 0）、`status`（`new`／`reviewed`／`resolved`／`spam`）、`q`（比對章節／內容／聯絡方式／編號／回覆），另回傳 `feedbackMeta {total, limit, offset, status, q}`；每筆回饋附 `reply`、`replied_at` |
| GET | `/api/admin/feedback-export` | 匯出回饋 CSV（需 admin，`text/csv; charset=utf-8` 含 BOM）：支援與 overview 相同的 `status`、`q` 篩選，最多 5000 筆；欄位 id／created_at／status／kind／chapter／message／contact／reply／replied_at；檔名 `bitstudy-feedback-YYYY-MM-DD.csv` |
| POST | `/api/admin/feedback-status` | 更新回饋狀態（需 admin）：`{id, status}`，status 為 `new`／`reviewed`／`resolved`／`spam` |
| POST | `/api/admin/feedback-reply` | 站長回覆紀錄（需 admin）：`{id, reply}`；reply 最多 2000 字元、空字串會清除回覆；查無回饋回 404 `not_found`；回 `{ok:true, reply, repliedAt}` |
| GET | `/api/admin/users` | 使用者清單（需 admin）：`limit`（1–200，預設 50）、`offset`、`q`（名稱／email 提示／ID）、`status`（`active`／`pending`／`suspended`）、`role`（`user`／`admin`）；回 `{users:[{id,displayName,emailHint,role,status,createdAt,lastLoginAt}], meta:{total,limit,offset,q,status,role}}` |
| POST | `/api/admin/user-action` | 使用者操作（需 admin）：`{id, action}`，action 為 `suspend`／`activate`／`promote`／`demote`；不可改自己（`cannot_modify_self`）、`admin-local` 不可停權或降級（`protected_user`）、無變化回 `changed:false` 不寫審計；停權會同時刪除該使用者所有 session；每次變更寫入 `audit_log`（`user.suspend` 等、detail 為 `{from,to}`） |
| GET | `/api/admin/audit` | 操作紀錄（需 admin）：`limit`（1–200，預設 50）、`offset`；回 `{entries:[{id,actor_id,actor_name,action,target_type,target_id,target_name,detail,created_at}], meta:{total,limit,offset}}` |

### 匿名回饋（`POST /api/feedback`，2026-12-15 新增）

- 資料表：`feedback`（`migrations/0002_feedback.sql`，或直接執行已包含該表的 `migrations/0001_init.sql`）。站長回覆存放在 `feedback_replies`（`migrations/0005_feedback_reply.sql`，`0001_init.sql` 亦已包含）。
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
- 使用者管理：伺服器端分頁（每頁 20 筆）、關鍵字搜尋、角色／狀態篩選；每列可停權／恢復、設為站長／取消站長（`window.confirm` 確認；`admin-local` 顯示「站長本人（受保護）」、自己顯示「目前登入」）；另設「操作紀錄」卡片顯示審計紀錄（每頁 20 筆）。
- 未登入回 `401 unauthorized`；非 admin 帳號回 `403 forbidden`；未設定 `ADMIN_TOKEN` 時登入回 `503 admin_not_configured`。
- 靜態鏡像（`PUBLIC_NO_API=1`）沒有後台 API，`/admin/` 只顯示提示。
- 靜態資源安全標頭：`npm run build` 會執行 `scripts/postbuild-headers.mjs`：掃描 dist HTML 的可執行內聯 script（含 Astro 的內聯 module script）計算 sha256 hash，輸出 `dist/_headers`，包含 `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy` 關閉相機／麥克風／定位、`Strict-Transport-Security: max-age=31536000` 與 `Content-Security-Policy`（`default-src 'self'; script-src 'self' + 各 sha256; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`）。若直接跑 `astro build`，要補跑 `node scripts/postbuild-headers.mjs`。`worker/index.js` 的 `withSecurityHeaders()` 保留作為走 Worker 的備援（Cloudflare 靜態資產預設直接由邊緣提供，不經 Worker，實際套用的是 `_headers`）。GitHub Pages 鏡像不支援 `_headers`。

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
| `BREVO_API_KEY` | secret（可選） | 設定後會用 [Brevo](https://www.brevo.com/) 寄驗證碼信（免費方案每日 300 封；可用已驗證的 Gmail 寄件者，**不用自有網域**）。同時設定時 Brevo 優先 |
| `BREVO_FROM` | var 或 secret（可選） | Brevo 寄件者，例如 `BitStudy <yourname@gmail.com>`（該 Gmail 要先在 Brevo 驗證為 sender）；沒設時 fallback `MAIL_FROM` |
| ~~`AUTH_DEV_MODE`~~ | — | **已移除（2026-12-15 晚）**：呢個 var 會令 API 直接把驗證碼回傳前端，等於任何人都可以用別人的 email 登入；現在冇 `RESEND_API_KEY`／`BREVO_API_KEY` 就一律回 503 `email_not_configured`（登入功能停用）。 |

> **目前狀態（2026-12-16 更新）**：`RESEND_API_KEY` **已設定**（存在 `.secrets/resend_api_key`，並已用 `wrangler secret put` 上傳到 Worker）；`/api/health` 的 `features.emailLogin` 為 `true`；已實測寄出驗證碼成功（200 `{ok:true,sent:true}`）。
>
> **重要限制**：目前 `MAIL_FROM` 仍為 Resend 測試寄件者 `BitStudy <onboarding@resend.dev>`，Resend 只允許寄到帳號擁有者的信箱（`alanchan20121201@gmail.com`）。其他讀者暫時收不到驗證碼（Resend 會拒絕，API 回 502 `send_failed`）。要讓所有讀者都能登入：到 [resend.com](https://resend.com) → Domains 驗證自己的網域（例如 `mail.你的網域`），把 `wrangler.jsonc` 的 `vars.MAIL_FROM` 改成該網域地址（例如 `BitStudy <login@你的網域>`），再執行 `wrangler deploy`。
>
> **不用買網域的免費做法（2026-12-16 新增）**：改用 Brevo 免費方案（每日 300 封）＋用你自己的 Gmail 做寄件者：① 到 brevo.com 註冊免費帳號；② Settings → Senders & Domains → Add a sender，輸入你的 Gmail 並完成驗證碼驗證；③ SMTP & API → API Keys → 建立 key；④ 在 Cloudflare dashboard → Workers & Pages → bitstudy → Settings → Variables and Secrets 加 `BREVO_API_KEY`（secret）和 `BREVO_FROM`（例如 `BitStudy <alanchan20121201@gmail.com>`）；⑤ 重新 deploy（或 GitHub Actions「Deploy Worker to Cloudflare」）。Worker 會在有 `BREVO_API_KEY` 時改用 Brevo 寄信。

## 第一次部署（或換帳號）的步驟

```bash
# 1) 建 D1（會印出 database_id，填進 wrangler.jsonc 的 d1_databases[0].database_id）
npx wrangler d1 create bitstudy-db

# 2) 建表（遠端；0001 已包含全部表，舊資料庫可單獨執行 0002／0003／0004／0005）
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0001_init.sql
# 舊資料庫升級（新庫可略過）：
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0004_admin_audit.sql
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0005_feedback_reply.sql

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
npx wrangler d1 execute bitstudy-db --local --file=migrations/0005_feedback_reply.sql
npx wrangler dev            # http://localhost:8787 （未設 RESEND_API_KEY 時 /api/auth/request-code 會回 503；./dev.vars 可設 ADMIN_TOKEN）
```

> GitHub Pages 靜態鏡像（`npm run build:mirror`）沒有 Worker API：登入、同步與匿名回饋均停用；詳見 `docs/hosting-fallback.md`。

## 前端行為

- 登入後：`localStorage["bitstudy:auth"]` 記住使用者資料（`{id, displayName, emailHint, role}`）。
- 每次載入頁面：若有登入，先 `GET /api/sync` → 與本機合併（讚／收藏取聯集；進度取 `ts` 較新的）→ 寫回 localStorage → `PUT /api/sync`。合併後如果本機資料有變，會自動重新載入一次讓按鈕狀態更新（用 `sessionStorage["bitstudy:sync-pulled"]` 防止重複）。
- 按讚／收藏／閱讀進度變動時：800ms debounce 後 `PUT /api/sync` 上傳整份狀態。
- 登出：`POST /api/auth/logout`，清除 `localStorage["bitstudy:auth"]` 與 `sessionStorage` 旗標。

## D1 備份與還原

- 自動備份：`.github/workflows/d1-backup.yml`（每週一 03:00 UTC＋手動 `workflow_dispatch`）。需在 GitHub repo → Settings → Secrets and variables → Actions 設定：
  - `CLOUDFLARE_API_TOKEN`：Cloudflare API token，權限包含帳號的 **D1 Edit／Read**（唯讀即可備份，但 wrangler 需要 Account 讀取權限）。
  - `CLOUDFLARE_ACCOUNT_ID`：`4be33144d35bc6fddd51f4bd86bce426`。
  - 缺少時 workflow 會 warning 並略過（不會失敗）。執行後在該次 workflow 的 Artifacts 下載 `bitstudy-d1-backup-<run>.sql`（保留 90 天）＋ `.sha256`。
- 手動備份（本機已登入時）：`npx wrangler d1 export bitstudy-db --remote --skip-confirmation --output=backup.sql`
- 還原：`npx wrangler d1 execute bitstudy-db --remote --file=backup.sql`（會重建表；建議先備份現有資料，且注意 D1 遠端匯入大小限制）。

## 用 GitHub Actions 自動部署 Worker（`.github/workflows/deploy-worker.yml`，2026-12-16 v3.8 新增）

- 每次 push 到 `main`（或 Actions →「Deploy Worker to Cloudflare」→ Run workflow）時執行：檢查 secrets → `npm ci` → 依序套用 `migrations/*.sql`（全部 `IF NOT EXISTS`，可重複執行）→ `npm run build` → `wrangler deploy`。
- 需要的 repo secrets（與 D1 每週備份相同）：
  - `CLOUDFLARE_API_TOKEN`：Cloudflare Dashboard → My Profile → API Tokens → Create Token → 用「Edit Cloudflare Workers」模板（含 Workers Scripts:Edit、D1:Edit；另需 Account 讀取權限）。
  - `CLOUDFLARE_ACCOUNT_ID`：`4be33144d35bc6fddd51f4bd86bce426`。
- 未設定 secrets 時 workflow 會 warning 並略過（不會失敗），只由 `pages-mirror.yml` 更新 GitHub Pages 鏡像。

## 本地測試與 CI

- `npm run test:worker`：`scripts/test-worker.mjs`（Node 22.5+ 的 `node:sqlite` 模擬 D1，不連網；包含 auth／sync／feedback／presence／admin／使用者管理）。
- `npm run check:content`：validate-content／validate-translations／check-content／check-code。
- 建置後：`npm run check:links`（內部連結＋錨點）、`npm run check:a11y`（靜態無障礙）；`.github/workflows/ci.yml` 會全部執行。

## 還沒做（後續）

- 後台擴充：並排 diff、線上編輯書（規劃 §10.2、§10.4）、回饋回覆、刪除回饋等。
- 防多帳號的完整四層（目前只做了：email 正規化、OTP、基本限流；`signup_events` 已開始記錄 IP 雜湊）。
- Turnstile 人機驗證、Google／GitHub OAuth。
- 即時按讚（Durable Objects）。在線人數目前以 D1 心跳（5 分鐘窗）實作，已顯示於 `/admin/`。
