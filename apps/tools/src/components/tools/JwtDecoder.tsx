import { useState } from 'react';

function b64urlDecode(s: string) {
  const pad = s.length % 4 === 2 ? '==' : s.length % 4 === 3 ? '=' : '';
  return atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
}

export default function JwtDecoder() {
  const [token, setToken] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJrZXNhdmEiLCJuYW1lIjoia2FtaWNyYWZ0cyBvcGVuIiwiaWF0IjoxNzE3MDAwMDAwfQ.dW5zaWduZWQ');
  const parts = token.trim().split('.');
  let header = '{}', payload = '{}', sigPresent = false, error = '';
  try {
    if (parts.length < 2 || parts.length > 3) throw new Error('Not a 2- or 3-part JWT');
    header = JSON.stringify(JSON.parse(b64urlDecode(parts[0])), null, 2);
    payload = JSON.stringify(JSON.parse(b64urlDecode(parts[1])), null, 2);
    sigPresent = parts.length === 3 && parts[2].length > 0;
  } catch (e) { error = (e as Error).message; }

  // pretty-print iat/exp/nbf in payload as ISO too (informational)
  let extra: string[] = [];
  try {
    const obj = JSON.parse(payload);
    for (const k of ['iat', 'exp', 'nbf']) {
      if (typeof obj[k] === 'number') extra.push(`${k} = ${new Date(obj[k] * 1000).toUTCString()}`);
    }
  } catch { /* noop */ }

  return (
    <>
      <label className="kami-label" htmlFor="jwt-in">JWT token</label>
      <textarea id="jwt-in" className="kami-textarea" value={token} onChange={(e) => setToken(e.target.value)} spellCheck={false} placeholder="eyJ..." />
      {error ? <p className="kami-error">{error}</p> : null}
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label">header</label>
          <div className="kami-out">{header}</div>
        </div>
        <div className="kami-io-col">
          <label className="kami-label">payload</label>
          <div className="kami-out">{payload}</div>
        </div>
      </div>
      <div className="kami-row kami-section">
        <span className="kami-label">signature</span>
        <span className="kami-muted">{sigPresent ? `present (${parts[2].length} chars) — not verified; this tool only decodes` : 'absent'}</span>
      </div>
      {extra.length > 0 ? (
        <div className="kami-row kami-section">
          <span className="kami-label">dates</span>
          <span className="kami-muted">{extra.join(' · ')}</span>
        </div>
      ) : null}
    </>
  );
}
