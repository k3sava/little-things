import { useState } from 'react';

const COL_PRESETS = ['1fr', '1fr 1fr', '1fr 1fr 1fr', 'repeat(4, 1fr)', '200px 1fr', '1fr 1fr 2fr', 'repeat(auto-fit, minmax(140px, 1fr))'];

export default function Grid() {
  const [cols, setCols] = useState('repeat(3, 1fr)');
  const [rows, setRows] = useState('auto');
  const [gap, setGap] = useState(8);
  const [items, setItems] = useState(6);
  const [copied, setCopied] = useState(false);
  const css = `display: grid;\ngrid-template-columns: ${cols};\ngrid-template-rows: ${rows};\ngap: ${gap}px;`;
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>grid-template-columns</span>
        <input className="kami-input" value={cols} onChange={(e) => setCols(e.target.value)} style={{ flex: 1, fontFamily: 'var(--kami-font-mono)' }} />
      </div>
      <div className="kami-row">
        {COL_PRESETS.map((p) => (
          <button key={p} className="kami-pill" aria-pressed={cols === p} onClick={() => setCols(p)}>{p}</button>
        ))}
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>grid-template-rows</span>
        <input className="kami-input" value={rows} onChange={(e) => setRows(e.target.value)} style={{ flex: 1, fontFamily: 'var(--kami-font-mono)' }} />
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>gap</span>
        <input type="range" min={0} max={40} value={gap} onChange={(e) => setGap(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{gap}px</span>
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>items</span>
        <input type="range" min={1} max={20} value={items} onChange={(e) => setItems(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{items}</span>
      </div>
      <div className="kami-section" style={{ padding: '1rem', background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)', display: 'grid', gridTemplateColumns: cols, gridTemplateRows: rows, gap: `${gap}px` }}>
        {Array.from({ length: items }).map((_, i) => (
          <div key={i} style={{ minHeight: '60px', background: 'var(--kami-accent)', color: 'var(--kami-accent-ink)', display: 'grid', placeItems: 'center', borderRadius: '4px', fontFamily: 'var(--kami-font-mono)' }}>{i + 1}</div>
        ))}
      </div>
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
