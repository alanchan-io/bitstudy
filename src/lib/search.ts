import GithubSlugger from 'github-slugger';

/**
 * 搜尋索引的共用解析邏輯（建置時使用）。
 * 索引按「書」分片：/<lang>/search-index.json 是 manifest，/<lang>/search-index/<book>.json 是各書索引。
 */

export interface SearchBlock {
  heading: string;
  level: 'chapter' | 'h2' | 'h3';
  slug: string;
  text: string[];
  code: string[];
}

export interface SearchEntry {
  c: string;
  ct: string;
  h: string;
  l: string;
  u: string;
  t: string;
  k: string;
}

export interface SearchBookMeta {
  b: string;
  bt: string;
  ty: string;
  ord: number;
  ch: number;
  page: string;
  url: string;
}

export function cleanInline(input: string): string {
  return input
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<https?:\/\/[^>]+>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/`+([^`]*)`+/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseChapter(body: string): SearchBlock[] {
  const lines = body.split(/\r?\n/);
  const slugger = new GithubSlugger();
  const blocks: SearchBlock[] = [];
  let cur: SearchBlock = { heading: '', level: 'chapter', slug: '', text: [], code: [] };
  let inCode = false;
  let inComment = false;
  let inQuiz = false;
  let codeBuf: string[] = [];

  const flush = () => {
    const text = cur.text.join(' ').replace(/\s+/g, ' ').trim();
    const code = cur.code.join('\n\n').trim();
    if (text || code) blocks.push({ ...cur, text, code });
  };

  for (const raw of lines) {
    // 測驗（:::quiz / :::exam）已搬到章節測驗頁，唔入搜尋索引（連題目與選項都唔收）。
    if (inQuiz) {
      if (raw.trim() === ':::') inQuiz = false;
      continue;
    }
    if (inCode) {
      if (raw.startsWith('```')) {
        const code = codeBuf.join('\n').trim();
        if (code) cur.code.push(code);
        codeBuf = [];
        inCode = false;
      } else {
        codeBuf.push(raw);
      }
      continue;
    }
    if (raw.startsWith('```')) {
      inCode = true;
      codeBuf = [];
      continue;
    }
    if (inComment) {
      if (raw.includes('-->')) inComment = false;
      continue;
    }
    if (raw.trim().startsWith('<!--')) {
      inComment = !raw.includes('-->');
      continue;
    }
    if (/^:::(?:quiz|exam)(?:\[|\s|$)/.test(raw)) {
      inQuiz = true;
      continue;
    }

    const hMatch = /^(#{2,4})\s+(.*)$/.exec(raw);
    if (hMatch) {
      const depth = hMatch[1].length;
      const rawTitle = hMatch[2].replace(/\s+#+\s*$/, '').trim();
      const title = cleanInline(rawTitle);
      if (depth === 2 || depth === 3) {
        flush();
        let slug = slugger.slug(title);
        // 與 Astro（rehype-collect-headings）一致：去掉結尾的一個連字號
        if (slug.endsWith('-')) slug = slug.slice(0, -1);
        cur = {
          heading: title,
          level: depth === 2 ? 'h2' : 'h3',
          slug,
          text: [],
          code: [],
        };
      } else if (title) {
        cur.text.push(title);
      }
      continue;
    }

    if (raw.startsWith(':::')) {
      const m = /^:::[a-z]+(?:\[(.*?)\])?/.exec(raw);
      if (m && m[1]) cur.text.push(cleanInline(m[1]));
      continue;
    }

    const line = raw.replace(/^\s*(?:>\s*|[-*+]\s+\[[ xX]\]\s*|[-*+]\s+|\d+\.\s+|\|\s*)/, '').trim();
    if (!line) continue;
    // 表格分隔線（| --- | --- |）不需要進索引
    if (/^[|\s:-]+$/.test(line)) continue;
    const clean = cleanInline(line);
    if (clean) cur.text.push(clean);
  }
  flush();
  return blocks;
}
