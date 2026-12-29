import { useState } from 'react';

export default function ContentBriefBuilder() {
  const [title, setTitle] = useState('How to ship faster without burning out');
  const [audience, setAudience] = useState('Senior PMMs and PMs at series B-C startups');
  const [intent, setIntent] = useState<'informational' | 'navigational' | 'transactional' | 'commercial'>('informational');
  const [primary, setPrimary] = useState('ship faster without burnout');
  const [secondary, setSecondary] = useState('pacing, sprint cadence, output vs outcome');
  const [angle, setAngle] = useState('Speed comes from cutting scope, not adding hours.');
  const [outline, setOutline] = useState('Why "faster" usually means "smaller"\nThe one rule that keeps pace\nThe weekly ritual that exposes drift\nWhen you should slow down on purpose');
  const [length, setLength] = useState('900-1200 words');
  const [copied, setCopied] = useState(false);

  const md = [
    `# Brief: ${title}`,
    '',
    `**Audience:** ${audience}`,
    `**Search intent:** ${intent}`,
    `**Primary keyword:** ${primary}`,
    `**Secondary keywords:** ${secondary}`,
    `**Target length:** ${length}`,
    '',
    `## Angle / point of view`,
    angle,
    '',
    `## Outline`,
    ...outline.split('\n').filter(Boolean).map((l, i) => `${i + 1}. ${l}`),
    '',
    `## Do`,
    '- Lead with a concrete moment, not a definition.',
    '- One opinion per section; no fence-sitting.',
    '- Examples in the writer\'s own voice; quote real practitioners by name.',
    '',
    `## Avoid`,
    '- Empty intensifiers ("crucial", "powerful", "robust").',
    '- Lists of features without showing the user\'s job.',
    '- Generic stock advice the reader can find anywhere.',
  ].join('\n');

  async function copy() { try { await navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row"><span className="kami-label" style={{ width: '10rem' }}>title</span><input className="kami-input" value={title} onChange={(e) => setTitle(e.target.value)} style={{ flex: 1 }} /></div>
      <div className="kami-row"><span className="kami-label" style={{ width: '10rem' }}>audience</span><input className="kami-input" value={audience} onChange={(e) => setAudience(e.target.value)} style={{ flex: 1 }} /></div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '10rem' }}>intent</span>
        {(['informational', 'navigational', 'transactional', 'commercial'] as const).map((i) => (
          <button key={i} className="kami-pill" aria-pressed={intent === i} onClick={() => setIntent(i)}>{i}</button>
        ))}
      </div>
      <div className="kami-row"><span className="kami-label" style={{ width: '10rem' }}>primary kw</span><input className="kami-input" value={primary} onChange={(e) => setPrimary(e.target.value)} style={{ flex: 1 }} /></div>
      <div className="kami-row"><span className="kami-label" style={{ width: '10rem' }}>secondary kw</span><input className="kami-input" value={secondary} onChange={(e) => setSecondary(e.target.value)} style={{ flex: 1 }} /></div>
      <div className="kami-row"><span className="kami-label" style={{ width: '10rem' }}>target length</span><input className="kami-input" value={length} onChange={(e) => setLength(e.target.value)} style={{ flex: 1 }} /></div>
      <label className="kami-label kami-section">angle / point of view</label>
      <textarea className="kami-textarea" value={angle} onChange={(e) => setAngle(e.target.value)} style={{ minHeight: '4rem' }} />
      <label className="kami-label kami-section">outline (one section per line)</label>
      <textarea className="kami-textarea" value={outline} onChange={(e) => setOutline(e.target.value)} />
      <label className="kami-label kami-section">brief</label>
      <div className="kami-out">{md}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy as Markdown'}</button>
    </>
  );
}
