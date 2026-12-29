import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

const BLENDS = ['screen', 'multiply', 'soft-light', 'overlay', 'normal'] as const;

export const meshGenerator: Generator = {
  id: 'mesh',
  name: 'Mesh gradient',
  icon: 'M4 12 a8 8 0 0 1 16 0 a8 8 0 0 1 -16 0 M8 8 a4 4 0 0 1 8 0 a4 4 0 0 1 -8 0',
  defaultParams: () => ({
    blobCount: 5,
    blur: 80,
    grain: 0.08,
    seed: 1234,
    bg: '#0f172a',
    skew: 0,
    blobs: [
      { x: 0.2, y: 0.3, r: 0.55, color: '#a21caf' },
      { x: 0.8, y: 0.25, r: 0.5, color: '#f97316' },
      { x: 0.6, y: 0.75, r: 0.6, color: '#7e22ce' },
      { x: 0.15, y: 0.85, r: 0.45, color: '#fb7185' },
      { x: 0.9, y: 0.6, r: 0.5, color: '#fef9c3' },
    ],
  }),
  controls: [
    { kind: 'slider', key: 'blobCount', label: 'Blobs', min: 2, max: 8, step: 1 },
    { kind: 'slider', key: 'blur', label: 'Blur', min: 0, max: 200, step: 1, suffix: 'px' },
    { kind: 'slider', key: 'grain', label: 'Grain', min: 0, max: 1, step: 0.01 },
    { kind: 'slider', key: 'skew', label: 'Skew', min: -45, max: 45, step: 1, suffix: '°' },
    { kind: 'color', key: 'bg', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    const blobCount = randInt(r, 3, 7);
    const blobs = Array.from({ length: blobCount }, () => ({
      x: rand(r, 0.1, 0.9),
      y: rand(r, 0.1, 0.9),
      r: rand(r, 0.35, 0.7),
      color: pick(r, palette.stops.slice(0, 4)),
    }));
    return {
      blobCount,
      blur: randInt(r, 40, 140),
      grain: rand(r, 0, 0.18),
      skew: randInt(r, -20, 20),
      bg: palette.stops[4] || palette.bg || '#0f172a',
      seed,
      blobs,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h, layerId } = ctx;
    const id = `m-${layerId}`;
    const blobs = (p.blobs || []).slice(0, p.blobCount);
    const blur = p.blur;
    const skew = p.skew || 0;
    const grain = p.grain || 0;

    const defs = blobs.map((b: any, i: number) => `
      <radialGradient id="${id}-g${i}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${b.color}" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="${b.color}" stop-opacity="0"/>
      </radialGradient>`).join('');

    const animate = ctx.animate;
    const dur = (ctx.animSpeed || 16).toFixed(1);
    const blobShapes = blobs.map((b: any, i: number) => {
      const cx = b.x * w;
      const cy = b.y * h;
      const r = b.r * Math.min(w, h);
      const drift = Math.min(w, h) * 0.08;
      if (animate) {
        const x1 = (cx - drift).toFixed(1);
        const x2 = (cx + drift).toFixed(1);
        const y1 = (cy - drift * 0.7).toFixed(1);
        const y2 = (cy + drift * 0.7).toFixed(1);
        const phase = ((i * 0.37) % 1) * Number(dur);
        return `<circle r="${r.toFixed(1)}" fill="url(#${id}-g${i})">
          <animate attributeName="cx" values="${x1};${x2};${x1}" dur="${dur}s" begin="-${phase.toFixed(2)}s" repeatCount="indefinite"/>
          <animate attributeName="cy" values="${y1};${y2};${y1}" dur="${(Number(dur) * 1.3).toFixed(1)}s" begin="-${(phase * 0.7).toFixed(2)}s" repeatCount="indefinite"/>
        </circle>`;
      }
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="url(#${id}-g${i})"/>`;
    }).join('');

    const grainFilter = grain > 0 ? `
      <filter id="${id}-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${p.seed || 1}"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${grain.toFixed(3)} 0"/>
        <feComposite in2="SourceGraphic" operator="in"/>
      </filter>` : '';

    const blurFilter = blur > 0 ? `<filter id="${id}-blur"><feGaussianBlur stdDeviation="${blur}"/></filter>` : '';

    const transform = skew !== 0 ? ` transform="skewX(${skew})"` : '';

    return `
      <defs>${defs}${blurFilter}${grainFilter}</defs>
      <rect width="${w}" height="${h}" fill="${p.bg}"/>
      <g${transform}${blur > 0 ? ` filter="url(#${id}-blur)"` : ''}>${blobShapes}</g>
      ${grain > 0 ? `<rect width="${w}" height="${h}" fill="white" filter="url(#${id}-grain)" opacity="0.6"/>` : ''}
    `;
  },
};
