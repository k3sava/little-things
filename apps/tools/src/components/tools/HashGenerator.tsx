import { useState, useEffect } from 'react';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
type Algo = typeof ALGOS[number];

async function digest(algo: Algo, text: string) {
  const buf = new TextEncoder().encode(text);
  const h = await crypto.subtle.digest(algo, buf);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function HashGenerator() {
  const [input, setInput] = useState('hello phosphor');
  const [algo, setAlgo] = useState<Algo>('SHA-256');
  const [hash, setHash] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    digest(algo, input).then((h) => { if (!cancelled) setHash(h); });
    return () => { cancelled = true; };
  }, [input, algo]);

  async function copy() { try { await navigator.clipboard.writeText(hash); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">algorithm</span>
        {ALGOS.map((a) => (
          <button key={a} className="kami-pill" aria-pressed={algo === a} onClick={() => setAlgo(a)}>{a}</button>
        ))}
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="hg-in">input</label>
          <textarea id="hg-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Any text — the hash updates live" />
        </div>
        <div className="kami-io-col">
          <label className="kami-label">{algo}</label>
          <div className="kami-out" aria-live="polite">{hash}</div>
          <button className="kami-btn is-primary" onClick={copy} disabled={!hash}>{copied ? 'Copied' : 'Copy hash'}</button>
        </div>
      </div>
      <p className="kami-note kami-section">MD5 isn't supported by the Web Crypto API — only SHA variants are listed here, deliberately.</p>
    </>
  );
}
