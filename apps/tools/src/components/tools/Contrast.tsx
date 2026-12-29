import { useState } from 'react';

function hexToRgb(h: string) {
  const m = h.trim().replace('#', '');
  if (!/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(m)) return null;
  const f = m.length === 3 ? m.split('').map((c) => c + c).join('') : m;
  return { r: parseInt(f.slice(0, 2), 16), g: parseInt(f.slice(2, 4), 16), b: parseInt(f.slice(4, 6), 16) };
}
function rel(c: number) { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }
function luminance(r: number, g: number, b: number) { return 0.2126 * rel(r) + 0.7152 * rel(g) + 0.0722 * rel(b); }
function ratio(c1: string, c2: string) {
  const a = hexToRgb(c1), b = hexToRgb(c2);
  if (!a || !b) return null;
  const L1 = luminance(a.r, a.g, a.b), L2 = luminance(b.r, b.g, b.b);
  const hi = Math.max(L1, L2), lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

export default function Contrast() {
  const [fg, setFg] = useState('#5df2a6');
  const [bg, setBg] = useState('#0a0f0d');
  const r = ratio(fg, bg);
  const round = r ? Math.round(r * 100) / 100 : 0;
  const checks = r
    ? [
        ['Normal text — AA', r >= 4.5],
        ['Normal text — AAA', r >= 7],
        ['Large text — AA', r >= 3],
        ['Large text — AAA', r >= 4.5],
        ['UI components — AA', r >= 3],
      ]
    : [];

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">foreground</span>
        <input type="color" className="kami-input" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} aria-label="Foreground color" />
        <input type="text" className="kami-input" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: '7rem' }} />
        <span className="kami-label">background</span>
        <input type="color" className="kami-input" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} aria-label="Background color" />
        <input type="text" className="kami-input" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: '7rem' }} />
      </div>
      <div className="kami-section" style={{ background: bg, color: fg, padding: '1rem', borderRadius: '6px', border: '1px solid var(--kami-border)' }}>
        <div style={{ fontSize: '1.4rem', fontWeight: 600 }}>The quick brown fox</div>
        <div>Smaller body text · 16px · lorem ipsum dolor sit amet</div>
      </div>
      <div className="kami-stats">
        <div className="kami-stat"><b>{round || '—'}:1</b><span>contrast ratio</span></div>
        {checks.map(([label, pass]) => (
          <div className="kami-stat" key={String(label)}><b style={{ color: pass ? 'var(--kami-ok)' : 'var(--kami-danger)' }}>{pass ? 'PASS' : 'FAIL'}</b><span>{label as string}</span></div>
        ))}
      </div>
    </>
  );
}
