import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import GithubSlugger from 'github-slugger';
import { LOCALES, type Locale } from '../../i18n/ui';
import { BASE } from '../../config';
import { splitId } from '../../lib/content';

/**
 * 建置時為每個語言產生靜態搜尋索引：/<lang>/search-index.json
 *
 * 每個項目代表章節中的一個小節（## 或 ###，或章首導言）：
 *   b  書本 slug            bt 書名
 *   c  章節 slug            ct 章名
 *   h  小節標題             l  層級：chapter／h2／h3
 *   u  跳到該小節的網址     t  內文純文字
 *   k  程式碼區塊（原始碼）
 *
 * 索引在建置時產生，不提交進倉庫；鏡像（MIRROR=1）同樣會產生。
 */

export function getStaticPaths() {
  return LOCALES.map((lang) => ({ params: { lang } }));
}

interface Block {
  heading: string;
  level: 'chapter' | 'h2' | 'h3';
  slug: string;
  text: string[];
  code: string[];
}

function cleanInline(input: string): string {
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

function parseChapter(body: string): Block[] {
  const lines = body.split(/\r?\n/);
  const slugger = new GithubSlugger();
  const blocks: Block[] = [];
  let cur: Block = { heading: '', level: 'chapter', slug: '', text: [], code: [] };
  let inCode = false;
  let inComment = false;
  let codeBuf: string[] = [];

  const flush = () => {
    const text = cur.text.join(' ').replace(/\s+/g, ' ').trim();
    const code = cur.code.join('\n\n').trim();
    if (text || code) blocks.push({ ...cur, text, code });
  };

  for (const raw of lines) {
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

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Locale;
  const all = await getCollection('books');

  const books = all
    .filter((e) => {
      const p = splitId(e.id);
      return p.locale === lang && p.file === 'book';
    })
    .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99));

  const entries: {
    b: string;
    bt: string;
    ty: string;
    c: string;
    ct: string;
    h: string;
    l: string;
    u: string;
    t: string;
    k: string;
  }[] = [];

  for (const bookEntry of books) {
    const bookSlug = splitId(bookEntry.id).book;
    const bookTitle = bookEntry.data.title;
    const chapters = all
      .filter((e) => {
        const p = splitId(e.id);
        return p.locale === lang && p.book === bookSlug && p.file !== 'book';
      })
      .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99));

    for (const ch of chapters) {
      const chapterSlug = splitId(ch.id).file;
      const chapterTitle = ch.data.title;
      const basePath = `${BASE}/${lang}/books/${bookSlug}/${chapterSlug}/`;
      const blocks = parseChapter(ch.body ?? '');

      for (const block of blocks) {
        const isChapterIntro = block.level === 'chapter';
        entries.push({
          b: bookSlug,
          bt: bookTitle,
          ty: bookEntry.data.type ?? '',
          c: chapterSlug,
          ct: chapterTitle,
          h: isChapterIntro ? chapterTitle : block.heading,
          l: block.level,
          u: isChapterIntro ? basePath : `${basePath}#${block.slug}`,
          t: block.text,
          k: block.code,
        });
      }
    }
  }

  return new Response(JSON.stringify({ v: 1, lang, entries }), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
