/**
 * BitStudy Worker
 *
 * - `/api/*` → 匿名回饋、在線心跳、站長後台（Cloudflare D1）、讀者「建議修改」自動開 GitHub PR
 * - 其他路徑 → env.ASSETS（Astro 產生的靜態網站）
 *
 * 需要設定的東西：
 *   - D1 binding：`DB`（migrations/0001_init.sql 建表）
 *   - secret `ADMIN_TOKEN`：站長後台 `/admin/` 的管理金鑰
 *   - secret `GITHUB_TOKEN`：讀者「建議修改」→ 自動開 Pull Request 用（需 contents:write、pull_requests:write；公開 repo 用 classic token 的 public_repo 亦可）
 *   - 可選 vars：`GITHUB_REPO`（owner/name，預設 alanchan20121201-prog/bitstudy）、`GITHUB_BRANCH`（預設 main）
 *   - 可選 secret：AUTH_PEPPER（IP 雜湊用的鹽）
 *
 * 2026-12-16：讀者用的可選登入（Email OTP、跨裝置同步、`/api/auth/*`、`/api/me`、`/api/sync`）
 * 已整組移除；D1 內舊有 `otp_codes`／`user_data`／`signup_events` 表只作歷史資料保留。
 */

const SESSION_COOKIE = 'bs_session';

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

async function readJsonBody(request, maxBytes = 150000) {
  const ctype = request.headers.get('content-type') || '';
  if (!ctype.includes('application/json')) {
    throw new ApiError(415, 'bad_content_type');
  }
  const len = Number(request.headers.get('content-length') || 0);
  if (len > maxBytes) throw new ApiError(413, 'payload_too_large');
  let text;
  try {
    text = await request.text();
  } catch {
    throw new ApiError(400, 'bad_json');
  }
  if (text.length > maxBytes) throw new ApiError(413, 'payload_too_large');
  let body;
  try {
    body = JSON.parse(text);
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
      version: '0.8.0',
      features: { suggestPr: Boolean(env.GITHUB_TOKEN) },
    });
  }

  // 匿名回饋：不需要登入；同一個 IP 24 小時內最多 100 則。
  if (path === '/api/feedback' && method === 'POST') return feedbackPost(request, env);

  // 讀者「建議修改」：讀原文 → 送出 → 自動在 GitHub 開 Pull Request（不需登入）。
  if (path === '/api/suggest/source' && method === 'GET') return suggestSource(request, env, url);
  if (path === '/api/suggest' && method === 'POST') return suggestPost(request, env);
  if (path === '/api/suggest/mine' && method === 'GET') return suggestMine(request, env, url);

  // 在線人數心跳：不需要登入，只記錄隨機訪客 ID（localStorage）與目前頁面。
  if (path === '/api/presence' && method === 'POST') return presencePing(request, env);

  // 站長後台：以 ADMIN_TOKEN 換取 HttpOnly session（role=admin）。
  if (path === '/api/admin/login' && method === 'POST') return adminLogin(request, env, url);
  if (path === '/api/admin/logout' && method === 'POST') return adminLogout(request, env, url);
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
  if (path === '/api/admin/proposals' && method === 'GET') return adminProposals(request, env);
  if (path === '/api/admin/proposal-action' && method === 'POST') return adminProposalAction(request, env);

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

/* ───────────────────────── reader edit suggestions → GitHub PR ───────────────────────── */

const GITHUB_API = 'https://api.github.com';
const DEFAULT_GITHUB_REPO = 'alanchan20121201-prog/bitstudy';
const DEFAULT_GITHUB_BRANCH = 'main';
const SITE_PUBLIC_URL = 'https://bitstudy.plaid-seeker.workers.dev';
const SUGGEST_CHAPTER_RE = /^\/(zh-hant|zh-hans|en|ja)\/books\/([a-z0-9][a-z0-9-]*)\/([a-z0-9][a-z0-9-]*)\/$/;
const SUGGEST_DAILY_LIMIT = 5;
const SUGGEST_GLOBAL_DAILY_LIMIT = 30;
const SUGGEST_CONTENT_MAX = 60000;
const SUGGEST_BODY_MAX = 400000;
const SUGGEST_NOTE_MIN = 5;
const SUGGEST_NOTE_MAX = 2000;
const SUGGEST_NICKNAME_MAX = 40;
const SUGGEST_MINE_MAX = 20;
const SUGGEST_ADMIN_LIST_MAX = 20;
const SUGGEST_PATCH_MAX = 12000;

