import { useReducer, useEffect, useCallback, useRef } from 'react';
import type { Composition, Layer, GeneratorKey, ExportFormat, Palette } from '../types';
import { generatorById, GENERATOR_LIST } from '../generators';
import { PALETTES, paletteById } from './palettes';
import { rng, randSeed } from './rng';
import { encodeComposition, decodeComposition, readUrlComposition, writeUrlComposition, compositionByteSize } from './urlState';

const HISTORY_LIMIT = 50;
const FAVORITES_KEY = 'svgGenerator.favorites.v1';

export type Action =
  | { type: 'SET_LAYER_PARAM'; layerId: string; key: string; value: any }
  | { type: 'SET_LAYER_PARAMS'; layerId: string; params: Record<string, any> }
  | { type: 'TOGGLE_LOCK'; layerId: string; key: string }
  | { type: 'TOGGLE_LOCK_ALL'; layerId: string }
  | { type: 'SET_LAYER_BLEND'; layerId: string; blend: any }
  | { type: 'SET_LAYER_OPACITY'; layerId: string; opacity: number }
  | { type: 'TOGGLE_LAYER_VISIBLE'; layerId: string }
  | { type: 'ADD_LAYER'; generatorId: GeneratorKey }
  | { type: 'REMOVE_LAYER'; layerId: string }
  | { type: 'DUPLICATE_LAYER'; layerId: string }
  | { type: 'REORDER_LAYER'; layerId: string; delta: number }
  | { type: 'MOVE_LAYER_TO'; layerId: string; toIndex: number }
  | { type: 'SELECT_LAYER'; layerId: string }
  | { type: 'SET_PALETTE'; paletteId: string; scope?: 'all' | 'selected' }
  | { type: 'APPLY_PALETTE_OBJECT'; palette: Palette; scope?: 'all' | 'selected' }
  | { type: 'RANDOMIZE_LAYER'; layerId: string }
  | { type: 'RANDOMIZE_ALL' }
  | { type: 'SET_CANVAS'; canvas: Partial<Composition['canvas']> }
  | { type: 'REPLACE'; comp: Composition }
  | { type: 'RESET' };

function newLayerOf(generatorId: GeneratorKey): Layer {
  const gen = generatorById(generatorId);
  return {
    id: `l${Date.now()}${Math.floor(Math.random() * 999)}`,
    generatorId,
    params: gen.defaultParams(),
    locks: [],
    blend: 'normal',
    opacity: 1,
    visible: true,
  };
}

export function defaultComposition(): Composition {
  const palette = paletteById('vercel-dusk');
  const mesh = newLayerOf('mesh');
  mesh.params = generatorById('mesh').randomize(palette, 1234);
  const noise = newLayerOf('noise');
  noise.params = generatorById('noise').randomize(palette, 5678);
  noise.opacity = 0.5;
  noise.blend = 'overlay';
  return {
    canvas: { width: 1600, height: 900, aspect: '16:9', dark: false, bgMode: 'light', animate: false, animSpeed: 16 },
    palette,
    layers: [mesh, noise],
    selectedLayerId: mesh.id,
  };
}

