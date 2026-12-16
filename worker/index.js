/**
 * BitStudy Worker
 *
 * - `/api/*` → 可選登入（Email OTP）＋ 讚／收藏／閱讀進度同步（Cloudflare D1）
 * - 其他路徑 → env.ASSETS（Astro 產生的靜態網站）
 *
 * 需要設定的東西（見 docs/optional-login.md）：
 *   - D1 binding：`DB`（migrations/0001_init.sql 建表）
 *   - 寄信（二選一，免費方案都可以）：
 *       • Brevo：secret `BREVO_API_KEY` ＋ var/secret `BREVO_FROM`（可用已驗證的 Gmail 寄件者，免自有網域）
 *       • Resend：secret `RESEND_API_KEY` ＋ `MAIL_FROM`（免費方案要先驗證自有網域；測試寄件者只可寄站長信箱）
 *     兩者都未設定時登入功能停用（`/api/auth/request-code` 回 503 `email_not_configured`）
 *   - 可選 secret：AUTH_PEPPER（雜湊用鹽）
 * 注意：已移除 AUTH_DEV_MODE（以前會把驗證碼回傳前端，任何人都能用别人的 email 登入）。
 */

const SESSION_COOKIE = 'bs_session';
const SESSION_DAYS = 30;
const OTP_TTL_MIN = 10;
const OTP_MAX_ATTEMPTS = 5;
const EMAIL_MAX = 254;

class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        if (err instanceof ApiError) {
          return json({ ok: false, error: err.code }, err.status);
        }
        console.error('bitstudy api error:', err);
        return json({ ok: false, error: 'server_error' }, 500);
      }
    }
    const asset = await env.ASSETS.fetch(request);
    return withSecurityHeaders(asset);
  },
};

/** 為靜態資源回應加上基本安全標頭（保留原有 status 與 headers）。 */
function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Strict-Transport-Security', 'max-age=31536000');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/* ───────────────────────────── helpers ───────────────────────────── */

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders,
    },
  });
}

const encoder = new TextEncoder();

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(bytes = 32) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, '0');
}

/** Email 正規化：小寫、去空白、去掉 +別名；Gmail 另外去掉點號。 */
function normalizeEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (email.length > EMAIL_MAX) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  let [local, domain] = email.split('@');
  if (!local || !domain) return null;
  if (domain === 'googlemail.com') domain = 'gmail.com';
  local = local.split('+')[0];
  if (domain === 'gmail.com') local = local.replace(/\./g, '');
  if (!local) return null;
  return `${local}@${domain}`;
}

function emailHint(email) {
  const [local, domain] = email.split('@');
  return `${local.slice(0, 1)}***@${domain}`;
}

function getCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return part.slice(idx + 1).trim();
  }
  return null;
}

function cookieHeader(token, maxAgeSeconds, isHttps) {
  const secure = isHttps ? '; Secure' : '';
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly${secure}; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

async function readJsonBody(request) {
  const ctype = request.headers.get('content-type') || '';
  if (!ctype.includes('application/json')) {
    throw new ApiError(415, 'bad_content_type');
  }
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 150000) throw new ApiError(413, 'payload_too_large');
  let body;
  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, 'bad_json');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'bad_json');
  }
  return body;
}

function pepperOf(env) {
  return env.AUTH_PEPPER || 'bitstudy-default-pepper';
}

async function ipHashOf(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!ip) return null;
  return sha256Hex(`${ip}:${pepperOf(env)}`);
}

function publicUser(row) {
  return {
    id: row.id,
    displayName: row.display_name || 'reader',
    emailHint: row.email_hint || '',
    role: row.role || 'user',
  };
}

async function currentUser(request, env) {
  const token = getCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const nowIso = new Date().toISOString();
  const row = await env.DB.prepare(
    `SELECT u.id, u.email_hash, u.email_hint, u.display_name, u.role, u.status
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`
  )
    .bind(tokenHash, nowIso)
    .first();
  if (!row || row.status === 'suspended') return null;
  return row;
}

/* ───────────────────────────── router ───────────────────────────── */

