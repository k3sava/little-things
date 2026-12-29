import { useState } from 'react';

const PRESETS: { label: string; cron: string; human: string }[] = [
  { label: 'Every minute', cron: '* * * * *', human: 'Every minute, every day' },
  { label: 'Every 5 minutes', cron: '*/5 * * * *', human: 'Every 5 minutes' },
  { label: 'Hourly', cron: '0 * * * *', human: 'At minute 0 of every hour' },
  { label: 'Daily 9am', cron: '0 9 * * *', human: 'Every day at 09:00' },
  { label: 'Weekdays 9am', cron: '0 9 * * 1-5', human: 'Mon-Fri at 09:00' },
  { label: 'Weekly Mon 8am', cron: '0 8 * * 1', human: 'Mondays at 08:00' },
  { label: 'Monthly 1st 6am', cron: '0 6 1 * *', human: '1st of each month at 06:00' },
];

function explain(cron: string): string {
  const parts = cron.trim().split(/\s+/);
  if (parts.length !== 5) return 'Cron expressions have 5 fields: minute hour day month weekday.';
  const [m, h, dom, mo, dow] = parts;
  const items: string[] = [];
  if (m === '*') items.push('every minute');
  else if (m.startsWith('*/')) items.push(`every ${m.slice(2)} minutes`);
  else items.push(`at minute ${m}`);
  if (h !== '*') items.push(`hour ${h}`);
  if (dom !== '*') items.push(`day-of-month ${dom}`);
  if (mo !== '*') items.push(`month ${mo}`);
  if (dow !== '*') items.push(`day-of-week ${dow}`);
  return items.join(', ');
}

export default function CronBuilder() {
  const [cron, setCron] = useState('0 9 * * 1-5');
  const [copied, setCopied] = useState(false);
  async function copy() { try { await navigator.clipboard.writeText(cron); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">presets</span>
        {PRESETS.map((p) => (
          <button key={p.label} className="kami-pill" aria-pressed={cron === p.cron} onClick={() => setCron(p.cron)}>{p.label}</button>
        ))}
      </div>
      <label className="kami-label kami-section" htmlFor="cb-in">cron expression</label>
      <input id="cb-in" className="kami-input" value={cron} onChange={(e) => setCron(e.target.value)} placeholder="* * * * *" style={{ fontFamily: 'var(--kami-font-mono)', fontSize: '1.1rem' }} spellCheck={false} />
      <div className="kami-out kami-section">{explain(cron)}</div>
      <p className="kami-note kami-section">Fields: minute (0-59) · hour (0-23) · day-of-month (1-31) · month (1-12) · day-of-week (0-6, Sun=0). Use <code>*</code> for any, <code>*/n</code> for steps, <code>a-b</code> for ranges, <code>a,b</code> for lists.</p>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy cron'}</button>
    </>
  );
}
