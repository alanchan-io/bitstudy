/**
 * BitStudy Worker 自動化測試（node:test + node:sqlite 模擬 Cloudflare D1）。
 *
 * 執行：node --test scripts/test-worker.mjs   或   npm run test:worker
 * 需要 Node 22.5+（內建 node:sqlite）。測試不連網：Resend 寄信以 mock fetch 攔截。
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const SCHEMA = fs
  .readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith('.sql'))
  .sort()
  .map((f) => fs.readFileSync(path.join(MIGRATIONS_DIR, f), 'utf8'))
  .join('\n');

class D1Statement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
    this.args = [];
  }
  bind(...args) {
    this.args = args;
    return this;
  }
  async first() {
    const row = this.db.prepare(this.sql).get(...this.args);
    return row === undefined ? null : row;
  }
  async all() {
    return { success: true, results: this.db.prepare(this.sql).all(...this.args), meta: {} };
  }
  async run() {
    const res = this.db.prepare(this.sql).run(...this.args);
    return {
      success: true,
      meta: { last_row_id: Number(res.lastInsertRowid || 0), changes: Number(res.changes || 0) },
    };
  }
}

class D1Database {
  constructor() {
    this.raw = new DatabaseSync(':memory:');
    this.raw.exec(SCHEMA);
  }
  prepare(sql) {
    return new D1Statement(this.raw, sql);
  }
  async batch(statements) {
    return Promise.all(statements.map((s) => s.run()));
  }
}

function makeEnv(extra = {}) {
  return {
    DB: new D1Database(),
    ASSETS: {
      async fetch() {
        return new Response('<!doctype html><html><body>ok</body></html>', {
          status: 200,
          headers: { 'content-type': 'text/html; charset=utf-8' },
        });
      },
    },
    ADMIN_TOKEN: 'test-admin-token',
    AUTH_PEPPER: 'test-pepper',
    ...extra,
  };
}

async function call(env, method, urlPath, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  let body;
  if (opts.body !== undefined) {
    headers['content-type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }
  if (opts.cookie) headers.cookie = opts.cookie;
  if (opts.rawBody !== undefined) {
    headers['content-type'] = opts.contentType || 'application/json';
    body = opts.rawBody;
  }
  const req = new Request('https://bitstudy.test' + urlPath, { method, headers, body });
  const res = await worker.fetch(req, env, {});
  const bytes = Buffer.from(await res.arrayBuffer());
  const text = bytes.toString('utf8');
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  const setCookie = res.headers.get('set-cookie');
  return {
    status: res.status,
    headers: res.headers,
    setCookie,
    cookie: setCookie ? setCookie.split(';')[0] : null,
    text,
    data,
  };
}

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function seedUser(env, { id, name, role = 'user', status = 'active' }) {
  const nowIso = new Date().toISOString();
  return env.DB.prepare(
    'INSERT INTO users (id, email_hash, email_hint, display_name, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  )
    .bind(id, `hash-${id}`, '', name, role, status, nowIso)
    .run();
}

async function seedSession(env, userId, token) {
  const nowIso = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(sha256(token), userId, nowIso, expiresAt, 'test')
    .run();
  return `bs_session=${token}`;
}

async function seedFeedback(env, rows) {
  let id = 0;
  for (const r of rows) {
    id += 1;
    await env.DB.prepare(
      'INSERT INTO feedback (chapter, kind, message, contact, ip_hash, created_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
      .bind(
        r.chapter || '/zh-hant/books/python-intro/01-first-program/',
        r.kind || 'other',
        r.message || `message ${id}`,
        r.contact || '',
        r.ip_hash || null,
        r.created_at || new Date(Date.now() - id * 1000).toISOString(),
        r.status || 'new'
      )
      .run();
  }
}

/* ─────────────────────────── tests ─────────────────────────── */

