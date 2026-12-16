-- 後台操作紀錄（使用者停權／恢復、角色調整等）。
-- 舊資料庫升級：npx wrangler d1 execute bitstudy-db --remote --file=migrations/0004_admin_audit.sql
-- 本機：npx wrangler d1 execute bitstudy-db --local --file=migrations/0004_admin_audit.sql

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id TEXT NOT NULL,                 -- 操作者 user id
  action TEXT NOT NULL,                   -- user.suspend | user.activate | user.promote | user.demote …
  target_type TEXT NOT NULL DEFAULT '',   -- user…
  target_id TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',        -- JSON 字串（例如 {from,to}）
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log (created_at);
