import { useState } from 'react';

type Stop = { pct: number; transform: string; opacity: number };

const PRESETS: Record<string, Stop[]> = {
  'fade in': [{ pct: 0, transform: 'translateY(8px)', opacity: 0 }, { pct: 100, transform: 'translateY(0)', opacity: 1 }],
  'slide up': [{ pct: 0, transform: 'translateY(24px)', opacity: 0 }, { pct: 100, transform: 'translateY(0)', opacity: 1 }],
  'bounce': [{ pct: 0, transform: 'translateY(0)', opacity: 1 }, { pct: 30, transform: 'translateY(-22px)', opacity: 1 }, { pct: 60, transform: 'translateY(0)', opacity: 1 }, { pct: 100, transform: 'translateY(-10px)', opacity: 1 }],
  'pulse': [{ pct: 0, transform: 'scale(1)', opacity: 1 }, { pct: 50, transform: 'scale(1.12)', opacity: 1 }, { pct: 100, transform: 'scale(1)', opacity: 1 }],
  'spin': [{ pct: 0, transform: 'rotate(0deg)', opacity: 1 }, { pct: 100, transform: 'rotate(360deg)', opacity: 1 }],
};

export default function KeyframeAnimator() {
  const [stops, setStops] = useState<Stop[]>(PRESETS['fade in']);
  const [name, setName] = useState('kami-anim');
  const [duration, setDuration] = useState(800);
  const [easing, setEasing] = useState('cubic-bezier(.2,0,0,1)');
  const [iter, setIter] = useState('1');
  const [running, setRunning] = useState(0);
  const [copied, setCopied] = useState(false);

  function up(i: number, k: keyof Stop, v: any) { setStops((s) => s.map((x, j) => j === i ? { ...x, [k]: k === 'pct' || k === 'opacity' ? Number(v) : v } : x)); }
  function add() { setStops([...stops, { pct: 100, transform: 'translateY(0)', opacity: 1 }].sort((a, b) => a.pct - b.pct)); }
  function rm(i: number) { setStops(stops.filter((_, j) => j !== i)); }

  const keyframes = `@keyframes ${name} {\n` + [...stops].sort((a, b) => a.pct - b.pct).map((s) => `  ${s.pct}% { transform: ${s.transform}; opacity: ${s.opacity}; }`).join('\n') + `\n}\n\n.${name} {\n  animation: ${name} ${duration}ms ${easing} ${iter};\n}`;
  async function copy() { try { await navigator.clipboard.writeText(keyframes); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">preset</span>
        {Object.keys(PRESETS).map((k) => <button key={k} className="kami-pill" onClick={() => setStops(PRESETS[k])}>{k}</button>)}
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '5rem' }}>name</span>
        <input className="kami-input" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '12rem' }} />
        <span className="kami-label">duration</span>
        <input className="kami-input" type="number" min={50} max={5000} step={50} value={duration} onChange={(e) => setDuration(Number(e.target.value) || 800)} style={{ width: '7rem' }} />
        <span className="kami-muted">ms</span>
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '5rem' }}>easing</span>
        <input className="kami-input" value={easing} onChange={(e) => setEasing(e.target.value)} style={{ flex: 1 }} />
        <span className="kami-label">iter</span>
        <input className="kami-input" value={iter} onChange={(e) => setIter(e.target.value)} style={{ width: '6rem' }} />
      </div>
      <div className="kami-section">
        {stops.map((s, i) => (
          <div className="kami-row" key={i} style={{ marginTop: '.4rem' }}>
            <span className="kami-label" style={{ width: '3rem' }}>{s.pct}%</span>
            <input className="kami-input" value={s.transform} onChange={(e) => up(i, 'transform', e.target.value)} style={{ flex: 1 }} placeholder="transform: ..." />
            <input className="kami-input" type="number" min={0} max={1} step={0.05} value={s.opacity} onChange={(e) => up(i, 'opacity', e.target.value)} style={{ width: '5rem' }} />
            <input type="range" min={0} max={100} value={s.pct} onChange={(e) => up(i, 'pct', e.target.value)} style={{ width: '7rem' }} />
            <button className="kami-btn is-small" onClick={() => rm(i)} disabled={stops.length <= 2}>&times;</button>
          </div>
        ))}
        <button className="kami-btn kami-section" onClick={add}>+ Add keyframe</button>
      </div>
      <div className="kami-section" style={{ padding: '2rem', background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)', display: 'grid', placeItems: 'center', minHeight: '160px' }}>
        <div key={running} style={{ width: '60px', height: '60px', background: 'var(--kami-accent)', borderRadius: '12px', animation: `${name} ${duration}ms ${easing} ${iter}` }}>
          <style>{`@keyframes ${name} { ${[...stops].sort((a, b) => a.pct - b.pct).map((s) => `${s.pct}% { transform: ${s.transform}; opacity: ${s.opacity}; }`).join(' ')} }`}</style>
        </div>
      </div>
      <button className="kami-btn is-small kami-section" onClick={() => setRunning(running + 1)}>Replay</button>
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{keyframes}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
