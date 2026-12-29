import type { Generator } from '../types';
import { rng, rand, randInt, pick } from '../state/rng';

export const dividerGenerator: Generator = {
  id: 'divider',
  name: 'Shape divider',
  icon: 'M3 18 q4.5 -8 9 0 t9 0 L21 21 L3 21 Z',
  defaultParams: () => ({
    variant: 'wave',
    height: 120,
    side: 'bottom',
    flipH: false,
    bgTop: '#fef9c3',
    bgBottom: '#312e81',
    seed: 3,
  }),
  controls: [
    { kind: 'select', key: 'variant', label: 'Variant', options: [
      { value: 'wave', label: 'Wave' }, { value: 'curve', label: 'Curve' },
      { value: 'tilt', label: 'Tilt' }, { value: 'zigzag', label: 'Zigzag' },
      { value: 'arrow', label: 'Arrow' }, { value: 'mountains', label: 'Mountains' },
    ]},
    { kind: 'slider', key: 'height', label: 'Height', min: 20, max: 300, step: 1, suffix: 'px' },
    { kind: 'select', key: 'side', label: 'Side', options: [
      { value: 'bottom', label: 'Bottom' }, { value: 'top', label: 'Top' },
    ]},
    { kind: 'toggle', key: 'flipH', label: 'Flip horizontal' },
    { kind: 'color', key: 'bgTop', label: 'Top color' },
    { kind: 'color', key: 'bgBottom', label: 'Bottom color' },
  ],
  randomize: (palette, seed) => {
    const r = rng(seed);
    return {
      variant: pick(r, ['wave', 'curve', 'tilt', 'zigzag', 'mountains']),
      height: randInt(r, 60, 200),
      side: pick(r, ['bottom', 'top']),
      flipH: r() > 0.5,
      bgTop: palette.stops[0],
      bgBottom: pick(r, palette.stops.slice(2)),
      seed,
    };
  },
  render: (p, ctx) => {
    const { width: w, height: h } = ctx;
    const dh = Math.min(p.height, h * 0.85);
    const baseY = p.side === 'bottom' ? h - dh : dh;
    let d = '';
    switch (p.variant) {
      case 'wave':
        d = `M 0 ${baseY} C ${w * 0.25} ${baseY - dh * 0.6}, ${w * 0.5} ${baseY + dh * 0.6}, ${w} ${baseY}`;
        break;
      case 'curve':
        d = `M 0 ${baseY} Q ${w / 2} ${p.side === 'bottom' ? baseY - dh : baseY + dh}, ${w} ${baseY}`;
        break;
      case 'tilt':
        d = `M 0 ${baseY} L ${w} ${p.side === 'bottom' ? baseY - dh : baseY + dh}`;
        break;
      case 'zigzag': {
        const steps = 12;
        const pts: string[] = [`M 0 ${baseY}`];
        for (let i = 1; i <= steps; i++) {
          const x = (i / steps) * w;
          const y = baseY + (i % 2 === 0 ? -dh * 0.5 : dh * 0.5) * (p.side === 'bottom' ? -1 : 1);
          pts.push(`L ${x} ${y}`);
        }
        d = pts.join(' ');
        break;
      }
      case 'arrow':
        d = `M 0 ${baseY} L ${w / 2} ${p.side === 'bottom' ? baseY - dh : baseY + dh} L ${w} ${baseY}`;
        break;
      case 'mountains': {
        const r = rng(p.seed || 1);
        const peaks = 6;
        const pts: string[] = [`M 0 ${baseY}`];
        for (let i = 1; i <= peaks; i++) {
          const x = (i / peaks) * w - w / peaks / 2;
          const y = baseY + (-dh * (0.4 + r() * 0.6)) * (p.side === 'bottom' ? 1 : -1);
          pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
          const x2 = (i / peaks) * w;
          pts.push(`L ${x2.toFixed(1)} ${baseY}`);
        }
        d = pts.join(' ');
        break;
      }
    }

    // Close to form filled region
    const closing = p.side === 'bottom'
      ? ` L ${w} ${h} L 0 ${h} Z`
      : ` L ${w} 0 L 0 0 Z`;
    const transform = p.flipH ? ` transform="scale(-1 1) translate(-${w} 0)"` : '';
    const topFill = p.side === 'bottom' ? p.bgTop : p.bgBottom;
    const bottomFill = p.side === 'bottom' ? p.bgBottom : p.bgTop;

    return `
      <rect width="${w}" height="${h}" fill="${topFill}"/>
      <path d="${d}${closing}" fill="${bottomFill}"${transform}/>
    `;
  },
};
