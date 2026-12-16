#!/usr/bin/env node
/**
 * 靜態無障礙檢查（建置後掃描 dist/**\/*.html，不需瀏覽器）。
 *
 * 檢查：html lang、skip link＋main#main、唯一 h1、img alt、表單控制項標籤、
 * 按鈕／連結可存取名稱、重複 id、dialog 名稱、iframe title、tabindex > 0。
 *
 * 用法：先 npm run build，再 node scripts/check-a11y.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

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

function getAttr(attrs, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = re.exec(attrs || '');
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function accessibleText(inner) {
  // 移除 aria-hidden 區域（對輔助科技不可見）
  let text = inner.replace(/<([a-z0-9-]+)\b[^>]*aria-hidden=["']true["'][^>]*>[\s\S]*?<\/\1>/gi, '');
  text = stripTags(text);
  const imgAlts = [...inner.matchAll(/<img\b([^>]*)>/gi)]
    .map((m) => getAttr(m[1], 'alt'))
    .filter(Boolean);
  return `${text} ${imgAlts.join(' ')}`.trim();
}

const errors = [];
const warnings = [];
const files = walk(DIST);
const MAX_SAMPLES = 40;

for (const file of files) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  const raw = fs.readFileSync(file, 'utf8');
  const err = (msg) => errors.length < 2000 && errors.push(`${rel}: ${msg}`);
  const warn = (msg) => warnings.length < 2000 && warnings.push(`${rel}: ${msg}`);

  const langMatch = /<html\b[^>]*\slang=["']([^"']+)["']/i.exec(raw);
  if (!langMatch) err('缺少 <html lang>');
  if (!/<main\b[^>]*\bid=["']main["']/i.test(raw)) err('缺少 <main id="main">');
  if (!/class=["'][^"']*\bskip-link\b/.test(raw)) err('缺少 skip-link');

  const clean = raw
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // unique h1
  const h1s = clean.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
  if (h1s.length !== 1) err(`h1 數量為 ${h1s.length}（應為 1）`);

  // duplicate ids
  const seen = new Map();
  for (const m of clean.matchAll(/\sid=["']([^"']+)["']/g)) {
    const id = m[1];
    seen.set(id, (seen.get(id) || 0) + 1);
  }
  for (const [id, count] of seen) {
    if (count > 1) err(`重複 id="${id}"（${count} 次）`);
  }

  // images
  for (const m of clean.matchAll(/<img\b([^>]*)>/gi)) {
    if (getAttr(m[1], 'alt') === null) err(`<img> 缺少 alt：${(m[1] || '').slice(0, 80)}`);
  }

  // labels
  const labelFor = new Set();
  for (const m of clean.matchAll(/<label\b([^>]*)>/gi)) {
    const f = getAttr(m[1], 'for');
    if (f) labelFor.add(f);
  }
  function insideLabel(index) {
    const before = clean.slice(0, index);
    return before.lastIndexOf('<label') > before.lastIndexOf('</label>');
  }
  function hasLabel(attrs, index) {
    if (getAttr(attrs, 'aria-label') || getAttr(attrs, 'aria-labelledby') || getAttr(attrs, 'title')) {
      return true;
    }
    const id = getAttr(attrs, 'id');
    if (id && labelFor.has(id)) return true;
    return insideLabel(index);
  }
  for (const tag of ['input', 'select', 'textarea']) {
    const re = new RegExp(`<${tag}\\b([^>]*)>`, 'gi');
    let m;
    while ((m = re.exec(clean))) {
      const attrs = m[1] || '';
      if (tag === 'input') {
        const type = (getAttr(attrs, 'type') || 'text').toLowerCase();
        if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) continue;
        // 教材小測／大測的核取方塊在初始 HTML 是 disabled，由 BaseLayout 的 JavaScript
        // 啟用時依選項文字設定 aria-label；靜態檢查先略過 disabled 控制項。
        if (/\bdisabled\b/i.test(attrs)) continue;
      }
      if (!hasLabel(attrs, m.index)) {
        err(`<${tag}> 缺少可存取名稱（label／aria-label）：${attrs.slice(0, 90)}`);
      }
    }
  }

  // buttons
  for (const m of clean.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1] || '';
    if (getAttr(attrs, 'aria-label') || getAttr(attrs, 'aria-labelledby') || getAttr(attrs, 'title')) continue;
    if (!accessibleText(m[2] || '')) {
      err(`<button> 缺少可存取名稱：${attrs.slice(0, 90)}`);
    }
  }

  // links
  for (const m of clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attrs = m[1] || '';
    if (getAttr(attrs, 'aria-label') || getAttr(attrs, 'aria-labelledby') || getAttr(attrs, 'title')) continue;
    if (getAttr(attrs, 'aria-hidden') === 'true') continue;
    if (!accessibleText(m[2] || '')) {
      err(`<a> 缺少可存取名稱：${attrs.slice(0, 90)}`);
    }
    if (getAttr(attrs, 'target') === '_blank') {
      const rel = getAttr(attrs, 'rel') || '';
      if (!rel.includes('noopener')) warn(`target="_blank" 缺少 rel="noopener"：${attrs.slice(0, 80)}`);
    }
  }

  // dialog
  for (const m of clean.matchAll(/<dialog\b([^>]*)>/gi)) {
    const attrs = m[1] || '';
    if (!getAttr(attrs, 'aria-label') && !getAttr(attrs, 'aria-labelledby')) {
      err('<dialog> 缺少 aria-label 或 aria-labelledby');
    }
  }

  // iframe
  for (const m of clean.matchAll(/<iframe\b([^>]*)>/gi)) {
    if (!getAttr(m[1] || '', 'title')) err('<iframe> 缺少 title');
  }

  // positive tabindex
  for (const m of clean.matchAll(/\btabindex=["']?(-?\d+)/gi)) {
    if (Number(m[1]) > 0) err(`使用了正的 tabindex=${m[1]}`);
  }
}

if (warnings.length) {
  console.log('⚠️ 警告：');
  for (const w of warnings.slice(0, MAX_SAMPLES)) console.log(`  - ${w}`);
  if (warnings.length > MAX_SAMPLES) console.log(`  …另有 ${warnings.length - MAX_SAMPLES} 個警告`);
}
if (errors.length) {
  console.log('\n✗ 無障礙問題：');
  for (const e of errors.slice(0, MAX_SAMPLES)) console.log(`  - ${e}`);
  if (errors.length > MAX_SAMPLES) console.log(`  …另有 ${errors.length - MAX_SAMPLES} 個錯誤`);
  console.log(`\n共 ${errors.length} 個錯誤（${files.length} 頁）`);
  process.exit(1);
}
console.log(`✅ 靜態無障礙檢查通過（${files.length} 頁，${warnings.length} 個警告）`);
