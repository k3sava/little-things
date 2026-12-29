import type { Composition, ExportFormat } from '../types';
import { renderCompositionSvg, svgToDataUri } from './svg';

export type ExportResult = {
  text: string;
  mime: string;
  filename: string;
};

export async function exportAs(comp: Composition, format: ExportFormat, opts: { pngScale?: 1 | 2 | 3; transparent?: boolean } = {}): Promise<ExportResult> {
  switch (format) {
    case 'svg': {
      const svg = renderCompositionSvg(comp, { pretty: true });
      return { text: svg, mime: 'image/svg+xml', filename: 'composition.svg' };
    }
    case 'png': {
      const png = await renderPng(comp, opts.pngScale ?? 2, opts.transparent ?? false);
      return { text: png, mime: 'image/png', filename: 'composition.png' };
    }
    case 'css': {
      const svg = renderCompositionSvg(comp);
      const uri = svgToDataUri(svg, '"');
      return { text: `background-image: url("${uri}");\nbackground-size: cover;\nbackground-position: center;`, mime: 'text/css', filename: 'composition.css.txt' };
    }
    case 'react': {
      const svg = renderCompositionSvg(comp);
      // Make svg inner JSX-safe (already mostly valid). Replace HTML-only attrs that React typings complain about.
      // HTML/SVG attribute → JSX camelCase. Map covers everything the generators emit.
      const ATTR_MAP: Record<string, string> = {
        'stop-color': 'stopColor',
        'stop-opacity': 'stopOpacity',
        'stroke-width': 'strokeWidth',
        'stroke-linecap': 'strokeLinecap',
        'stroke-linejoin': 'strokeLinejoin',
        'stroke-dasharray': 'strokeDasharray',
        'stroke-dashoffset': 'strokeDashoffset',
        'fill-rule': 'fillRule',
        'fill-opacity': 'fillOpacity',
        'clip-path': 'clipPath',
        'clip-rule': 'clipRule',
        'preserve-aspect-ratio': 'preserveAspectRatio',
        'base-frequency': 'baseFrequency',
        'num-octaves': 'numOctaves',
        'color-interpolation-filters': 'colorInterpolationFilters',
        'flood-color': 'floodColor',
        'flood-opacity': 'floodOpacity',
        'pattern-units': 'patternUnits',
        'pattern-transform': 'patternTransform',
        'pattern-content-units': 'patternContentUnits',
        'gradient-units': 'gradientUnits',
        'gradient-transform': 'gradientTransform',
        'spread-method': 'spreadMethod',
      };
      let inner = svg.replace(/<svg [^>]*>/, '').replace(/<\/svg>$/, '');
      for (const [k, v] of Object.entries(ATTR_MAP)) {
        inner = inner.split(k + '=').join(v + '=');
      }
      inner = inner
        .replace(/mix-blend-mode:/g, 'mixBlendMode: ')
        .replace(/style="([^"]*)"/g, (_m, css) => {
          // Convert one or more "prop: value" declarations into a JSX object literal.
          const pairs = css.split(';').map((d: string) => d.trim()).filter(Boolean).map((d: string) => {
            const i = d.indexOf(':');
            if (i < 0) return null;
            const key = d.slice(0, i).trim();
            const val = d.slice(i + 1).trim();
            return `${key}: '${val}'`;
          }).filter(Boolean);
          return `style={{ ${pairs.join(', ')} }}`;
        });
      const tsx = `import React from 'react';

type Props = {
  width?: number | string;
  height?: number | string;
  className?: string;
};

export function Composition({ width = '100%', height = '100%', className }: Props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${comp.canvas.width} ${comp.canvas.height}"
      preserveAspectRatio="xMidYMid slice"
      width={width}
      height={height}
      className={className}
    >
      ${inner}
    </svg>
  );
}`;
      return { text: tsx, mime: 'text/plain', filename: 'Composition.tsx' };
    }
    case 'tailwind': {
      const svg = renderCompositionSvg(comp);
      // Wrapper is single-quote, so swap any single quotes inside the SVG.
      const uri = svgToDataUri(svg, "'");
      const cls = `bg-[url('${uri}')] bg-cover bg-center`;
      return { text: cls, mime: 'text/plain', filename: 'composition.tailwind.txt' };
    }
    case 'clip': {
      // Only valid when composition has a single closed-shape layer (blob, torn).
      const single = comp.layers.length === 1 ? comp.layers[0] : null;
      if (!single || (single.generatorId !== 'blob' && single.generatorId !== 'torn')) {
        return { text: '/* clip-path is only available when the composition is a single Blob or Torn-paper layer. */', mime: 'text/plain', filename: 'composition.clip.txt' };
      }
      // Render and pull out the first path's d="…"
      const svg = renderCompositionSvg(comp);
      const m = svg.match(/d="([^"]+)"/);
      if (!m) return { text: '/* No path found. */', mime: 'text/plain', filename: 'composition.clip.txt' };
      const css = `clip-path: path('${m[1]}');`;
      return { text: css, mime: 'text/css', filename: 'composition.clip.txt' };
    }
  }
}

async function renderPng(comp: Composition, scale: number, transparent: boolean): Promise<string> {
  let svg = renderCompositionSvg(comp);
  // When transparent: strip the first full-canvas solid-color rect from every layer-group
  // (every generator emits a <rect width="W" height="H" fill="#…"/> as its background;
  //  removing it gives a real alpha channel where layers don't cover).
  if (transparent) {
    const w = comp.canvas.width;
    const h = comp.canvas.height;
    // Match: <rect width="W" height="H" fill="#hex"/> with various attribute orderings.
    const bgRect1 = new RegExp(`<rect[^>]*\\bwidth="${w}"[^>]*\\bheight="${h}"[^>]*\\bfill="#[0-9a-fA-F]+"[^>]*/?>`, 'g');
    const bgRect2 = new RegExp(`<rect[^>]*\\bfill="#[0-9a-fA-F]+"[^>]*\\bwidth="${w}"[^>]*\\bheight="${h}"[^>]*/?>`, 'g');
    svg = svg.replace(bgRect1, '').replace(bgRect2, '');
  }
  const img = new Image();
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = (e) => rej(e);
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = comp.canvas.width * scale;
  canvas.height = comp.canvas.height * scale;
  const ctx = canvas.getContext('2d')!;
  if (!transparent) {
    ctx.fillStyle = comp.canvas.bgMode === 'dark' ? '#0a0a0a' : (comp.canvas.bgMode === 'custom' ? (comp.canvas.customBg || '#ffffff') : '#ffffff');
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  return canvas.toDataURL('image/png');
}

export async function downloadExport(comp: Composition, format: ExportFormat, opts: any = {}) {
  const r = await exportAs(comp, format, opts);
  let href = '';
  if (format === 'png') {
    href = r.text;
  } else {
    const blob = new Blob([r.text], { type: r.mime });
    href = URL.createObjectURL(blob);
  }
  const a = document.createElement('a');
  a.href = href;
  a.download = r.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  if (format !== 'png') setTimeout(() => URL.revokeObjectURL(href), 1000);
}
