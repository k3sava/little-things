import { useEffect, useState } from 'react';

type Clip = { id: string; label: string; text: string; at: number };
const KEY = 'kami.clips';

function load(): Clip[] { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } }
function save(arr: Clip[]) { try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch { /* noop */ } }

export default function ClipboardManager() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [label, setLabel] = useState('');
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => { setClips(load()); }, []);

  function add() {
    if (!text.trim()) return;
    const c: Clip = { id: crypto.randomUUID(), label: label.trim() || text.slice(0, 40), text, at: Date.now() };
    const next = [c, ...clips];
    setClips(next); save(next); setLabel(''); setText('');
  }
  function remove(id: string) { const next = clips.filter((c) => c.id !== id); setClips(next); save(next); }
  async function copy(t: string) { try { await navigator.clipboard.writeText(t); } catch { /* noop */ } }
  function fmt(ts: number) { return new Date(ts).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); }

  const filtered = clips.filter((c) => !query || c.label.toLowerCase().includes(query.toLowerCase()) || c.text.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className="kami-row">
        <input className="kami-input" placeholder="label (optional)" value={label} onChange={(e) => setLabel(e.target.value)} style={{ width: '14rem' }} />
        <button className="kami-btn is-primary" onClick={add} disabled={!text.trim()}>Save clip</button>
      </div>
      <label className="kami-label kami-section" htmlFor="cm-in">text to save</label>
      <textarea id="cm-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a snippet you'll want later" />
      <div className="kami-row kami-section">
        <input className="kami-input" placeholder="search saved clips" value={query} onChange={(e) => setQuery(e.target.value)} style={{ flex: 1 }} />
        <span className="kami-muted">{clips.length} saved</span>
      </div>
      <div className="kami-section">
        {filtered.length === 0 && <p className="kami-muted">No clips yet. Saved clips live only in your browser.</p>}
        {filtered.map((c) => (
          <div key={c.id} className="kami-panel" style={{ marginTop: '.6rem' }}>
            <div className="kami-row"><b style={{ color: 'var(--kami-ink)' }}>{c.label}</b><span className="kami-muted">{fmt(c.at)}</span></div>
            <div className="kami-out kami-section" style={{ maxHeight: '8rem' }}>{c.text}</div>
            <div className="kami-row kami-section">
              <button className="kami-btn is-small" onClick={() => copy(c.text)}>Copy</button>
              <button className="kami-btn is-small" onClick={() => remove(c.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
