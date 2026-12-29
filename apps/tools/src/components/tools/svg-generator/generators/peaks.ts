import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const peaksGenerator: Generator = {
  id: 'peaks',
  name: 'Layered peaks',
  icon: 'M3 18 L 8 8 L 12 14 L 17 6 L 21 18 Z',
  defaultParams: () => ({
    layers: 3,
    steps: 6,
    height: 140,
    side: 'bottom',
    seed: 4,
    bgTop: '#fef9c3',
    fillStops: ['#fb7185', '#a21caf', '#312e81'],
    style: 'stepped',
  }),
  controls: [
    { kind: 'slider', key: 'layers', label: 'Layers', min: 1, max: 5, step: 1 },
    { kind: 'slider', key: 'steps', label: 'Peaks', min: 3, max: 16, step: 1 },
    { kind: 'slider', key: 'height', label: 'Height', min: 40, max: 300, step: 1 },
    { kind: 'select', key: 'side', label: 'Side', options: [
      { value: 'bottom', label: 'Bottom' }, { value: 'top', label: 'Top' },
    ]},
    { kind: 'select', key: 'style', label: 'Style', options: [
      { value: 'stepped', label: 'Stepped' }, { value: 'smooth', label: 'Smooth' },
    ]},
    { kind: 'color', key: 'bgTop', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    const layerCount = randInt(r, 2, 4);
    return {
      layers: layerCount,
      steps: randInt(r, 4, 10),
      height: randInt(r, 80, 220),
      side: pick(r, ['bottom', 'top']),
      style: pick(r, ['stepped', 'smooth']),
      bgTop: palette.stops[0],
      fillStops: Array.from({ length: layerCount }, () => pick(r, palette.stops.slice(1))),
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const layers = p.layers;
    const out: string[] = [`<rect width="${w}" height="${h}" fill="${p.bgTop}"/>`];
    const stops: string[] = p.fillStops || ['#000'];
    const stepW = w / p.steps;
    for (let l = 0; l < layers; l++) {
      const r = rng((p.seed || 1) + l);
      const layerH = p.height * (1 - l * 0.15);
      const baseY = p.side === 'bottom'
        ? h - h * 0.2 - l * h * 0.08
        : h * 0.2 + l * h * 0.08;
      let d = `M 0 ${p.side === 'bottom' ? h : 0}`;
      const yAt = (i: number) => baseY + (r() * -layerH) * (p.side === 'bottom' ? 1 : -1);
      if (p.style === 'smooth') {
        const pts: [number, number][] = [];
        for (let i = 0; i <= p.steps; i++) pts.push([i * stepW, yAt(i)]);
        d += ` L ${pts[0][0]} ${pts[0][1].toFixed(1)}`;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1];
          const b = pts[i];
          const cx = (a[0] + b[0]) / 2;
          d += ` Q ${a[0]} ${a[1].toFixed(1)} ${cx.toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
        }
        d += ` T ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1].toFixed(1)}`;
      } else {
        const ys: number[] = [];
        for (let i = 0; i < p.steps; i++) ys.push(yAt(i));
        d += ` L 0 ${ys[0].toFixed(1)}`;
        for (let i = 0; i < ys.length; i++) {
          d += ` L ${((i + 1) * stepW).toFixed(1)} ${ys[i].toFixed(1)}`;
        }
      }
      d += ` L ${w} ${p.side === 'bottom' ? h : 0} Z`;
      const fill = stops[l % stops.length];
      if (ctx.animate) {
        const layerDur = ((ctx.animSpeed || 16) * (1 + l * 0.25)).toFixed(1);
        const dy = (h * 0.02 * (l + 1)).toFixed(1);
        out.push(`<path d="${d}" fill="${fill}" opacity="${(0.75 + l * 0.06).toFixed(2)}"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${dy};0 0" dur="${layerDur}s" repeatCount="indefinite"/></path>`);
      } else {
        out.push(`<path d="${d}" fill="${fill}" opacity="${(0.75 + l * 0.06).toFixed(2)}"/>`);
      }
    }
    return out.join('');
  },
};
