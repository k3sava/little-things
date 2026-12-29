import { useState } from 'react';

export default function BorderRadius() {
  const [linked, setLinked] = useState(true);
  const [v, setV] = useState({ tl: 20, tr: 20, br: 20, bl: 20 });
  const [copied, setCopied] = useState(false);

  function set(key: keyof typeof v, val: number) { setV(linked ? { tl: val, tr: val, br: val, bl: val } : { ...v, [key]: val }); }
  const css = v.tl === v.tr && v.tl === v.br && v.tl === v.bl
    ? `border-radius: ${v.tl}px;`
    : `border-radius: ${v.tl}px ${v.tr}px ${v.br}px ${v.bl}px;`;
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <button className="kami-pill" aria-pressed={linked} onClick={() => setLinked(!linked)}>linked corners</button>
      </div>
      {(['tl', 'tr', 'br', 'bl'] as const).map((k) => (
        <div className="kami-row" key={k}>
          <span className="kami-label" style={{ width: '4rem' }}>{k}</span>
          <input type="range" min={0} max={100} value={v[k]} onChange={(e) => set(k, Number(e.target.value))} style={{ flex: 1 }} />
          <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{v[k]}px</span>
        </div>
      ))}
      <div className="kami-section" style={{ display: 'grid', placeItems: 'center', padding: '2.4rem', background: 'var(--kami-surface-2)', borderRadius: 'var(--kami-radius-lg)', border: '1px solid var(--kami-border)' }}>
        <div style={{ width: '180px', height: '120px', background: 'var(--kami-accent)', borderRadius: `${v.tl}px ${v.tr}px ${v.br}px ${v.bl}px` }} />
      </div>
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
