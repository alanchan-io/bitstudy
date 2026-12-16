#!/usr/bin/env node
/**
 * 新書骨架工具：建立四語 book.md。
 *
 * 用法：
 *   node scripts/new-book.mjs <slug> --titles "繁中標題|简中标题|English Title|日本語タイトル" \
 *     [--track programming] [--type language] [--level 2] [--order 3] [--minutes 220] \
 *     [--subtitle "副標題"] [--summary "簡短介紹"] [--cover /covers/<slug>.svg] \
 *     [--prereq python-intro] [--applies "Python 3.11+"] [--dry-run]
 *
 * 不會自動生成章節內容；章節骨架請再用 scripts/new-chapter.mjs 產生後填寫。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['zh-hant', 'zh-hans', 'en', 'ja'];

const TRACK_TYPE = {
  basics: 'literacy',
  hardware: 'systems',
  os: 'systems',
  network: 'systems',
  programming: 'language',
  web: 'devdata',
  data: 'devdata',
  security: 'security',
  ai: 'ai',
  productivity: 'literacy',
  sysadmin: 'devdata',
  cs: 'systems',
};
const TYPES = ['language', 'systems', 'devdata', 'security', 'ai', 'literacy'];

function usage(code = 1) {
  console.log(
    'usage: node scripts/new-book.mjs <slug> --titles "繁中|简中|English|日本語" [--track programming] [--type language] [--level 2] [--order 9] [--minutes 220] [--subtitle "..."] [--summary "..."] [--cover /covers/x.svg] [--prereq a,b] [--applies "Python 3.11+"] [--dry-run]'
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

const opts = {
  track: 'programming',
  type: '',
  level: '2',
  order: '9',
  minutes: '220',
  cover: '',
  prereq: '',
  summary: '（待補）',
  subtitle: '',
  applies: '',
  dryRun: false,
};
const allowed = new Set([
  'titles',
  'track',
  'type',
  'level',
  'order',
  'minutes',
  'cover',
  'prereq',
  'summary',
  'subtitle',
  'applies',
]);
for (let i = 1; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--dry-run') {
    opts.dryRun = true;
    continue;
  }
  const key = a.replace(/^--/, '');
  const val = args[i + 1];
  if (!allowed.has(key)) {
    console.error('未知參數：', a);
    usage(1);
  }
  if (val === undefined || val.startsWith('--')) {
    console.error(`缺少 ${a} 的值`);
    process.exit(1);
  }
  i += 1;
  opts[key] = val;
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
if (!(opts.track in TRACK_TYPE)) {
  console.error(`未知的 track：${opts.track}（可用：${Object.keys(TRACK_TYPE).join(', ')}）`);
  process.exit(1);
}
if (!opts.type) opts.type = TRACK_TYPE[opts.track];
if (!TYPES.includes(opts.type)) {
  console.error(`未知的 type：${opts.type}（可用：${TYPES.join(', ')}）`);
  process.exit(1);
}
if (opts.cover && !fs.existsSync(path.join(ROOT, 'public', opts.cover.replace(/^\//, '')))) {
  console.error(`封面檔案不存在：public${opts.cover}（先準備 600×800 SVG，或省略 --cover 使用自動封面）`);
  process.exit(1);
}
const prereqList = opts.prereq
  ? opts.prereq.split(',').map((s) => s.trim()).filter(Boolean)
  : [];
for (const pre of prereqList) {
  if (!fs.existsSync(path.join(ROOT, 'content', 'books', pre))) {
    console.error(`prereq 指向不存在的書：${pre}`);
    process.exit(1);
  }
}

const prereq = prereqList.length ? `[${prereqList.join(', ')}]` : '[]';
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

for (let i = 0; i < LOCALES.length; i += 1) {
  const loc = LOCALES[i];
  const dir = path.join(ROOT, 'content', 'books', slug, loc);
  const file = path.join(dir, 'book.md');
  const lines = ['---', 'kind: book', `title: ${q(titles[i])}`];
  if (opts.subtitle) lines.push(`subtitle: ${q(opts.subtitle)}`);
  lines.push(
    `summary: ${q(opts.summary)}`,
    `track: ${opts.track}`,
    `type: ${opts.type}`,
    `level: ${opts.level}`,
    `order: ${opts.order}`,
    `minutes: ${opts.minutes}`,
    'tags: []',
    `prereq: ${prereq}`,
    'status: published',
    `translation: ${loc === 'zh-hant' ? 'source' : 'translated'}`
  );
  if (opts.applies) lines.push(`appliesTo: ${q(opts.applies)}`);
  if (opts.cover) lines.push(`cover: ${opts.cover}`);
  lines.push('---', '');
  const content = lines.join('\n');
  const rel = path.relative(ROOT, file);
  if (opts.dryRun) {
    console.log(`[dry-run] ${rel}`);
  } else if (fs.existsSync(file)) {
    console.error(`已存在，不覆蓋：${rel}`);
  } else {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, content, 'utf8');
    console.log(`created ${rel}`);
  }
}

console.log('\n下一步：');
console.log(`1. 用 scripts/new-chapter.mjs 為 ${slug} 產生章節骨架（每本 10 章，四語同步）。`);
console.log('2. 若省略 --cover，網站會自動產生文字封面；也可準備 public/covers/*.svg（600×800）。');
console.log('3. 執行 python scripts/validate-content.py && python scripts/validate-translations.py && python scripts/check-content.py && python scripts/check-code.py');
console.log('4. 更新 docs/learning-map.md、src/data/paths.ts（若影響路徑）與交接文件。');
