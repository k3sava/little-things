import { useState } from 'react';

export default function TextCleaner() {
  const [input, setInput] = useState('  this  has    extra   spaces\n\n\n\nand too many blank lines\nand   duplicate lines\nand   duplicate lines');
  const [trimSides, setTrimSides] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [collapseBreaks, setCollapseBreaks] = useState(true);
  const [dedupLines, setDedupLines] = useState(false);
  const [removeAllBreaks, setRemoveAllBreaks] = useState(false);
  const [stripNonAscii, setStripNonAscii] = useState(false);
  const [copied, setCopied] = useState(false);

  let out = input;
  if (stripNonAscii) out = out.replace(/[^\x00-\x7F]/g, '');
  if (collapseSpaces) out = out.replace(/[^\S\n]+/g, ' ');
  if (removeAllBreaks) out = out.replace(/\s*\n\s*/g, ' ');
  else if (collapseBreaks) out = out.replace(/\n{2,}/g, '\n\n');
  if (trimSides) out = out.split('\n').map((l) => l.trim()).join('\n');
  if (dedupLines) { const seen = new Set<string>(); out = out.split('\n').filter((l) => { if (!l.trim()) return true; if (seen.has(l)) return false; seen.add(l); return true; }).join('\n'); }

  async function copy() { try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const opts: [boolean, (b: boolean) => void, string][] = [
    [collapseSpaces, setCollapseSpaces, 'Collapse spaces'],
    [trimSides, setTrimSides, 'Trim each line'],
    [collapseBreaks, setCollapseBreaks, 'Collapse blank lines'],
    [removeAllBreaks, setRemoveAllBreaks, 'Remove all line breaks'],
    [dedupLines, setDedupLines, 'Remove duplicate lines'],
    [stripNonAscii, setStripNonAscii, 'Strip non-ASCII'],
  ];

  return (
    <>
      <div className="kami-row">
        {opts.map(([on, set, label]) => (
          <button key={label} className="kami-pill" aria-pressed={on} onClick={() => set(!on)}>{label}</button>
        ))}
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="tc-in">input</label>
          <textarea id="tc-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste messy text" />
        </div>
        <div className="kami-io-col">
          <label className="kami-label">cleaned</label>
          <div className="kami-out">{out}</div>
          <button className="kami-btn is-primary" onClick={copy} disabled={!out}>{copied ? 'Copied' : 'Copy'}</button>
        </div>
      </div>
    </>
  );
}
