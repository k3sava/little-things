import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const lowpolyGenerator: Generator = {
  id: 'lowpoly',
  name: 'Low poly',
  icon: 'M4 20 L12 4 L20 20 Z M4 20 L20 20 L12 12 Z',
  defaultParams: () => ({
    density: 8,
    jitter: 0.5,
    seed: 11,
    colors: ['#fef9c3', '#fb7185', '#a21caf', '#312e81', '#0f172a'],
    direction: 135,
  }),
  controls: [
    { kind: 'slider', key: 'density', label: 'Density', min: 4, max: 18, step: 1 },
    { kind: 'slider', key: 'jitter', label: 'Jitter', min: 0, max: 1, step: 0.02 },
    { kind: 'slider', key: 'direction', label: 'Gradient angle', min: 0, max: 360, step: 1, suffix: '°' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      density: randInt(r, 6, 12),
      jitter: rand(r, 0.3, 0.8),
      direction: randInt(r, 0, 360),
      colors: palette.stops,
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const density = p.density;
    const jitter = p.jitter;
    const r = rng(p.seed || 1);
    const colors: string[] = p.colors || ['#000'];
    const dir = (p.direction * Math.PI) / 180;
    const cosD = Math.cos(dir);
    const sinD = Math.sin(dir);
    const cols = density;
    const rows = Math.max(3, Math.round(density * (h / w)));
    const cellW = w / cols;
    const cellH = h / rows;

    const grid: [number, number][][] = [];
    for (let row = 0; row <= rows; row++) {
      grid.push([]);
      for (let col = 0; col <= cols; col++) {
        const jx = col === 0 || col === cols ? 0 : (r() - 0.5) * cellW * jitter;
        const jy = row === 0 || row === rows ? 0 : (r() - 0.5) * cellH * jitter;
        grid[row].push([col * cellW + jx, row * cellH + jy]);
      }
    }

    const tris: string[] = [];
    const maxProj = w * Math.abs(cosD) + h * Math.abs(sinD);
    function colorFor(x: number, y: number) {
      const proj = (x * cosD + y * sinD + maxProj) / (2 * maxProj);
      const t = Math.max(0, Math.min(0.999, proj));
      const idx = Math.floor(t * colors.length);
      return colors[idx];
    }
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const a = grid[row][col];
        const b = grid[row][col + 1];
        const c = grid[row + 1][col];
        const d = grid[row + 1][col + 1];
        const c1 = colorFor((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3);
        const c2 = colorFor((b[0] + c[0] + d[0]) / 3, (b[1] + c[1] + d[1]) / 3);
        tris.push(`<polygon points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}" fill="${c1}"/>`);
        tris.push(`<polygon points="${b[0].toFixed(1)},${b[1].toFixed(1)} ${d[0].toFixed(1)},${d[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}" fill="${c2}"/>`);
      }
    }
    return tris.join('');
  },
};
