import { useState } from 'react';

type Pair = { feature: string; benefit: string };

export default function FeatureBenefitMapper() {
  const [pairs, setPairs] = useState<Pair[]>([
    { feature: 'AES-256 encryption at rest', benefit: "Your data stays yours, even if our servers leak" },
    { feature: 'Single sign-on (SAML 2.0)', benefit: 'One login fewer for your team to lose track of' },
  ]);
  const [copied, setCopied] = useState(false);

  function update(idx: number, key: keyof Pair, val: string) { setPairs((ps) => ps.map((p, i) => i === idx ? { ...p, [key]: val } : p)); }
  function add() { setPairs([...pairs, { feature: '', benefit: '' }]); }
  function rm(idx: number) { setPairs(pairs.filter((_, i) => i !== idx)); }

  async function copy() {
    const md = '| Feature | Benefit |\n|---|---|\n' + pairs.map((p) => `| ${p.feature} | ${p.benefit} |`).join('\n');
    try { await navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ }
  }

  return (
    <>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.92rem' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: '.4rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)', fontWeight: 500, width: '40%' }}>Feature</th>
            <th style={{ textAlign: 'left', padding: '.4rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)', fontWeight: 500 }}>Benefit — what it lets the user do or stop worrying about</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((p, idx) => (
            <tr key={idx}>
              <td style={{ padding: '.35rem .5rem', verticalAlign: 'top' }}><input className="kami-input" value={p.feature} onChange={(e) => update(idx, 'feature', e.target.value)} placeholder="The feature, as written" style={{ width: '100%' }} /></td>
              <td style={{ padding: '.35rem .5rem' }}><input className="kami-input" value={p.benefit} onChange={(e) => update(idx, 'benefit', e.target.value)} placeholder='"So what?" in customer words' style={{ width: '100%' }} /></td>
              <td><button className="kami-btn is-small" onClick={() => rm(idx)}>&times;</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="kami-row kami-section">
        <button className="kami-btn is-primary" onClick={add}>+ Add row</button>
        <button className="kami-btn is-small" onClick={copy}>{copied ? 'Copied' : 'Copy as Markdown table'}</button>
      </div>
      <p className="kami-note kami-section">Rule of thumb: if you can't write a benefit without using the feature name in it, you don't yet have the benefit.</p>
    </>
  );
}