async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  if (path === '/api/health' && method === 'GET') {
    return json({
      ok: true,
      time: new Date().toISOString(),
      version: '0.6.0',
      features: { emailLogin: Boolean(env.RESEND_API_KEY || env.BREVO_API_KEY) },
    });
  }

  if (path === '/api/auth/request-code' && method === 'POST') return requestCode(request, env);
  if (path === '/api/auth/verify' && method === 'POST') return verifyCode(request, env, url);
  if (path === '/api/auth/logout' && method === 'POST') return logout(request, env, url);
  if (path === '/api/me' && method === 'GET') return me(request, env);

  if (path === '/api/sync' && method === 'GET') return syncGet(request, env);
  if (path === '/api/sync' && method === 'PUT') return syncPut(request, env);

  // 匿名回饋：不需要登入；同一個 IP 24 小時內最多 100 則。
  if (path === '/api/feedback' && method === 'POST') return feedbackPost(request, env);

  // 在線人數心跳：不需要登入，只記錄隨機訪客 ID（localStorage）與目前頁面。
  if (path === '/api/presence' && method === 'POST') return presencePing(request, env);

  // 站長後台：以 ADMIN_TOKEN 換取 HttpOnly session（role=admin）。
  if (path === '/api/admin/login' && method === 'POST') return adminLogin(request, env, url);
  if (path === '/api/admin/overview' && method === 'GET') return adminOverview(request, env, url);
  if (path === '/api/admin/feedback-export' && method === 'GET') {
    return adminFeedbackExport(request, env, url);
  }
  if (path === '/api/admin/feedback-status' && method === 'POST') {
    return adminFeedbackStatus(request, env);
  }
  if (path === '/api/admin/feedback-reply' && method === 'POST') {
    return adminFeedbackReply(request, env);
  }
  if (path === '/api/admin/users' && method === 'GET') return adminUsers(request, env, url);
  if (path === '/api/admin/user-action' && method === 'POST') return adminUserAction(request, env);
  if (path === '/api/admin/audit' && method === 'GET') return adminAudit(request, env, url);

  return json({ ok: false, error: 'not_found' }, 404);
}

/* ───────────────────────── anonymous feedback ───────────────────────── */

const FEEDBACK_DAILY_LIMIT = 100;
const FEEDBACK_MESSAGE_MIN = 5;
const FEEDBACK_MESSAGE_MAX = 4000;
const FEEDBACK_CONTACT_MAX = 200;
const FEEDBACK_CHAPTER_MAX = 300;
const FEEDBACK_REPLY_MAX = 2000;
const FEEDBACK_KINDS = new Set(['edit', 'issue', 'other']);

function cleanText(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);
}

async function feedbackPost(request, env) {
  const body = await readJsonBody(request);

  const chapter = cleanText(body.chapter, FEEDBACK_CHAPTER_MAX);
  if (!chapter || !chapter.startsWith('/') || !chapter.includes('/books/')) {
    return json({ ok: false, error: 'invalid_chapter' }, 400);
  }

  const kind = FEEDBACK_KINDS.has(body.kind) ? body.kind : 'other';
  const message = cleanText(body.message, FEEDBACK_MESSAGE_MAX + 1);
  if (message.length < FEEDBACK_MESSAGE_MIN) {
    return json({ ok: false, error: 'message_too_short' }, 400);
  }
  if (message.length > FEEDBACK_MESSAGE_MAX) {
    return json({ ok: false, error: 'message_too_long' }, 400);
  }
  const contact = cleanText(body.contact, FEEDBACK_CONTACT_MAX);

  const ipHash = await ipHashOf(request, env);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  if (ipHash) {
    const dayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();
    const recent = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM feedback WHERE ip_hash = ? AND created_at > ?'
    )
      .bind(ipHash, dayAgo)
      .first();
    if ((recent?.n || 0) >= FEEDBACK_DAILY_LIMIT) {
      return json({ ok: false, error: 'rate_limited' }, 429);
    }
  }

  const result = await env.DB.prepare(
    'INSERT INTO feedback (chapter, kind, message, contact, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(chapter, kind, message, contact, ipHash, nowIso)
    .run();

  return json({ ok: true, id: result?.meta?.last_row_id ?? null });
}

/* ───────────────────────── presence (online count) ───────────────────────── */

const PRESENCE_WINDOW_SEC = 300;

