#!/usr/bin/env node
/**
 * 新章節骨架工具：為一本書的四個語系同時建立同一章節檔案骨架。
 *
 * 用法：
 *   node scripts/new-chapter.mjs <book> <NN-slug> --titles "繁中標題|简中标题|English title|日本語タイトル" \
 *     [--level 2] [--minutes 20] [--summary "章節摘要"] [--dry-run]
 *
 * 例：
 *   node scripts/new-chapter.mjs python-projects 01-files --titles "檔案自動化|文件自动化|File Automation|ファイル自動化" --level 2 --minutes 22
 *
 * 產生的只是骨架（含 TODO 註解）；填完每節的 2 個 :::example、:::quiz（至少 3 題，- [x] 標正確答案）、
 * 以及章末的 :::try、:::challenge、:::key、:::exam（10–15 題）後才會通過 validate-content.py。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['zh-hant', 'zh-hans', 'en', 'ja'];
const SECTION_WORD = { 'zh-hant': '第', 'zh-hans': '第', en: 'Section', ja: '第' };
const SECTION_END = { 'zh-hant': '節', 'zh-hans': '节', en: '', ja: '節' };

function usage(code = 1) {
  console.log(
    'usage: node scripts/new-chapter.mjs <book> <NN-slug> --titles "繁中|简中|English|日本語" [--level 2] [--minutes 20] [--summary "..."] [--dry-run]'
  );
  process.exit(code);
}

const args = process.argv.slice(2);
if (!args.length || args[0] === '--help' || args[0] === '-h') usage(0);
const book = args[0];
const fileBase = args[1];
if (!/^[a-z0-9][a-z0-9-]*$/.test(book) || !/^\d{2}-[a-z0-9-]+$/.test(fileBase || '')) {
  console.error('用法：<book> <NN-slug>，例如 python-projects 01-files');
  process.exit(1);
}
const order = Number(fileBase.slice(0, 2));
const opts = { level: '2', minutes: '20', summary: '', titles: '', dryRun: false };
const allowed = new Set(['titles', 'level', 'minutes', 'summary']);
for (let i = 2; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--dry-run') {
    opts.dryRun = true;
    continue;
  }
  const key = a.replace(/^--/, '');
  if (!allowed.has(key)) {
    console.error('未知參數：', a);
    usage(1);
  }
  const val = args[i + 1];
  if (val === undefined || val.startsWith('--')) {
    console.error(`缺少 ${a} 的值`);
    process.exit(1);
  }
  i += 1;
  opts[key] = val;
}
if (!opts.dryRun && !fs.existsSync(path.join(ROOT, 'content', 'books', book))) {
  console.error(`找不到書：content/books/${book}（先用 scripts/new-book.mjs 建立）`);
  process.exit(1);
}
const titles = (opts.titles || '').split('|').map((s) => s.trim());
if (titles.length !== 4 || titles.some((t) => !t)) {
  console.error('需要 --titles "繁中|简中|English|日本語"（四個非空標題）');
  process.exit(1);
}
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

for (let i = 0; i < LOCALES.length; i += 1) {
  const loc = LOCALES[i];
  const dir = path.join(ROOT, 'content', 'books', book, loc);
  const file = path.join(dir, `${fileBase}.md`);
  const rel = path.relative(ROOT, file);
  if (fs.existsSync(file) && !opts.dryRun) {
    console.error(`已存在，不覆蓋：${rel}`);
    continue;
  }
  const lines = [
    '---',
    `title: ${q(titles[i])}`,
    `order: ${order}`,
    `level: ${opts.level}`,
    `minutes: ${opts.minutes}`,
    `summary: ${q(opts.summary || '（待補）')}`,
    '---',
    '',
    '<!-- TODO：依 docs/book-plan.md 與 AGENTS.md 撰寫。每節需 2 個 :::example 與 :::quiz（至少 3 題，- [x] 標正確答案）；章末需 :::try、:::challenge、:::key、:::exam（10–15 題）。 -->',
    '',
  ];
  for (let s = 1; s <= 4; s += 1) {
    const title =
      loc === 'en' ? `${SECTION_WORD[loc]} ${s} Title (TODO)` : `${SECTION_WORD[loc]} ${s} 節標題（待補）${SECTION_END[loc]}`;
    lines.push(`## ${order}-${s} ${title}`, '', '<!-- TODO：本節內容 -->', '');
    lines.push(`:::note[📝 待補]`, '本節尚在撰寫中。', ':::', '');
  }
  lines.push(
    '<!-- TODO：:::try、:::challenge、:::key、:::exam -->',
    '',
    ':::key[🔑 名詞卡]',
    '**待補**：待補。',
    ':::',
    ''
  );
  const content = lines.join('\n');
  if (opts.dryRun) {
    console.log(`[dry-run] ${rel}`);
  } else {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, content, 'utf8');
    console.log(`created ${rel}`);
  }
}

console.log('\n下一步：');
console.log('1. 先寫 zh-hant 定稿，再同步其餘三語（validate-translations.py 會檢查結構一致）。');
console.log('2. 執行 python scripts/validate-content.py && python scripts/validate-translations.py && python scripts/check-content.py && python scripts/check-code.py');
console.log('3. 更新 docs/learning-map.md 與 docs/planning.md 的進度記錄。');
