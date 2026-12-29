import { useState } from 'react';

const FNS: Record<string, (s: string) => string> = {
  'UPPERCASE': (s) => s.toUpperCase(),
  'lowercase': (s) => s.toLowerCase(),
  'Title Case': (s) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()),
  'Sentence case': (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()),
  'camelCase': (s) => s.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase()).replace(/^[A-Z]/, (m) => m.toLowerCase()),
  'PascalCase': (s) => { const c = s.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, ch) => ch.toUpperCase()); return c.charAt(0).toUpperCase() + c.slice(1); },
  'snake_case': (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''),
  'kebab-case': (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  'CONSTANT_CASE': (s) => s.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, ''),
};
const MODES = Object.keys(FNS);

export default function CaseConverter() {
  const [input, setInput] = useState('the quick brown fox jumps over the lazy dog');
  const [mode, setMode] = useState('Title Case');
  const [copied, setCopied] = useState(false);
  const out = FNS[mode](input);

  async function copy() {
    try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ }
  }

  return (
    <>
      <div className="kami-pills" role="group" aria-label="Choose a case">
        {MODES.map((m) => (
          <button key={m} className="kami-pill" aria-pressed={m === mode} onClick={() => setMode(m)}>{m}</button>
        ))}
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="cc-in">input</label>
          <textarea id="cc-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type or paste text" />
        </div>
        <div className="kami-io-col">
          <label className="kami-label">output</label>
          <div className="kami-out" aria-live="polite">{out}</div>
          <button className="kami-btn is-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy output'}</button>
        </div>
      </div>
    </>
  );
}
