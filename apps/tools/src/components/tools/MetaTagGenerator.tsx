import { useState } from 'react';

export default function MetaTagGenerator() {
  const [title, setTitle] = useState('Format messy JSON in one paste — little tools');
  const [description, setDescription] = useState('Format, validate, and convert JSON in one paste. No login, no ads, and no tracking.');
  const [url, setUrl] = useState('https://tools.iamkesava.com/open/tools/json-formatter/');
  const [image, setImage] = useState('https://tools.iamkesava.com/open/og-default.png');
  const [author, setAuthor] = useState('Kesava Mandiga');
  const [copied, setCopied] = useState(false);

  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="author" content="${author}" />`,
    '',
    `<!-- Open Graph -->`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:type" content="website" />`,
    '',
    `<!-- Twitter -->`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n');

  async function copy() { try { await navigator.clipboard.writeText(tags); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const fields: [string, string, (v: string) => void][] = [
    ['title', title, setTitle], ['description', description, setDescription],
    ['url', url, setUrl], ['image (OG)', image, setImage], ['author', author, setAuthor],
  ];

  return (
    <>
      {fields.map(([label, val, set]) => (
        <div className="kami-row" key={label}>
          <span className="kami-label" style={{ width: '8rem' }}>{label}</span>
          <input className="kami-input" value={val} onChange={(e) => set(e.target.value)} style={{ flex: 1 }} />
        </div>
      ))}
      <label className="kami-label kami-section">SERP preview</label>
      <div className="kami-panel">
        <div style={{ color: 'var(--kami-accent)', fontSize: '1.1rem', marginBottom: '.25rem' }}>{title.slice(0, 60)}{title.length > 60 ? '…' : ''}</div>
        <div style={{ color: 'var(--kami-ink-faint)', fontSize: '.78rem', marginBottom: '.25rem' }}>{url}</div>
        <div style={{ color: 'var(--kami-ink-dim)', fontSize: '.88rem', lineHeight: 1.45 }}>{description.slice(0, 160)}{description.length > 160 ? '…' : ''}</div>
      </div>
      <label className="kami-label kami-section">HTML tags</label>
      <div className="kami-out">{tags}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy tags'}</button>
    </>
  );
}
