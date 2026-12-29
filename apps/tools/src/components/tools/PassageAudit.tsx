import { useState } from 'react';

function splitPassages(text: string) {
  // Split on Markdown H2 (## ) or paragraph breaks. Each chunk gets a heading guess.
  const lines = text.split('\n');
  const out: { heading: string; body: string }[] = [];
  let cur = { heading: 'Opening', body: '' as string };
  for (const l of lines) {
    if (/^##\s+/.test(l)) {
      if (cur.body.trim()) out.push(cur);
      cur = { heading: l.replace(/^##\s+/, '').trim(), body: '' };
    } else {
      cur.body += l + '\n';
    }
  }
  if (cur.body.trim()) out.push(cur);
  if (out.length === 0) {
    // Fallback: split on double newlines
    return text.split(/\n{2,}/).filter((p) => p.trim()).map((p, i) => ({ heading: `Passage ${i + 1}`, body: p }));
  }
  return out;
}

function scorePassage(p: { heading: string; body: string }) {
  const wc = (p.body.match(/\S+/g) || []).length;
  const cc = p.body.length;
  const firstSentence = p.body.trim().split(/[.!?]/)[0] || '';
  const firstHasAnswer = /\b(is|are|means|works|allows|enables|happens|requires|costs|takes|uses|returns)\b/i.test(firstSentence);
  const idealLen = wc >= 50 && wc <= 250;
  const tooLong = wc > 1000;
  const score =
    (idealLen ? 35 : tooLong ? 5 : wc > 0 ? 18 : 0) +
    (firstHasAnswer ? 30 : 0) +
    (p.heading && p.heading !== 'Opening' ? 20 : 5) +
    (cc < 1500 ? 15 : 5);
  return { wc, cc, firstHasAnswer, idealLen, tooLong, score: Math.min(100, score), firstSentence };
}

export default function PassageAudit() {
  const [text, setText] = useState('## What it does\nJSON formatter pretty-prints and validates JSON entirely in your browser.\n\n## How to use\nPaste JSON, choose indent, copy the output.\n\n## FAQ\nIs my JSON uploaded? No — nothing leaves the page.');
  const passages = splitPassages(text);
  const scored = passages.map((p) => ({ ...p, ...scorePassage(p) }));
  const avg = scored.length ? Math.round(scored.reduce((s, p) => s + p.score, 0) / scored.length) : 0;

  return (
    <>
      <label className="kami-label" htmlFor="pa-in">your text (use <code>## headings</code> for passages)</label>
      <textarea id="pa-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: '10rem' }} />
      <div className="kami-stats">
        <div className="kami-stat"><b>{passages.length}</b><span>passages</span></div>
        <div className="kami-stat"><b>{avg}</b><span>avg AI-retrievability</span></div>
      </div>
      <div className="kami-section">
        {scored.map((p, i) => (
          <div className="kami-panel" key={i} style={{ marginTop: '.6rem' }}>
            <div className="kami-row">
              <b style={{ color: 'var(--kami-ink)', flex: 1 }}>{p.heading}</b>
              <span className="kami-muted">{p.wc} words</span>
              <span style={{ color: p.score >= 70 ? 'var(--kami-ok)' : p.score >= 40 ? 'var(--kami-warn)' : 'var(--kami-danger)', fontWeight: 600 }}>{p.score} / 100</span>
            </div>
            <p className="kami-note kami-section">{p.firstSentence.slice(0, 200)}{p.firstSentence.length > 200 ? '…' : ''}</p>
            <ul style={{ paddingLeft: '1.2rem', color: 'var(--kami-ink-dim)', fontSize: '.85rem', marginTop: '.4rem' }}>
              <li>{p.idealLen ? 'Length is in the 50-250-word sweet spot.' : p.tooLong ? 'Over 1000 words — split this.' : 'Short — consider adding 1-2 sentences.'}</li>
              <li>{p.firstHasAnswer ? 'First sentence is answer-shaped.' : 'First sentence does not state the answer — lead with it.'}</li>
              <li>{p.heading && p.heading !== 'Opening' ? 'Heading is explicit.' : 'No H2 — add one so the passage can be cited.'}</li>
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
