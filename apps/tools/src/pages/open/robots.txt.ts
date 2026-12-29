import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => {
  const origin = site?.origin || 'https://tools.iamkesava.com';
  const body = `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: CCBot
Allow: /

Sitemap: ${origin}/open/sitemap-index.xml
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
