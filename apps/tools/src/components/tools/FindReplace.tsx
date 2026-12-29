import { useState } from 'react';

function escapeRe(s: string) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

export default function FindReplace() {
  const [input, setInput] = useState('Hello world. The world is small.');
  const [find, setFind] = useState('world');
  const [replace, setReplace] = useState('phosphor');
  const [useRegex, setUseRegex] = useState(false);
  const [caseInsensitive, setCaseInsensitive] = useState(false);
  const [global, setGlobal] = useState(true);
  const [copied, setCopied] = useState(false);

  let output = input; let error = ''; let count = 0;
  if (find) {
    try {
      const flags = (global ? 'g' : '') + (caseInsensitive ? 'i' : '');
      const re = new RegExp(useRegex ? find : escapeRe(find), flags);
      count = (input.match(re) || []).length;
      output = input.replace(re, replace);
    } catch (e) { error = (e as Error).message; }
  }

  async function copy() { try { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">find</span>
        <input className="kami-input" value={find} onChange={(e) => setFind(e.target.value)} style={{ minWidth: '12rem' }} />
        <span className="kami-label">replace</span>
        <input className="kami-input" value={replace} onChange={(e) => setReplace(e.target.value)} style={{ minWidth: '12rem' }} />
      </div>
      <div className="kami-row kami-section">
        <button className="kami-pill" aria-pressed={useRegex} onClick={() => setUseRegex(!useRegex)}>regex</button>
        <button className="kami-pill" aria-pressed={caseInsensitive} onClick={() => setCaseInsensitive(!caseInsensitive)}>case-insensitive</button>
        <button className="kami-pill" aria-pressed={global} onClick={() => setGlobal(!global)}>replace all</button>
        <span className="kami-muted">{find ? `${count} ${count === 1 ? 'match' : 'matches'}` : ''}</span>
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="fr-in">input</label>
          <textarea id="fr-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste text" />
          {error ? <p className="kami-error">{error}</p> : null}
        </div>
        <div className="kami-io-col">
          <label className="kami-label">output</label>
          <div className="kami-out">{output}</div>
          <button className="kami-btn is-primary" onClick={copy} disabled={!output}>{copied ? 'Copied' : 'Copy'}</button>
        </div>
      </div>
    </>
  );
}