async function presencePing(request, env) {
  const body = await readJsonBody(request);
  const visitorId = String(body.visitorId || '').trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(visitorId)) {
    return json({ ok: false, error: 'invalid_visitor' }, 400);
  }
  const rawPage = cleanText(body.page, 300);
  const page = rawPage.startsWith('/') && !rawPage.startsWith('//') ? rawPage : '/';
  const nowIso = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO presence (visitor_id, last_seen, page) VALUES (?, ?, ?)
     ON CONFLICT(visitor_id) DO UPDATE SET last_seen = excluded.last_seen, page = excluded.page`
  )
    .bind(visitorId, nowIso, page)
    .run();
  return json({ ok: true });
}

/* ───────────────────────── admin backend ───────────────────────── */

const ADMIN_SESSION_HOURS = 12;
const FEEDBACK_STATUSES = new Set(['new', 'reviewed', 'resolved', 'spam']);

function equalHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function requireAdmin(request, env) {
  const user = await currentUser(request, env);
  if (!user) return { error: json({ ok: false, error: 'unauthorized' }, 401) };
  if (user.role !== 'admin') return { error: json({ ok: false, error: 'forbidden' }, 403) };
  return { user };
}

async function adminLogin(request, env, url) {
  if (!env.ADMIN_TOKEN) {
    return json({ ok: false, error: 'admin_not_configured' }, 503);
  }
  const body = await readJsonBody(request);
  const given = String(body.token || '').trim();
  const [givenHash, expectedHash] = await Promise.all([
    sha256Hex(given),
    sha256Hex(String(env.ADMIN_TOKEN)),
  ]);
  if (!given || !equalHex(givenHash, expectedHash)) {
    return json({ ok: false, error: 'bad_token' }, 401);
  }

  const pepper = pepperOf(env);
  const emailHash = await sha256Hex(`admin-local:${pepper}`);
  const nowIso = new Date().toISOString();
  let user = await env.DB.prepare(
    'SELECT id, email_hash, email_hint, display_name, role, status FROM users WHERE email_hash = ?'
  )
    .bind(emailHash)
    .first();

  if (!user) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO users (id, email_hash, email_hint, display_name, role, status, created_at)
       VALUES (?, ?, ?, ?, 'admin', 'active', ?)`
    )
      .bind('admin-local', emailHash, '', '站長', nowIso)
      .run();
    user = {
      id: 'admin-local',
      email_hash: emailHash,
      email_hint: '',
      display_name: '站長',
      role: 'admin',
      status: 'active',
    };
  } else if (user.role !== 'admin' || user.status === 'suspended') {
    await env.DB.prepare("UPDATE users SET role = 'admin', status = 'active' WHERE id = ?")
      .bind(user.id)
      .run();
    user = { ...user, role: 'admin', status: 'active' };
  }

  await env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?')
    .bind(nowIso, user.id)
    .run();

  const sessionToken = randomHex(32);
  const tokenHash = await sha256Hex(sessionToken);
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_HOURS * 3600 * 1000).toISOString();
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(tokenHash, user.id, nowIso, expiresAt, (request.headers.get('user-agent') || '').slice(0, 200))
    .run();

  const isHttps = url.protocol === 'https:';
  return json(
    { ok: true, user: publicUser(user) },
    200,
    { 'set-cookie': cookieHeader(sessionToken, ADMIN_SESSION_HOURS * 3600, isHttps) }
  );
}

function feedbackFilter(url) {
  const where = [];
  const binds = [];
  const status = url.searchParams.get('status') || '';
  const validStatus = FEEDBACK_STATUSES.has(status);
  if (validStatus) {
    where.push('status = ?');
    binds.push(status);
  }
  const q = cleanText(url.searchParams.get('q') || '', 120).trim();
  if (q) {
    const escaped = q.replace(/[!%_]/g, (c) => `!${c}`);
    const like = `%${escaped}%`;
    where.push(
      "(chapter LIKE ? ESCAPE '!' OR message LIKE ? ESCAPE '!' OR contact LIKE ? ESCAPE '!' OR CAST(id AS TEXT) LIKE ? ESCAPE '!' OR (SELECT reply FROM feedback_replies WHERE feedback_id = feedback.id) LIKE ? ESCAPE '!')"
    );
    binds.push(like, like, like, like, like);
  }
  return {
    whereSql: where.length ? `WHERE ${where.join(' AND ')}` : '',
    binds,
    q,
    status: validStatus ? status : '',
  };
}

function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

