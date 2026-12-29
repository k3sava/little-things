import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';

export default function PdfMerge() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  function onAdd(list: FileList | null) {
    if (!list) return;
    const pdfs = Array.from(list).filter((f) => f.type === 'application/pdf');
    setFiles([...files, ...pdfs]);
    setMsg('');
  }
  function rm(i: number) { setFiles(files.filter((_, j) => j !== i)); }
  function move(i: number, dir: -1 | 1) {
    const j = i + dir; if (j < 0 || j >= files.length) return;
    const copy = [...files]; [copy[i], copy[j]] = [copy[j], copy[i]]; setFiles(copy);
  }

  async function merge() {
    if (files.length < 2) { setMsg('Add at least two PDFs.'); return; }
    setBusy(true); setMsg('Merging…');
    try {
      const out = await PDFDocument.create();
      for (const f of files) {
        const bytes = new Uint8Array(await f.arrayBuffer());
        const src = await PDFDocument.load(bytes);
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const blob = new Blob([await out.save()], { type: 'application/pdf' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'merged.pdf'; a.click();
      URL.revokeObjectURL(a.href);
      setMsg(`Merged ${files.length} PDFs.`);
    } catch (e) { setMsg(`Error: ${(e as Error).message}`); }
    setBusy(false);
  }

  return (
    <>
      <label className="kami-label">drop PDFs (or click to pick)</label>
      <label className="kami-out" style={{ display: 'block', textAlign: 'center', padding: '1.4rem', cursor: 'pointer', border: '2px dashed var(--kami-border-strong)' }}
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={(e) => { e.preventDefault(); onAdd(e.dataTransfer.files); }}>
        <input type="file" accept="application/pdf" multiple onChange={(e) => onAdd(e.target.files)} style={{ display: 'none' }} />
        Drop PDFs here, or click to add
      </label>
      <div className="kami-section">
        {files.map((f, i) => (
          <div className="kami-row" key={i} style={{ marginTop: '.35rem' }}>
            <span className="kami-muted" style={{ width: '1.5rem' }}>{i + 1}.</span>
            <span style={{ flex: 1, color: 'var(--kami-ink)' }}>{f.name}</span>
            <span className="kami-muted">{Math.round(f.size / 1024)} KB</span>
            <button className="kami-btn is-small" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
            <button className="kami-btn is-small" onClick={() => move(i, 1)} disabled={i === files.length - 1}>↓</button>
            <button className="kami-btn is-small" onClick={() => rm(i)}>&times;</button>
          </div>
        ))}
      </div>
      <button className="kami-btn is-primary kami-section" onClick={merge} disabled={busy || files.length < 2}>{busy ? 'Merging…' : `Merge ${files.length || ''} PDFs`}</button>
      {msg && <p className="kami-note kami-section">{msg}</p>}
      <p className="kami-note kami-section">Everything happens in your browser. PDFs are not uploaded.</p>
    </>
  );
}
