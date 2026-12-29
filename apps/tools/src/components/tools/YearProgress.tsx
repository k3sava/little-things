import { useEffect, useState } from 'react';

function snapshot() {
  const now = new Date();
  const y = now.getFullYear();
  const start = new Date(y, 0, 1).getTime();
  const end = new Date(y + 1, 0, 1).getTime();
  const pct = (now.getTime() - start) / (end - start);
  return { year: y, pct, days: Math.round(pct * 365) };
}

export default function YearProgress() {
  const [s, setS] = useState<{ year: number; pct: number; days: number } | null>(null);
  useEffect(() => {
    setS(snapshot());
    const id = setInterval(() => setS(snapshot()), 60_000);
    return () => clearInterval(id);
  }, []);
  if (!s) return <div className="kami-out">measuring the year…</div>;
  const pct = Math.round(s.pct * 1000) / 10;
  return (
    <>
      <div className="kami-stats">
        <div className="kami-stat"><b>{pct}%</b><span>{s.year} elapsed</span></div>
        <div className="kami-stat"><b>{s.days}</b><span>days in</span></div>
        <div className="kami-stat"><b>{365 - s.days}</b><span>days remain</span></div>
      </div>
      <div className="kami-bar kami-section"><div className="kami-bar-fill" style={{ width: `${pct}%` }} /></div>
      <p className="kami-note kami-section">Real years pass at the same speed regardless of how you spend them. Worth keeping in view.</p>
    </>
  );
}
