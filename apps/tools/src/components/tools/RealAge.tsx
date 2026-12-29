import { useEffect, useState } from 'react';

export default function RealAge() {
  const [birthday, setBirthday] = useState('2000-01-01');
  const [now, setNow] = useState<number>(0);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  const start = new Date(birthday).getTime();
  const elapsed = Math.max(0, (now || start) - start);
  const sec = Math.floor(elapsed / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);
  const wk = Math.floor(day / 7);
  const yr = Math.floor(day / 365.25);
  // ~70 bpm average
  const heartbeats = Math.round(min * 70);
  const breaths = Math.round(min * 14);

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">birthday</span>
        <input className="kami-input" type="date" value={birthday} onChange={(e) => setBirthday(e.target.value)} style={{ width: '14rem' }} />
      </div>
      <div className="kami-stats">
        <div className="kami-stat"><b>{yr.toLocaleString()}</b><span>years</span></div>
        <div className="kami-stat"><b>{wk.toLocaleString()}</b><span>weeks</span></div>
        <div className="kami-stat"><b>{day.toLocaleString()}</b><span>days</span></div>
        <div className="kami-stat"><b>{hr.toLocaleString()}</b><span>hours</span></div>
        <div className="kami-stat"><b>{min.toLocaleString()}</b><span>minutes</span></div>
        <div className="kami-stat"><b>{sec.toLocaleString()}</b><span>seconds</span></div>
        <div className="kami-stat"><b>{heartbeats.toLocaleString()}</b><span>heartbeats (avg)</span></div>
        <div className="kami-stat"><b>{breaths.toLocaleString()}</b><span>breaths (avg)</span></div>
      </div>
    </>
  );
}
