import type { Palette } from '../types';

// Hand-tuned 2026 palettes. Each: 5 stops + grain tint + optional bg.
// Stop ordering is light → dark; generators may invert per direction.
export const PALETTES: Palette[] = [
  { id: 'vercel-dusk',     name: 'Vercel Dusk',     stops: ['#fef9c3','#fb7185','#a21caf','#312e81','#0f172a'], grain: '#ffffff', bg: '#0a0a0a' },
  { id: 'linear-aurora',   name: 'Linear Aurora',   stops: ['#cffafe','#67e8f9','#818cf8','#7e22ce','#1e1b4b'], grain: '#e0f2fe', bg: '#020617' },
  { id: 'stripe-sunset',   name: 'Stripe Sunset',   stops: ['#fff7ed','#fdba74','#f97316','#7c2d12','#1c1917'], grain: '#fed7aa', bg: '#0c0a09' },
  { id: 'apple-noir',      name: 'Apple Noir',      stops: ['#fafafa','#a3a3a3','#525252','#262626','#0a0a0a'], grain: '#e5e5e5', bg: '#000000' },
  { id: 'mono-paper',      name: 'Mono Paper',      stops: ['#fafaf9','#e7e5e4','#a8a29e','#57534e','#1c1917'], grain: '#d6d3d1', bg: '#fefce8' },
  { id: 'kami-sienna',     name: 'Kami Warm Sienna',stops: ['#fef3c7','#fbbf24','#f59e0b','#c2410c','#7c2d12'], grain: '#fde68a', bg: '#fffbeb' },
  { id: 'oklch-electric',  name: 'OKLCH Electric',  stops: ['#f0fdfa','#5eead4','#06b6d4','#1d4ed8','#0c0a09'], grain: '#a7f3d0', bg: '#020617' },
  { id: 'notion-mist',     name: 'Notion Mist',     stops: ['#f8fafc','#cbd5e1','#94a3b8','#475569','#0f172a'], grain: '#e2e8f0', bg: '#ffffff' },
  { id: 'figma-pop',       name: 'Figma Pop',       stops: ['#fae8ff','#f0abfc','#a855f7','#7e22ce','#581c87'], grain: '#fbcfe8', bg: '#ffffff' },
  { id: 'arc-glass',       name: 'Arc Glass',       stops: ['#ecfeff','#a5f3fc','#22d3ee','#0e7490','#083344'], grain: '#cffafe', bg: '#0c4a6e' },
  { id: 'cursor-deep',     name: 'Cursor Deep',     stops: ['#fef2f2','#fca5a5','#dc2626','#7f1d1d','#0a0a0a'], grain: '#fecaca', bg: '#0a0a0a' },
  { id: 'lovable-warmth',  name: 'Lovable Warmth',  stops: ['#fff7ed','#fed7aa','#fb923c','#c2410c','#431407'], grain: '#fef3c7', bg: '#fffbeb' },
  { id: 'mint-fog',        name: 'Mint Fog',        stops: ['#f0fdf4','#86efac','#22c55e','#166534','#052e16'], grain: '#bbf7d0', bg: '#f0fdf4' },
  { id: 'plum-velvet',     name: 'Plum Velvet',     stops: ['#fdf4ff','#e9d5ff','#a855f7','#581c87','#1e1b4b'], grain: '#f3e8ff', bg: '#0c0a1f' },
  { id: 'ocean-deep',      name: 'Ocean Deep',      stops: ['#f0f9ff','#7dd3fc','#0ea5e9','#075985','#0c4a6e'], grain: '#bae6fd', bg: '#082f49' },
  { id: 'matcha',          name: 'Matcha',          stops: ['#f7fee7','#bef264','#84cc16','#4d7c0f','#1a2e05'], grain: '#d9f99d', bg: '#f7fee7' },
  { id: 'rose-quartz',     name: 'Rose Quartz',     stops: ['#fff1f2','#fda4af','#f43f5e','#9f1239','#4c0519'], grain: '#fecdd3', bg: '#fff1f2' },
  { id: 'mocha-mousse',    name: 'Mocha Mousse',    stops: ['#fef3c7','#d4a373','#a47148','#6d4c3d','#3e2723'], grain: '#e7ddc4', bg: '#fef3c7' },
  { id: 'cyber-grape',     name: 'Cyber Grape',     stops: ['#faf5ff','#d8b4fe','#9333ea','#581c87','#1e1b4b'], grain: '#e9d5ff', bg: '#020617' },
  { id: 'sunset-clay',     name: 'Sunset Clay',     stops: ['#fef9c3','#facc15','#f97316','#b91c1c','#7f1d1d'], grain: '#fef08a', bg: '#7f1d1d' },
];

export const paletteById = (id: string): Palette =>
  PALETTES.find((p) => p.id === id) || PALETTES[0];

// Median-cut palette extraction from an image. Synchronous-ish; image must be loaded.
export function extractFromImage(img: HTMLImageElement, name: string): Palette {
  const canvas = document.createElement('canvas');
  const w = canvas.width = 64;
  const h = canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const pixels: [number, number, number][] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    pixels.push([data[i], data[i + 1], data[i + 2]]);
  }
  const buckets = medianCut(pixels, 5);
  const stops = buckets.map(avg).map(rgbToHex);
  stops.sort((a, b) => luma(a) - luma(b));
  return {
    id: `img-${Date.now()}`,
    name: name || 'From image',
    stops,
    grain: stops[1] || '#ffffff',
    bg: stops[4] || '#000000',
  };
}

function medianCut(pixels: [number, number, number][], depth: number): [number, number, number][][] {
  if (depth === 0 || pixels.length === 0) return [pixels];
  if (depth === 1) return [pixels];
  let rRange = 0, gRange = 0, bRange = 0;
  let rMin = 255, gMin = 255, bMin = 255, rMax = 0, gMax = 0, bMax = 0;
  for (const [r, g, b] of pixels) {
    if (r < rMin) rMin = r; if (r > rMax) rMax = r;
    if (g < gMin) gMin = g; if (g > gMax) gMax = g;
    if (b < bMin) bMin = b; if (b > bMax) bMax = b;
  }
  rRange = rMax - rMin; gRange = gMax - gMin; bRange = bMax - bMin;
  const channel = rRange > gRange && rRange > bRange ? 0 : gRange > bRange ? 1 : 2;
  pixels.sort((a, b) => a[channel] - b[channel]);
  const mid = Math.floor(pixels.length / 2);
  return [
    ...medianCut(pixels.slice(0, mid), depth - 1),
    ...medianCut(pixels.slice(mid), depth - 1),
  ].slice(0, 5);
}

const avg = (pixels: [number, number, number][]): [number, number, number] => {
  if (pixels.length === 0) return [128, 128, 128];
  let r = 0, g = 0, b = 0;
  for (const p of pixels) { r += p[0]; g += p[1]; b += p[2]; }
  return [Math.round(r / pixels.length), Math.round(g / pixels.length), Math.round(b / pixels.length)];
};

const rgbToHex = ([r, g, b]: [number, number, number]) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');

const luma = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
