import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

type PatternDef = (id: string, fg: string, bg: string, scale: number, stroke: number) => { defs: string; size: number };

const PATTERNS: Record<string, PatternDef> = {
  dots: (id, fg, _bg, s, st) => ({
    size: 16 * s,
    defs: `<pattern id="${id}" width="${16 * s}" height="${16 * s}" patternUnits="userSpaceOnUse"><circle cx="${8 * s}" cy="${8 * s}" r="${1.5 * st}" fill="${fg}"/></pattern>`,
  }),
  grid: (id, fg, _bg, s, st) => ({
    size: 24 * s,
    defs: `<pattern id="${id}" width="${24 * s}" height="${24 * s}" patternUnits="userSpaceOnUse"><path d="M ${24 * s} 0 L 0 0 0 ${24 * s}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  diagonal: (id, fg, _bg, s, st) => ({
    size: 12 * s,
    defs: `<pattern id="${id}" width="${12 * s}" height="${12 * s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${12 * s}" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  crosshatch: (id, fg, _bg, s, st) => ({
    size: 14 * s,
    defs: `<pattern id="${id}" width="${14 * s}" height="${14 * s}" patternUnits="userSpaceOnUse"><path d="M0 ${7 * s} L${14 * s} ${7 * s} M${7 * s} 0 L${7 * s} ${14 * s}" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  zigzag: (id, fg, _bg, s, st) => ({
    size: 20 * s,
    defs: `<pattern id="${id}" width="${20 * s}" height="${10 * s}" patternUnits="userSpaceOnUse"><polyline points="0,${5 * s} ${5 * s},0 ${10 * s},${5 * s} ${15 * s},0 ${20 * s},${5 * s}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  hexagon: (id, fg, _bg, s, st) => {
    const w = 28 * s; const h = 24 * s;
    return {
      size: w,
      defs: `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><polygon points="${7 * s},0 ${21 * s},0 ${28 * s},${12 * s} ${21 * s},${24 * s} ${7 * s},${24 * s} 0,${12 * s}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
    };
  },
  triangles: (id, fg, _bg, s, st) => ({
    size: 18 * s,
    defs: `<pattern id="${id}" width="${18 * s}" height="${16 * s}" patternUnits="userSpaceOnUse"><polygon points="0,0 ${18 * s},0 ${9 * s},${16 * s}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  scales: (id, fg, _bg, s, st) => {
    const r = 8 * s;
    return {
      size: r * 2,
      defs: `<pattern id="${id}" width="${r * 2}" height="${r * 2}" patternUnits="userSpaceOnUse"><path d="M 0 ${r} A ${r} ${r} 0 0 1 ${r * 2} ${r}" fill="none" stroke="${fg}" stroke-width="${st}"/><path d="M ${-r} ${r * 2} A ${r} ${r} 0 0 1 ${r} ${r * 2}" fill="none" stroke="${fg}" stroke-width="${st}"/><path d="M ${r} ${r * 2} A ${r} ${r} 0 0 1 ${r * 3} ${r * 2}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
    };
  },
  plus: (id, fg, _bg, s, st) => {
    const sz = 16 * s; const a = 4 * s;
    return {
      size: sz,
      defs: `<pattern id="${id}" width="${sz}" height="${sz}" patternUnits="userSpaceOnUse"><path d="M ${sz / 2 - a / 2} ${sz / 2 - a} v ${a * 2} M ${sz / 2 - a} ${sz / 2 - a / 2} h ${a * 2}" stroke="${fg}" stroke-width="${st}"/></pattern>`,
    };
  },
  circles: (id, fg, _bg, s, st) => ({
    size: 20 * s,
    defs: `<pattern id="${id}" width="${20 * s}" height="${20 * s}" patternUnits="userSpaceOnUse"><circle cx="${10 * s}" cy="${10 * s}" r="${6 * s}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  waves: (id, fg, _bg, s, st) => ({
    size: 40 * s,
    defs: `<pattern id="${id}" width="${40 * s}" height="${12 * s}" patternUnits="userSpaceOnUse"><path d="M 0 ${6 * s} Q ${10 * s} 0, ${20 * s} ${6 * s} T ${40 * s} ${6 * s}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
  }),
  isometric: (id, fg, _bg, s, st) => {
    const w = 28 * s;
    return {
      size: w,
      defs: `<pattern id="${id}" width="${w}" height="${w * 0.866}" patternUnits="userSpaceOnUse"><path d="M 0 0 L ${w / 2} ${w * 0.433} L ${w} 0 M 0 ${w * 0.866} L ${w / 2} ${w * 0.433} L ${w} ${w * 0.866}" fill="none" stroke="${fg}" stroke-width="${st}"/></pattern>`,
    };
  },
};

const PATTERN_KEYS = Object.keys(PATTERNS);

export const patternGenerator: Generator = {
  id: 'pattern',
  name: 'Pattern',
  icon: 'M4 4 h6 v6 h-6 z M14 4 h6 v6 h-6 z M4 14 h6 v6 h-6 z M14 14 h6 v6 h-6 z',
  defaultParams: () => ({
    pattern: 'dots',
    scale: 1.2,
    stroke: 1,
    fg: '#312e81',
    bg: '#fef9c3',
  }),
  controls: [
    { kind: 'select', key: 'pattern', label: 'Pattern', options: PATTERN_KEYS.map((k) => ({ value: k, label: k })) },
    { kind: 'slider', key: 'scale', label: 'Scale', min: 0.4, max: 4, step: 0.05 },
    { kind: 'slider', key: 'stroke', label: 'Stroke', min: 0.5, max: 4, step: 0.1 },
    { kind: 'color', key: 'fg', label: 'Pattern' },
    { kind: 'color', key: 'bg', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      pattern: pick(r, PATTERN_KEYS),
      scale: rand(r, 0.6, 2.5),
      stroke: rand(r, 0.5, 2.5),
      fg: pick(r, palette.stops.slice(1, 4)),
      bg: palette.stops[0],
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h, layerId } = ctx;
    const id = `p-${layerId}`;
    const def = PATTERNS[p.pattern] || PATTERNS.dots;
    const { defs } = def(id, p.fg, p.bg, p.scale, p.stroke);
    return `<defs>${defs}</defs><rect width="${w}" height="${h}" fill="${p.bg}"/><rect width="${w}" height="${h}" fill="url(#${id})"/>`;
  },
};
