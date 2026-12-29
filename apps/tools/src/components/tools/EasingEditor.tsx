import { useState } from 'react';

const PRESETS: { label: string; v: [number, number, number, number] }[] = [
  { label: 'ease', v: [0.25, 0.1, 0.25, 1] },
  { label: 'ease-in', v: [0.42, 0, 1, 1] },
  { label: 'ease-out', v: [0, 0, 0.58, 1] },
  { label: 'ease-in-out', v: [0.42, 0, 0.58, 1] },
  { label: 'iOS', v: [0.25, 0.1, 0.25, 1] },
  { label: 'Material', v: [0.4, 0, 0.2, 1] },
  { label: 'snappy', v: [0.2, 0.8, 0.2, 1] },
];

function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  // Naive sampling for the preview path
  const samples: [number, number][] = [];
  for (let t = 0; t <= 1.001; t += 0.02) {
    const x = 3 * (1 - t) * (1 - t) * t * p1x + 3 * (1 - t) * t * t * p2x + t * t * t;
    const y = 3 * (1 - t) * (1 - t) * t * p1y + 3 * (1 - t) * t * t * p2y + t * t * t;
    samples.push([x, y]);
  }
  return samples;
}

export default function EasingEditor() {
  const [a, setA] = useState(0.4);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0.2);
  const [d, setD] = useState(1);
  const [copied, setCopied] = useState(false);
  const css = `cubic-bezier(${a}, ${b}, ${c}, ${d})`;
  const samples = cubicBezier(a, b, c, d);
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">presets</span>
        {PRESETS.map((p) => (
          <button key={p.label} className="kami-pill" onClick={() => { setA(p.v[0]); setB(p.v[1]); setC(p.v[2]); setD(p.v[3]); }}>{p.label}</button>
        ))}
      </div>
      {([['p1x', a, setA], ['p1y', b, setB], ['p2x', c, setC], ['p2y', d, setD]] as const).map(([label, v, set]) => (
        <div className="kami-row" key={label as string}>
          <span className="kami-label" style={{ width: '4rem' }}>{label}</span>
          <input type="range" min={-1} max={2} step={0.01} value={v as number} onChange={(e) => (set as any)(Number(e.target.value))} style={{ flex: 1 }} />
          <span className="kami-muted" style={{ width: '3.5rem', textAlign: 'right' }}>{(v as number).toFixed(2)}</span>
        </div>
      ))}
      <div className="kami-section" style={{ padding: '1rem', background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)' }}>
        <svg viewBox="-0.2 -0.4 1.4 1.8" width="100%" height="220" preserveAspectRatio="xMidYMid meet">
          <rect x="0" y="0" width="1" height="1" fill="none" stroke="var(--kami-border)" strokeWidth="0.005" />
          <polyline points={samples.map(([x, y]) => `${x},${1 - y}`).join(' ')} fill="none" stroke="var(--kami-accent)" strokeWidth="0.02" />
          <circle cx={a} cy={1 - b} r="0.025" fill="var(--kami-accent)" />
          <circle cx={c} cy={1 - d} r="0.025" fill="var(--kami-accent)" />
          <line x1="0" y1="1" x2={a} y2={1 - b} stroke="var(--kami-ink-faint)" strokeWidth="0.005" strokeDasharray="0.02,0.02" />
          <line x1="1" y1="0" x2={c} y2={1 - d} stroke="var(--kami-ink-faint)" strokeWidth="0.005" strokeDasharray="0.02,0.02" />
        </svg>
      </div>
      <label className="kami-label kami-section">CSS timing-function</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy timing function'}</button>
    </>
  );
}