function parseChapterPath(chapter) {
  const m = SUGGEST_CHAPTER_RE.exec(String(chapter || ''));
  if (!m) return null;
  const [, locale, book, file] = m;
  return {
    locale,
    book,
    chapter: file,
    path: `content/books/${book}/${locale}/${file}.md`,
  };
}

function githubRepoOf(env) {
  return env.GITHUB_REPO || DEFAULT_GITHUB_REPO;
}

function githubBranchOf(env) {
  return env.GITHUB_BRANCH || DEFAULT_GITHUB_BRANCH;
}

/** 逐段編碼路徑，保留 `/`（GitHub API 的 path 參數必須維持斜線）。 */
function encodeRepoPath(repoPath) {
  return String(repoPath).split('/').map(encodeURIComponent).join('/');
}

function b64ToUtf8(b64) {
  const bin = atob(String(b64 || '').replace(/\s+/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function utf8ToB64(text) {
  const bytes = encoder.encode(String(text));
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

/** 呼叫 GitHub REST API；沒有設定 GITHUB_TOKEN 時丟 503。連線失敗丟 502。 */
async function githubApi(env, method, apiPath, body) {
  const token = env.GITHUB_TOKEN;
  if (!token) throw new ApiError(503, 'suggest_not_configured');
  let res;
  try {
    res = await fetch(`${GITHUB_API}${apiPath}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'bitstudy-worker',
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    console.error('bitstudy github fetch failed:', err);
    throw new ApiError(502, 'github_error');
  }
  let data = null;
  const text = await res.text().catch(() => '');
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  return { status: res.status, ok: res.ok, data };
}

async function githubGetFile(env, repoPath) {
  const res = await githubApi(
    env,
    'GET',
    `/repos/${githubRepoOf(env)}/contents/${encodeRepoPath(repoPath)}?ref=${encodeURIComponent(githubBranchOf(env))}`
  );
  if (res.status === 404) return null;
  if (!res.ok || !res.data || res.data.type !== 'file') {
    throw new ApiError(502, 'github_error');
  }
  return { sha: res.data.sha, content: b64ToUtf8(res.data.content) };
}

/** 從 Markdown frontmatter 取 title（找不到回傳空字串）。 */
function frontmatterTitle(markdown) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(String(markdown || ''));
  if (!m) return '';
  const line = /^title:\s*(.*)$/m.exec(m[1]);
  if (!line) return '';
  let value = line[1].trim();
  if (
    (value.startsWith("'") && value.endsWith("'")) ||
    (value.startsWith('"') && value.endsWith('"'))
  ) {
    value = value.slice(1, -1);
  }
  return cleanText(value, 120);
}

function normalizeMarkdown(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\s+$/, '');
}

async function deleteSuggestionBranch(env, branch) {
  try {
    await githubApi(env, 'DELETE', `/repos/${githubRepoOf(env)}/git/refs/heads/${branch}`);
  } catch {
    // 清掉失敗的分支只是盡力而為
  }
}

/** GET /api/suggest/source?chapter=/zh-hant/books/<book>/<chapter>/ → 目前正式內容的 Markdown 原文。 */
async function suggestSource(request, env, url) {
  const info = parseChapterPath(url.searchParams.get('chapter') || '');
  if (!info) return json({ ok: false, error: 'invalid_chapter' }, 400);
  const file = await githubGetFile(env, info.path);
  if (!file) return json({ ok: false, error: 'not_found' }, 404);
  return json({ ok: true, path: info.path, sha: file.sha, content: file.content });
}

/** POST /api/suggest → 建立 suggestion/<短碼> 分支、提交修改、開 Pull Request。 */
async function suggestPost(request, env) {
  const body = await readJsonBody(request, SUGGEST_BODY_MAX);
  const chapter = String(body.chapter || '');
  const info = parseChapterPath(chapter);
  if (!info) return json({ ok: false, error: 'invalid_chapter' }, 400);

  const content = String(body.content ?? '').replace(/\r\n/g, '\n');
  if (content.trim().length < 1) return json({ ok: false, error: 'content_too_short' }, 400);
  if (content.length > SUGGEST_CONTENT_MAX) return json({ ok: false, error: 'content_too_long' }, 400);

  const note = cleanText(body.note, SUGGEST_NOTE_MAX + 1);
  if (note.length < SUGGEST_NOTE_MIN) return json({ ok: false, error: 'note_too_short' }, 400);
  if (note.length > SUGGEST_NOTE_MAX) return json({ ok: false, error: 'note_too_long' }, 400);

  const nickname = cleanText(body.nickname, SUGGEST_NICKNAME_MAX + 1);
  if (nickname.length > SUGGEST_NICKNAME_MAX) return json({ ok: false, error: 'nickname_too_long' }, 400);

  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const dayAgo = new Date(now - 24 * 60 * 60 * 1000).toISOString();
  const ipHash = await ipHashOf(request, env);
  if (ipHash) {
    const recent = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM proposals WHERE ip_hash = ? AND created_at > ?'
    )
      .bind(ipHash, dayAgo)
      .first();
    if ((recent?.n || 0) >= SUGGEST_DAILY_LIMIT) {
      return json({ ok: false, error: 'rate_limited' }, 429);
    }
  }
  const globalRecent = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM proposals WHERE created_at > ?'
  )
    .bind(dayAgo)
    .first();
  if ((globalRecent?.n || 0) >= SUGGEST_GLOBAL_DAILY_LIMIT) {
    return json({ ok: false, error: 'rate_limited' }, 429);
  }

  const file = await githubGetFile(env, info.path);
  if (!file) return json({ ok: false, error: 'not_found' }, 404);
  if (body.baseSha && String(body.baseSha) !== file.sha) {
    return json({ ok: false, error: 'outdated' }, 409);
  }
  if (normalizeMarkdown(content) === normalizeMarkdown(file.content)) {
    return json({ ok: false, error: 'no_change' }, 400);
  }

  const repo = githubRepoOf(env);
  const baseBranch = githubBranchOf(env);
  const chapterTitle = frontmatterTitle(file.content) || info.chapter;
  let bookTitle = info.book;
  try {
    const bookFile = await githubGetFile(env, `content/books/${info.book}/${info.locale}/book.md`);
    bookTitle = frontmatterTitle(bookFile?.content || '') || info.book;
  } catch {
    // 書名取不到就用 slug，不影響提案
  }
  const displayName = nickname || '匿名讀者';

  const refRes = await githubApi(
    env,
    'GET',
    `/repos/${repo}/git/ref/heads/${encodeRepoPath(baseBranch)}`
  );
  const headSha = refRes?.ok ? refRes.data?.object?.sha : '';
  if (!headSha) throw new ApiError(502, 'github_error');

  const branch = `suggestion/${randomHex(4)}`;
  const refCreate = await githubApi(env, 'POST', `/repos/${repo}/git/refs`, {
    ref: `refs/heads/${branch}`,
    sha: headSha,
  });
  if (refCreate.status !== 201) throw new ApiError(502, 'github_error');

  const putRes = await githubApi(env, 'PUT', `/repos/${repo}/contents/${encodeRepoPath(info.path)}`, {
    message: `建議修改：${bookTitle}／${chapterTitle} — ${displayName}`,
    content: utf8ToB64(content),
    sha: file.sha,
    branch,
  });
  if (!putRes.ok) {
    await deleteSuggestionBranch(env, branch);
    if (putRes.status === 409 || putRes.status === 422) {
      return json({ ok: false, error: 'outdated' }, 409);
    }
    throw new ApiError(502, 'github_error');
  }

  const title = `[建議修改] ${bookTitle}／${chapterTitle} — ${displayName}`.slice(0, 250);
  const prBody = [
    `**暱稱**：${displayName}`,
    `**頁面**：${SITE_PUBLIC_URL}${chapter}`,
    '**修改說明**：',
    '',
    note,
    '',
    '---',
    '此 Pull Request 由 BitStudy 網站的「建議修改」功能自動建立；合併前不會影響正式內容。',
  ].join('\n');

  const prRes = await githubApi(env, 'POST', `/repos/${repo}/pulls`, {
    title,
    head: branch,
    base: baseBranch,
    body: prBody,
  });
  if (prRes.status !== 201 || !prRes.data?.number) {
    await deleteSuggestionBranch(env, branch);
    throw new ApiError(502, 'github_error');
  }
  const pr = prRes.data;

  // 標籤是加分項，失敗不影響提案
  await githubApi(env, 'POST', `/repos/${repo}/issues/${pr.number}/labels`, {
    labels: ['suggestion'],
  }).catch(() => {});

  await env.DB.prepare(
    `INSERT INTO proposals (pr_number, branch, path, locale, book, chapter, nickname, note, ip_hash, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)`
  )
    .bind(
      pr.number,
      branch,
      info.path,
      info.locale,
      info.book,
      info.chapter,
      displayName,
      note,
      ipHash,
      nowIso
    )
    .run();

  return json({
    ok: true,
    number: pr.number,
    url: pr.html_url || `https://github.com/${repo}/pull/${pr.number}`,
    branch,
  });
}

/** GET /api/suggest/mine?ids=1,2 → 這台裝置送過的提案狀態（以 GitHub 為準）。 */
async function suggestMine(request, env, url) {
  const ids = [];
  for (const part of String(url.searchParams.get('ids') || '').split(',')) {
    const n = Number(part.trim());
    if (Number.isInteger(n) && n > 0 && !ids.includes(n)) ids.push(n);
    if (ids.length >= SUGGEST_MINE_MAX) break;
  }
  if (!ids.length) return json({ ok: true, items: [] });

  const placeholders = ids.map(() => '?').join(', ');
  const res = await env.DB.prepare(
    `SELECT pr_number, status, locale, book, chapter, created_at
       FROM proposals WHERE pr_number IN (${placeholders})`
  )
    .bind(...ids)
    .all();
  const rows = res?.results || [];
  const repo = githubRepoOf(env);
  const hasToken = Boolean(env.GITHUB_TOKEN);

  const items = await Promise.all(
    rows.map(async (row) => {
      let status = row.status || 'open';
      if (hasToken) {
        try {
          const pr = await githubApi(env, 'GET', `/repos/${repo}/pulls/${row.pr_number}`);
          if (pr.ok && pr.data) {
            status = pr.data.merged_at
              ? 'merged'
              : pr.data.state === 'open'
                ? 'open'
                : 'closed';
            if (status !== row.status) {
              await env.DB.prepare('UPDATE proposals SET status = ? WHERE pr_number = ?')
                .bind(status, row.pr_number)
                .run();
            }
          }
        } catch {
          // GitHub 暫時失敗 → 用 D1 記錄的狀態
        }
      }
      return {
        number: row.pr_number,
        status,
        locale: row.locale,
        book: row.book,
        chapter: row.chapter,
        createdAt: row.created_at,
        url: `https://github.com/${repo}/pull/${row.pr_number}`,
      };
    })
  );
  items.sort((a, b) => b.number - a.number);
  return json({ ok: true, items });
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
  const proposalsPendingRow = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM proposals WHERE status = 'open'"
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
      proposalsPending: proposalsPendingRow?.n || 0,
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

/* ───────────────────────── admin: edit proposals (GitHub PRs) ───────────────────────── */

async function adminProposals(request, env) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const repo = githubRepoOf(env);
  const res = await env.DB.prepare(
    `SELECT id, pr_number, branch, path, locale, book, chapter, nickname, note, status, created_at
       FROM proposals WHERE status = 'open' ORDER BY id DESC LIMIT ?`
  )
    .bind(SUGGEST_ADMIN_LIST_MAX)
    .all();
  const rows = res?.results || [];
  const hasToken = Boolean(env.GITHUB_TOKEN);
  const proposals = [];

  if (hasToken) {
    await Promise.all(
      rows.map(async (row) => {
        const url = `https://github.com/${repo}/pull/${row.pr_number}`;
        let pr = null;
        try {
          const prRes = await githubApi(env, 'GET', `/repos/${repo}/pulls/${row.pr_number}`);
          if (prRes.ok) pr = prRes.data;
        } catch {
          // 下列以 error 標示 GitHub 暫時失敗
        }
        if (pr) {
          const status = pr.merged_at ? 'merged' : pr.state === 'open' ? 'open' : 'closed';
          if (status !== 'open') {
            // 站長在 GitHub 網頁直接合併／關閉了 → 同步 D1 狀態，不再列為待審
            await env.DB.prepare('UPDATE proposals SET status = ? WHERE pr_number = ?')
              .bind(status, row.pr_number)
              .run();
            return;
          }
        }
        let files = [];
        if (pr) {
          try {
            const filesRes = await githubApi(env, 'GET', `/repos/${repo}/pulls/${row.pr_number}/files`);
            if (filesRes.ok && Array.isArray(filesRes.data)) {
              files = filesRes.data.map((f) => ({
                filename: f.filename,
                status: f.status,
                additions: f.additions ?? 0,
                deletions: f.deletions ?? 0,
                patch: String(f.patch || '').slice(0, SUGGEST_PATCH_MAX),
              }));
            }
          } catch {
            // 沒 diff 也照樣列出，最少可合併／關閉
          }
        }
        proposals.push({
          number: row.pr_number,
          url,
          title: pr?.title || '',
          branch: row.branch,
          path: row.path,
          locale: row.locale,
          book: row.book,
          chapter: row.chapter,
          nickname: row.nickname,
          note: row.note,
          createdAt: row.created_at,
          files,
          error: pr ? '' : 'github_unavailable',
        });
      })
    );
  } else {
    for (const row of rows) {
      proposals.push({
        number: row.pr_number,
        url: `https://github.com/${repo}/pull/${row.pr_number}`,
        title: '',
        branch: row.branch,
        path: row.path,
        locale: row.locale,
        book: row.book,
        chapter: row.chapter,
        nickname: row.nickname,
        note: row.note,
        createdAt: row.created_at,
        files: [],
        error: 'suggest_not_configured',
      });
    }
  }

  proposals.sort((a, b) => b.number - a.number);
  const pending = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM proposals WHERE status = 'open'"
  ).first();
  return json({
    ok: true,
    proposals,
    pending: pending?.n || 0,
    configured: hasToken,
  });
}

async function adminProposalAction(request, env) {
  const auth = await requireAdmin(request, env);
  if (auth.error) return auth.error;

  const body = await readJsonBody(request);
  const number = Number(body.number);
  const action = String(body.action || '');
  if (!Number.isInteger(number) || number <= 0) {
    return json({ ok: false, error: 'bad_number' }, 400);
  }
  if (action !== 'merge' && action !== 'close') {
    return json({ ok: false, error: 'bad_action' }, 400);
  }

  const repo = githubRepoOf(env);
  const nowIso = new Date().toISOString();
  const row = await env.DB.prepare(
    'SELECT pr_number, path, nickname FROM proposals WHERE pr_number = ?'
  )
    .bind(number)
    .first();

  if (action === 'merge') {
    const res = await githubApi(env, 'PUT', `/repos/${repo}/pulls/${number}/merge`, {
      merge_method: 'squash',
    });
    if (res.status === 404) return json({ ok: false, error: 'not_found' }, 404);
    if (res.status === 405 || res.status === 409) {
      return json({ ok: false, error: 'not_mergeable' }, 409);
    }
    if (!res.ok) return json({ ok: false, error: 'github_error' }, 502);

    await env.DB.prepare(
      "UPDATE proposals SET status = 'merged', reviewed_at = ? WHERE pr_number = ?"
    )
      .bind(nowIso, number)
      .run();
    await env.DB.prepare(
      'INSERT INTO audit_log (actor_id, action, target_type, target_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(
        auth.user.id,
        'proposal.merge',
        'proposal',
        String(number),
        JSON.stringify({ path: row?.path || '', nickname: row?.nickname || '' }),
        nowIso
      )
      .run();
    return json({ ok: true, status: 'merged' });
  }

  const comment = cleanText(body.comment ?? '', 2000);
  if (comment) {
    const commentRes = await githubApi(env, 'POST', `/repos/${repo}/issues/${number}/comments`, {
      body: comment,
    });
    if (commentRes.status === 404) return json({ ok: false, error: 'not_found' }, 404);
    if (!commentRes.ok) return json({ ok: false, error: 'github_error' }, 502);
  }
  const res = await githubApi(env, 'PATCH', `/repos/${repo}/pulls/${number}`, { state: 'closed' });
  if (res.status === 404) return json({ ok: false, error: 'not_found' }, 404);
  if (!res.ok) return json({ ok: false, error: 'github_error' }, 502);

  await env.DB.prepare(
    "UPDATE proposals SET status = 'closed', reviewed_at = ?, review_note = ? WHERE pr_number = ?"
  )
    .bind(nowIso, comment, number)
    .run();
  await env.DB.prepare(
    'INSERT INTO audit_log (actor_id, action, target_type, target_id, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  )
    .bind(
      auth.user.id,
      'proposal.close',
      'proposal',
      String(number),
      JSON.stringify({
        path: row?.path || '',
        nickname: row?.nickname || '',
        comment,
      }),
      nowIso
    )
    .run();
  return json({ ok: true, status: 'closed' });
}

/* ───────────────────────── admin: logout ───────────────────────── */

async function adminLogout(request, env, url) {
  const token = getCookie(request, SESSION_COOKIE);
  if (token) {
    const tokenHash = await sha256Hex(token);
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
  }
  const isHttps = url.protocol === 'https:';
  return json({ ok: true }, 200, { 'set-cookie': cookieHeader('', 0, isHttps) });
}
