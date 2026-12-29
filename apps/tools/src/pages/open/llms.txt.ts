import type { APIRoute } from 'astro';
import { TOOLS, COLLECTIONS } from '@/lib/catalog/tools';

export const GET: APIRoute = ({ site }) => {
  const base = (site?.origin || 'https://kamicrafts.com') + '/open';
  const out: string[] = [];
  out.push('# kamicrafts / open');
  out.push('');
  out.push('> Fast, browser-native tools. No login. No ads. No tracking. Everything runs in your browser.');
  out.push('');

  out.push('## About');
  out.push('');
  out.push('kamicrafts/open is a free collection of 64 browser tools built by Kesava Mandiga.');
  out.push('Every tool runs 100% client-side — no server, no upload, no account required.');
  out.push('Tools cover writing, design, development, SEO/AEO, product marketing, and general productivity.');
  out.push('The site has 8 CSS skin themes and full keyboard navigation.');
  out.push('Visit the collection at ' + base + '/');
  out.push('');

  out.push('## Tools');
  out.push('');
  out.push('Note: tools may appear in multiple sections when relevant to multiple audiences.');
  out.push('');
  for (const c of COLLECTIONS) {
    const ts = TOOLS.filter((t) => t.collections.includes(c.id));
    if (!ts.length) continue;
    out.push(`### ${c.label} (${ts.length})`);
    for (const t of ts) out.push(`- [${t.name}](${base}/tools/${t.slug}/): ${t.blurb}`);
    out.push('');
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
