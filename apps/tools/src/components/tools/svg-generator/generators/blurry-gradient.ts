import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const blurryGradientGenerator: Generator = {
  id: 'blurry',
  name: 'Blurry gradient',
  icon: 'M4 4 h16 v16 h-16 z M4 12 q4 -8 8 0 t8 0',
  defaultParams: () => ({
    colorA: '#fb7185',
    colorB: '#312e81',
    blur: 60,
    direction: 135,
    grain: 0.05,
    seed: 1,
  }),
  controls: [
    { kind: 'color', key: 'colorA', label: 'Color A' },
    { kind: 'color', key: 'colorB', label: 'Color B' },
    { kind: 'slider', key: 'direction', label: 'Direction', min: 0, max: 360, step: 1, suffix: '°' },
    { kind: 'slider', key: 'blur', label: 'Blur', min: 0, max: 200, step: 1, suffix: 'px' },
    { kind: 'slider', key: 'grain', label: 'Grain', min: 0, max: 0.4, step: 0.01 },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      colorA: pick(r, palette.stops.slice(0, 3)),
      colorB: pick(r, palette.stops.slice(2)),
      direction: randInt(r, 0, 360),
      blur: randInt(r, 0, 120),
      grain: rand(r, 0, 0.2),
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h, layerId } = ctx;
    const id = `bg-${layerId}`;
    const dir = p.direction;
    const angle = (dir * Math.PI) / 180;
    const x2 = 50 + Math.cos(angle) * 50;
    const y2 = 50 + Math.sin(angle) * 50;
    return `
      <defs>
        <linearGradient id="${id}" x1="${(100 - x2).toFixed(1)}%" y1="${(100 - y2).toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%">
          <stop offset="0%" stop-color="${p.colorA}"/>
          <stop offset="100%" stop-color="${p.colorB}"/>
        </linearGradient>
        ${p.blur > 0 ? `<filter id="${id}-blur"><feGaussianBlur stdDeviation="${p.blur}"/></filter>` : ''}
        ${p.grain > 0 ? `
        <filter id="${id}-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${p.seed}"/>
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${p.grain.toFixed(3)} 0"/>
          <feComposite in2="SourceGraphic" operator="in"/>
        </filter>` : ''}
      </defs>
      <rect width="${w}" height="${h}" fill="url(#${id})"${p.blur > 0 ? ` filter="url(#${id}-blur)"` : ''}/>
      ${p.grain > 0 ? `<rect width="${w}" height="${h}" fill="white" filter="url(#${id}-grain)" opacity="0.6"/>` : ''}
    `;
  },
};
