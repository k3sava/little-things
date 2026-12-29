import type { APIRoute } from 'astro';
import { TOOLS } from '@/lib/catalog/tools';

export const GET: APIRoute = ({ site }) => {
  const base = (site?.origin || 'https://tools.iamkesava.com') + '/open';
  const GENERIC_STEPS = [
    'Use the controls above to set your inputs.',
    'The result updates as you type or interact.',
    'Copy or download when ready.',
  ];
  const data = TOOLS.map((t) => ({
    slug: t.slug, name: t.name, title: t.title, blurb: t.blurb,
    collections: t.collections, keywords: t.keywords,
    steps: t.steps ?? GENERIC_STEPS,
    built: true,
    url: `${base}/tools/${t.slug}/`,
  }));
  return new Response(JSON.stringify({ count: data.length, tools: data }, null, 2), { headers: { 'Content-Type': 'application/json' } });
};
