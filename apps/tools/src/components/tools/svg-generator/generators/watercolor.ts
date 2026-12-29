import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const watercolorGenerator: Generator = {
  id: 'watercolor' as any,
  name: 'Watercolor wash',
  icon: 'M5 7 q3 -4 7 0 q4 4 7 0 M3 13 q4 -4 8 0 t8 0 M4 19 q4 -3 8 0 t8 0',
  defaultParams: () => ({
    washCount: 5,
    edgeRoughness: 0.4,
    bleed: 30,
    grain: 0.15,
    seed: 9,
    colors: ['#fb7185', '#7e22ce', '#fef9c3', '#0f172a'],
    bg: '#fef9c3',
    opacity: 0.45,
  }),
  controls: [
    { kind: 'slider', key: 'washCount', label: 'Washes', min: 1, max: 12, step: 1 },
    { kind: 'slider', key: 'edgeRoughness', label: 'Edge roughness', min: 0, max: 1, step: 0.02 },
    { kind: 'slider', key: 'bleed', label: 'Bleed', min: 0, max: 100, step: 1, suffix: 'px' },
    { kind: 'slider', key: 'grain', label: 'Paper grain', min: 0, max: 0.5, step: 0.01 },
    { kind: 'slider', key: 'opacity', label: 'Wash opacity', min: 0.1, max: 0.9, step: 0.02 },
    { kind: 'color', key: 'bg', label: 'Paper' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      washCount: randInt(r, 3, 7),
      edgeRoughness: rand(r, 0.25, 0.65),
      bleed: randInt(r, 15, 55),
      grain: rand(r, 0.05, 0.25),
      opacity: rand(r, 0.3, 0.6),
      colors: palette.stops.slice(0, 4),
      bg: palette.stops[0],
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h, layerId } = ctx;
    const r = rng(p.seed || 1);
    const colors: string[] = p.colors || ['#000'];
    const id = `wc-${layerId}`;
    const out: string[] = [];

    out.push(`<defs>
      <filter id="${id}-bleed">
        <feGaussianBlur stdDeviation="${p.bleed}"/>
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1.2 -0.05"/>
      </filter>
      <filter id="${id}-rough">
        <feTurbulence type="fractalNoise" baseFrequency="${(0.015 * p.edgeRoughness + 0.005).toFixed(4)}" numOctaves="2" seed="${p.seed}"/>
        <feDisplacementMap in="SourceGraphic" scale="${(40 * p.edgeRoughness).toFixed(1)}"/>
      </filter>
      <filter id="${id}-paper">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${(p.seed || 1) + 1}"/>
        <feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 ${p.grain.toFixed(3)} 0"/>
      </filter>
    </defs>`);

    out.push(`<rect width="${w}" height="${h}" fill="${p.bg}"/>`);

    for (let i = 0; i < p.washCount; i++) {
      const cx = rand(r, w * 0.15, w * 0.85);
      const cy = rand(r, h * 0.15, h * 0.85);
      const baseR = rand(r, Math.min(w, h) * 0.15, Math.min(w, h) * 0.4);
      const color = pick(r, colors);
      const n = 8;
      const pts: [number, number][] = [];
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2;
        const radius = baseR * (0.7 + r() * 0.6);
        pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
      }
      let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let j = 0; j < n; j++) {
        const p1 = pts[j];
        const p2 = pts[(j + 1) % n];
        const cxMid = (p1[0] + p2[0]) / 2;
        const cyMid = (p1[1] + p2[1]) / 2;
        d += ` Q ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} ${cxMid.toFixed(1)} ${cyMid.toFixed(1)}`;
      }
      d += ' Z';
      out.push(`<path d="${d}" fill="${color}" opacity="${p.opacity.toFixed(2)}" filter="url(#${id}-bleed)"/>`);
      // Edge wash (darker rim)
      out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="3" opacity="${(p.opacity * 0.6).toFixed(2)}" filter="url(#${id}-rough)"/>`);
    }

    if (p.grain > 0) {
      out.push(`<rect width="${w}" height="${h}" fill="white" filter="url(#${id}-paper)"/>`);
    }
    return out.join('');
  },
};
