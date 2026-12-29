import { useEffect, useState } from 'react';

function pad(n: number) { return String(n).padStart(2, '0'); }
function fmtISO(d: Date) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}Z`;
}

export default function Timestamp() {
  const [value, setValue] = useState('');
  // Start at 0 to avoid SSR/client hydration mismatch (Date.now() differs).
  // The real epoch lands on mount via setNow below.
  const [now, setNow] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const epoch = Math.floor(Date.now() / 1000);
    setNow(epoch);
    setValue(String(epoch));
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);
  if (!mounted) {
    // Skip first render — output starts on the client mount only.
    return <div className="kami-out">Loading…</div>;
  }

  let asDate = ''; let asEpoch = ''; let error = '';
  const trimmed = value.trim();
  if (trimmed) {
    if (/^-?\d{9,13}$/.test(trimmed)) {
      const n = Number(trimmed);
      const ms = trimmed.length <= 10 ? n * 1000 : n;
      const d = new Date(ms);
      if (!isNaN(+d)) { asDate = d.toUTCString(); asEpoch = String(Math.floor(ms / 1000)); }
      else error = 'Not a valid epoch';
    } else {
      const d = new Date(trimmed);
      if (!isNaN(+d)) { asDate = d.toUTCString(); asEpoch = String(Math.floor(+d / 1000)); }
      else error = 'Not a valid date string';
    }
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">live unix now</span>
        <code className="kami-kbd">{now}</code>
        <span className="kami-label">iso</span>
        <code className="kami-kbd">{fmtISO(new Date(now * 1000))}</code>
        <button className="kami-btn is-small" onClick={() => setValue(String(now))}>Use now</button>
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="ts-in">epoch (s or ms) or any date string</label>
          <textarea id="ts-in" className="kami-textarea" value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. 1717000000 or 2026-05-26T14:30:00Z" />
          {error ? <p className="kami-error">{error}</p> : <p className="kami-ok-msg">{trimmed ? 'parsed' : ''}</p>}
        </div>
        <div className="kami-io-col">
          <label className="kami-label">date (UTC)</label>
          <div className="kami-out">{asDate}</div>
          <label className="kami-label kami-section">epoch (s)</label>
          <div className="kami-out">{asEpoch}</div>
        </div>
      </div>
    </>
  );
}
