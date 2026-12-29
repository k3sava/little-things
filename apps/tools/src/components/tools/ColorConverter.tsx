import { useState } from 'react';

function clamp(n: number, lo = 0, hi = 255) { return Math.max(lo, Math.min(hi, n)); }
function hexToRgb(h: string): { r: number; g: number; b: number } | null {
  const m = h.trim().replace('#', '');
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(m)) return null;
  const full = m.length === 3 ? m.split('').map((c) => c + c).join('') : m;
  return { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) };
}
function rgbToHex(r: number, g: number, b: number) { return '#' + [r, g, b].map((n) => clamp(n).toString(16).padStart(2, '0')).join(''); }
function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    switch (mx) { case r: h = (g - b) / d + (g < b ? 6 : 0); break; case g: h = (b - r) / d + 2; break; default: h = (r - g) / d + 4; }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default function ColorConverter() {
  const [hex, setHex] = useState('#5df2a6');
  const [copiedKey, setCopiedKey] = useState<string>('');
  const rgb = hexToRgb(hex);
  const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;

  async function copy(key: string, val: string) {
    try { await navigator.clipboard.writeText(val); setCopiedKey(key); setTimeout(() => setCopiedKey(''), 1200); } catch { /* noop */ }
  }

  const rows = rgb && hsl ? [
    { key: 'hex', label: 'Hex', value: rgbToHex(rgb.r, rgb.g, rgb.b) },
    { key: 'rgb', label: 'RGB', value: `${rgb.r}, ${rgb.g}, ${rgb.b}` },
    { key: 'hsl', label: 'HSL', value: `${hsl.h}°, ${hsl.s}%, ${hsl.l}%` },
    { key: 'cssrgb', label: 'CSS rgb()', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { key: 'csshsl', label: 'CSS hsl()', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
  ] : [];

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">color</span>
        <input className="kami-input" type="color" value={hex} onChange={(e) => setHex(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem', flexShrink: 0 }} aria-label="Color picker" />
        <input className="kami-input" type="text" value={hex} onChange={(e) => setHex(e.target.value)} style={{ width: '12rem', flexShrink: 0 }} placeholder="#RRGGBB" />
      </div>
      {rgb && hsl ? (
        <div className="kami-color-rows kami-section">
          <div className="kami-color-swatch" style={{ background: hex }} aria-hidden="true" />
          <div className="kami-color-list">
            {rows.map((r) => (
              <div className="kami-color-row" key={r.key}>
                <span className="kami-color-label">{r.label}</span>
                <span className="kami-color-value">{r.value}</span>
                <button className="kami-btn" onClick={() => copy(r.key, r.value)}>{copiedKey === r.key ? 'Copied' : 'Copy'}</button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="kami-error kami-section">Not a valid #RRGGBB or #RGB color.</p>
      )}
    </>
  );
}
