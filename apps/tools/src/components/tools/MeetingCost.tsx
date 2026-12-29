import { useEffect, useRef, useState } from 'react';

function fmt$(n: number) { return n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }); }
function mmss(s: number) { const m = Math.floor(s / 60); const r = s % 60; return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`; }

export default function MeetingCost() {
  const [count, setCount] = useState(6);
  const [salary, setSalary] = useState(120000);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - elapsed * 1000;
    const id = setInterval(() => { if (startRef.current) setElapsed(Math.floor((Date.now() - startRef.current) / 1000)); }, 250);
    return () => clearInterval(id);
  }, [running]);

  // Working hours per year ~ 52w × 40h × 60min × 60s = 7,488,000 sec
  const rate = (salary * count) / 7_488_000; // dollars per second across the room
  const cost = rate * elapsed;

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">attendees</span>
        <input className="kami-input" type="number" min={1} max={500} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} style={{ width: '6rem' }} />
        <span className="kami-label">avg salary (USD/yr)</span>
        <input className="kami-input" type="number" min={0} step={1000} value={salary} onChange={(e) => setSalary(Math.max(0, Number(e.target.value) || 0))} style={{ width: '8rem' }} />
        <button className="kami-btn is-primary" onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : elapsed ? 'Resume' : 'Start meeting'}</button>
        <button className="kami-btn is-small" onClick={() => { setRunning(false); setElapsed(0); }}>Reset</button>
      </div>
      <div className="kami-stats">
        <div className="kami-stat"><b>{fmt$(cost)}</b><span>burned so far</span></div>
        <div className="kami-stat"><b>{mmss(elapsed)}</b><span>elapsed</span></div>
        <div className="kami-stat"><b>{fmt$(rate * 60)}</b><span>per minute</span></div>
        <div className="kami-stat"><b>{fmt$(rate * 3600)}</b><span>per hour</span></div>
      </div>
      <p className="kami-note kami-section">Loaded cost is roughly 1.3-1.5× base salary; the number above is base only. Multiply if you want a fully-loaded figure.</p>
    </>
  );
}
