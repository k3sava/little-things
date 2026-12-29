import { useState } from 'react';

export default function Glassmorphism() {
  const [blur, setBlur] = useState(16);
  const [saturation, setSaturation] = useState(160);
  const [opacity, setOpacity] = useState(28);
  const [radius, setRadius] = useState(16);
  const [borderOp, setBorderOp] = useState(20);
  const [copied, setCopied] = useState(false);

  const css = [
    `background: rgba(255, 255, 255, ${(opacity / 100).toFixed(2)});`,
    `backdrop-filter: blur(${blur}px) saturate(${saturation}%);`,
    `-webkit-backdrop-filter: blur(${blur}px) saturate(${saturation}%);`,
    `border: 1px solid rgba(255, 255, 255, ${(borderOp / 100).toFixed(2)});`,
    `border-radius: ${radius}px;`,
  ].join('\n');
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      {([['blur', blur, 0, 60, setBlur, 'px'], ['saturation', saturation, 100, 300, setSaturation, '%'], ['opacity', opacity, 0, 100, setOpacity, '%'], ['radius', radius, 0, 50, setRadius, 'px'], ['border opacity', borderOp, 0, 100, setBorderOp, '%']] as const).map(([label, val, mn, mx, set, unit]) => (
        <div className="kami-row" key={label as string}>
          <span className="kami-label" style={{ width: '7rem' }}>{label}</span>
          <input type="range" min={mn as number} max={mx as number} value={val as number} onChange={(e) => (set as any)(Number(e.target.value))} style={{ flex: 1 }} />
          <span className="kami-muted" style={{ width: '4rem', textAlign: 'right' }}>{val}{unit}</span>
        </div>
      ))}
      <div className="kami-section" style={{ padding: '2rem', borderRadius: 'var(--kami-radius-lg)', background: 'linear-gradient(135deg, #5e5ce6, #ff5ce6, #5cf2a6)', display: 'grid', placeItems: 'center' }}>
        <div style={{ padding: '2rem 3rem', color: '#fff', background: `rgba(255,255,255,${opacity / 100})`, backdropFilter: `blur(${blur}px) saturate(${saturation}%)`, WebkitBackdropFilter: `blur(${blur}px) saturate(${saturation}%)`, border: `1px solid rgba(255,255,255,${borderOp / 100})`, borderRadius: `${radius}px`, fontWeight: 500 }}>
          frosted glass preview
        </div>
      </div>
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
