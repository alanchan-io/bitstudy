-- BitStudy D1 schema — optional login (email OTP) + per-user sync
-- 套用方式（本機）：npx wrangler d1 execute bitstudy-db --local --file=migrations/0001_init.sql
-- 套用方式（Cloudflare）：npx wrangler d1 execute bitstudy-db --remote --file=migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,                        -- uuid
  email_hash TEXT NOT NULL UNIQUE,            -- sha256(normalized email)
  email_hint TEXT NOT NULL DEFAULT '',        -- e.g. a***@example.com
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user',          -- user | admin
  status TEXT NOT NULL DEFAULT 'active',      -- active | pending | suspended
  created_at TEXT NOT NULL,
  last_login_at TEXT
);

-- 一次性驗證碼（只存雜湊）
CREATE TABLE IF NOT EXISTS otp_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email_hash TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  ip_hash TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes (email_hash, created_at);

-- 登入 session（只存 token 的雜湊）
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);

-- 註冊事件（防濫用：記錄 IP 雜湊與時間；不存原始 IP）
CREATE TABLE IF NOT EXISTS signup_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  email_hash TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_signup_ip ON signup_events (ip_hash, created_at);

-- 每位使用者的同步資料（讚／收藏／閱讀進度 → JSON）
CREATE TABLE IF NOT EXISTS user_data (
  user_id TEXT PRIMARY KEY,
  likes TEXT NOT NULL DEFAULT '{}',
  favorites TEXT NOT NULL DEFAULT '[]',
  progress TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);

-- 匿名回饋（免登入；POST /api/feedback）。舊資料庫可單獨執行 migrations/0002_feedback.sql。
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapter TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'other',
  message TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',
  ip_hash TEXT,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS idx_feedback_ip ON feedback (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback (status, created_at);

-- 匿名回饋的站長回覆紀錄（一封回饋最多一則；舊資料庫升級用 migrations/0005_feedback_reply.sql）。
CREATE TABLE IF NOT EXISTS feedback_replies (
  feedback_id INTEGER PRIMARY KEY,
  reply TEXT NOT NULL DEFAULT '',
  replied_at TEXT NOT NULL
);

-- 在線人數心跳（站長後台；migrations/0003_presence.sql 為舊資料庫升級用）。
CREATE TABLE IF NOT EXISTS presence (
  visitor_id TEXT PRIMARY KEY,
  last_seen TEXT NOT NULL,
  page TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_presence_last_seen ON presence (last_seen);

-- 後台操作紀錄（舊資料庫升級用 migrations/0004_admin_audit.sql）。
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL DEFAULT '',
  target_id TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log (created_at);

-- 讀者「建議修改」→ 自動開 GitHub Pull Request 的提案紀錄（舊資料庫升級用 migrations/0006_proposals.sql）。
CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pr_number INTEGER NOT NULL UNIQUE,
  branch TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT '',
  book TEXT NOT NULL DEFAULT '',
  chapter TEXT NOT NULL DEFAULT '',
  nickname TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  ip_hash TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  review_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_proposals_ip ON proposals (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals (status, created_at);