async function adminOverview(request, env, url) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const now = Date.now();
  const onlineSince = new Date(now - PRESENCE_WINDOW_SEC * 1000).toISOString();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();

  const limitRaw = Number(url.searchParams.get('limit') ?? 100);
  const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.trunc(limitRaw))) : 100;
  const offsetRaw = Number(url.searchParams.get('offset') ?? 0);
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.trunc(offsetRaw)) : 0;
  const filter = feedbackFilter(url);

  const onlineRow = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM presence WHERE last_seen > ?'
  )
    .bind(onlineSince)
    .first();
  const onlinePagesRes = await env.DB.prepare(
    `SELECT page, COUNT(*) AS n FROM presence
      WHERE last_seen > ?
      GROUP BY page ORDER BY n DESC LIMIT 10`
  )
    .bind(onlineSince)
    .all();
  const usersTotalRow = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
  const signups24Row = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM signup_events WHERE created_at > ?'
  )
    .bind(dayAgo)
    .first();
  const feedbackTotalRow = await env.DB.prepare('SELECT COUNT(*) AS n FROM feedback').first();
  const feedbackNewRow = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM feedback WHERE status = 'new'"
  ).first();
  const feedbackFilteredRow = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM feedback ${filter.whereSql}`
  )
    .bind(...filter.binds)
    .first();
  const feedbackRes = await env.DB.prepare(
    `SELECT feedback.id, feedback.chapter, feedback.kind, feedback.message, feedback.contact,
            feedback.created_at, feedback.status,
            COALESCE(feedback_replies.reply, '') AS reply,
            feedback_replies.replied_at AS replied_at
       FROM feedback
       LEFT JOIN feedback_replies ON feedback_replies.feedback_id = feedback.id
       ${filter.whereSql} ORDER BY feedback.id DESC LIMIT ? OFFSET ?`
  )
    .bind(...filter.binds, limit, offset)
    .all();
  const usersRes = await env.DB.prepare(
    `SELECT id, display_name, email_hint, role, status, created_at, last_login_at
       FROM users ORDER BY created_at DESC LIMIT 50`
  ).all();

  return json({
    ok: true,
    now: new Date(now).toISOString(),
    online: onlineRow?.n || 0,
    onlinePages: onlinePagesRes?.results || [],
    stats: {
      users: usersTotalRow?.n || 0,
      signups24h: signups24Row?.n || 0,
      feedbackTotal: feedbackTotalRow?.n || 0,
      feedbackNew: feedbackNewRow?.n || 0,
    },
    feedback: feedbackRes?.results || [],
    feedbackMeta: {
      total: feedbackFilteredRow?.n || 0,
      limit,
      offset,
      status: filter.status || 'all',
      q: filter.q,
    },
    users: usersRes?.results || [],
  });
}

async function adminFeedbackExport(request, env, url) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const filter = feedbackFilter(url);
  const res = await env.DB.prepare(
    `SELECT feedback.id, feedback.created_at, feedback.status, feedback.kind, feedback.chapter,
            feedback.message, feedback.contact,
            COALESCE(feedback_replies.reply, '') AS reply,
            feedback_replies.replied_at AS replied_at
       FROM feedback
       LEFT JOIN feedback_replies ON feedback_replies.feedback_id = feedback.id
       ${filter.whereSql} ORDER BY feedback.id DESC LIMIT 5000`
  )
    .bind(...filter.binds)
    .all();
  const rows = res?.results || [];
  const header = ['id', 'created_at', 'status', 'kind', 'chapter', 'message', 'contact', 'reply', 'replied_at'];
  const lines = [header.join(',')];
  for (const r of rows) {
    lines.push(header.map((k) => csvCell(r[k])).join(','));
  }
  const date = new Date().toISOString().slice(0, 10);
  return new Response('\ufeff' + lines.join('\r\n') + '\r\n', {
    status: 200,
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="bitstudy-feedback-${date}.csv"`,
      'cache-control': 'no-store',
    },
  });
}

async function adminFeedbackStatus(request, env) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const body = await readJsonBody(request);
  const id = Number(body.id);
  const status = String(body.status || '');
  if (!Number.isInteger(id) || id <= 0) return json({ ok: false, error: 'bad_id' }, 400);
  if (!FEEDBACK_STATUSES.has(status)) return json({ ok: false, error: 'bad_status' }, 400);

  const result = await env.DB.prepare('UPDATE feedback SET status = ? WHERE id = ?')
    .bind(status, id)
    .run();
  return json({ ok: true, updated: result?.meta?.changes ?? 0 });
}

/**
 * 站長為匿名回饋加上回覆紀錄（只存站長端紀錄；匿名讀者無法接收通知）。
 * 傳空字串會清除回覆。
 */
