import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const noiseGenerator: Generator = {
  id: 'noise',
  name: 'Noise',
  icon: 'M4 4 l16 16 M4 8 l16 12 M4 12 l16 8 M4 16 l16 4',
  defaultParams: () => ({
    frequency: 0.85,
    octaves: 2,
    seed: 5,
    tint: '#ffffff',
    intensity: 0.3,
  }),
  controls: [
    { kind: 'slider', key: 'frequency', label: 'Density', min: 0.1, max: 3, step: 0.05 },
    { kind: 'slider', key: 'octaves', label: 'Detail', min: 1, max: 5, step: 1 },
    { kind: 'slider', key: 'intensity', label: 'Intensity', min: 0, max: 1, step: 0.02 },
    { kind: 'color', key: 'tint', label: 'Tint' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      frequency: rand(r, 0.5, 1.5),
      octaves: randInt(r, 1, 3),
      intensity: rand(r, 0.15, 0.5),
      tint: pick(r, [palette.grain, '#ffffff', palette.stops[0]]),
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h, layerId } = ctx;
    const id = `n-${layerId}`;
    return `
      <defs>
        <filter id="${id}">
          <feTurbulence type="fractalNoise" baseFrequency="${p.frequency.toFixed(3)}" numOctaves="${p.octaves}" seed="${p.seed}"/>
          <feColorMatrix values="0 0 0 0 ${hexCh(p.tint, 0)}  0 0 0 0 ${hexCh(p.tint, 1)}  0 0 0 0 ${hexCh(p.tint, 2)}  0 0 0 ${p.intensity.toFixed(3)} 0"/>
        </filter>
      </defs>
      <rect width="${w}" height="${h}" filter="url(#${id})"/>
    `;
  },
};

function hexCh(hex: string, ch: number) {
  const c = hex.startsWith('#') ? hex.slice(1) : hex;
  const v = parseInt(c.slice(ch * 2, ch * 2 + 2), 16) / 255;
  return v.toFixed(3);
}
