import { useState } from 'react';

export default function BoxShadow() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(12);
  const [blur, setBlur] = useState(28);
  const [spread, setSpread] = useState(0);
  const [color, setColor] = useState('#000000');
  const [opacity, setOpacity] = useState(35);
  const [inset, setInset] = useState(false);
  const [copied, setCopied] = useState(false);

  const rgba = (() => {
    const m = color.replace('#', '');
    const r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${(opacity / 100).toFixed(2)})`;
  })();
  const css = `box-shadow: ${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${rgba};`;

  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const sliders: [string, number, number, number, number, (v: number) => void][] = [
    ['offset x', x, -50, 50, 1, setX],
    ['offset y', y, -50, 50, 1, setY],
    ['blur', blur, 0, 100, 1, setBlur],
    ['spread', spread, -50, 50, 1, setSpread],
    ['opacity', opacity, 0, 100, 1, setOpacity],
  ];

  return (
    <>
      {sliders.map(([label, val, min, max, step, set]) => (
        <div className="kami-row" key={label}>
          <span className="kami-label" style={{ width: '5rem' }}>{label}</span>
          <input type="range" min={min} max={max} step={step} value={val} onChange={(e) => set(Number(e.target.value))} style={{ flex: 1 }} />
          <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{val}</span>
        </div>
      ))}
      <div className="kami-row">
        <span className="kami-label" style={{ width: '5rem' }}>color</span>
        <input type="color" className="kami-input" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} aria-label="Shadow color" />
        <button className="kami-pill" aria-pressed={inset} onClick={() => setInset(!inset)}>inset</button>
      </div>
      <div className="kami-section" style={{ display: 'grid', placeItems: 'center', padding: '2.4rem', background: 'var(--kami-surface-2)', borderRadius: 'var(--kami-radius-lg)', border: '1px solid var(--kami-border)' }}>
        <div style={{ width: '160px', height: '120px', background: 'var(--kami-surface)', borderRadius: 'var(--kami-radius)', boxShadow: `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${rgba}` }} />
      </div>
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
