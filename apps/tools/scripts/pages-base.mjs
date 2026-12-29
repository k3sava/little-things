// Prefix root-absolute links with the GitHub Pages base path, and add .nojekyll
// so Pages serves the _open/ folder.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = (process.env.PAGES_BASE || '/little-things').replace(/\/$/, '');
const origin = process.env.PAGES_ORIGIN || 'https://k3sava.github.io';
const link = /(?<=["'`(=])\/(open|embed|_open)(?=[\/"'`?#)])/g;
const absolute = new RegExp(`(${origin.replace(/[.]/g, '\\.')})/(open|embed|_open)(?=[/"'\`?#)<\\s]|$)`, 'gm');

function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|js|css|json|txt|xml|md)$/.test(e.name)) {
      const s = readFileSync(p, 'utf8');
      const out = s
        .replace(link, `${base}/$1`)
        .replace(absolute, `$1${base}/$2`)
        .replace(/href="\/"/g, `href="${base}/open/"`);
      if (out !== s) writeFileSync(p, out);
    }
  }
}
walk('dist');
writeFileSync('dist/.nojekyll', '');
