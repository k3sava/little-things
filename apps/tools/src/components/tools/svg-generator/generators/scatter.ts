import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const scatterGenerator: Generator = {
  id: 'scatter',
  name: 'Scatter',
  icon: 'M6 6 a2 2 0 1 1 0.1 0 z M16 9 a2 2 0 1 1 0.1 0 z M9 17 a2 2 0 1 1 0.1 0 z M18 17 a2 2 0 1 1 0.1 0 z',
  defaultParams: () => ({
    primitive: 'circle',
    count: 60,
    sizeMin: 4,
    sizeMax: 28,
    seed: 17,
    colors: ['#fb7185', '#a21caf', '#7e22ce', '#fef9c3'],
    bg: '#0f172a',
    opacity: 0.85,
  }),
  controls: [
    { kind: 'select', key: 'primitive', label: 'Shape', options: [
      { value: 'circle', label: 'Circle' }, { value: 'square', label: 'Square' },
      { value: 'triangle', label: 'Triangle' }, { value: 'star', label: 'Star' },
      { value: 'plus', label: 'Plus' }, { value: 'ring', label: 'Ring' },
    ]},
    { kind: 'slider', key: 'count', label: 'Count', min: 5, max: 250, step: 1 },
    { kind: 'slider', key: 'sizeMin', label: 'Min size', min: 2, max: 60, step: 1 },
    { kind: 'slider', key: 'sizeMax', label: 'Max size', min: 4, max: 120, step: 1 },
    { kind: 'slider', key: 'opacity', label: 'Opacity', min: 0.1, max: 1, step: 0.05 },
    { kind: 'color', key: 'bg', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      primitive: pick(r, ['circle', 'square', 'triangle', 'star', 'plus', 'ring']),
      count: randInt(r, 30, 140),
      sizeMin: randInt(r, 3, 12),
      sizeMax: randInt(r, 20, 60),
      opacity: rand(r, 0.4, 1),
      colors: palette.stops.slice(0, 4),
      bg: palette.stops[4] || palette.bg || '#0f172a',
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const r = rng(p.seed || 1);
    const shapes: string[] = [`<rect width="${w}" height="${h}" fill="${p.bg}"/>`];
    const colors: string[] = p.colors || ['#fff'];
    const dur = ctx.animSpeed || 16;
    for (let i = 0; i < p.count; i++) {
      const x = r() * w;
      const y = r() * h;
      const sz = rand(r, p.sizeMin, p.sizeMax);
      const c = pick(r, colors);
      const op = p.opacity * (0.5 + r() * 0.5);
      const shape = primitive(p.primitive, x, y, sz, c, op);
      if (ctx.animate) {
        // Twinkle: oscillate opacity
        const phase = (r() * dur).toFixed(2);
        const lowOp = (op * 0.2).toFixed(2);
        const animShape = shape.replace(/\/>$/, `><animate attributeName="opacity" values="${op.toFixed(2)};${lowOp};${op.toFixed(2)}" dur="${(dur * 0.4).toFixed(1)}s" begin="-${phase}s" repeatCount="indefinite"/></${shape.match(/^<(\w+)/)?.[1] || 'g'}>`);
        shapes.push(animShape);
      } else {
        shapes.push(shape);
      }
    }
    return shapes.join('');
  },
};

function primitive(kind: string, x: number, y: number, sz: number, fill: string, op: number) {
  const o = op.toFixed(2);
  switch (kind) {
    case 'square':
      return `<rect x="${(x - sz / 2).toFixed(1)}" y="${(y - sz / 2).toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" fill="${fill}" opacity="${o}"/>`;
    case 'triangle':
      return `<polygon points="${x.toFixed(1)},${(y - sz / 2).toFixed(1)} ${(x + sz / 2).toFixed(1)},${(y + sz / 2).toFixed(1)} ${(x - sz / 2).toFixed(1)},${(y + sz / 2).toFixed(1)}" fill="${fill}" opacity="${o}"/>`;
    case 'star': {
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rr = i % 2 === 0 ? sz / 2 : sz / 4;
        pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="${fill}" opacity="${o}"/>`;
    }
    case 'plus': {
      const a = sz / 3;
      return `<path d="M ${(x - a / 2).toFixed(1)} ${(y - sz / 2).toFixed(1)} h ${a.toFixed(1)} v ${a.toFixed(1)} h ${a.toFixed(1)} v ${a.toFixed(1)} h ${(-a).toFixed(1)} v ${a.toFixed(1)} h ${(-a).toFixed(1)} v ${(-a).toFixed(1)} h ${(-a).toFixed(1)} v ${(-a).toFixed(1)} h ${a.toFixed(1)} z" fill="${fill}" opacity="${o}"/>`;
    }
    case 'ring':
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(sz / 2).toFixed(1)}" fill="none" stroke="${fill}" stroke-width="${Math.max(1, sz / 8).toFixed(1)}" opacity="${o}"/>`;
    default:
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(sz / 2).toFixed(1)}" fill="${fill}" opacity="${o}"/>`;
  }
}
