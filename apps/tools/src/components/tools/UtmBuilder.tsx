import { useState } from 'react';

export default function UtmBuilder() {
  const [url, setUrl] = useState('https://example.com/page');
  const [source, setSource] = useState('newsletter');
  const [medium, setMedium] = useState('email');
  const [campaign, setCampaign] = useState('spring-launch');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');
  const [copied, setCopied] = useState(false);

  let full = url; let error = '';
  try {
    const u = new URL(url);
    const sp = u.searchParams;
    if (source) sp.set('utm_source', source); else sp.delete('utm_source');
    if (medium) sp.set('utm_medium', medium); else sp.delete('utm_medium');
    if (campaign) sp.set('utm_campaign', campaign); else sp.delete('utm_campaign');
    if (term) sp.set('utm_term', term); else sp.delete('utm_term');
    if (content) sp.set('utm_content', content); else sp.delete('utm_content');
    full = u.toString();
  } catch { error = 'Not a valid URL'; }

  async function copy() { try { await navigator.clipboard.writeText(full); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const fields: [string, string, (v: string) => void, string][] = [
    ['url', url, setUrl, 'https://example.com/page'],
    ['utm_source', source, setSource, 'newsletter, twitter, partner'],
    ['utm_medium', medium, setMedium, 'email, social, cpc'],
    ['utm_campaign', campaign, setCampaign, 'spring-launch'],
    ['utm_term', term, setTerm, 'optional — paid-keyword'],
    ['utm_content', content, setContent, 'optional — variant or placement'],
  ];

  return (
    <>
      {fields.map(([label, value, set, ph]) => (
        <div className="kami-row" key={label}>
          <span className="kami-label" style={{ width: '8rem' }}>{label}</span>
          <input className="kami-input" value={value} onChange={(e) => set(e.target.value)} placeholder={ph} style={{ flex: 1 }} />
        </div>
      ))}
      {error ? <p className="kami-error kami-section">{error}</p> : null}
      <label className="kami-label kami-section">tagged URL</label>
      <div className="kami-out">{full}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy} disabled={!!error}>{copied ? 'Copied' : 'Copy URL'}</button>
    </>
  );
}
