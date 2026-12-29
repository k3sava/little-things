import { useState } from 'react';

export default function JsonFormatter() {
  const [input, setInput] = useState('{"hello":"phosphor","tools":63,"ok":true,"nested":{"list":[1,2,3]}}');
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [copied, setCopied] = useState(false);

  let output = '';
  let error = '';
  try {
    const parsed = JSON.parse(input);
    output = JSON.stringify(parsed, null, indent === 'tab' ? '\t' : Number(indent));
  } catch (e) {
    error = (e as Error).message;
  }

  function minify() {
    try { setInput(JSON.stringify(JSON.parse(input))); } catch { /* leave as-is */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ }
  }
  function download() {
    const blob = new Blob([output], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'formatted.json'; a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">indent</span>
        {(['2', '4', 'tab'] as const).map((i) => (
          <button key={i} className="kami-pill" aria-pressed={indent === i} onClick={() => setIndent(i)}>{i}</button>
        ))}
        <button className="kami-pill" onClick={minify}>Minify</button>
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="jf-in">input</label>
          <textarea id="jf-in" className="kami-textarea" value={input} spellCheck={false} onChange={(e) => setInput(e.target.value)} placeholder="Paste JSON here" />
          {error ? <p className="kami-error">{error}</p> : <p className="kami-ok-msg">valid JSON</p>}
        </div>
        <div className="kami-io-col">
          <label className="kami-label">output</label>
          <div className="kami-out">{output}</div>
          <div className="kami-row">
            <button className="kami-btn is-primary" onClick={copy} disabled={!output}>{copied ? 'Copied' : 'Copy'}</button>
            <button className="kami-btn" onClick={download} disabled={!output}>Download</button>
          </div>
        </div>
      </div>
    </>
  );
}
