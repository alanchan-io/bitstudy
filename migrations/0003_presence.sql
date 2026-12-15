-- 在線人數（站長後台用）：每個訪客（localStorage 隨機 ID）每 2 分鐘心跳一次，5 分鐘內視為在線。
-- 舊資料庫升級：npx wrangler d1 execute bitstudy-db --remote --file=migrations/0003_presence.sql

CREATE TABLE IF NOT EXISTS presence (
  visitor_id TEXT PRIMARY KEY,
  last_seen TEXT NOT NULL,
  page TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_presence_last_seen ON presence (last_seen);
