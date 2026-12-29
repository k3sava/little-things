import { useState } from 'react';

export default function UrlEncoder() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('hello world & ph=true');
  const [copied, setCopied] = useState(false);

  let output = ''; let error = '';
  try { output = mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input); }
  catch { error = 'Invalid URL-encoded string'; }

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
          <label className="kami-label" htmlFor="url-in">input</label>
          <textarea id="url-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Text or URL' : 'Encoded string'} />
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