function reducer(state: Composition, a: Action): Composition {
  switch (a.type) {
    case 'SET_LAYER_PARAM':
      return { ...state, layers: state.layers.map((l) =>
        l.id === a.layerId ? { ...l, params: { ...l.params, [a.key]: a.value } } : l) };
    case 'SET_LAYER_PARAMS':
      return { ...state, layers: state.layers.map((l) =>
        l.id === a.layerId ? { ...l, params: a.params } : l) };
    case 'TOGGLE_LOCK':
      return { ...state, layers: state.layers.map((l) => {
        if (l.id !== a.layerId) return l;
        const locks = l.locks.includes(a.key) ? l.locks.filter((k) => k !== a.key) : [...l.locks, a.key];
        return { ...l, locks };
      }) };
    case 'TOGGLE_LOCK_ALL':
      return { ...state, layers: state.layers.map((l) => {
        if (l.id !== a.layerId) return l;
        const gen = generatorById(l.generatorId);
        const keys = gen.controls.map((c) => c.key);
        const allLocked = keys.every((k) => l.locks.includes(k));
        return { ...l, locks: allLocked ? [] : keys };
      }) };
    case 'SET_LAYER_BLEND':
      return { ...state, layers: state.layers.map((l) => l.id === a.layerId ? { ...l, blend: a.blend } : l) };
    case 'SET_LAYER_OPACITY':
      return { ...state, layers: state.layers.map((l) => l.id === a.layerId ? { ...l, opacity: a.opacity } : l) };
    case 'TOGGLE_LAYER_VISIBLE':
      return { ...state, layers: state.layers.map((l) => l.id === a.layerId ? { ...l, visible: !l.visible } : l) };
    case 'ADD_LAYER': {
      const l = newLayerOf(a.generatorId);
      l.params = generatorById(a.generatorId).randomize(state.palette, randSeed());
      return { ...state, layers: [...state.layers, l], selectedLayerId: l.id };
    }
    case 'REMOVE_LAYER': {
      if (state.layers.length <= 1) return state;
      const layers = state.layers.filter((l) => l.id !== a.layerId);
      const sel = a.layerId === state.selectedLayerId ? layers[layers.length - 1].id : state.selectedLayerId;
      return { ...state, layers, selectedLayerId: sel };
    }
    case 'DUPLICATE_LAYER': {
      const src = state.layers.find((l) => l.id === a.layerId);
      if (!src) return state;
      const copy: Layer = { ...src, id: `l${Date.now()}${Math.floor(Math.random() * 999)}`, params: { ...src.params }, locks: [...src.locks] };
      const idx = state.layers.findIndex((l) => l.id === a.layerId);
      const layers = [...state.layers.slice(0, idx + 1), copy, ...state.layers.slice(idx + 1)];
      return { ...state, layers, selectedLayerId: copy.id };
    }
    case 'REORDER_LAYER': {
      const idx = state.layers.findIndex((l) => l.id === a.layerId);
      const j = idx + a.delta;
      if (idx < 0 || j < 0 || j >= state.layers.length) return state;
      const layers = state.layers.slice();
      [layers[idx], layers[j]] = [layers[j], layers[idx]];
      return { ...state, layers };
    }
    case 'MOVE_LAYER_TO': {
      const idx = state.layers.findIndex((l) => l.id === a.layerId);
      if (idx < 0) return state;
      const layers = state.layers.slice();
      const [moved] = layers.splice(idx, 1);
      const clamped = Math.max(0, Math.min(layers.length, a.toIndex));
      layers.splice(clamped, 0, moved);
      return { ...state, layers };
    }
    case 'SELECT_LAYER':
      return { ...state, selectedLayerId: a.layerId };
    case 'SET_PALETTE': {
      const palette = paletteById(a.paletteId);
      return applyPaletteToLayers(state, palette, a.scope === 'selected' ? state.selectedLayerId : undefined);
    }
    case 'APPLY_PALETTE_OBJECT':
      return applyPaletteToLayers(state, a.palette, a.scope === 'selected' ? state.selectedLayerId : undefined);
    case 'RANDOMIZE_LAYER':
      return { ...state, layers: state.layers.map((l) => {
        if (l.id !== a.layerId) return l;
        const gen = generatorById(l.generatorId);
        const fresh = gen.randomize(state.palette, randSeed());
        const params = { ...fresh };
        // honor locks
        for (const k of l.locks) params[k] = l.params[k];
        return { ...l, params };
      }) };
    case 'RANDOMIZE_ALL':
      return { ...state, layers: state.layers.map((l) => {
        const gen = generatorById(l.generatorId);
        const fresh = gen.randomize(state.palette, randSeed());
        const params = { ...fresh };
        for (const k of l.locks) params[k] = l.params[k];
        return { ...l, params };
      }) };
    case 'SET_CANVAS':
      return { ...state, canvas: { ...state.canvas, ...a.canvas } };
    case 'REPLACE':
      return a.comp;
    case 'RESET':
      return defaultComposition();
  }
  return state;
}

