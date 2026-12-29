import { useState } from 'react';

export default function Base64() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('hello phosphor');
  const [copied, setCopied] = useState(false);

  let output = ''; let error = '';
  try {
    if (mode === 'encode') output = btoa(unescape(encodeURIComponent(input)));
    else output = decodeURIComponent(escape(atob(input.trim())));
  } catch { error = 'Invalid Base64 input'; }

  async function copy() { try { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">mode</span>
        <button className="kami-pill" aria-pressed={mode === 'encode'} onClick={() => setMode('encode')}>encode</button>
        <button className="kami-pill" aria-pressed={mode === 'decode'} onClick={() => setMode('decode')}>decode</button>
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="b64-in">input</label>
          <textarea id="b64-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Plain text' : 'Base64 string'} />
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
