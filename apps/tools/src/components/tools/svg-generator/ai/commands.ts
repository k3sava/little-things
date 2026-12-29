import type { Composition, Layer, GeneratorKey, Palette } from '../types';
import type { Action } from '../state/store';
import { PALETTES, paletteById } from '../state/palettes';
import { GENERATOR_LIST, generatorById } from '../generators';
import { randSeed, rng } from '../state/rng';

export type CommandResult =
  | { kind: 'actions'; actions: Action[]; description: string }
  | { kind: 'error'; message: string };

/**
 * Local pattern parser. Maps plain-English phrases to dispatchable actions.
 * Fallback path: when no local match, return an empty result (UI can route to LLM later).
 *
 * Examples:
 *   "warmer"             → swap to a warm palette
 *   "darker"             → switch bg to dark mode
 *   "more grain"         → bump noise/grain in current layer
 *   "add noise"          → add a noise overlay layer
 *   "remove last"        → remove top layer
 *   "remove all noise"   → remove all noise layers
 *   "randomize"          → randomize all layers
 *   "more layers"        → duplicate selected layer twice
 *   "animate"            → toggle animation on
 *   "16:9", "square"     → change aspect
 *   "mocha", "vercel"    → switch to matching palette by partial name
 *   "add mesh"           → add mesh layer
 */