/** When onlyLayerId is set, recolor only that layer; otherwise recolor all. Always update the active palette either way. */
function applyPaletteToLayers(state: Composition, palette: Palette, onlyLayerId?: string): Composition {
  const structural = ['count', 'layers', 'steps', 'density', 'blobCount', 'complexity',
    'frequency', 'amplitude', 'scale', 'blur', 'height', 'jitter', 'roughness',
    'curvature', 'pattern', 'variant', 'primitive', 'side', 'flipH', 'direction',
    'octaves', 'phase', 'sizeMin', 'sizeMax', 'skew', 'smoothness', 'style',
    'cellSize', 'stroke', 'fillVariation', 'showFills', 'washCount', 'edgeRoughness',
    'bleed', 'grain', 'opacity', 'pressure', 'strokeCount', 'points'];
  const layers = state.layers.map((l) => {
    if (onlyLayerId && l.id !== onlyLayerId) return l;
    const gen = generatorById(l.generatorId);
    const seed = l.params.seed || 1;
    const fresh = gen.randomize(palette, seed);
    const params: Record<string, any> = { ...fresh };
    for (const k of structural) {
      if (l.params[k] !== undefined) params[k] = l.params[k];
    }
    return { ...l, params };
  });
  return { ...state, palette, layers };
}

export type StoreApi = ReturnType<typeof useStore>;

export function useStore() {
  const [state, dispatch] = useReducer(reducer, undefined as any, () => {
    const fromUrl = typeof window !== 'undefined' ? readUrlComposition() : null;
    return fromUrl || defaultComposition();
  });

  // History (ring buffer of states for undo/redo).
  const past = useRef<Composition[]>([]);
  const future = useRef<Composition[]>([]);
  const lastCommittedRef = useRef<Composition>(state);
  const commitTimer = useRef<number | null>(null);

  const commit = useCallback((s: Composition, immediate = false) => {
    const doCommit = () => {
      if (s === lastCommittedRef.current) return;
      past.current.push(lastCommittedRef.current);
      if (past.current.length > HISTORY_LIMIT) past.current.shift();
      future.current = [];
      lastCommittedRef.current = s;
    };
    if (commitTimer.current) window.clearTimeout(commitTimer.current);
    if (immediate) doCommit();
    else commitTimer.current = window.setTimeout(doCommit, 300);
  }, []);

  // Track state changes for history + URL.
  useEffect(() => {
    commit(state);
    if (typeof window !== 'undefined') {
      try { writeUrlComposition(state); } catch { /* noop */ }
    }
  }, [state, commit]);

  const undo = useCallback(() => {
    if (past.current.length === 0) return;
    const prev = past.current.pop()!;
    future.current.push(lastCommittedRef.current);
    lastCommittedRef.current = prev;
    dispatch({ type: 'REPLACE', comp: prev });
  }, []);

  const redo = useCallback(() => {
    if (future.current.length === 0) return;
    const next = future.current.pop()!;
    past.current.push(lastCommittedRef.current);
    lastCommittedRef.current = next;
    dispatch({ type: 'REPLACE', comp: next });
  }, []);

  // Favorites in localStorage.
  const [favorites, setFavorites] = useFavorites();
  const pinFavorite = useCallback(() => {
    setFavorites((favs) => {
      const enc = encodeComposition(state);
      if (favs.find((f) => f.c === enc)) return favs;
      const next = [{ id: `f${Date.now()}`, c: enc }, ...favs];
      return next.slice(0, 24);
    });
  }, [state, setFavorites]);
  const loadFavorite = useCallback((c: string) => {
    const comp = decodeComposition(c);
    if (comp) dispatch({ type: 'REPLACE', comp });
  }, []);
  const removeFavorite = useCallback((id: string) => {
    setFavorites((favs) => favs.filter((f) => f.id !== id));
  }, [setFavorites]);

  const urlSize = compositionByteSize(state);

  return {
    state, dispatch,
    undo, redo,
    favorites, pinFavorite, loadFavorite, removeFavorite,
    urlSize,
  };
}

function useFavorites(): [Array<{ id: string; c: string }>, (fn: (prev: Array<{ id: string; c: string }>) => Array<{ id: string; c: string }>) => void] {
  const [favs, setFavs] = useReducer((s: any, a: any) => typeof a === 'function' ? a(s) : a, [] as Array<{ id: string; c: string }>);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (raw) setFavs(JSON.parse(raw));
    } catch { /* noop */ }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs)); } catch { /* noop */ }
  }, [favs]);

  return [favs, setFavs as any];
}
