import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const waveGenerator: Generator = {
  id: 'wave',
  name: 'Wave',
  icon: 'M3 12 q 4.5 -6 9 0 t 9 0',
  defaultParams: () => ({
    layers: 3,
    amplitude: 80,
    frequency: 1.2,
    phase: 0,
    seed: 7,
    fillTop: '#1e1b4b',
    fillStops: ['#312e81', '#7e22ce', '#a21caf'],
    side: 'bottom',
    interpolation: 'smooth',
  }),
  controls: [
    { kind: 'slider', key: 'layers', label: 'Layers', min: 1, max: 5, step: 1 },
    { kind: 'slider', key: 'amplitude', label: 'Amplitude', min: 10, max: 200, step: 1 },
    { kind: 'slider', key: 'frequency', label: 'Frequency', min: 0.3, max: 4, step: 0.1 },
    { kind: 'slider', key: 'phase', label: 'Phase', min: 0, max: 360, step: 1, suffix: '°' },
    { kind: 'select', key: 'side', label: 'Side', options: [
      { value: 'bottom', label: 'Bottom' }, { value: 'top', label: 'Top' },
    ]},
    { kind: 'select', key: 'interpolation', label: 'Style', options: [
      { value: 'smooth', label: 'Smooth' }, { value: 'peak', label: 'Peak' }, { value: 'step', label: 'Step' },
    ]},
    { kind: 'color', key: 'fillTop', label: 'Background' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    const layerCount = randInt(r, 2, 4);
    const stops = Array.from({ length: layerCount }, () => pick(r, palette.stops.slice(1)));
    return {
      layers: layerCount,
      amplitude: randInt(r, 40, 140),
      frequency: rand(r, 0.6, 2.4),
      phase: randInt(r, 0, 360),
      side: pick(r, ['bottom', 'top']),
      interpolation: pick(r, ['smooth', 'peak']),
      fillTop: palette.stops[0],
      fillStops: stops,
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const layers = p.layers;
    const amp = p.amplitude;
    // Round frequency to nearest integer when animating, so the wave at x=0
    // matches y at x=w and the horizontal-translation loop has no visible seam.
    const freq = ctx.animate ? Math.max(1, Math.round(p.frequency)) : p.frequency;
    const phase = (p.phase * Math.PI) / 180;
    const side = p.side === 'top' ? 'top' : 'bottom';
    const interp = p.interpolation || 'smooth';
    const segments = Math.max(20, Math.round(w / 40));
    const stops: string[] = p.fillStops || [];
    const animate = ctx.animate;
    const dur = (ctx.animSpeed || 16);

    const out: string[] = [`<rect width="${w}" height="${h}" fill="${p.fillTop}"/>`];
    for (let l = 0; l < layers; l++) {
      const layerAmp = amp * (1 - l * 0.15);
      const baseY = side === 'bottom'
        ? h - (h * 0.25) - l * (h * 0.12)
        : h * 0.25 + l * (h * 0.12);
      const phaseOffset = phase + l * 0.6;
      const fill = stops[l % stops.length] || '#7e22ce';

      const pts: [number, number][] = [];
      for (let i = 0; i <= segments; i++) {
        const x = (i / segments) * w;
        const angle = (i / segments) * Math.PI * 2 * freq + phaseOffset;
        let y = baseY + Math.sin(angle) * layerAmp;
        if (interp === 'peak') y = baseY + Math.abs(Math.sin(angle)) * layerAmp;
        if (interp === 'step') y = baseY + (Math.sin(angle) > 0 ? layerAmp : -layerAmp) * 0.6;
        pts.push([x, y]);
      }

      let d = `M 0 ${side === 'bottom' ? h : 0}`;
      d += ` L ${pts[0][0]} ${pts[0][1].toFixed(2)}`;
      if (interp === 'smooth') {
        for (let i = 1; i < pts.length; i++) {
          const prev = pts[i - 1];
          const curr = pts[i];
          const cx = (prev[0] + curr[0]) / 2;
          d += ` Q ${prev[0]} ${prev[1].toFixed(2)} ${cx.toFixed(2)} ${((prev[1] + curr[1]) / 2).toFixed(2)}`;
        }
        d += ` T ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1].toFixed(2)}`;
      } else {
        for (let i = 1; i < pts.length; i++) {
          d += ` L ${pts[i][0]} ${pts[i][1].toFixed(2)}`;
        }
      }
      d += ` L ${w} ${side === 'bottom' ? h : 0} Z`;
      if (animate) {
        const layerDur = (dur * (1 + l * 0.2)).toFixed(1);
        out.push(`<g><path d="${d}" fill="${fill}" opacity="${(0.7 + l * 0.1).toFixed(2)}"><animateTransform attributeName="transform" type="translate" values="0 0;${(-w).toFixed(0)} 0;0 0" dur="${layerDur}s" repeatCount="indefinite"/></path><path d="${d}" fill="${fill}" opacity="${(0.7 + l * 0.1).toFixed(2)}" transform="translate(${w} 0)"><animateTransform attributeName="transform" type="translate" values="${w} 0;0 0;${w} 0" dur="${layerDur}s" repeatCount="indefinite"/></path></g>`);
      } else {
        out.push(`<path d="${d}" fill="${fill}" opacity="${(0.7 + l * 0.1).toFixed(2)}"/>`);
      }
    }
    return out.join('\n');
  },
};
