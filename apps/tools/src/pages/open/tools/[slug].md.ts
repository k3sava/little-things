import type { APIRoute } from 'astro';
import { TOOLS, toolBySlug, relatedTools } from '@/lib/catalog/tools';

export function getStaticPaths() {
  return TOOLS.map((t) => ({ params: { slug: t.slug } }));
}

export const GET: APIRoute = ({ params, site }) => {
  const slug = params.slug!;
  const t = toolBySlug(slug);
  if (!t) return new Response('Not found', { status: 404 });
  const base = site?.origin || 'https://kamicrafts.com';
  const canonical = `${base}/open/tools/${t.slug}/`;
  const related = relatedTools(t.slug, 5);
  const md = `# ${t.title}

> ${t.blurb}

**Live tool:** ${canonical}
**Categories:** ${t.collections.join(', ')}
**Keywords:** ${t.keywords.join(', ')}

## What it does

${t.blurb}

## How to use it

1. Open the tool at ${canonical}
2. Paste or type your input.
3. Pick the option that fits — the output updates instantly.
4. Copy or download the result.

## Why it lives here

Everything runs in your browser. No account, no ads, no tracking, no upload. Made by Kami Creative Studio (https://kamicrafts.com/).

## Related

${related.map((r) => `- [${r.name}](${base}/open/tools/${r.slug}/) — ${r.blurb}`).join('\n')}
`;
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
