#!/usr/bin/env node
/**
 * 新書骨架工具：建立四語 book.md。
 *
 * 用法：
 *   node scripts/new-book.mjs <slug> --titles "繁中標題|简中标题|English Title|日本語タイトル" \
 *     [--track programming] [--level 2] [--order 3] [--minutes 220] \
 *     [--summary "簡短介紹"] [--cover /covers/<slug>.svg] [--prereq python-intro] [--dry-run]
 *
 * 不會自動生成章節內容，避免產出不完整的頁面；章節請依 docs/book-plan.md 與 AGENTS.md 撰寫。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['zh-hant', 'zh-hans', 'en', 'ja'];

function usage(code = 1) {
  console.log(
    'usage: node scripts/new-book.mjs <slug> --titles "繁中|简中|English|日本語" [--track programming] [--level 2] [--order 3] [--minutes 220] [--summary "..."] [--cover /covers/x.svg] [--prereq a,b] [--dry-run]'
  );
  process.exit(code);
}

const args = process.argv.slice(2);
if (!args.length || args[0] === '--help' || args[0] === '-h') usage(0);
const slug = args[0];
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('slug 只能是小寫英文字母、數字與連字號');
  process.exit(1);
}

const opts = { track: 'programming', level: '2', order: '9', minutes: '220', cover: `/covers/${slug}.svg`, prereq: '', summary: '（待補）', dryRun: false };
for (let i = 1; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--dry-run') {
    opts.dryRun = true;
    continue;
  }
  const key = a.replace(/^--/, '');
  const val = args[i + 1];
  if (val === undefined || val.startsWith('--')) {
    console.error(`缺少 ${a} 的值`);
    process.exit(1);
  }
  i += 1;
  if (key === 'titles' || key === 'track' || key === 'level' || key === 'order' || key === 'minutes' || key === 'cover' || key === 'prereq' || key === 'summary') {
    opts[key] = val;
  } else {
    console.error('未知參數：', a);
    usage(1);
  }
}

if (!opts.titles) {
  console.error('需要 --titles "繁中|简中|English|日本語"');
  process.exit(1);
}
const titles = opts.titles.split('|').map((s) => s.trim());
if (titles.length !== 4 || titles.some((t) => !t)) {
  console.error('--titles 必須以 | 分隔四個非空標題（zh-hant|zh-hans|en|ja）');
  process.exit(1);
}

const prereq = opts.prereq
  ? `[${opts.prereq.split(',').map((s) => s.trim()).filter(Boolean).join(', ')}]`
  : '[]';

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

for (let i = 0; i < LOCALES.length; i += 1) {
  const loc = LOCALES[i];
  const dir = path.join(ROOT, 'content', 'books', slug, loc);
  const file = path.join(dir, 'book.md');
  const content = [
    '---',
    'kind: book',
    `title: ${q(titles[i])}`,
    `summary: ${q(opts.summary)}`,
    `track: ${opts.track}`,
    `level: ${opts.level}`,
    `order: ${opts.order}`,
    `minutes: ${opts.minutes}`,
    `tags: []`,
    `cover: ${opts.cover}`,
    `prereq: ${prereq}`,
    `status: published`,
    `translation: ${loc === 'zh-hant' ? 'source' : 'translated'}`,
    '---',
    '',
  ].join('\n');
  const rel = path.relative(ROOT, file);
  if (opts.dryRun) {
    console.log(`[dry-run] ${rel}`);
  } else {
    if (fs.existsSync(file)) {
      console.error(`已存在，不覆蓋：${rel}`);
      continue;
    }
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, content, 'utf8');
    console.log(`created ${rel}`);
  }
}

console.log('\n下一步：');
console.log(`1. 在 content/books/${slug}/ 的每個語系撰寫 01-...md 等章節（10 章，四語同步）。`);
console.log(`2. 準備封面 public${opts.cover}（SVG，600×800）。`);
console.log('3. 執行 python scripts/validate-content.py && python scripts/validate-translations.py && node node_modules/astro/astro.js build');
console.log('4. 更新 docs/learning-map.md、src/data/paths.ts（若影響路徑）與交接文件。');
