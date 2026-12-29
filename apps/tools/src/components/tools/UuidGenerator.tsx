import { useState, useEffect } from 'react';

const ULID_ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function ulid() {
  let t = Date.now(); let ts = '';
  for (let i = 0; i < 10; i++) { ts = ULID_ALPHA[t % 32] + ts; t = Math.floor(t / 32); }
  const r = new Uint8Array(16); crypto.getRandomValues(r);
  let rnd = ''; for (let i = 0; i < 16; i++) rnd += ULID_ALPHA[r[i] % 32];
  return ts + rnd;
}

export default function UuidGenerator() {
  const [kind, setKind] = useState<'uuid' | 'ulid'>('uuid');
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  function gen() {
    const arr = Array.from({ length: count }, () => (kind === 'uuid' ? crypto.randomUUID() : ulid()));
    setIds(arr);
  }
  useEffect(() => { gen(); /* once on mount */ }, []);

  async function copyAll() { try { await navigator.clipboard.writeText(ids.join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">kind</span>
        <button className="kami-pill" aria-pressed={kind === 'uuid'} onClick={() => setKind('uuid')}>UUID v4</button>
        <button className="kami-pill" aria-pressed={kind === 'ulid'} onClick={() => setKind('ulid')}>ULID</button>
        <span className="kami-label">count</span>
        <input className="kami-input" type="number" min={1} max={500} value={count} onChange={(e) => setCount(Math.max(1, Math.min(500, Number(e.target.value) || 1)))} style={{ width: '6rem' }} />
        <button className="kami-btn is-primary" onClick={gen}>Generate</button>
        <button className="kami-btn is-small" onClick={copyAll} disabled={ids.length === 0}>{copied ? 'Copied' : 'Copy all'}</button>
      </div>
      <div className="kami-out kami-section" aria-live="polite">{ids.join('\n')}</div>
    </>
  );
}
