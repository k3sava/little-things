import type { Composition, Layer } from '../types';
import { paletteById } from './palettes';

// Compact representation of a composition for URL encoding.
type Compact = {
  c: [number, number, number, string, string?, number?, number?]; // w, h, dark+bgMode, aspect, customBg, animate, animSpeed
  p: string;                                     // palette id
  s: string;                                     // selected layer id
  l: CompactLayer[];
};
type CompactLayer = {
  i: string;
  g: string;
  p: Record<string, any>;
  k?: string[];                                   // locks (omit if empty)
  b?: string;                                     // blend (omit if 'normal')
  o?: number;                                     // opacity (omit if 1)
  v?: number;                                     // visible (omit if true)
};

/** Round floats throughout an object to keep URLs short. */
function round(v: any): any {
  if (typeof v === 'number') {
    if (Number.isInteger(v)) return v;
    if (Math.abs(v) < 1) return Math.round(v * 10000) / 10000;
    if (Math.abs(v) < 100) return Math.round(v * 100) / 100;
    return Math.round(v);
  }
  if (Array.isArray(v)) return v.map(round);
  if (v && typeof v === 'object') {
    const out: Record<string, any> = {};
    for (const k of Object.keys(v)) out[k] = round(v[k]);
    return out;
  }
  return v;
}

function toCompact(comp: Composition): Compact {
  const layers: CompactLayer[] = comp.layers.map((l) => {
    const cl: CompactLayer = { i: l.id, g: l.generatorId, p: round(l.params) };
    if (l.locks.length > 0) cl.k = l.locks;
    if (l.blend !== 'normal') cl.b = l.blend;
    if (l.opacity < 1) cl.o = round(l.opacity);
    if (!l.visible) cl.v = 0;
    return cl;
  });
  return {
    c: [comp.canvas.width, comp.canvas.height,
        (comp.canvas.dark ? 1 : 0) * 10 + (comp.canvas.bgMode === 'dark' ? 1 : comp.canvas.bgMode === 'custom' ? 2 : 0),
        comp.canvas.aspect, comp.canvas.customBg,
        comp.canvas.animate ? 1 : 0,
        comp.canvas.animSpeed && comp.canvas.animSpeed !== 16 ? comp.canvas.animSpeed : undefined],
    p: comp.palette.id,
    s: comp.selectedLayerId,
    l: layers,
  };
}

function fromCompact(x: Compact): Composition {
  const bgModeFlag = x.c[2] % 10;
  return {
    canvas: {
      width: x.c[0], height: x.c[1],
      dark: Math.floor(x.c[2] / 10) === 1,
      bgMode: bgModeFlag === 1 ? 'dark' : bgModeFlag === 2 ? 'custom' : 'light',
      aspect: x.c[3] as any,
      customBg: x.c[4],
      animate: x.c[5] === 1,
      animSpeed: x.c[6] ?? 16,
    },
    palette: paletteById(x.p),
    selectedLayerId: x.s,
    layers: x.l.map<Layer>((l) => ({
      id: l.i, generatorId: l.g as any, params: l.p, locks: l.k || [],
      blend: (l.b as any) || 'normal',
      opacity: l.o ?? 1,
      visible: l.v !== 0,
    })),
  };
}

export function encodeComposition(comp: Composition): string {
  const compact = toCompact(comp);
  const json = JSON.stringify(compact);
  // base64url, URL-safe
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeComposition(s: string): Composition | null {
  try {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const json = decodeURIComponent(escape(atob(padded)));
    const compact = JSON.parse(json) as Compact;
    return fromCompact(compact);
  } catch {
    return null;
  }
}

export function readUrlComposition(): Composition | null {
  if (typeof window === 'undefined') return null;
  const p = new URLSearchParams(window.location.search);
  const c = p.get('c');
  if (!c) return null;
  return decodeComposition(c);
}

export function writeUrlComposition(comp: Composition) {
  if (typeof window === 'undefined') return;
  const enc = encodeComposition(comp);
  const url = new URL(window.location.href);
  url.searchParams.set('c', enc);
  window.history.replaceState({}, '', url.toString());
}

export function compositionByteSize(comp: Composition): number {
  return encodeComposition(comp).length;
}
