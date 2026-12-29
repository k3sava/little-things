import type { APIRoute } from 'astro';
import { TOOLS } from '@/lib/catalog/tools';

export const GET: APIRoute = ({ site }) => {
  const base = site?.origin || 'https://tools.iamkesava.com';
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    `${base}/open/`,
    `${base}/open/tools/`,
    ...TOOLS.map((t) => `${base}/open/tools/${t.slug}/`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
