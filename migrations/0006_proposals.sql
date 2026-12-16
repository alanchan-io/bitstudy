-- 讀者「建議修改」→ 自動開 GitHub Pull Request 的提案紀錄。
-- 舊資料庫升級：npx wrangler d1 execute bitstudy-db --remote --file=migrations/0006_proposals.sql
-- 本機：npx wrangler d1 execute bitstudy-db --local --file=migrations/0006_proposals.sql

CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pr_number INTEGER NOT NULL UNIQUE,      -- GitHub Pull Request 編號
  branch TEXT NOT NULL DEFAULT '',        -- suggestion/<短碼>
  path TEXT NOT NULL DEFAULT '',          -- content/books/<book>/<locale>/<chapter>.md
  locale TEXT NOT NULL DEFAULT '',
  book TEXT NOT NULL DEFAULT '',
  chapter TEXT NOT NULL DEFAULT '',
  nickname TEXT NOT NULL DEFAULT '',      -- 讀者填的暱稱（或「匿名讀者」）
  note TEXT NOT NULL DEFAULT '',          -- 修改說明
  ip_hash TEXT,                           -- 限流用（不存原始 IP）
  status TEXT NOT NULL DEFAULT 'open',    -- open | merged | closed
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  review_note TEXT NOT NULL DEFAULT ''    -- 關閉時站長留給提案者的話
);
CREATE INDEX IF NOT EXISTS idx_proposals_ip ON proposals (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals (status, created_at);
