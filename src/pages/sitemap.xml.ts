import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { LOCALES } from '../i18n/ui';
import { tracks } from '../data/tracks';
import { splitId } from '../lib/content';
import { BASE } from '../config';

const STATIC_PAGES = ['', 'paths/', 'books/', 'glossary/', 'changelog/', 'tools/', 'search/', 'library/', 'about/', 'privacy/'];

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://bitstudy.plaid-seeker.workers.dev')).origin;
  const root = `${origin}${BASE}`;
  const urls: string[] = [`${root}/`];

  for (const lang of LOCALES) {
    for (const page of STATIC_PAGES) urls.push(`${root}/${lang}/${page}`);
    for (const track of tracks) urls.push(`${root}/${lang}/tracks/${track.id}/`);
  }

  const entries = await getCollection('books');
  for (const e of entries) {
    const p = splitId(e.id);
    if (!(LOCALES as readonly string[]).includes(p.locale)) continue;
    if (p.file === 'book') {
      urls.push(`${root}/${p.locale}/books/${p.book}/`);
      urls.push(`${root}/${p.locale}/books/${p.book}/quiz/`);
    } else {
      urls.push(`${root}/${p.locale}/books/${p.book}/${p.file}/`);
      urls.push(`${root}/${p.locale}/books/${p.book}/${p.file}/quiz/`);
    }
  }

  const unique = [...new Set(urls)];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    unique.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc></url>`).join('\n') +
    '\n</urlset>\n';

  return new Response(body, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
};
