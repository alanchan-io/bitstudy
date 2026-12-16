#!/usr/bin/env node
/**
 * 建置後處理：掃描 dist 的 HTML，為所有可執行的內聯 <script>（含 type="module"）
 * 計算 CSP sha256 hash，產生 dist/_headers（安全標頭 + Content-Security-Policy）。
 *
 * 由 npm run build（astro build && node scripts/postbuild-headers.mjs）自動執行；
 * GitHub Pages 鏡像不支援 _headers，無需執行。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

if (!fs.existsSync(DIST)) {
  console.error('找不到 dist/，請先執行 astro build。');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const htmlFiles = walk(DIST);
const hashes = new Set();
let inlineCount = 0;
const inlineHandlers = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1] || '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const typeMatch = /\btype\s*=\s*["']([^"']+)["']/i.exec(attrs);
    const type = (typeMatch ? typeMatch[1] : '').trim().toLowerCase();
    const isJs =
      !type ||
      type === 'module' ||
      /^(text|application)\/(x-)?(javascript|ecmascript)$/.test(type) ||
      type === 'text/jscript';
    if (!isJs) continue; // application/json、application/ld+json 等資料區塊不執行
    const code = m[2] || '';
    if (!code.trim()) continue;
    inlineCount += 1;
    const hash = crypto.createHash('sha256').update(code, 'utf8').digest('base64');
    hashes.add(hash);
  }
  // 檢查內聯事件處理器（onclick 等，CSP 會擋；目前模板不應使用）
  const clean = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const handler = /\s(on[a-z]+)\s*=\s*["']/i.exec(clean);
  if (handler) inlineHandlers.push(`${path.relative(DIST, file)}: ${handler[1]}`);
}

if (inlineHandlers.length) {
  console.error('發現內聯事件處理器（CSP 不允許）：');
  for (const h of inlineHandlers.slice(0, 20)) console.error('  -', h);
  process.exit(1);
}

const scriptHashes = [...hashes].sort().map((h) => `'sha256-${h}'`).join(' ');
const csp = [
  "default-src 'self'",
  `script-src 'self' ${scriptHashes}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const headers = `# 由 scripts/postbuild-headers.mjs 自動產生（安全標頭＋CSP hash）；請勿直接編輯 dist/_headers。
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: ${csp}
`;

fs.writeFileSync(path.join(DIST, '_headers'), headers, 'utf8');
console.log(
  `✅ dist/_headers 已產生（CSP 含 ${hashes.size} 個內聯 script hash；掃描 ${htmlFiles.length} 頁、${inlineCount} 個內聯腳本）`
);