async function adminFeedbackReply(request, env) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const body = await readJsonBody(request);
  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0) return json({ ok: false, error: 'bad_id' }, 400);
  const reply = cleanText(body.reply ?? '', FEEDBACK_REPLY_MAX + 1);
  if (reply.length > FEEDBACK_REPLY_MAX) {
    return json({ ok: false, error: 'reply_too_long' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id FROM feedback WHERE id = ?').bind(id).first();
  if (!existing) return json({ ok: false, error: 'not_found' }, 404);

  if (!reply) {
    await env.DB.prepare('DELETE FROM feedback_replies WHERE feedback_id = ?').bind(id).run();
    return json({ ok: true, reply: '', repliedAt: null });
  }
  const repliedAt = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO feedback_replies (feedback_id, reply, replied_at) VALUES (?, ?, ?)
     ON CONFLICT(feedback_id) DO UPDATE SET reply = excluded.reply, replied_at = excluded.replied_at`
  )
    .bind(id, reply, repliedAt)
    .run();
  return json({ ok: true, reply, repliedAt });
}

/* ───────────────────────── admin: users & audit log ───────────────────────── */

const USER_STATUSES = new Set(['active', 'pending', 'suspended']);
const USER_ROLES = new Set(['user', 'admin']);
const USER_ACTIONS = new Set(['suspend', 'activate', 'promote', 'demote']);

function publicAdminUser(row) {
  return {
    id: row.id,
    displayName: row.display_name || 'reader',
    emailHint: row.email_hint || '',
    role: row.role || 'user',
    status: row.status || 'active',
    createdAt: row.created_at || null,
    lastLoginAt: row.last_login_at || null,
  };
}

async function adminUsers(request, env, url) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const limitRaw = Number(url.searchParams.get('limit') ?? 50);
  const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.trunc(limitRaw))) : 50;
  const offsetRaw = Number(url.searchParams.get('offset') ?? 0);
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.trunc(offsetRaw)) : 0;

  const where = [];
  const binds = [];
  const q = cleanText(url.searchParams.get('q') || '', 120).trim();
  if (q) {
    const escaped = q.replace(/[!%_]/g, (c) => `!${c}`);
    const like = `%${escaped}%`;
    where.push(
      "(display_name LIKE ? ESCAPE '!' OR email_hint LIKE ? ESCAPE '!' OR id LIKE ? ESCAPE '!')"
    );
    binds.push(like, like, like);
  }
  const status = url.searchParams.get('status') || '';
  if (USER_STATUSES.has(status)) {
    where.push('status = ?');
    binds.push(status);
  }
  const role = url.searchParams.get('role') || '';
  if (USER_ROLES.has(role)) {
    where.push('role = ?');
    binds.push(role);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const totalRow = await env.DB.prepare(`SELECT COUNT(*) AS n FROM users ${whereSql}`)
    .bind(...binds)
    .first();
  const res = await env.DB.prepare(
    `SELECT id, display_name, email_hint, role, status, created_at, last_login_at
       FROM users ${whereSql}
      ORDER BY created_at DESC, id ASC
      LIMIT ? OFFSET ?`
  )
    .bind(...binds, limit, offset)
    .all();

  return json({
    ok: true,
    users: (res?.results || []).map(publicAdminUser),
    meta: {
      total: totalRow?.n || 0,
      limit,
      offset,
      q,
      status: USER_STATUSES.has(status) ? status : '',
      role: USER_ROLES.has(role) ? role : '',
    },
  });
}

async function adminUserAction(request, env) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const body = await readJsonBody(request);
  const id = cleanText(body.id, 100);
  const action = String(body.action || '');
  if (!id) return json({ ok: false, error: 'bad_id' }, 400);
  if (!USER_ACTIONS.has(action)) return json({ ok: false, error: 'bad_action' }, 400);

  const target = await env.DB.prepare(
    'SELECT id, display_name, email_hint, role, status, created_at, last_login_at FROM users WHERE id = ?'
  )
    .bind(id)
    .first();
  if (!target) return json({ ok: false, error: 'user_not_found' }, 404);
  if (target.id === auth.user.id) {
    return json({ ok: false, error: 'cannot_modify_self' }, 400);
  }
  if (target.id === 'admin-local' && (action === 'suspend' || action === 'demote')) {
    return json({ ok: false, error: 'protected_user' }, 400);
  }

  let nextRole = target.role || 'user';
  let nextStatus = target.status || 'active';
  let auditAction = '';
  let detail = '';
  if (action === 'suspend') {
    nextStatus = 'suspended';
    auditAction = 'user.suspend';
    detail = JSON.stringify({ from: target.status, to: nextStatus });
  } else if (action === 'activate') {
    nextStatus = 'active';
    auditAction = 'user.activate';
    detail = JSON.stringify({ from: target.status, to: nextStatus });
  } else if (action === 'promote') {
    nextRole = 'admin';
    auditAction = 'user.promote';
    detail = JSON.stringify({ from: target.role, to: nextRole });
  } else if (action === 'demote') {
    nextRole = 'user';
    auditAction = 'user.demote';
    detail = JSON.stringify({ from: target.role, to: nextRole });
  }

  const changed = nextRole !== target.role || nextStatus !== target.status;
  if (!changed) {
    return json({ ok: true, changed: false, user: publicAdminUser({ ...target, role: nextRole, status: nextStatus }) });
  }

  const nowIso = new Date().toISOString();
  await env.DB.prepare('UPDATE users SET role = ?, status = ? WHERE id = ?')
    .bind(nextRole, nextStatus, target.id)
    .run();
  if (action === 'suspend') {
    // 停權後立即讓所有既有 session 失效
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(target.id).run();
  }
  await env.DB.prepare(
    'INSERT INTO audit_log (actor_id, action, target_type, target_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(auth.user.id, auditAction, 'user', target.id, detail, nowIso)
    .run();

  return json({
    ok: true,
    changed: true,
    user: publicAdminUser({ ...target, role: nextRole, status: nextStatus }),
  });
}

async function adminAudit(request, env, url) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const limitRaw = Number(url.searchParams.get('limit') ?? 50);
  const limit = Number.isFinite(limitRaw) ? Math.min(200, Math.max(1, Math.trunc(limitRaw))) : 50;
  const offsetRaw = Number(url.searchParams.get('offset') ?? 0);
  const offset = Number.isFinite(offsetRaw) ? Math.max(0, Math.trunc(offsetRaw)) : 0;

  const totalRow = await env.DB.prepare('SELECT COUNT(*) AS n FROM audit_log').first();
  const res = await env.DB.prepare(
    `SELECT a.id, a.actor_id, COALESCE(u.display_name, '') AS actor_name,
            a.action, a.target_type, a.target_id, COALESCE(t.display_name, '') AS target_name,
            a.detail, a.created_at
       FROM audit_log a
       LEFT JOIN users u ON u.id = a.actor_id
       LEFT JOIN users t ON t.id = a.target_id AND a.target_type = 'user'
      ORDER BY a.id DESC LIMIT ? OFFSET ?`
  )
    .bind(limit, offset)
    .all();

  return json({
    ok: true,
    entries: res?.results || [],
    meta: { total: totalRow?.n || 0, limit, offset },
  });
}

/* ───────────────────────── auth: request code ───────────────────────── */

/** 解析 "Name <email>" 或純 email。 */
function parseMailFrom(value) {
  const raw = String(value || '').trim();
  const m = /^(.*)<([^<>]+)>$/.exec(raw);
  if (m) return { name: m[1].trim() || 'BitStudy', email: m[2].trim() };
  return { name: 'BitStudy', email: raw };
}

/**
 * 寄出登入驗證碼。兩個免費寄信服務二選一：
 * - Brevo：BREVO_API_KEY ＋ BREVO_FROM（可用已驗證的 Gmail 寄件者，不用自有網域）
 * - Resend：RESEND_API_KEY ＋ MAIL_FROM（測試寄件者只可寄站長信箱）
 */
async function sendOtpEmail(env, email, code) {
  const subject = `BitStudy 登入驗證碼：${code}`;
  const text = `你的 BitStudy 登入驗證碼是 ${code}，${OTP_TTL_MIN} 分鐘內有效。\n\n如果不是你本人操作，忽略這封信即可。`;

  if (env.BREVO_API_KEY) {
    const from = parseMailFrom(env.BREVO_FROM || env.MAIL_FROM || '');
    const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: from.name, email: from.email },
        to: [{ email }],
        subject,
        textContent: text,
      }),
    });
    if (!resp.ok) console.error('brevo error', resp.status, await resp.text());
    return resp.ok;
  }

  if (env.RESEND_API_KEY) {
    const from = env.MAIL_FROM || 'BitStudy <onboarding@resend.dev>';
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ from, to: [email], subject, text }),
    });
    if (!resp.ok) console.error('resend error', resp.status, await resp.text());
    return resp.ok;
  }

  return false;
}

async function requestCode(request, env) {
  const body = await readJsonBody(request);
  const email = normalizeEmail(body.email);
  if (!email) return json({ ok: false, error: 'invalid_email' }, 400);

  // 尚未設定任何寄信服務（BREVO_API_KEY 或 RESEND_API_KEY）時，登入功能停用。
  // （過去的 AUTH_DEV_MODE 會將驗證碼直接回傳前端，任何人都能以他人的電子郵件登入，現已移除。）
  if (!env.RESEND_API_KEY && !env.BREVO_API_KEY) {
    return json({ ok: false, error: 'email_not_configured' }, 503);
  }

  const pepper = pepperOf(env);
  const emailHash = await sha256Hex(email);
  const ipHash = await ipHashOf(request, env);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const tenMinAgo = new Date(now - 10 * 60 * 1000).toISOString();
  const oneHourAgo = new Date(now - 60 * 60 * 1000).toISOString();

  // 限流：同一個 email 10 分鐘內最多 3 次
  const recentEmail = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM otp_codes WHERE email_hash = ? AND created_at > ?'
  )
    .bind(emailHash, tenMinAgo)
    .first();
  if ((recentEmail?.n || 0) >= 3) {
    return json({ ok: false, error: 'rate_limited' }, 429);
  }

  // 限流：同一個 IP 1 小時內最多 10 次
  if (ipHash) {
    const recentIp = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM otp_codes WHERE ip_hash = ? AND created_at > ?'
    )
      .bind(ipHash, oneHourAgo)
      .first();
    if ((recentIp?.n || 0) >= 10) {
      return json({ ok: false, error: 'rate_limited' }, 429);
    }
  }

  const code = randomCode();
  const codeHash = await sha256Hex(`${emailHash}:${code}:${pepper}`);
  const expiresAt = new Date(now + OTP_TTL_MIN * 60 * 1000).toISOString();

  await env.DB.prepare(
    'INSERT INTO otp_codes (email_hash, code_hash, ip_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(emailHash, codeHash, ipHash, expiresAt, nowIso)
    .run();

  const sent = await sendOtpEmail(env, email, code);

  // 寄信失敗時回報失敗，不可靜默視為成功。
  if (!sent) {
    return json({ ok: false, error: 'send_failed' }, 502);
  }

  return json({ ok: true, sent: true, expiresInMinutes: OTP_TTL_MIN });
}

/* ───────────────────────── auth: verify code ───────────────────────── */

async function verifyCode(request, env, url) {
  const body = await readJsonBody(request);
  const email = normalizeEmail(body.email);
  if (!email) return json({ ok: false, error: 'invalid_email' }, 400);

  const pepper = pepperOf(env);
  const emailHash = await sha256Hex(email);
  const nowIso = new Date().toISOString();

  const row = await env.DB.prepare(
    `SELECT id, code_hash, attempts, expires_at
       FROM otp_codes
      WHERE email_hash = ? AND used_at IS NULL
      ORDER BY id DESC LIMIT 1`
  )
    .bind(emailHash)
    .first();

  if (!row) return json({ ok: false, error: 'no_code' }, 400);
  if (row.expires_at < nowIso) return json({ ok: false, error: 'expired' }, 400);
  if ((row.attempts || 0) >= OTP_MAX_ATTEMPTS) {
    return json({ ok: false, error: 'too_many_attempts' }, 429);
  }

  const given = String(body.code || '').trim();
  const givenHash = await sha256Hex(`${emailHash}:${given}:${pepper}`);

  if (givenHash !== row.code_hash) {
    await env.DB.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?')
      .bind(row.id)
      .run();
    return json({ ok: false, error: 'bad_code' }, 400);
  }

  await env.DB.prepare('UPDATE otp_codes SET used_at = ? WHERE id = ?')
    .bind(nowIso, row.id)
    .run();

  let user = await env.DB.prepare(
    'SELECT id, email_hash, email_hint, display_name, role, status FROM users WHERE email_hash = ?'
  )
    .bind(emailHash)
    .first();

  let isNew = false;
  if (!user) {
    isNew = true;
    const id = crypto.randomUUID();
    const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim().slice(0, 40) || 'reader';
    const hint = emailHint(email);
    await env.DB.prepare(
      'INSERT INTO users (id, email_hash, email_hint, display_name, created_at) VALUES (?, ?, ?, ?, ?)'
    )
      .bind(id, emailHash, hint, local, nowIso)
      .run();
    user = { id, email_hash: emailHash, email_hint: hint, display_name: local, role: 'user', status: 'active' };

    // 註冊事件（防濫用分析用；只存雜湊）
    const ipHash = await ipHashOf(request, env);
    await env.DB.prepare(
      'INSERT INTO signup_events (user_id, email_hash, ip_hash, created_at) VALUES (?, ?, ?, ?)'
    )
      .bind(user.id, emailHash, ipHash, nowIso)
      .run();

    // 新帳號冷卻：標記為 pending（之後可限制按讚／提案次數；目前只記錄）
    await env.DB.prepare("UPDATE users SET status = 'active' WHERE id = ?").bind(user.id).run();
  }

  if (user.status === 'suspended') return json({ ok: false, error: 'suspended' }, 403);

  await env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?')
    .bind(nowIso, user.id)
    .run();

  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();

  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)'
  )
    .bind(tokenHash, user.id, nowIso, expiresAt, (request.headers.get('user-agent') || '').slice(0, 200))
    .run();

  await env.DB.prepare('INSERT OR IGNORE INTO user_data (user_id, updated_at) VALUES (?, ?)')
    .bind(user.id, nowIso)
    .run();

  const isHttps = url.protocol === 'https:';
  return json(
    { ok: true, user: publicUser(user), isNew },
    200,
    { 'set-cookie': cookieHeader(token, SESSION_DAYS * 86400, isHttps) }
  );
}

/* ───────────────────────── auth: logout / me ───────────────────────── */

async function logout(request, env, url) {
  const token = getCookie(request, SESSION_COOKIE);
  if (token) {
    const tokenHash = await sha256Hex(token);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
  }
  const isHttps = url.protocol === 'https:';
  return json({ ok: true }, 200, { 'set-cookie': cookieHeader('', 0, isHttps) });
}

async function me(request, env) {
  const user = await currentUser(request, env);
  return json({ ok: true, user: user ? publicUser(user) : null });
}

/* ───────────────────────── sync: likes / favorites / progress ───────────────────────── */

function safeParse(value, fallback) {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function plainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
}

async function syncGet(request, env) {
  const user = await currentUser(request, env);
  if (!user) return json({ ok: false, error: 'unauthorized' }, 401);

  const row = await env.DB.prepare(
    'SELECT likes, favorites, progress, updated_at FROM user_data WHERE user_id = ?'
  )
    .bind(user.id)
    .first();

  return json({
    ok: true,
    likes: row ? safeParse(row.likes, {}) : {},
    favorites: row ? safeParse(row.favorites, []) : [],
    progress: row ? safeParse(row.progress, {}) : {},
    updatedAt: row ? row.updated_at : null,
  });
}

async function syncPut(request, env) {
  const user = await currentUser(request, env);
  if (!user) return json({ ok: false, error: 'unauthorized' }, 401);

  const body = await readJsonBody(request);

  const likes = plainObject(body.likes) || {};
  const favorites = Array.isArray(body.favorites) ? body.favorites : [];
  const progress = plainObject(body.progress) || {};

  // 簡單的形狀檢查與大小限制（擋掉太誇張的 payload）
  const cleanLikes = {};
  for (const key of Object.keys(likes).slice(0, 500)) {
    const k = String(key).trim().slice(0, 120);
    if (k && likes[key]) cleanLikes[k] = true;
  }
  const cleanFavorites = favorites
    .filter((x) => typeof x === 'string' && x.trim())
    .slice(0, 500)
    .map((x) => x.trim().slice(0, 120))
    .filter(Boolean);
  const cleanProgress = {};
  for (const key of Object.keys(progress).slice(0, 2000)) {
    const k = String(key).trim().slice(0, 200);
    if (!k) continue;
    const item = progress[key];
    if (item && typeof item === 'object') {
      cleanProgress[k] = {
        ...item,
        pct: Math.max(0, Math.min(100, Number(item.pct) || 0)),
        ts: Number(item.ts) || 0,
      };
    }
  }

  const likesJson = JSON.stringify(cleanLikes);
  const favoritesJson = JSON.stringify(cleanFavorites);
  const progressJson = JSON.stringify(cleanProgress);
  if (likesJson.length + favoritesJson.length + progressJson.length > 120000) {
    return json({ ok: false, error: 'payload_too_large' }, 413);
  }

  const nowIso = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO user_data (user_id, likes, favorites, progress, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       likes = excluded.likes,
       favorites = excluded.favorites,
       progress = excluded.progress,
       updated_at = excluded.updated_at`
  )
    .bind(user.id, likesJson, favoritesJson, progressJson, nowIso)
    .run();

  return json({ ok: true, updatedAt: nowIso });
}
