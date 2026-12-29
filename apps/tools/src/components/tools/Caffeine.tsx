import { useEffect, useState } from 'react';

const HALF_LIFE_HOURS = 5; // average

function remainingAt(initial: number, elapsedH: number) { return initial * Math.pow(0.5, elapsedH / HALF_LIFE_HOURS); }
function fmtTime(d: Date) { return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); }

export default function Caffeine() {
  const [dose, setDose] = useState(95); // mg, ~ a cup of drip coffee
  const [hoursAgo, setHoursAgo] = useState(0);
  const [now, setNow] = useState<number>(0);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(id); }, []);

  const consumedAt = now - hoursAgo * 3_600_000;
  const elapsedH = now ? (now - consumedAt) / 3_600_000 : 0;
  const current = now ? remainingAt(dose, elapsedH) : dose;
  // Time until <20mg (commonly considered "negligible")
  const targetH = current > 20 ? (Math.log(20 / current) / Math.log(0.5)) * HALF_LIFE_HOURS : 0;
  const targetTime = now ? new Date(now + targetH * 3_600_000) : null;

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">dose (mg)</span>
        <input className="kami-input" type="number" min={0} max={1000} value={dose} onChange={(e) => setDose(Math.max(0, Number(e.target.value) || 0))} style={{ width: '6rem' }} />
        <span className="kami-label">had it</span>
        <input className="kami-input" type="number" min={0} max={48} step={0.5} value={hoursAgo} onChange={(e) => setHoursAgo(Math.max(0, Number(e.target.value) || 0))} style={{ width: '6rem' }} />
        <span className="kami-muted">hours ago</span>
      </div>
      <div className="kami-stats">
        <div className="kami-stat"><b>{Math.round(current)} mg</b><span>still in your system</span></div>
        <div className="kami-stat"><b>{Math.round((current / dose) * 100)}%</b><span>of initial dose</span></div>
        <div className="kami-stat"><b>{targetH ? `${Math.round(targetH * 10) / 10}h` : '—'}</b><span>until under 20mg</span></div>
        <div className="kami-stat"><b>{targetTime ? fmtTime(targetTime) : '—'}</b><span>negligible by</span></div>
      </div>
      <p className="kami-note kami-section">Average caffeine half-life is roughly five hours. People with a slow CYP1A2 variant — about half of us — can take 8-10. Pregnancy slows it further.</p>
    </>
  );
}
