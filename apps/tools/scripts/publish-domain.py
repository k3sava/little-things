#!/usr/bin/env python3
"""Lay a domain-root build (dist/) over a checkout of little-tools gh-pages.

Build first:  PAGES_ORIGIN=https://tools.iamkesava.com PAGES_BASE=/ npm run build
Then:         python3 scripts/publish-domain.py <little-tools gh-pages checkout>
Old tool addresses become forwards; pages with no new match are left alone.
It only changes files; commit and push are yours (no force push).
"""
import pathlib, re, shutil, sys

SITE = 'https://tools.iamkesava.com'
dist = pathlib.Path(__file__).resolve().parent.parent / 'dist'
live = pathlib.Path(sys.argv[1]).resolve()
assert (live / 'CNAME').exists() and (dist / 'open/tools').is_dir()

shutil.copytree(dist, live, dirs_exist_ok=True)

slugs = sorted(p.name for p in (dist / 'open/tools').iterdir() if p.is_dir())
for s in slugs:
    d = live / s
    d.mkdir(exist_ok=True)
    (d / 'index.txt').unlink(missing_ok=True)
    to = f'/open/tools/{s}/'
    (d / 'index.html').write_text(
        '<!doctype html>\n<meta charset="utf-8">\n<title>Moved</title>\n'
        f'<link rel="canonical" href="{SITE}{to}">\n'
        f'<script>location.replace("{to}"+location.search+location.hash)</script>\n'
        f'<noscript><meta http-equiv="refresh" content="0; url={to}"></noscript>\n'
        f'<a href="{to}">This tool moved here.</a>\n')

(live / 'index.html').write_text(
    '<!doctype html>\n<meta charset="utf-8">\n<title>little tools</title>\n'
    f'<link rel="canonical" href="{SITE}/open/">\n'
    '<script>location.replace("/open/"+location.search+location.hash)</script>\n'
    '<noscript><meta http-equiv="refresh" content="0; url=/open/"></noscript>\n'
    '<a href="/open/">little tools</a>\n')

for name in ('tools.json', 'llms.txt'):
    shutil.copy(dist / 'open' / name, live / name)

kept = sorted(str(p.parent.relative_to(live)) for p in live.rglob('index.html')
              if '_next' in p.read_text(errors='ignore') and p.parent != live
              and p.relative_to(live).parts[0] not in ('open', '_next', '404'))
urls = ['/open/', '/open/tools/'] + [f'/open/tools/{s}/' for s in slugs] + [f'/{k}/' for k in kept]
(live / 'sitemap.xml').write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'<url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n')

# the repo is also linked to Vercel; this stops a push here from starting a deployment
(live / 'vercel.json').write_text('{ "git": { "deploymentEnabled": false } }\n')
(live / '.nojekyll').touch()
shutil.rmtree(live / '404', ignore_errors=True)
print(f'{len(slugs)} tools forwarded; kept as before: {", ".join(kept)}')
