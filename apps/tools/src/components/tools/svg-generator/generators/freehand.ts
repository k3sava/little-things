import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

// "Freehand pen tool" — generative, not interactive draw (would need canvas drawing UI).
// Renders organic hand-drawn-style strokes following procedural paths.
export const freehandGenerator: Generator = {
  id: 'freehand' as any,
  name: 'Freehand strokes',
  icon: 'M4 18 c2 -10 8 -10 8 0 M12 6 c2 10 8 10 8 0',
  defaultParams: () => ({
    strokeCount: 6,
    points: 24,
    pressure: 0.55,
    smoothness: 0.7,
    jitter: 0.25,
    seed: 12,
    colors: ['#a21caf', '#312e81'],
    bg: '#fefce8',
    stroke: 4,
  }),
  controls: [
    { kind: 'slider', key: 'strokeCount', label: 'Strokes', min: 1, max: 14, step: 1 },
    { kind: 'slider', key: 'points', label: 'Detail', min: 8, max: 60, step: 1 },
    { kind: 'slider', key: 'stroke', label: 'Stroke', min: 1, max: 16, step: 0.5 },
    { kind: 'slider', key: 'pressure', label: 'Pressure var', min: 0, max: 1, step: 0.02 },
    { kind: 'slider', key: 'smoothness', label: 'Smoothness', min: 0.1, max: 1, step: 0.02 },
    { kind: 'slider', key: 'jitter', label: 'Jitter', min: 0, max: 0.6, step: 0.02 },
    { kind: 'color', key: 'bg', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      strokeCount: randInt(r, 3, 9),
      points: randInt(r, 16, 40),
      stroke: rand(r, 2, 10),
      pressure: rand(r, 0.3, 0.75),
      smoothness: rand(r, 0.5, 0.9),
      jitter: rand(r, 0.1, 0.4),
      colors: [pick(r, palette.stops), pick(r, palette.stops)],
      bg: palette.stops[0],
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const r = rng(p.seed || 1);
    const colors: string[] = p.colors || ['#000'];
    const out: string[] = [`<rect width="${w}" height="${h}" fill="${p.bg}"/>`];

    for (let s = 0; s < p.strokeCount; s++) {
      // Generate a winding path
      const startX = rand(r, w * 0.05, w * 0.35);
      const startY = rand(r, h * 0.1, h * 0.9);
      const endX = rand(r, w * 0.65, w * 0.95);
      const endY = rand(r, h * 0.1, h * 0.9);

      // Build path with control jitter
      const pts: [number, number, number][] = [];        // [x, y, pressure 0..1]
      for (let i = 0; i <= p.points; i++) {
        const t = i / p.points;
        const x = startX + (endX - startX) * t + (r() - 0.5) * w * 0.15 * p.jitter;
        const y = startY + (endY - startY) * t + (r() - 0.5) * h * 0.2 * p.jitter;
        // Pressure profile: thick in middle, thin at ends
        const profile = Math.sin(t * Math.PI);
        const pressure = 0.4 + profile * (1 - p.pressure * 0.5) + r() * p.pressure * 0.3;
        pts.push([x, y, pressure]);
      }

      // Render as variable-width path via stacked sub-segments
      const color = colors[s % colors.length];
      const baseStroke = p.stroke;
      const sm = p.smoothness;

      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const prevB = pts[i - 2] || a;
        const nextA = pts[i + 1] || b;

        // Catmull-Rom segment
        const k = sm * 0.5;
        const cp1x = a[0] + (b[0] - prevB[0]) * k;
        const cp1y = a[1] + (b[1] - prevB[1]) * k;
        const cp2x = b[0] - (nextA[0] - a[0]) * k;
        const cp2y = b[1] - (nextA[1] - a[1]) * k;

        const segStroke = baseStroke * ((a[2] + b[2]) / 2);
        out.push(`<path d="M ${a[0].toFixed(1)} ${a[1].toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${color}" stroke-width="${segStroke.toFixed(2)}" fill="none" stroke-linecap="round" opacity="0.85"/>`);
      }
    }
    return out.join('');
  },
};
