import { useState } from 'react';

type Link = { id: string; label: string; href: string };

export default function LinkInBio() {
  const [name, setName] = useState('@kamicrafts');
  const [tagline, setTagline] = useState('fast, browser-native tools — no login, no ads');
  const [links, setLinks] = useState<Link[]>([
    { id: '1', label: 'Open Playground', href: 'https://kamicrafts.com/open' },
    { id: '2', label: 'Studio', href: 'https://kamicrafts.com' },
    { id: '3', label: 'Made by Kesava', href: 'https://iamkesava.com' },
  ]);
  const [accent, setAccent] = useState('#5df2a6');
  const [copied, setCopied] = useState(false);

  function up(id: string, key: keyof Link, v: string) { setLinks((ls) => ls.map((l) => l.id === id ? { ...l, [key]: v } : l)); }
  function add() { setLinks([...links, { id: crypto.randomUUID(), label: 'New link', href: 'https://example.com' }]); }
  function rm(id: string) { setLinks(links.filter((l) => l.id !== id)); }

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name}</title><style>:root{--a:${accent}}body{margin:0;background:#0a0f0d;color:#fff;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100dvh;padding:2rem}.c{width:min(420px,100%);text-align:center}h1{margin:0;font-size:1.6rem}p{color:#888;margin:.4rem 0 1.6rem}a{display:block;background:#11171a;border:1px solid #2a3a30;border-radius:14px;padding:.9rem 1rem;margin:.5rem 0;color:#fff;text-decoration:none;transition:transform .15s}a:hover{border-color:var(--a);color:var(--a);transform:translateY(-2px)}</style></head><body><div class="c"><h1>${name}</h1><p>${tagline}</p>${links.map((l) => `<a href="${l.href}">${l.label}</a>`).join('')}</div></body></html>`;

  async function copy() { try { await navigator.clipboard.writeText(html); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '7rem' }}>name</span>
        <input className="kami-input" value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1 }} />
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '7rem' }}>tagline</span>
        <input className="kami-input" value={tagline} onChange={(e) => setTagline(e.target.value)} style={{ flex: 1 }} />
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '7rem' }}>accent</span>
        <input type="color" className="kami-input" value={accent} onChange={(e) => setAccent(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <input className="kami-input" value={accent} onChange={(e) => setAccent(e.target.value)} style={{ width: '8rem' }} />
      </div>
      <div className="kami-section">
        {links.map((l) => (
          <div className="kami-row" key={l.id} style={{ marginTop: '.4rem' }}>
            <input className="kami-input" value={l.label} onChange={(e) => up(l.id, 'label', e.target.value)} placeholder="Link label" style={{ width: '14rem' }} />
            <input className="kami-input" value={l.href} onChange={(e) => up(l.id, 'href', e.target.value)} placeholder="https://" style={{ flex: 1 }} />
            <button className="kami-btn is-small" onClick={() => rm(l.id)}>&times;</button>
          </div>
        ))}
        <button className="kami-btn kami-section" onClick={add}>+ Add link</button>
      </div>
      <label className="kami-label kami-section">HTML (self-contained — drop into a static host)</label>
      <div className="kami-out">{html}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy HTML'}</button>
    </>
  );
}
