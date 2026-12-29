// Internal links live under /open (pages are physically in src/pages/open/).
// Use withBase() for every in-app link so the prefix stays in one place.
const BASE = '/open';

export function withBase(p = ''): string {
  const path = String(p).replace(/^\/+/, '');
  return path ? `${BASE}/${path}` : `${BASE}/`;
}
