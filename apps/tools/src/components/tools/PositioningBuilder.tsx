import { useState } from 'react';

export default function PositioningBuilder() {
  const [audience, setAudience] = useState('mid-market PMMs');
  const [need, setNeed] = useState('want to ship positioning their team will actually use');
  const [productName, setProductName] = useState('Positioning Builder');
  const [category, setCategory] = useState('guided statement workshop');
  const [benefit, setBenefit] = useState('turns a messy strategy doc into a 4-line statement in 20 minutes');
  const [alternative, setAlternative] = useState('a Moore template in a Google Doc');
  const [differentiator, setDifferentiator] = useState('walks both founder and product marketer through the same fields, side by side');
  const [copied, setCopied] = useState(false);

  const statement =
    `For ${audience || '[audience]'} who ${need || '[need]'}, ${productName || '[product]'} is a ${category || '[category]'} that ${benefit || '[benefit]'}. ` +
    `Unlike ${alternative || '[alternative]'}, ${productName || '[product]'} ${differentiator || '[differentiator]'}.`;
  async function copy() { try { await navigator.clipboard.writeText(statement); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const fields: [string, string, (v: string) => void, string][] = [
    ['target audience', audience, setAudience, 'who specifically — e.g., "mid-market PMMs"'],
    ['need (or pain)', need, setNeed, 'the unmet need or specific pain'],
    ['product name', productName, setProductName, ''],
    ['category', category, setCategory, 'the closest understood category'],
    ['key benefit', benefit, setBenefit, 'the most-important benefit, not features'],
    ['primary alternative', alternative, setAlternative, 'what they would do without you'],
    ['differentiator', differentiator, setDifferentiator, 'the unmistakable difference'],
  ];

  return (
    <>
      {fields.map(([label, value, set, ph]) => (
        <div className="kami-row" key={label}>
          <span className="kami-label" style={{ width: '11rem' }}>{label}</span>
          <input className="kami-input" value={value} onChange={(e) => set(e.target.value)} placeholder={ph} style={{ flex: 1 }} />
        </div>
      ))}
      <label className="kami-label kami-section">positioning statement (Moore)</label>
      <div className="kami-out" style={{ fontStyle: 'italic', lineHeight: 1.6 }}>{statement}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy statement'}</button>
      <p className="kami-note kami-section">This is the Moore template. Once it reads naturally to a teammate cold, you have a position. If you need three sentences to explain it, you don't.</p>
    </>
  );
}
