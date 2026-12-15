-- 匿名回饋表（免登入；POST /api/feedback）
-- 舊資料庫升級：npx wrangler d1 execute bitstudy-db --remote --file=migrations/0002_feedback.sql
-- 本機：npx wrangler d1 execute bitstudy-db --local --file=migrations/0002_feedback.sql

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  chapter TEXT NOT NULL,                 -- 章節網址路徑，例如 /zh-hant/books/python-intro/01-first-program/
  kind TEXT NOT NULL DEFAULT 'other',    -- edit | issue | other
  message TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',      -- 選填聯絡方式
  ip_hash TEXT,                          -- SHA-256(IP:pepper)，不儲存原始 IP
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'     -- new | reviewed | resolved | spam
);
CREATE INDEX IF NOT EXISTS idx_feedback_ip ON feedback (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback (status, created_at);
