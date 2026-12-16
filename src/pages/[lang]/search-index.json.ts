import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { LOCALES, type Locale } from '../../i18n/ui';
import { BASE, withBase } from '../../config';
import { splitId } from '../../lib/content';
import type { SearchBookMeta } from '../../lib/search';

/**
 * 搜尋索引 manifest：/<lang>/search-index.json
 *
 * 只列出每本書的中介資料與分片網址；實際條目在
 * /<lang>/search-index/<book>.json，由搜尋頁按需要（及按教材類型）載入。
 * 這樣書籍增加時 manifest 仍然很小，各書分片也能獨立快取。
 * （BASE 前綴直接寫進 url／page，鏡像版同樣可用。）
 */

export function getStaticPaths() {
  return LOCALES.map((lang) => ({ params: { lang } }));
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

  const chapterCounts = new Map<string, number>();
  for (const e of all) {
    const p = splitId(e.id);
    if (p.locale !== lang || p.file === 'book') continue;
    chapterCounts.set(p.book, (chapterCounts.get(p.book) || 0) + 1);
  }

  const booksMeta: SearchBookMeta[] = books.map((bookEntry) => {
    const slug = splitId(bookEntry.id).book;
    return {
      b: slug,
      bt: bookEntry.data.title,
      ty: bookEntry.data.type ?? '',
      ord: bookEntry.data.order ?? 99,
      ch: chapterCounts.get(slug) || 0,
      page: withBase(`/${lang}/books/${slug}/`),
      url: withBase(`/${lang}/search-index/${slug}.json`),
    };
  });

  return new Response(JSON.stringify({ v: 2, lang, base: BASE, books: booksMeta }), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
