import { useEffect, useState } from 'react';

type Node = { id: string; q: string; yes?: string; no?: string; answer?: string };

const SAMPLE: Record<string, Node> = {
  start: { id: 'start', q: 'Did the request come from the browser?', yes: 'cors', no: 'server' },
  cors: { id: 'cors', q: 'Does the response include the right Access-Control-Allow-Origin?', yes: 'creds', no: 'fix-cors' },
  creds: { id: 'creds', q: 'Are cookies / credentials involved?', answer: 'Set Access-Control-Allow-Credentials: true and Vary: Origin.' },
  'fix-cors': { id: 'fix-cors', q: '', answer: 'Add the requesting origin to your CORS allow-list and redeploy.' },
  server: { id: 'server', q: '', answer: 'Then this is a server-to-server issue — check auth and DNS, not CORS.' },
};

export default function Flow() {
  const [tree, setTree] = useState<Record<string, Node>>(SAMPLE);
  const [path, setPath] = useState<string[]>(['start']);
  const here = tree[path[path.length - 1]];
  const [copied, setCopied] = useState(false);

  function go(nextId: string | undefined) { if (nextId && tree[nextId]) setPath([...path, nextId]); }
  function back() { if (path.length > 1) setPath(path.slice(0, -1)); }
  function restart() { setPath(['start']); }

  // Export current tree as JSON
  async function copyJson() {
    try { await navigator.clipboard.writeText(JSON.stringify(tree, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ }
  }
  function loadJson() {
    try {
      const txt = prompt('Paste tree JSON:');
      if (!txt) return;
      const t = JSON.parse(txt);
      if (t && typeof t === 'object' && t.start) setTree(t);
    } catch { alert('Not valid tree JSON.'); }
  }

  return (
    <>
      <div className="kami-panel kami-section">
        {here.q && <h3 style={{ fontSize: '1.1rem', color: 'var(--kami-ink)', marginBottom: '.8rem' }}>{here.q}</h3>}
        {here.answer ? (
          <p className="kami-note" style={{ fontSize: '1rem', color: 'var(--kami-ink)' }}>{here.answer}</p>
        ) : (
          <div className="kami-row">
            <button className="kami-btn is-primary" onClick={() => go(here.yes)} disabled={!here.yes}>Yes &rarr;</button>
            <button className="kami-btn" onClick={() => go(here.no)} disabled={!here.no}>No &rarr;</button>
          </div>
        )}
      </div>
      <div className="kami-row kami-section">
        <button className="kami-btn is-small" onClick={back} disabled={path.length <= 1}>&larr; Back</button>
        <button className="kami-btn is-small" onClick={restart}>Restart</button>
        <span className="kami-muted">step {path.length}</span>
      </div>
      <details className="kami-section">
        <summary className="kami-label" style={{ cursor: 'pointer' }}>Path so far</summary>
        <ol style={{ paddingLeft: '1.2rem', color: 'var(--kami-ink-dim)', marginTop: '.5rem' }}>
          {path.map((id) => <li key={id}>{tree[id]?.q || tree[id]?.answer || id}</li>)}
        </ol>
      </details>
      <div className="kami-row kami-section">
        <button className="kami-btn is-small" onClick={copyJson}>{copied ? 'Copied' : 'Copy tree JSON'}</button>
        <button className="kami-btn is-small" onClick={loadJson}>Load tree JSON</button>
        <span className="kami-muted">build trees by editing the JSON and pasting it back.</span>
      </div>
    </>
  );
}
