import { useState } from 'react';

type Stop = { color: string; pos: number };
type Kind = 'linear' | 'radial' | 'conic';

export default function Gradient() {
  const [stops, setStops] = useState<Stop[]>([{ color: '#5df2a6', pos: 0 }, { color: '#5e5ce6', pos: 100 }]);
  const [angle, setAngle] = useState(135);
  const [kind, setKind] = useState<Kind>('linear');
  const [copied, setCopied] = useState(false);

  const stopsCss = stops.map((s) => `${s.color} ${s.pos}%`).join(', ');
  const css = kind === 'linear'
    ? `background: linear-gradient(${angle}deg, ${stopsCss});`
    : kind === 'radial'
    ? `background: radial-gradient(circle at center, ${stopsCss});`
    : `background: conic-gradient(from ${angle}deg, ${stopsCss});`;
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  function up(i: number, key: keyof Stop, val: any) { setStops((ss) => ss.map((s, j) => j === i ? { ...s, [key]: key === 'pos' ? Math.max(0, Math.min(100, Number(val) || 0)) : val } : s)); }
  function add() { setStops([...stops, { color: '#ffffff', pos: 50 }].sort((a, b) => a.pos - b.pos)); }
  function rm(i: number) { setStops(stops.filter((_, j) => j !== i)); }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">type</span>
        {(['linear', 'radial', 'conic'] as const).map((k) => (
          <button key={k} className="kami-pill" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>
        ))}
        {(kind === 'linear' || kind === 'conic') && (
          <>
            <span className="kami-label">angle</span>
            <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} style={{ flex: 1 }} />
            <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{angle}°</span>
          </>
        )}
      </div>
      <div className="kami-section">
        {stops.map((s, i) => (
          <div className="kami-row" key={i} style={{ marginTop: '.4rem' }}>
            <input type="color" className="kami-input" value={s.color} onChange={(e) => up(i, 'color', e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} aria-label="Stop color" />
            <input className="kami-input" value={s.color} onChange={(e) => up(i, 'color', e.target.value)} style={{ width: '8rem' }} />
            <input type="range" min={0} max={100} value={s.pos} onChange={(e) => up(i, 'pos', e.target.value)} style={{ flex: 1 }} />
            <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{s.pos}%</span>
            <button className="kami-btn is-small" onClick={() => rm(i)} disabled={stops.length <= 2}>&times;</button>
          </div>
        ))}
        <button className="kami-btn kami-section" onClick={add}>+ Add stop</button>
      </div>
      <div className="kami-section" style={{ height: '160px', borderRadius: 'var(--kami-radius-lg)', border: '1px solid var(--kami-border)', background: kind === 'linear' ? `linear-gradient(${angle}deg, ${stopsCss})` : kind === 'radial' ? `radial-gradient(circle at center, ${stopsCss})` : `conic-gradient(from ${angle}deg, ${stopsCss})` }} />
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
