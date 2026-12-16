import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { LOCALES, type Locale } from '../../../i18n/ui';
import { withBase } from '../../../config';
import { splitId } from '../../../lib/content';
import { parseChapter, type SearchEntry } from '../../../lib/search';

/**
 * 單本書的搜尋索引分片：/<lang>/search-index/<book>.json
 *
 * 每個項目代表章節中的一個小節（## 或 ###，或章首導言）：
 *   c  章節 slug            ct 章名
 *   h  小節標題             l  層級：chapter／h2／h3
 *   u  跳到該小節的網址     t  內文純文字
 *   k  程式碼區塊（原始碼）
 */

export async function getStaticPaths() {
  const all = await getCollection('books');
  const seen = new Set<string>();
  const paths: { params: { lang: string; book: string } }[] = [];
  for (const e of all) {
    const p = splitId(e.id);
    if (p.file !== 'book' || !(LOCALES as readonly string[]).includes(p.locale)) continue;
    const key = `${p.locale}/${p.book}`;
    if (seen.has(key)) continue;
    seen.add(key);
    paths.push({ params: { lang: p.locale, book: p.book } });
  }
  return paths;
}

export const GET: APIRoute = async ({ params }) => {
  const lang = params.lang as Locale;
  const bookSlug = params.book as string;
  const all = await getCollection('books');

  const bookEntry = all.find((e) => {
    const p = splitId(e.id);
    return p.locale === lang && p.book === bookSlug && p.file === 'book';
  });
  if (!bookEntry) {
    return new Response(JSON.stringify({ v: 1, lang, b: bookSlug, entries: [] }), {
      status: 404,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }

  const chapters = all
    .filter((e) => {
      const p = splitId(e.id);
      return p.locale === lang && p.book === bookSlug && p.file !== 'book';
    })
    .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99));

  const entries: SearchEntry[] = [];
  for (const ch of chapters) {
    const chapterSlug = splitId(ch.id).file;
    const chapterTitle = ch.data.title;
    const basePath = withBase(`/${lang}/books/${bookSlug}/${chapterSlug}/`);
    const blocks = parseChapter(ch.body ?? '');

    for (const block of blocks) {
      const isChapterIntro = block.level === 'chapter';
      entries.push({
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

  return new Response(
    JSON.stringify({
      v: 1,
      lang,
      b: bookSlug,
      bt: bookEntry.data.title,
      ty: bookEntry.data.type ?? '',
      entries,
    }),
    { headers: { 'content-type': 'application/json; charset=utf-8' } }
  );
};
