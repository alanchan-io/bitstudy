import type { APIRoute } from 'astro';
import { BASE } from '../config';

export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://bitstudy.plaid-seeker.workers.dev')).origin;
  const root = `${origin}${BASE}`;
  const body = [
    'User-agent: *',
    'Allow: /',
    `Disallow: ${BASE}/admin/`,
    '',
    `Sitemap: ${root}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