export function parseCommand(text: string, comp: Composition): CommandResult {
  const t = text.trim().toLowerCase();
  if (!t) return { kind: 'error', message: 'Type something.' };

  // ---------- palette swaps ----------
  const warmPalettes = ['kami-sienna', 'stripe-sunset', 'lovable-warmth', 'mocha-mousse', 'sunset-clay', 'cursor-deep', 'rose-quartz'];
  const coolPalettes = ['linear-aurora', 'arc-glass', 'ocean-deep', 'oklch-electric', 'mint-fog', 'cyber-grape', 'plum-velvet'];
  if (/(warm|warmer|sunset|cozy|amber)/.test(t)) {
    const id = warmPalettes[Math.floor(Math.random() * warmPalettes.length)];
    return { kind: 'actions', actions: [{ type: 'SET_PALETTE', paletteId: id }], description: `Switched to ${paletteById(id).name}` };
  }
  if (/(cool|cooler|ocean|cold|fresh|aqua|cyber)/.test(t)) {
    const id = coolPalettes[Math.floor(Math.random() * coolPalettes.length)];
    return { kind: 'actions', actions: [{ type: 'SET_PALETTE', paletteId: id }], description: `Switched to ${paletteById(id).name}` };
  }
  if (/(mono|black\s*and\s*white|grayscale|paper)/.test(t)) {
    return { kind: 'actions', actions: [{ type: 'SET_PALETTE', paletteId: 'mono-paper' }], description: 'Switched to Mono Paper' };
  }
  // Named palette by partial match
  const namedPalette = PALETTES.find((p) =>
    p.name.toLowerCase().split(/\W+/).some((w) => w && t.includes(w)) ||
    p.id.split('-').some((w) => w && t.includes(w))
  );
  if (namedPalette && /(palette|theme|colors?)/.test(t)) {
    return { kind: 'actions', actions: [{ type: 'SET_PALETTE', paletteId: namedPalette.id }], description: `Switched to ${namedPalette.name}` };
  }

  // ---------- bg mode ----------
  if (/(dark mode|go dark|dark bg|darker bg)/.test(t) || t === 'dark' || t === 'darker') {
    return { kind: 'actions', actions: [{ type: 'SET_CANVAS', canvas: { bgMode: 'dark' } }], description: 'Switched to dark preview' };
  }
  if (/(light mode|go light|light bg|lighter bg)/.test(t) || t === 'light' || t === 'lighter') {
    return { kind: 'actions', actions: [{ type: 'SET_CANVAS', canvas: { bgMode: 'light' } }], description: 'Switched to light preview' };
  }

  // ---------- aspect ----------
  const aspectMap: Record<string, { aspect: any; w: number; h: number }> = {
    '16:9': { aspect: '16:9', w: 1600, h: 900 },
    '3:1': { aspect: '3:1', w: 1800, h: 600 },
    '4:5': { aspect: '4:5', w: 1200, h: 1500 },
    '1:1': { aspect: '1:1', w: 1200, h: 1200 },
    '9:16': { aspect: '9:16', w: 900, h: 1600 },
    'square': { aspect: '1:1', w: 1200, h: 1200 },
    'portrait': { aspect: '4:5', w: 1200, h: 1500 },
    'wide': { aspect: '3:1', w: 1800, h: 600 },
    'banner': { aspect: '3:1', w: 1800, h: 600 },
    'story': { aspect: '9:16', w: 900, h: 1600 },
  };
  for (const k of Object.keys(aspectMap)) {
    if (t.includes(k)) {
      const a = aspectMap[k];
      return { kind: 'actions', actions: [{ type: 'SET_CANVAS', canvas: { aspect: a.aspect, width: a.w, height: a.h } }], description: `Switched to ${k}` };
    }
  }

  // ---------- animate ----------
  if (/(animate|motion|moving|loop|animation)/.test(t) && !/stop|disable|off|remove/.test(t)) {
    return { kind: 'actions', actions: [{ type: 'SET_CANVAS', canvas: { animate: true } }], description: 'Animation enabled' };
  }
  if (/(stop animat|disable animat|no motion|static|freeze|pause)/.test(t)) {
    return { kind: 'actions', actions: [{ type: 'SET_CANVAS', canvas: { animate: false } }], description: 'Animation paused' };
  }

  // ---------- randomize ----------
  if (/(randomi[sz]e|shuffle|surprise|reroll|new)/.test(t)) {
    return { kind: 'actions', actions: [{ type: 'RANDOMIZE_ALL' }], description: 'Randomized all layers' };
  }

  // ---------- reset ----------
  if (/^(reset|start over|clear|clean slate|from scratch)/.test(t)) {
    // Build a fresh default: replace composition entirely.
    // We import the defaultComposition lazily to avoid circular import.
    // Instead of doing that here, we just signal via REPLACE with a synthetic default
    // computed by the store's defaultComposition() in store.ts. We dispatch a custom
    // marker action; the store handles it inline.
    return {
      kind: 'actions',
      actions: [{ type: 'RESET' as any }],
      description: 'Reset to default composition',
    };
  }

  // ---------- add layer ----------
  const addMatch = t.match(/^(?:add|insert|new)\s+(?:a\s+|an\s+|some\s+)?(\w+)/);
  if (addMatch) {
    const target = addMatch[1];
    const gen = findGenerator(target);
    if (gen) {
      return { kind: 'actions', actions: [{ type: 'ADD_LAYER', generatorId: gen.id as GeneratorKey }], description: `Added ${gen.name} layer` };
    }
  }

  // ---------- remove layer ----------
  if (/^(remove|delete|kill|drop)\s+(last|top|the last|the top)/.test(t)) {
    const top = comp.layers[comp.layers.length - 1];
    if (top && comp.layers.length > 1) {
      return { kind: 'actions', actions: [{ type: 'REMOVE_LAYER', layerId: top.id }], description: `Removed ${generatorById(top.generatorId).name} layer` };
    }
    return { kind: 'error', message: 'Need at least one layer.' };
  }
  const removeAllMatch = t.match(/^(remove|delete|drop)\s+all\s+(\w+)/);
  if (removeAllMatch) {
    const target = removeAllMatch[2];
    const gen = findGenerator(target);
    if (gen) {
      const targets = comp.layers.filter((l) => l.generatorId === gen.id);
      if (targets.length === 0) return { kind: 'error', message: `No ${gen.name} layers to remove.` };
      const actions: Action[] = targets.map((l) => ({ type: 'REMOVE_LAYER', layerId: l.id }));
      return { kind: 'actions', actions, description: `Removed ${targets.length} ${gen.name} layer${targets.length > 1 ? 's' : ''}` };
    }
  }

  // ---------- duplicate ----------
  if (/(duplicate|copy|clone|more layers)/.test(t)) {
    return { kind: 'actions', actions: [{ type: 'DUPLICATE_LAYER', layerId: comp.selectedLayerId }], description: 'Duplicated layer' };
  }

  // ---------- grain controls (on selected layer) ----------
  const sel = comp.layers.find((l) => l.id === comp.selectedLayerId);
  if (sel && /(grain|noise|texture)/.test(t)) {
    if (/(more|increase|add|bump)/.test(t) && 'grain' in sel.params) {
      const next = Math.min(1, (sel.params.grain || 0) + 0.1);
      return { kind: 'actions', actions: [{ type: 'SET_LAYER_PARAM', layerId: sel.id, key: 'grain', value: next }], description: `Increased grain to ${next.toFixed(2)}` };
    }
    if (/(less|reduce|remove)/.test(t) && 'grain' in sel.params) {
      const next = Math.max(0, (sel.params.grain || 0) - 0.1);
      return { kind: 'actions', actions: [{ type: 'SET_LAYER_PARAM', layerId: sel.id, key: 'grain', value: next }], description: `Reduced grain to ${next.toFixed(2)}` };
    }
  }

  // ---------- blur ----------
  if (sel && /(blur)/.test(t) && 'blur' in sel.params) {
    if (/(more|increase|stronger)/.test(t)) {
      const next = Math.min(200, (sel.params.blur || 0) + 20);
      return { kind: 'actions', actions: [{ type: 'SET_LAYER_PARAM', layerId: sel.id, key: 'blur', value: next }], description: `Blur ↑ ${next}px` };
    }
    if (/(less|reduce|softer|weaker)/.test(t)) {
      const next = Math.max(0, (sel.params.blur || 0) - 20);
      return { kind: 'actions', actions: [{ type: 'SET_LAYER_PARAM', layerId: sel.id, key: 'blur', value: next }], description: `Blur ↓ ${next}px` };
    }
  }

  // ---------- nothing matched ----------
  return { kind: 'error', message: `Couldn't interpret "${text}". Try: "warmer", "add noise", "remove last", "randomize", "dark", "more blur", "square"…` };
}

