import { useState } from 'react';

// LCS-based line diff (good enough for typical comparisons).
function diff(a: string[], b: string[]): { type: 'eq' | 'add' | 'del'; line: string }[] {
  const n = a.length, m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { type: 'eq' | 'add' | 'del'; line: string }[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push({ type: 'eq', line: a[i] }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ type: 'del', line: a[i++] }); }
    else { out.push({ type: 'add', line: b[j++] }); }
  }
  while (i < n) out.push({ type: 'del', line: a[i++] });
  while (j < m) out.push({ type: 'add', line: b[j++] });
  return out;
}

export default function TextDiff() {
  const [aText, setA] = useState('the quick brown fox\njumps over the lazy dog');
  const [bText, setB] = useState('the quick brown fox\nleaps over the lazy dog\nand wags its tail');
  const lines = diff(aText.split('\n'), bText.split('\n'));
  const adds = lines.filter((l) => l.type === 'add').length;
  const dels = lines.filter((l) => l.type === 'del').length;

  const colorOf = (t: string) => t === 'add' ? 'rgba(94,242,166,.15)' : t === 'del' ? 'rgba(255,107,107,.15)' : 'transparent';
  const markOf = (t: string) => t === 'add' ? '+' : t === 'del' ? '-' : ' ';

  return (
    <>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="td-a">version A (original)</label>
          <textarea id="td-a" className="kami-textarea" value={aText} onChange={(e) => setA(e.target.value)} />
        </div>
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="td-b">version B (new)</label>
          <textarea id="td-b" className="kami-textarea" value={bText} onChange={(e) => setB(e.target.value)} />
        </div>
      </div>
      <div className="kami-row kami-section"><span className="kami-muted">{dels} removed · {adds} added</span></div>
      <div className="kami-out kami-section" style={{ fontFamily: 'var(--kami-font-mono)', fontSize: '.88rem' }}>
        {lines.map((l, i) => (
          <div key={i} style={{ background: colorOf(l.type), padding: '0 .5rem', whiteSpace: 'pre-wrap' }}>
            <span style={{ width: '1.2rem', display: 'inline-block', color: 'var(--kami-ink-faint)' }}>{markOf(l.type)}</span>{l.line || ' '}
          </div>
        ))}
      </div>
    </>
  );
}
