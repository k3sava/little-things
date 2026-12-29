import { useEffect, useState } from 'react';
import { marked } from 'marked';

export default function MarkdownEditor() {
  const [src, setSrc] = useState('# Hello phosphor\n\nWrite Markdown on the left. The rendered HTML shows on the right, **live**.\n\n## Try a list\n- input\n- transform\n- copy\n\n## Or a quote\n> Type fast. Render fast. No tracking.\n\n## Or some `code`\n```js\nconst hi = "phosphor";\nconsole.log(hi);\n```\n');
  const [html, setHtml] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => { (async () => { try { const out = await marked.parse(src, { breaks: true }); setHtml(String(out)); } catch { setHtml(''); } })(); }, [src]);

  async function copyHtml() { try { await navigator.clipboard.writeText(html); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }
  function download() { const blob = new Blob([src], { type: 'text/markdown' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'document.md'; a.click(); URL.revokeObjectURL(a.href); }

  return (
    <>
      <div className="kami-row">
        <button className="kami-btn is-primary" onClick={copyHtml} disabled={!html}>{copied ? 'Copied HTML' : 'Copy HTML'}</button>
        <button className="kami-btn" onClick={download}>Download .md</button>
      </div>
      <div className="kami-io kami-section">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="md-in">Markdown</label>
          <textarea id="md-in" className="kami-textarea" value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} style={{ height: '32rem', resize: 'none', boxSizing: 'border-box' }} />
        </div>
        <div className="kami-io-col">
          <label className="kami-label">preview</label>
          <div className="kami-out" style={{ height: '32rem', overflow: 'auto', boxSizing: 'border-box' }} dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </>
  );
}
