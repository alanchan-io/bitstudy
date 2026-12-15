# 可選登入與雲端同步（Cloudflare D1 + Email OTP）

> 2026-12-15 實作。原則：**不登入也能看完全部書、按讚、收藏、看進度**（存 localStorage）；登入只是把讚、收藏、閱讀進度備份到雲端，換裝置也能帶著走。

## 架構

```
瀏覽器 ──(靜態頁面)──▶ Worker 的 env.ASSETS（Astro 的 dist/）
   │
   └──(fetch /api/*)──▶ worker/index.js ──▶ D1 (env.DB)
                                │
                                └──(寄信) Resend API（可選；沒設定時用 AUTH_DEV_MODE 直接回傳驗證碼）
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
| `AUTH_PEPPER` | secret（建議） | 雜湊 IP／驗證碼用的鹽；沒設時用預設值（正式環境請設定） |
| `RESEND_API_KEY` | secret（可選） | 設定後會用 [Resend](https://resend.com) 寄驗證碼信 |
| `MAIL_FROM` | var（可選） | 寄件者，例如 `BitStudy <login@你的網域>` |
| `AUTH_DEV_MODE` | var | `"1"` 時，若沒有寄信服務就把驗證碼直接回傳給前端（**只供測試，正式環境請移除**） |

> 目前部署的測試站有設 `AUTH_DEV_MODE = "1"`（`wrangler.jsonc`）：按「寄送驗證碼」後，畫面上會直接顯示驗證碼，方便試玩。要真的寄 Email，請設 `RESEND_API_KEY` 並把 `AUTH_DEV_MODE` 拿掉。

## 第一次部署（或換帳號）的步驟

```bash
# 1) 建 D1（會印出 database_id，填進 wrangler.jsonc 的 d1_databases[0].database_id）
npx wrangler d1 create bitstudy-db

# 2) 建表（遠端）
npx wrangler d1 execute bitstudy-db --remote --file=migrations/0001_init.sql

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
npx wrangler dev            # http://localhost:8787 ，AUTH_DEV_MODE 會回傳驗證碼
```

## 前端行為

- 登入後：`localStorage["bitstudy:auth"]` 記住使用者資料（`{id, displayName, emailHint, role}`）。
- 每次載入頁面：若有登入，先 `GET /api/sync` → 與本機合併（讚／收藏取聯集；進度取 `ts` 較新的）→ 寫回 localStorage → `PUT /api/sync`。合併後如果本機資料有變，會自動重新載入一次讓按鈕狀態更新（用 `sessionStorage["bitstudy:sync-pulled"]` 防止重複）。
- 按讚／收藏／閱讀進度變動時：800ms debounce 後 `PUT /api/sync` 上傳整份狀態。
- 登出：`POST /api/auth/logout`，清除 `localStorage["bitstudy:auth"]` 與 `sessionStorage` 旗標。

## 還沒做（後續）

- 站長 admin 後台、提案審核、線上編輯書（規劃 §10.2、§10.4）。
- 防多帳號的完整四層（目前只做了：email 正規化、OTP、基本限流；`signup_events` 已開始記錄 IP 雜湊）。
- Turnstile 人機驗證、Google／GitHub OAuth。
- 即時在線人數／即時按讚（Durable Objects）。
