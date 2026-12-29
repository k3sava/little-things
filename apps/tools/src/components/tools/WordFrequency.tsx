import { useState } from 'react';

const STOP = new Set('a an and are as at be but by for from has have he her his i in is it its of on or she that the their they this to was we were will with you your'.split(' '));

export default function WordFrequency() {
  const [text, setText] = useState('');
  const [stopWords, setStopWords] = useState(true);
  const [minCount, setMinCount] = useState(2);
  const [copied, setCopied] = useState(false);

  const words = text.toLowerCase().match(/[a-z0-9']+/g) || [];
  const counts = new Map<string, number>();
  for (const w of words) { if (stopWords && STOP.has(w)) continue; counts.set(w, (counts.get(w) || 0) + 1); }
  const list = [...counts.entries()].filter(([, c]) => c >= minCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const top = list.slice(0, 30);
  const max = top[0]?.[1] || 1;

  async function copyCsv() {
    const csv = 'word,count\n' + list.map(([w, c]) => `${w},${c}`).join('\n');
    try { await navigator.clipboard.writeText(csv); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ }
  }

  return (
    <>
      <label className="kami-label" htmlFor="wf-in">your text</label>
      <textarea id="wf-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a draft, an article, anything — the most-used words show up below" />
      <div className="kami-row kami-section">
        <button className="kami-pill" aria-pressed={stopWords} onClick={() => setStopWords(!stopWords)}>ignore stop words</button>
        <span className="kami-label">min count</span>
        <input className="kami-input" type="number" min={1} max={50} value={minCount} onChange={(e) => setMinCount(Math.max(1, Number(e.target.value) || 1))} style={{ width: '5rem' }} />
        <button className="kami-btn is-small" onClick={copyCsv} disabled={list.length === 0}>{copied ? 'Copied' : 'Copy CSV'}</button>
        <span className="kami-muted">{list.length ? `${list.length} unique` : ''}</span>
      </div>
      <div className="kami-section">
        {top.length === 0 && <p className="kami-muted">No words above the threshold yet.</p>}
        {top.map(([w, c]) => (
          <div key={w} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', padding: '.2rem 0' }}>
            <span style={{ width: '8rem', color: 'var(--kami-ink)' }}>{w}</span>
            <div className="kami-bar" style={{ flex: 1 }}>
              <div className="kami-bar-fill" style={{ width: `${(c / max) * 100}%` }} />
            </div>
            <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{c}</span>
          </div>
        ))}
      </div>
    </>
  );
}
