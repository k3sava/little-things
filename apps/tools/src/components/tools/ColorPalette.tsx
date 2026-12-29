import { useState } from 'react';

function hexToHsl(hex: string) {
  const m = hex.replace('#', '');
  const r = parseInt(m.slice(0, 2), 16) / 255, g = parseInt(m.slice(2, 4), 16) / 255, b = parseInt(m.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); switch (mx) { case r: h = (g - b) / d + (g < b ? 6 : 0); break; case g: h = (b - r) / d + 2; break; default: h = (r - g) / d + 4; } h *= 60; }
  return { h, s: s * 100, l: l * 100 };
}
function hslToHex(h: number, s: number, l: number) {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return '#' + to(r) + to(g) + to(b);
}

type Harmony = 'analogous' | 'complementary' | 'triadic' | 'tetradic' | 'split-complementary' | 'monochromatic';
function palette(seed: string, kind: Harmony): string[] {
  const { h, s, l } = hexToHsl(seed);
  const wrap = (x: number) => ((x % 360) + 360) % 360;
  if (kind === 'analogous') return [-30, -15, 0, 15, 30].map((d) => hslToHex(wrap(h + d), s, l));
  if (kind === 'complementary') return [0, 180].flatMap((d) => [hslToHex(wrap(h + d), s, l), hslToHex(wrap(h + d), s, Math.min(95, l + 18))]);
  if (kind === 'triadic') return [0, 120, 240].map((d) => hslToHex(wrap(h + d), s, l));
  if (kind === 'tetradic') return [0, 90, 180, 270].map((d) => hslToHex(wrap(h + d), s, l));
  if (kind === 'split-complementary') return [0, 150, 210].map((d) => hslToHex(wrap(h + d), s, l));
  return [20, 40, 60, 75, 90].map((nl) => hslToHex(h, s, nl));
}

export default function ColorPalette() {
  const [seed, setSeed] = useState('#5df2a6');
  const [kind, setKind] = useState<Harmony>('analogous');
  const [copied, setCopied] = useState('');
  const cols = palette(seed, kind);
  const cssVars = ':root {\n' + cols.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n') + '\n}';

  async function copy(text: string, label: string) { try { await navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">seed</span>
        <input type="color" className="kami-input" value={seed} onChange={(e) => setSeed(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} aria-label="Seed color" />
        <input className="kami-input" value={seed} onChange={(e) => setSeed(e.target.value)} style={{ width: '8rem' }} />
      </div>
      <div className="kami-row kami-section">
        <span className="kami-label">harmony</span>
        {(['analogous', 'complementary', 'split-complementary', 'triadic', 'tetradic', 'monochromatic'] as const).map((k) => (
          <button key={k} className="kami-pill" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>
        ))}
      </div>
      <div className="kami-section" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 5.5rem), 1fr))', gap: '.5rem' }}>
        {cols.map((c) => (
          <button key={c} onClick={() => copy(c, c)} style={{ background: c, border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius)', padding: '3rem .6rem .6rem', textAlign: 'left', cursor: 'pointer', color: '#fff', mixBlendMode: 'normal' }}>
            <span style={{ background: 'rgba(0,0,0,.4)', padding: '.1rem .35rem', borderRadius: '4px', fontFamily: 'var(--kami-font-mono)', fontSize: '.78rem' }}>{copied === c ? 'copied' : c}</span>
          </button>
        ))}
      </div>
      <label className="kami-label kami-section">CSS variables</label>
      <div className="kami-out">{cssVars}</div>
      <button className="kami-btn is-primary kami-section" onClick={() => copy(cssVars, 'css')}>{copied === 'css' ? 'Copied' : 'Copy CSS variables'}</button>
    </>
  );
}