function findGenerator(name: string) {
  const n = name.toLowerCase();
  const aliases: Record<string, string> = {
    grain: 'noise', texture: 'noise', overlay: 'noise',
    gradient: 'mesh', backdrop: 'mesh',
    line: 'wave', waves: 'wave',
    shape: 'blob', blobs: 'blob',
    paper: 'torn',
    polygon: 'lowpoly', triangle: 'lowpoly',
    grid: 'pattern', dots: 'pattern',
    scribble: 'squiggle', squiggles: 'squiggle',
    iso: 'isometric', cube: 'isometric',
    wash: 'watercolor', paint: 'watercolor',
    pen: 'freehand', sketch: 'freehand', hand: 'freehand', draw: 'freehand',
  };
  const key = aliases[n] || n;
  return GENERATOR_LIST.find((g) => g.id === key || g.name.toLowerCase().startsWith(key));
}

/**
 * Stub for future LLM dispatch. When wired, calls the API with the composition + command.
 * For now, always returns null so the local parser is authoritative.
 */
export async function llmCommand(_text: string, _comp: Composition): Promise<CommandResult | null> {
  return null;
}

export const EXAMPLE_PROMPTS = [
  'warmer', 'cooler', 'mono paper',
  'add noise', 'add a blob', 'add isometric',
  'remove last', 'remove all noise',
  'randomize', 'duplicate', 'reset',
  'dark', 'light', 'square', 'banner',
  'more grain', 'less blur',
  'animate', 'stop animating',
];
