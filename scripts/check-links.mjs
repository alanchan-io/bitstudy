#!/usr/bin/env node
/**
 * 建置後內部連結與錨點檢查：掃描 dist/**\/*.html 的站內 href，確認目標檔案與 #id 存在。
 *
 * 用法（先 build）：
 *   node scripts/check-links.mjs
 *   MIRROR=1 node scripts/check-links.mjs   # 若 dist 是鏡像版（連結帶 /bitstudy/ 前綴）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const MIRROR = process.env.MIRROR === '1' || process.env.MIRROR === 'true';
const BASE = MIRROR ? '/bitstudy' : '';

if (!fs.existsSync(DIST)) {
  console.error('找不到 dist/，請先執行建置（npm run build）。');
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
const htmlCache = new Map();

function readHtml(file) {
  if (!htmlCache.has(file)) htmlCache.set(file, fs.readFileSync(file, 'utf8'));
  return htmlCache.get(file);
}

function stripBase(pathname) {
  if (BASE && pathname.startsWith(BASE + '/')) return pathname.slice(BASE.length);
  if (BASE && pathname === BASE) return '/';
  return pathname;
}

function resolveTarget(pathname) {
  const clean = decodeURIComponent(stripBase(pathname));
  if (clean.includes('\0')) return null;
  const rel = clean.replace(/^\/+/, '');
  const candidates = [];
  if (!rel) candidates.push('index.html');
  else if (clean.endsWith('/')) candidates.push(`${rel}index.html`);
  else {
    candidates.push(rel, `${rel}/index.html`, `${rel}.html`);
  }
  for (const c of candidates) {
    const fp = path.join(DIST, c.split('/').join(path.sep));
    if (fs.existsSync(fp) && fs.statSync(fp).isFile()) return fp;
  }
  return null;
}

const idsCache = new Map();
function idsOf(file) {
  if (idsCache.has(file)) return idsCache.get(file);
  if (!file.endsWith('.html')) return null;
  const html = readHtml(file);
  const ids = new Set();
  const re = /\sid=["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(html))) ids.add(m[1]);
  idsCache.set(file, ids);
  return ids;
}

const HREF_RE = /\shref=["']([^"']+)["']/g;
let broken = 0;
let checked = 0;
const samples = [];

for (const file of htmlFiles) {
  const html = readHtml(file);
  // 程式碼區塊裡的 href="..." 只是範例文字（已被轉義成 &lt;a href=...&gt;），不算連結
  const scanHtml = html
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, '')
    .replace(/<code\b[\s\S]*?<\/code>/gi, '');
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  let m;
  while ((m = HREF_RE.exec(scanHtml))) {
    const raw = m[1].trim().replace(/&amp;/g, '&');
    if (!raw) continue;
    if (/^(https?:|mailto:|tel:|javascript:|data:|blob:)/i.test(raw)) continue;
    if (raw.startsWith('#')) continue; // 同頁錨點由 id 檢查涵蓋（略）
    let url;
    try {
      url = new URL(raw, 'https://example.invalid' + (BASE || '') + '/' + rel.replace(/index\.html$/, ''));
    } catch {
      continue;
    }
    if (url.origin !== 'https://example.invalid') continue;
    if (!url.pathname.startsWith('/')) continue;
    if (!BASE && /^\/(_astro|favicon|robots|sitemap|covers|api)\b/.test(url.pathname)) {
      // 靜態檔仍檢查存在性（/api 除外）
      if (url.pathname.startsWith('/api')) continue;
    }
    let target;
    try {
      target = resolveTarget(url.pathname);
    } catch {
      target = null;
    }
    checked += 1;
    if (!target) {
      broken += 1;
      if (samples.length < 25) samples.push(`${rel}: 找不到目標 ${raw}`);
      continue;
    }
    if (url.hash && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (id && id !== 'main') {
        const ids = idsOf(target);
        if (ids && !ids.has(id)) {
          broken += 1;
          if (samples.length < 25) samples.push(`${rel}: 錨點不存在 ${raw}`);
        }
      }
    }
  }
}

if (broken) {
  for (const s of samples) console.log(`✗ ${s}`);
  console.log(`\n共 ${broken} 個壞連結（已檢查 ${checked} 個，${htmlFiles.length} 頁）`);
  process.exit(1);
}
console.log(`✅ 內部連結與錨點檢查通過（${checked} 個連結、${htmlFiles.length} 頁）`);
