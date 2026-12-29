import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const isometricGenerator: Generator = {
  id: 'isometric' as any,
  name: 'Isometric grid',
  icon: 'M12 3 L21 8 V16 L12 21 L3 16 V8 Z M3 8 L12 13 L21 8 M12 13 V21',
  defaultParams: () => ({
    cellSize: 60,
    stroke: 1.2,
    fg: '#a21caf',
    bg: '#fef9c3',
    fillVariation: 0.4,
    showFills: true,
    seed: 7,
  }),
  controls: [
    { kind: 'slider', key: 'cellSize', label: 'Cell size', min: 20, max: 160, step: 1, suffix: 'px' },
    { kind: 'slider', key: 'stroke', label: 'Stroke', min: 0.3, max: 4, step: 0.1 },
    { kind: 'slider', key: 'fillVariation', label: 'Fill chance', min: 0, max: 1, step: 0.02 },
    { kind: 'toggle', key: 'showFills', label: 'Show fills' },
    { kind: 'color', key: 'fg', label: 'Stroke color' },
    { kind: 'color', key: 'bg', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      cellSize: randInt(r, 40, 110),
      stroke: rand(r, 0.7, 2.5),
      fillVariation: rand(r, 0.15, 0.6),
      showFills: r() > 0.2,
      fg: pick(r, palette.stops.slice(1, 4)),
      bg: palette.stops[0],
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h, palette } = ctx;
    const size = p.cellSize;
    const xStep = size * Math.sqrt(3) / 2;        // ~0.866 * size
    const yStep = size * 0.75;
    const r = rng(p.seed || 1);

    const out: string[] = [`<rect width="${w}" height="${h}" fill="${p.bg}"/>`];
    const cols = Math.ceil(w / xStep) + 2;
    const rows = Math.ceil(h / yStep) + 2;
    const fillColors = palette.stops;

    for (let row = -1; row < rows; row++) {
      const offX = (row % 2 === 0 ? 0 : xStep / 2);
      for (let col = -1; col < cols; col++) {
        const cx = col * xStep + offX;
        const cy = row * yStep;
        if (cx < -size || cx > w + size) continue;
        if (cy < -size || cy > h + size) continue;

        // 3-face cube vertices
        const top = [cx, cy - size / 2];
        const left = [cx - xStep / 2, cy - size / 4];
        const right = [cx + xStep / 2, cy - size / 4];
        const bottom = [cx, cy];
        const leftBot = [cx - xStep / 2, cy + size / 4];
        const rightBot = [cx + xStep / 2, cy + size / 4];
        const bottomDeep = [cx, cy + size / 2];

        if (p.showFills && r() < p.fillVariation) {
          const c1 = pick(r, fillColors);
          const c2 = pick(r, fillColors);
          const c3 = pick(r, fillColors);
          out.push(`<polygon points="${top[0].toFixed(1)},${top[1].toFixed(1)} ${right[0].toFixed(1)},${right[1].toFixed(1)} ${bottom[0].toFixed(1)},${bottom[1].toFixed(1)} ${left[0].toFixed(1)},${left[1].toFixed(1)}" fill="${c1}" opacity="0.85"/>`);
          out.push(`<polygon points="${bottom[0].toFixed(1)},${bottom[1].toFixed(1)} ${right[0].toFixed(1)},${right[1].toFixed(1)} ${rightBot[0].toFixed(1)},${rightBot[1].toFixed(1)} ${bottomDeep[0].toFixed(1)},${bottomDeep[1].toFixed(1)}" fill="${c2}" opacity="0.7"/>`);
          out.push(`<polygon points="${bottom[0].toFixed(1)},${bottom[1].toFixed(1)} ${left[0].toFixed(1)},${left[1].toFixed(1)} ${leftBot[0].toFixed(1)},${leftBot[1].toFixed(1)} ${bottomDeep[0].toFixed(1)},${bottomDeep[1].toFixed(1)}" fill="${c3}" opacity="0.55"/>`);
        }
        // Strokes for the rhombus outline
        out.push(`<polygon points="${top[0].toFixed(1)},${top[1].toFixed(1)} ${right[0].toFixed(1)},${right[1].toFixed(1)} ${bottom[0].toFixed(1)},${bottom[1].toFixed(1)} ${left[0].toFixed(1)},${left[1].toFixed(1)}" fill="none" stroke="${p.fg}" stroke-width="${p.stroke}"/>`);
      }
    }
    return out.join('');
  },
};
