import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const blobGenerator: Generator = {
  id: 'blob',
  name: 'Blob',
  icon: 'M12 3 c5 0 8 4 8 8 c0 6 -4 10 -9 10 c-5 0 -8 -3 -8 -8 c0 -5 4 -10 9 -10 z',
  defaultParams: () => ({
    complexity: 6,
    smoothness: 0.5,
    seed: 42,
    fill: '#7e22ce',
    scale: 0.8,
    cx: 0.5,
    cy: 0.5,
  }),
  controls: [
    { kind: 'slider', key: 'complexity', label: 'Complexity', min: 3, max: 14, step: 1 },
    { kind: 'slider', key: 'smoothness', label: 'Smoothness', min: 0, max: 1, step: 0.02 },
    { kind: 'slider', key: 'scale', label: 'Scale', min: 0.2, max: 1, step: 0.01 },
    { kind: 'color', key: 'fill', label: 'Fill' },
  ],
  randomize: (palette, seed) => ({
    complexity: randInt(rng(seed), 4, 10),
    smoothness: rand(rng(seed + 1), 0.3, 0.85),
    scale: rand(rng(seed + 2), 0.55, 0.95),
    fill: pick(rng(seed + 3), palette.stops),
    seed,
    cx: 0.5,
    cy: 0.5,
  }),
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const cx = (p.cx || 0.5) * w;
    const cy = (p.cy || 0.5) * h;
    const baseR = Math.min(w, h) * 0.45 * (p.scale || 0.8);
    const n = p.complexity;
    const seed = p.seed || 1;
    const r = rng(seed);
    const points: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2;
      const radius = baseR * (0.65 + r() * 0.6);
      points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
    }
    const path = catmullRomPath(points, p.smoothness);
    if (ctx.animate) {
      const r2 = rng(seed + 7777);
      const points2: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        const radius = baseR * (0.65 + r2() * 0.6);
        points2.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
      }
      const path2 = catmullRomPath(points2, p.smoothness);
      const dur = (ctx.animSpeed || 16).toFixed(1);
      return `<path fill="${p.fill}"><animate attributeName="d" values="${path};${path2};${path}" dur="${dur}s" repeatCount="indefinite"/></path>`;
    }
    return `<path d="${path}" fill="${p.fill}"/>`;
  },
};

function catmullRomPath(pts: [number, number][], tension: number): string {
  const n = pts.length;
  if (n < 3) return '';
  const k = tension * 0.5;
  let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) * k;
    const c1y = p1[1] + (p2[1] - p0[1]) * k;
    const c2x = p2[0] - (p3[0] - p1[0]) * k;
    const c2y = p2[1] - (p3[1] - p1[1]) * k;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  d += ' Z';
  return d;
}
