-- 匿名回饋的站長回覆紀錄（一封回饋最多一則）。
-- 舊資料庫升級：npx wrangler d1 execute bitstudy-db --remote --file=migrations/0005_feedback_reply.sql
-- 本機：npx wrangler d1 execute bitstudy-db --local --file=migrations/0005_feedback_reply.sql

CREATE TABLE IF NOT EXISTS feedback_replies (
  feedback_id INTEGER PRIMARY KEY,        -- 對應 feedback.id
  reply TEXT NOT NULL DEFAULT '',         -- 站長回覆紀錄（不公開）
  replied_at TEXT NOT NULL                -- ISO 時間
);
