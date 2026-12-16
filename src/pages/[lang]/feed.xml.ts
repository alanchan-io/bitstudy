import type { APIRoute } from 'astro';
import { LOCALES, t, type Locale } from '../../i18n/ui';
import { changelog } from '../../data/changelog';
import { withBase } from '../../config';

/**
 * 更新日誌 RSS：/<lang>/feed.xml
 * （僅列出更新日誌條目；章節版本沒有發佈日期，故不放入 feed。）
 */

export function getStaticPaths() {
  return LOCALES.map((lang) => ({ params: { lang } }));
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const RSS_LANG: Record<Locale, string> = {
  'zh-hant': 'zh-TW',
  'zh-hans': 'zh-CN',
  en: 'en',
  ja: 'ja',
};

export const GET: APIRoute = ({ site, params }) => {
  const lang = params.lang as Locale;
  const tr = t(lang);
  const origin = (site ?? new URL('https://bitstudy.plaid-seeker.workers.dev')).origin;
  const pageUrl = `${origin}${withBase(`/${lang}/changelog/`)}`;
  const feedUrl = `${origin}${withBase(`/${lang}/feed.xml`)}`;

  const items = changelog
    .map((entry) => {
      const link = `${pageUrl}#${entry.version}`;
      return [
        '    <item>',
        `      <title>${escapeXml(`${entry.version} — ${entry.title[lang]}`)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="false">bitstudy-${lang}-${entry.version}</guid>`,
        `      <pubDate>${new Date(`${entry.date}T00:00:00Z`).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(entry.items[lang].join(' '))}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const lastDate = changelog[0]?.date ?? '2026-12-16';
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${tr.siteName} — ${tr.changelogTitle}`)}</title>`,
    `    <link>${escapeXml(pageUrl)}</link>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    `    <description>${escapeXml(tr.changelogLead)}</description>`,
    `    <language>${RSS_LANG[lang]}</language>`,
    `    <lastBuildDate>${new Date(`${lastDate}T00:00:00Z`).toUTCString()}</lastBuildDate>`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  });
};
