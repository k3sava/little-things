// Skin engine runtime. The FOUC-safe initial set is an inline script in
// BaseLayout (runs pre-paint); this module wires the interactive switcher.

export interface Skin { id: string; label: string; glyph: string; }

// All 8 skins (built progressively; only BUILT ones appear in the picker).
export const SKINS: Skin[] = [
  { id: 'phosphor',  label: 'phosphor',  glyph: '>' },
  { id: 'classic',   label: 'classic',   glyph: '○' }, // ○
  { id: 'brutalist', label: 'brutalist', glyph: '■' }, // ■
  { id: 'editorial', label: 'editorial', glyph: '¶' }, // ¶
  { id: 'zen',       label: 'zen',       glyph: '◯' }, // ◯
  { id: 'glass',     label: 'glass',     glyph: '◎' }, // ◎
  { id: 'material',  label: 'material',  glyph: '◆' }, // ◆
  { id: 'metro',     label: 'metro',     glyph: '▣' }, // ▣
];

// Skins with a finished stylesheet — expands as Phase 8 ships each one.
export const BUILT: string[] = ['phosphor', 'brutalist', 'editorial', 'classic', 'zen', 'glass', 'material', 'metro'];
export const DEFAULT_SKIN = 'phosphor';

const TKEY = 'kami.theme';
const MKEY = 'kami.mode';

function writeCookie(k: string, v: string) {
  const onProd = typeof location !== 'undefined' && location.hostname.endsWith('kamicrafts.com');
  const d = onProd ? '; domain=.kamicrafts.com' : '';
  try { document.cookie = `${k}=${v}; path=/${d}; max-age=31536000; SameSite=Lax`; } catch { /* noop */ }
}

export function currentSkin(): string {
  return document.documentElement.getAttribute('data-theme') || DEFAULT_SKIN;
}
export function currentMode(): string {
  return document.documentElement.getAttribute('data-mode') || 'dark';
}
function broadcastIframes(payload: Record<string, string>) {
  // Mirror theme/mode into every same-origin toy iframe so the embedded
  // toy chrome reskins instantly without a reload.
  if (typeof document === 'undefined') return;
  document.querySelectorAll<HTMLIFrameElement>('iframe.kami-toy-frame').forEach((f) => {
    try { f.contentWindow?.postMessage({ kami: 'set-theme', ...payload }, '*'); } catch { /* noop */ }
  });
}
export function setSkin(id: string) {
  document.documentElement.setAttribute('data-theme', id);
  try { localStorage.setItem(TKEY, id); } catch { /* noop */ }
  writeCookie(TKEY, id);
  broadcastIframes({ theme: id });
}
export function setMode(m: string) {
  document.documentElement.setAttribute('data-mode', m);
  try { localStorage.setItem(MKEY, m); } catch { /* noop */ }
  writeCookie(MKEY, m);
  broadcastIframes({ mode: m });
}
export function toggleMode() { setMode(currentMode() === 'light' ? 'dark' : 'light'); }
export function cycleSkin() {
  const i = BUILT.indexOf(currentSkin());
  setSkin(BUILT[(i + 1) % BUILT.length]);
}
export function glyphOf(id: string): string {
  return SKINS.find((s) => s.id === id)?.glyph || '>';
}
