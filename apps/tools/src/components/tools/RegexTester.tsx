import { useState } from 'react';

export default function RegexTester() {
  const [pattern, setPattern] = useState('\\b(\\w+)\\b');
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(false);
  const [text, setText] = useState('The quick brown fox jumps over 3 lazy dogs.');

  const flags = (flagG ? 'g' : '') + (flagI ? 'i' : '') + (flagM ? 'm' : '');
  let matches: { value: string; index: number; groups: string[] }[] = []; let error = '';
  try {
    const re = new RegExp(pattern, flags);
    if (flagG) {
      const all = [...text.matchAll(re)];
      matches = all.map((m) => ({ value: m[0], index: m.index || 0, groups: m.slice(1) }));
    } else {
      const m = text.match(re);
      if (m) matches = [{ value: m[0], index: m.index || 0, groups: m.slice(1) }];
    }
  } catch (e) { error = (e as Error).message; }

  // build highlighted text (simple: split into matched/unmatched chunks)
  const parts: { text: string; hit: boolean }[] = [];
  if (matches.length && !error) {
    let cursor = 0;
    for (const m of matches) {
      if (m.index > cursor) parts.push({ text: text.slice(cursor, m.index), hit: false });
      parts.push({ text: m.value, hit: true });
      cursor = m.index + m.value.length;
    }
    if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false });
  } else {
    parts.push({ text, hit: false });
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">/</span>
        <input className="kami-input" value={pattern} onChange={(e) => setPattern(e.target.value)} style={{ flex: 1, minWidth: '14rem', fontFamily: 'var(--kami-font-mono)' }} placeholder="regex pattern" spellCheck={false} />
        <span className="kami-label">/</span>
        <button className="kami-pill" aria-pressed={flagG} onClick={() => setFlagG(!flagG)}>g</button>
        <button className="kami-pill" aria-pressed={flagI} onClick={() => setFlagI(!flagI)}>i</button>
        <button className="kami-pill" aria-pressed={flagM} onClick={() => setFlagM(!flagM)}>m</button>
        <span className="kami-muted">{error ? '' : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}</span>
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="rt-in">test text</label>
          <textarea id="rt-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste text to search" />
          {error ? <p className="kami-error">Invalid pattern: {error}</p> : null}
        </div>
        <div className="kami-io-col">
          <label className="kami-label">matches (highlighted)</label>
          <div className="kami-out">
            {parts.map((p, i) => (
              p.hit ? <mark key={i} style={{ background: 'var(--kami-accent)', color: 'var(--kami-accent-ink)', padding: '0 .15rem', borderRadius: '3px' }}>{p.text}</mark> : <span key={i}>{p.text}</span>
            ))}
          </div>
          {matches.length > 0 && (
            <ol className="kami-note" style={{ paddingLeft: '1.2rem' }}>
              {matches.slice(0, 20).map((m, i) => (
                <li key={i}>"{m.value}" at {m.index}{m.groups.length ? ` · groups: [${m.groups.map((g) => `"${g}"`).join(', ')}]` : ''}</li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </>
  );
}
