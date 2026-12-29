import { useState } from 'react';

export default function EmailSignature() {
  const [name, setName] = useState('John Doe');
  const [role, setRole] = useState('Product Manager · Acme Inc.');
  const [link, setLink] = useState('https://example.com');
  const [phone, setPhone] = useState('');
  const [tagline, setTagline] = useState('Building things people love.');
  const [copied, setCopied] = useState(false);

  const html = `<table cellpadding="0" cellspacing="0" border="0" style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; line-height: 1.5; color: #1d1d1f;">
  <tr><td style="font-weight: 600; padding-bottom: 2px;">${name}</td></tr>
  <tr><td style="color: #666; padding-bottom: 8px;">${role}</td></tr>
  ${phone ? `<tr><td style="padding-bottom: 4px;"><a href="tel:${phone}" style="color: #1d1d1f; text-decoration: none;">${phone}</a></td></tr>` : ''}
  <tr><td style="padding-bottom: 8px;"><a href="${link}" style="color: #0a84ff; text-decoration: none;">${link.replace(/^https?:\/\//, '')}</a></td></tr>
  ${tagline ? `<tr><td style="color: #888; font-style: italic; font-size: 12px;">${tagline}</td></tr>` : ''}
</table>`;

  async function copy() { try { await navigator.clipboard.writeText(html); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  const fields: [string, string, (v: string) => void][] = [
    ['name', name, setName], ['role / title', role, setRole], ['website', link, setLink], ['phone (optional)', phone, setPhone], ['tagline (optional)', tagline, setTagline],
  ];

  return (
    <>
      {fields.map(([label, val, set]) => (
        <div className="kami-row" key={label}>
          <span className="kami-label" style={{ width: '9rem' }}>{label}</span>
          <input className="kami-input" value={val} onChange={(e) => set(e.target.value)} style={{ flex: 1 }} />
        </div>
      ))}
      <label className="kami-label kami-section">preview</label>
      <div className="kami-panel" style={{ background: '#fff' }} dangerouslySetInnerHTML={{ __html: html }} />
      <label className="kami-label kami-section">HTML</label>
      <div className="kami-out">{html}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy HTML'}</button>
      <p className="kami-note kami-section">Paste into your email client's signature settings (HTML / Source). Gmail: Settings → Signature → ⟨⟩ source.</p>
    </>
  );
}
