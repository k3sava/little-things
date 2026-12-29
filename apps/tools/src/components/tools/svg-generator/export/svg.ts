import type { Composition } from '../types';
import { generatorById } from '../generators';

export function renderCompositionSvg(comp: Composition, opts: { pretty?: boolean } = {}): string {
  const { width, height } = comp.canvas;
  const layers = comp.layers.filter((l) => l.visible).map((l) => {
    const gen = generatorById(l.generatorId);
    const inner = gen.render(l.params, {
      width, height, palette: comp.palette, layerId: l.id,
      animate: comp.canvas.animate, animSpeed: comp.canvas.animSpeed,
    });
    const blendAttr = l.blend !== 'normal' ? ` style="mix-blend-mode:${l.blend}"` : '';
    const opAttr = l.opacity < 1 ? ` opacity="${l.opacity.toFixed(2)}"` : '';
    return `<g${blendAttr}${opAttr}>${inner.trim()}</g>`;
  }).join('');
  const xmlns = 'http://www.w3.org/2000/svg';
  const raw = `<svg xmlns="${xmlns}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice">${layers}</svg>`;
  return opts.pretty ? prettyPrint(raw) : minifyAttrs(raw);
}

/** Conservative attribute minifier: strip extra whitespace, collapse double spaces, no semantic changes. */
function minifyAttrs(s: string): string {
  return s
    .replace(/>\s+</g, '><')
    .replace(/\n\s+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function prettyPrint(s: string): string {
  const opens = /<(\w+)(\s[^>]*)?\/?>/g;
  let depth = 0;
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] === '<') {
      const close = s.indexOf('>', i);
      if (close < 0) break;
      const tag = s.slice(i, close + 1);
      const isClose = tag.startsWith('</');
      const isSelf = tag.endsWith('/>');
      if (isClose) depth--;
      out += '\n' + '  '.repeat(Math.max(0, depth)) + tag;
      if (!isClose && !isSelf) depth++;
      i = close + 1;
    } else {
      i++;
    }
  }
  return out.trim();
}

/** Build a data:image/svg+xml URI safe for embedding in CSS url("…") or url('…').
 *  The `wrap` parameter says which OUTER quote will surround the URI — we replace
 *  same-kind quotes inside the SVG with the opposite kind to avoid premature termination. */
export function svgToDataUri(svg: string, wrap: '"' | "'" = '"'): string {
  // Replace whichever quote will be the wrapper with its opposite inside the SVG.
  const swapped = wrap === '"'
    ? svg.replace(/"/g, "'")
    : svg.replace(/'/g, '"');
  const safe = swapped
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/\{/g, '%7B').replace(/\}/g, '%7D')
    .replace(/</g, '%3C').replace(/>/g, '%3E')
    .replace(/\s+/g, ' ');
  return `data:image/svg+xml;utf8,${safe}`;
}
