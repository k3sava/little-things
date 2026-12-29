import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const tornGenerator: Generator = {
  id: 'torn',
  name: 'Torn paper',
  icon: 'M4 8 q2 -2 4 0 t4 0 t4 0 t4 0 L20 20 L4 20 Z',
  defaultParams: () => ({
    roughness: 0.4,
    side: 'top',
    seed: 33,
    colorTop: '#fef9c3',
    colorBottom: '#7e22ce',
  }),
  controls: [
    { kind: 'slider', key: 'roughness', label: 'Roughness', min: 0.05, max: 1, step: 0.02 },
    { kind: 'select', key: 'side', label: 'Side', options: [
      { value: 'top', label: 'Top' }, { value: 'bottom', label: 'Bottom' },
      { value: 'left', label: 'Left' }, { value: 'right', label: 'Right' },
    ]},
    { kind: 'color', key: 'colorTop', label: 'Color A' },
    { kind: 'color', key: 'colorBottom', label: 'Color B' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      roughness: rand(r, 0.15, 0.7),
      side: pick(r, ['top', 'bottom', 'left', 'right']),
      colorTop: palette.stops[0],
      colorBottom: pick(r, palette.stops.slice(2)),
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const r = rng(p.seed || 1);
    const segs = 30;
    const ampMax = Math.min(w, h) * 0.18 * p.roughness;
    const half = (p.side === 'top' || p.side === 'bottom') ? h * 0.5 : w * 0.5;

    let d = '';
    if (p.side === 'top' || p.side === 'bottom') {
      const baseY = half;
      const pts: [number, number][] = [];
      for (let i = 0; i <= segs; i++) {
        const x = (i / segs) * w;
        const y = baseY + (r() - 0.5) * ampMax * 2;
        pts.push([x, y]);
      }
      if (p.side === 'top') {
        d = `M 0 0 L ${w} 0 L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1].toFixed(1)}`;
        for (let i = pts.length - 2; i >= 0; i--) d += ` L ${pts[i][0]} ${pts[i][1].toFixed(1)}`;
        d += ' Z';
      } else {
        d = `M 0 ${h} L ${w} ${h} L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1].toFixed(1)}`;
        for (let i = pts.length - 2; i >= 0; i--) d += ` L ${pts[i][0]} ${pts[i][1].toFixed(1)}`;
        d += ' Z';
      }
    } else {
      const baseX = half;
      const pts: [number, number][] = [];
      for (let i = 0; i <= segs; i++) {
        const y = (i / segs) * h;
        const x = baseX + (r() - 0.5) * ampMax * 2;
        pts.push([x, y]);
      }
      if (p.side === 'left') {
        d = `M 0 0 L 0 ${h} L ${pts[pts.length - 1][0].toFixed(1)} ${pts[pts.length - 1][1]}`;
        for (let i = pts.length - 2; i >= 0; i--) d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1]}`;
        d += ' Z';
      } else {
        d = `M ${w} 0 L ${w} ${h} L ${pts[pts.length - 1][0].toFixed(1)} ${pts[pts.length - 1][1]}`;
        for (let i = pts.length - 2; i >= 0; i--) d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1]}`;
        d += ' Z';
      }
    }

    return `
      <rect width="${w}" height="${h}" fill="${p.colorBottom}"/>
      <path d="${d}" fill="${p.colorTop}"/>
    `;
  },
};