test('health endpoint and static asset security headers', async () => {
  const env = makeEnv();
  const health = await call(env, 'GET', '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);
  assert.ok(health.data.version);

  const page = await call(env, 'GET', '/zh-hant/');
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(page.headers.get('x-frame-options'), 'DENY');

  const missing = await call(env, 'GET', '/api/unknown');
  assert.equal(missing.status, 404);
  assert.equal(missing.data.error, 'not_found');
});

test('anonymous feedback validation, storage and daily rate limit', async () => {
  const env = makeEnv();
  const badChapter = await call(env, 'POST', '/api/feedback', {
    body: { chapter: 'https://evil.example/x', message: 'hello world' },
  });
  assert.equal(badChapter.status, 400);
  assert.equal(badChapter.data.error, 'invalid_chapter');

  const short = await call(env, 'POST', '/api/feedback', {
    body: { chapter: '/zh-hant/books/python-intro/01-first-program/', message: 'hi' },
  });
  assert.equal(short.status, 400);
  assert.equal(short.data.error, 'message_too_short');

  const tooLong = await call(env, 'POST', '/api/feedback', {
    body: { chapter: '/zh-hant/books/python-intro/01-first-program/', message: 'x'.repeat(4001) },
  });
  assert.equal(tooLong.status, 400);
  assert.equal(tooLong.data.error, 'message_too_long');

  const ok = await call(env, 'POST', '/api/feedback', {
    body: {
      chapter: '/zh-hant/books/python-intro/01-first-program/',
      kind: 'edit',
      message: '這裡有一處錯字，請修正。',
      contact: 'reader@example.com',
    },
    headers: { 'CF-Connecting-IP': '198.51.100.7' },
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.id > 0);
  const row = await env.DB.prepare('SELECT * FROM feedback WHERE id = ?').bind(ok.data.id).first();
  assert.equal(row.kind, 'edit');
  assert.equal(row.status, 'new');
  assert.equal(row.contact, 'reader@example.com');
  assert.ok(row.ip_hash && row.ip_hash !== '198.51.100.7');

  // 100 existing rows for the same IP in last 24h => next is 429
  const ipHash = sha256(`198.51.100.7:test-pepper`);
  const rows = Array.from({ length: 99 }, (_, i) => ({
    chapter: '/zh-hant/books/python-intro/01-first-program/',
    message: `rate limit seed ${i}`,
    ip_hash: ipHash,
    created_at: new Date().toISOString(),
  }));
  await seedFeedback(env, rows);
  const limited = await call(env, 'POST', '/api/feedback', {
    body: { chapter: '/zh-hant/books/python-intro/01-first-program/', message: 'one too many' },
    headers: { 'CF-Connecting-IP': '198.51.100.7' },
  });
  assert.equal(limited.status, 429);
  assert.equal(limited.data.error, 'rate_limited');
});

test('presence heartbeat and online counts', async () => {
  const env2 = makeEnv();
  const bad = await call(env2, 'POST', '/api/presence', { body: { visitorId: 'x', page: '/' } });
  assert.equal(bad.status, 400);

  assert.equal(
    (await call(env2, 'POST', '/api/presence', { body: { visitorId: 'visitor_12345', page: '/zh-hant/' } }))
      .status,
    200
  );
  assert.equal(
    (
      await call(env2, 'POST', '/api/presence', {
        body: { visitorId: 'visitor_67890', page: '//evil.example' },
      })
    ).status,
    200
  );
  // same visitor ping again should update, not duplicate
  assert.equal(
    (await call(env2, 'POST', '/api/presence', { body: { visitorId: 'visitor_12345', page: '/zh-hant/search/' } }))
      .status,
    200
  );

  const login = await call(env2, 'POST', '/api/admin/login', { body: { token: 'test-admin-token' } });
  const overview = await call(env2, 'GET', '/api/admin/overview', { cookie: login.cookie });
  assert.equal(overview.status, 200);
  assert.equal(overview.data.online, 2);
  const pages = overview.data.onlinePages.map((p) => p.page);
  assert.ok(pages.includes('/zh-hant/search/'));
  assert.ok(pages.includes('/'));
  assert.ok(!pages.includes('//evil.example'));
});

test('admin login, feedback filtering/pagination, status update, CSV export and logout', async () => {
  const env = makeEnv();
  await seedFeedback(env, [
    { message: 'alpha first "quoted", comma', status: 'new' },
    { message: 'alpha second', status: 'reviewed' },
    { message: 'beta third', status: 'spam' },
    { message: 'alpha fourth', status: 'resolved' },
    { message: 'gamma fifth', status: 'new' },
  ]);
  // 20 more to test pagination
  for (let i = 0; i < 20; i += 1) {
    await env.DB.prepare(
      'INSERT INTO feedback (chapter, kind, message, contact, created_at, status) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(
        '/zh-hant/books/python-advanced/01-oop/',
        'issue',
        `page item ${i}`,
        '',
        new Date(Date.now() - (i + 10) * 1000).toISOString(),
        i % 2 === 0 ? 'new' : 'reviewed'
      )
      .run();
  }

  const unauth = await call(env, 'GET', '/api/admin/overview');
  assert.equal(unauth.status, 401);
  const wrong = await call(env, 'POST', '/api/admin/login', { body: { token: 'nope' } });
  assert.equal(wrong.status, 401);
  assert.equal(wrong.data.error, 'bad_token');

  const noAdminEnv = makeEnv({ ADMIN_TOKEN: '' });
  const notConfigured = await call(noAdminEnv, 'POST', '/api/admin/login', {
    body: { token: 'anything' },
  });
  assert.equal(notConfigured.status, 503);
  assert.equal(notConfigured.data.error, 'admin_not_configured');

  const login = await call(env, 'POST', '/api/admin/login', { body: { token: 'test-admin-token' } });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.role, 'admin');
  const cookie = login.cookie;

  const page1 = await call(env, 'GET', '/api/admin/overview?limit=10&offset=0', { cookie });
  assert.equal(page1.status, 200);
  assert.equal(page1.data.feedback.length, 10);
  assert.equal(page1.data.feedbackMeta.total, 25);
  assert.equal(page1.data.feedbackMeta.limit, 10);
  assert.equal(page1.data.feedbackMeta.offset, 0);
  // newest first (ORDER BY id DESC)
  assert.equal(page1.data.feedback[0].message, 'page item 19');

  const page3 = await call(env, 'GET', '/api/admin/overview?limit=10&offset=20', { cookie });
  assert.equal(page3.data.feedback.length, 5);
  assert.equal(page3.data.feedbackMeta.total, 25);

  const filtered = await call(env, 'GET', '/api/admin/overview?status=spam&q=beta', { cookie });
  assert.equal(filtered.data.feedback.length, 1);
  assert.equal(filtered.data.feedback[0].message, 'beta third');
  assert.equal(filtered.data.feedbackMeta.total, 1);
  assert.equal(filtered.data.feedbackMeta.status, 'spam');
  assert.equal(filtered.data.feedbackMeta.q, 'beta');

  const likeEscaped = await call(env, 'GET', '/api/admin/overview?q=%25', { cookie });
  assert.equal(likeEscaped.data.feedback.length, 0);

  // status update validation + success
  const badId = await call(env, 'POST', '/api/admin/feedback-status', {
    cookie,
    body: { id: 0, status: 'spam' },
  });
  assert.equal(badId.status, 400);
  const badStatus = await call(env, 'POST', '/api/admin/feedback-status', {
    cookie,
    body: { id: 1, status: 'wat' },
  });
  assert.equal(badStatus.status, 400);
  const updated = await call(env, 'POST', '/api/admin/feedback-status', {
    cookie,
    body: { id: 1, status: 'reviewed' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.updated, 1);
  const row1 = await env.DB.prepare('SELECT status FROM feedback WHERE id = 1').first();
  assert.equal(row1.status, 'reviewed');

  // feedback reply: auth guard, validation, save, search, CSV and clear
  const replyUnauth = await call(env, 'POST', '/api/admin/feedback-reply', {
    body: { id: 1, reply: 'x' },
  });
  assert.equal(replyUnauth.status, 401);
  const replyBadId = await call(env, 'POST', '/api/admin/feedback-reply', {
    cookie,
    body: { id: 0, reply: 'x' },
  });
  assert.equal(replyBadId.status, 400);
  const replyMissing = await call(env, 'POST', '/api/admin/feedback-reply', {
    cookie,
    body: { id: 99999, reply: 'x' },
  });
  assert.equal(replyMissing.status, 404);
  const replyTooLong = await call(env, 'POST', '/api/admin/feedback-reply', {
    cookie,
    body: { id: 1, reply: 'x'.repeat(2001) },
  });
  assert.equal(replyTooLong.status, 400);
  const replySaved = await call(env, 'POST', '/api/admin/feedback-reply', {
    cookie,
    body: { id: 1, reply: '已跟進並修正' },
  });
  assert.equal(replySaved.status, 200);
  assert.equal(replySaved.data.reply, '已跟進並修正');
  assert.ok(replySaved.data.repliedAt);
  const overviewWithReply = await call(
    env,
    'GET',
    `/api/admin/overview?q=${encodeURIComponent('已跟進')}`,
    { cookie }
  );
  assert.equal(overviewWithReply.data.feedback.length, 1);
  assert.equal(overviewWithReply.data.feedback[0].reply, '已跟進並修正');
  assert.ok(overviewWithReply.data.feedback[0].replied_at);

  // CSV export (filtered)
  const expUnauth = await call(env, 'GET', '/api/admin/feedback-export');
  assert.equal(expUnauth.status, 401);
  const csv = await call(env, 'GET', '/api/admin/feedback-export?q=alpha', { cookie });
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get('content-type'), /^text\/csv; charset=utf-8/);
  assert.match(csv.headers.get('content-disposition'), /attachment; filename="bitstudy-feedback-\d{4}-\d{2}-\d{2}\.csv"/);
  assert.equal(csv.text.charCodeAt(0), 0xfeff);
  const lines = csv.text.slice(1).trim().split('\r\n');
  assert.equal(lines[0], 'id,created_at,status,kind,chapter,message,contact,reply,replied_at');
  assert.equal(lines.length, 4); // header + 3 alpha rows
  assert.ok(csv.text.includes('"alpha first ""quoted"", comma"'));
  assert.ok(csv.text.includes('"已跟進並修正"'));

  // clearing a reply removes the row
  const cleared = await call(env, 'POST', '/api/admin/feedback-reply', {
    cookie,
    body: { id: 1, reply: '   ' },
  });
  assert.equal(cleared.status, 200);
  assert.equal(cleared.data.reply, '');
  const replyCount = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM feedback_replies WHERE feedback_id = 1'
  ).first();
  assert.equal(replyCount.n, 0);

  // logout invalidates admin session
  await call(env, 'POST', '/api/admin/logout', { cookie, body: {} });
  const afterLogout = await call(env, 'GET', '/api/admin/overview', { cookie });
  assert.equal(afterLogout.status, 401);
});

test('admin user listing, suspend/activate, promote/demote, guardrails and audit log', async () => {
  const env = makeEnv();
  await seedUser(env, { id: 'user-alice', name: 'alice' });
  await seedUser(env, { id: 'user-bob', name: 'Bob' });
  const aliceCookie = await seedSession(env, 'user-alice', 'alice-token');

  const login = await call(env, 'POST', '/api/admin/login', { body: { token: 'test-admin-token' } });
  const adminCookie = login.cookie;
  assert.equal((await call(env, 'GET', '/api/admin/users')).status, 401);
  assert.equal((await call(env, 'GET', '/api/admin/audit')).status, 401);

  const list = await call(env, 'GET', '/api/admin/users?limit=2&offset=0', { cookie: adminCookie });
  assert.equal(list.status, 200);
  assert.equal(list.data.meta.total, 3);
  assert.equal(list.data.users.length, 2);
  assert.equal(list.data.meta.limit, 2);
  assert.equal(list.data.meta.offset, 0);

  const q = await call(env, 'GET', '/api/admin/users?q=alice', { cookie: adminCookie });
  assert.equal(q.data.users.length, 1);
  assert.equal(q.data.users[0].id, 'user-alice');
  const noneSuspended = await call(env, 'GET', '/api/admin/users?status=suspended', {
    cookie: adminCookie,
  });
  assert.equal(noneSuspended.data.users.length, 0);
  const admins = await call(env, 'GET', '/api/admin/users?role=admin', { cookie: adminCookie });
  assert.equal(admins.data.users.length, 1);
  assert.equal(admins.data.users[0].id, 'admin-local');
  assert.equal((await call(env, 'GET', '/api/admin/overview', { cookie: aliceCookie })).status, 403);

  // suspend alice -> existing sessions invalidated
  const sus = await call(env, 'POST', '/api/admin/user-action', {
    cookie: adminCookie,
    body: { id: 'user-alice', action: 'suspend' },
  });
  assert.equal(sus.status, 200);
  assert.equal(sus.data.changed, true);
  assert.equal(sus.data.user.status, 'suspended');
  assert.equal((await call(env, 'GET', '/api/admin/overview', { cookie: aliceCookie })).status, 401);
  const noChange = await call(env, 'POST', '/api/admin/user-action', {
    cookie: adminCookie,
    body: { id: 'user-alice', action: 'suspend' },
  });
  assert.equal(noChange.status, 200);
  assert.equal(noChange.data.changed, false);

  // activate -> a new session works again (regular reader role, still not admin)
  const act = await call(env, 'POST', '/api/admin/user-action', {
    cookie: adminCookie,
    body: { id: 'user-alice', action: 'activate' },
  });
  assert.equal(act.data.user.status, 'active');
  const aliceCookie2 = await seedSession(env, 'user-alice', 'alice-token-2');
  assert.equal((await call(env, 'GET', '/api/admin/overview', { cookie: aliceCookie2 })).status, 403);

  // promote alice -> admin access, but guardrails hold
  const promote = await call(env, 'POST', '/api/admin/user-action', {
    cookie: adminCookie,
    body: { id: 'user-alice', action: 'promote' },
  });
  assert.equal(promote.data.user.role, 'admin');
  assert.equal((await call(env, 'GET', '/api/admin/users?limit=1', { cookie: aliceCookie2 })).status, 200);
  const self = await call(env, 'POST', '/api/admin/user-action', {
    cookie: aliceCookie2,
    body: { id: 'user-alice', action: 'demote' },
  });
  assert.equal(self.status, 400);
  assert.equal(self.data.error, 'cannot_modify_self');
  const protect = await call(env, 'POST', '/api/admin/user-action', {
    cookie: aliceCookie2,
    body: { id: 'admin-local', action: 'demote' },
  });
  assert.equal(protect.status, 400);
  assert.equal(protect.data.error, 'protected_user');
  const protect2 = await call(env, 'POST', '/api/admin/user-action', {
    cookie: aliceCookie2,
    body: { id: 'admin-local', action: 'suspend' },
  });
  assert.equal(protect2.data.error, 'protected_user');

  // demote alice -> admin access revoked immediately
  const demote = await call(env, 'POST', '/api/admin/user-action', {
    cookie: adminCookie,
    body: { id: 'user-alice', action: 'demote' },
  });
  assert.equal(demote.data.user.role, 'user');
  assert.equal((await call(env, 'GET', '/api/admin/users', { cookie: aliceCookie2 })).status, 403);

  // validation
  const badAction = await call(env, 'POST', '/api/admin/user-action', {
    cookie: adminCookie,
    body: { id: 'user-alice', action: 'explode' },
  });
  assert.equal(badAction.data.error, 'bad_action');
  assert.equal(
    (await call(env, 'POST', '/api/admin/user-action', {
      cookie: adminCookie,
      body: { id: 'nobody', action: 'suspend' },
    })).status,
    404
  );
  assert.equal(
    (await call(env, 'POST', '/api/admin/user-action', {
      cookie: adminCookie,
      body: { id: '', action: 'suspend' },
    })).data.error,
    'bad_id'
  );
  assert.equal(
    (await call(env, 'POST', '/api/admin/user-action', {
      cookie: aliceCookie2,
      body: { id: 'user-bob', action: 'suspend' },
    })).status,
    403
  );

  // audit log: suspend, activate, promote, demote = 4 entries (noChange not logged)
  const audit = await call(env, 'GET', '/api/admin/audit?limit=2&offset=0', { cookie: adminCookie });
  assert.equal(audit.status, 200);
  assert.equal(audit.data.meta.total, 4);
  assert.equal(audit.data.entries.length, 2);
  assert.equal(audit.data.entries[0].action, 'user.demote');
  assert.equal(audit.data.entries[0].actor_id, 'admin-local');
  assert.equal(audit.data.entries[0].actor_name, '站長');
  assert.equal(audit.data.entries[0].target_id, 'user-alice');
  assert.equal(audit.data.entries[0].target_name, 'alice');
  assert.deepEqual(JSON.parse(audit.data.entries[0].detail), { from: 'admin', to: 'user' });
  const audit2 = await call(env, 'GET', '/api/admin/audit?limit=2&offset=2', { cookie: adminCookie });
  assert.equal(audit2.data.entries.length, 2);
  assert.equal(audit2.data.entries[1].action, 'user.suspend');
});

test('non-admin user session is forbidden from admin endpoints', async () => {
  const env = makeEnv();
  await seedUser(env, { id: 'user-1', name: 'reader' });
  const cookie = await seedSession(env, 'user-1', 'reader-token');
  const overview = await call(env, 'GET', '/api/admin/overview', { cookie });
  assert.equal(overview.status, 403);
  assert.equal(overview.data.error, 'forbidden');
  const exportRes = await call(env, 'GET', '/api/admin/feedback-export', { cookie });
  assert.equal(exportRes.status, 403);
});

test('reader login and sync endpoints were removed', async () => {
  const env = makeEnv();
  const removed = [
    ['POST', '/api/auth/request-code'],
    ['POST', '/api/auth/verify'],
    ['POST', '/api/auth/logout'],
    ['GET', '/api/me'],
    ['GET', '/api/sync'],
    ['PUT', '/api/sync'],
  ];
  for (const [method, urlPath] of removed) {
    const res = await call(env, method, urlPath, method === 'GET' ? {} : { body: {} });
    assert.equal(res.status, 404, `${method} ${urlPath}`);
    assert.equal(res.data.error, 'not_found');
  }
});
