import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';

export default function PdfCompress() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ before: number; after: number; ratio: number; url: string; name: string } | null>(null);
  const [err, setErr] = useState('');

  async function compress(f: File | null) {
    setOut(null); setErr(''); if (!f) return;
    setFile(f); setBusy(true);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const dst = await PDFDocument.create();
      const pages = await dst.copyPages(src, src.getPageIndices());
      pages.forEach((p) => dst.addPage(p));
      // pdf-lib's save with object streams produces a smaller file in most cases.
      const saved = await dst.save({ useObjectStreams: true });
      const blob = new Blob([saved], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const after = saved.length;
      const ratio = Math.max(0, (1 - after / bytes.length) * 100);
      setOut({ before: bytes.length, after, ratio, url, name: f.name.replace(/\.pdf$/i, '') + '-smaller.pdf' });
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  return (
    <>
      <label className="kami-out" style={{ display: 'block', textAlign: 'center', padding: '1.4rem', cursor: 'pointer', border: '2px dashed var(--kami-border-strong)' }}
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={(e) => { e.preventDefault(); compress(e.dataTransfer.files[0] || null); }}>
        <input type="file" accept="application/pdf" onChange={(e) => compress(e.target.files?.[0] || null)} style={{ display: 'none' }} />
        {busy ? 'Working…' : file ? `${file.name} (${Math.round(file.size / 1024)} KB)` : 'Drop a PDF here, or click to pick'}
      </label>
      {err && <p className="kami-error kami-section">{err}</p>}
      {out && (
        <>
          <div className="kami-stats">
            <div className="kami-stat"><b>{Math.round(out.before / 1024)} KB</b><span>before</span></div>
            <div className="kami-stat"><b>{Math.round(out.after / 1024)} KB</b><span>after</span></div>
            <div className="kami-stat"><b style={{ color: out.ratio > 0 ? 'var(--kami-ok)' : 'var(--kami-warn)' }}>{out.ratio.toFixed(1)}%</b><span>saved</span></div>
          </div>
          <a className="kami-btn is-primary kami-section" href={out.url} download={out.name}>Download</a>
        </>
      )}
      <p className="kami-note kami-section">Honest limitation: this re-encodes structure (object-stream compression). It does not down-sample embedded images or remove fonts. For heavy compression of image-heavy PDFs, a server-side tool like Ghostscript is more aggressive.</p>
    </>
  );
}
