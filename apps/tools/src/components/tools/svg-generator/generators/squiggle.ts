import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const squiggleGenerator: Generator = {
  id: 'squiggle',
  name: 'Squiggle',
  icon: 'M3 12 q3 -6 6 0 t6 0 t6 0',
  defaultParams: () => ({
    count: 4,
    stroke: 3,
    jitter: 0.5,
    curvature: 0.7,
    seed: 22,
    colors: ['#fb7185', '#7e22ce'],
    bg: '#fef9c3',
  }),
  controls: [
    { kind: 'slider', key: 'count', label: 'Lines', min: 1, max: 12, step: 1 },
    { kind: 'slider', key: 'stroke', label: 'Stroke', min: 1, max: 14, step: 0.5 },
    { kind: 'slider', key: 'jitter', label: 'Jitter', min: 0, max: 1, step: 0.02 },
    { kind: 'slider', key: 'curvature', label: 'Curvature', min: 0, max: 1, step: 0.02 },
    { kind: 'color', key: 'bg', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      count: randInt(r, 2, 8),
      stroke: rand(r, 1.5, 8),
      jitter: rand(r, 0.2, 0.8),
      curvature: rand(r, 0.4, 0.95),
      colors: [pick(r, palette.stops), pick(r, palette.stops)],
      bg: palette.stops[0],
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const r = rng(p.seed || 1);
    const out: string[] = [`<rect width="${w}" height="${h}" fill="${p.bg}"/>`];
    const colors: string[] = p.colors || ['#000'];
    for (let line = 0; line < p.count; line++) {
      const y0 = (h * (line + 0.5)) / p.count;
      const segments = 12;
      const pts: [number, number][] = [];
      for (let i = 0; i <= segments; i++) {
        const x = (i / segments) * w;
        const yOff = (r() - 0.5) * h * 0.25 * p.jitter;
        pts.push([x, y0 + yOff]);
      }
      let d = `M ${pts[0][0]} ${pts[0][1].toFixed(2)}`;
      const t = 0.5 * p.curvature;
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const cx = p0[0] + (p1[0] - p0[0]) * t;
        d += ` Q ${cx.toFixed(2)} ${p0[1].toFixed(2)}, ${((p0[0] + p1[0]) / 2).toFixed(2)} ${((p0[1] + p1[1]) / 2).toFixed(2)}`;
      }
      d += ` T ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1].toFixed(2)}`;
      const color = colors[line % colors.length];
      if (ctx.animate) {
        const dur = ((ctx.animSpeed || 16) * 0.6 * (1 + line * 0.18)).toFixed(1);
        // Dash flow: dash-offset moves
        const pathLen = (w * 1.2).toFixed(0);
        out.push(`<path d="${d}" stroke="${color}" stroke-width="${p.stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${(w * 0.06).toFixed(0)} ${(w * 0.04).toFixed(0)}"><animate attributeName="stroke-dashoffset" from="0" to="-${pathLen}" dur="${dur}s" repeatCount="indefinite"/></path>`);
      } else {
        out.push(`<path d="${d}" stroke="${color}" stroke-width="${p.stroke}" fill="none" stroke-linecap="round"/>`);
      }
    }
    return out.join('');
  },
};
