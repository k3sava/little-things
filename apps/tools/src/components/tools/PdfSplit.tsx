import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';

function parseRanges(s: string, total: number): number[] {
  const out: number[] = [];
  for (const part of s.split(/[,\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Math.max(1, Math.min(total, parseInt(m[1], 10)));
      const b = Math.max(1, Math.min(total, parseInt(m[2], 10)));
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.push(i);
    } else if (/^\d+$/.test(part)) {
      const n = Math.max(1, Math.min(total, parseInt(part, 10)));
      out.push(n);
    }
  }
  return Array.from(new Set(out)).sort((a, b) => a - b);
}

export default function PdfSplit() {
  const [file, setFile] = useState<File | null>(null);
  const [total, setTotal] = useState(0);
  const [ranges, setRanges] = useState('1-3, 5');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  async function pick(f: File | null) {
    setFile(f); setMsg(''); setTotal(0);
    if (!f) return;
    try { const src = await PDFDocument.load(new Uint8Array(await f.arrayBuffer())); setTotal(src.getPageCount()); }
    catch (e) { setMsg('Could not read PDF: ' + (e as Error).message); }
  }
  async function split() {
    if (!file) return;
    setBusy(true); setMsg('');
    try {
      const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const want = parseRanges(ranges, src.getPageCount()).map((n) => n - 1);
      if (!want.length) throw new Error('No valid page numbers in your range.');
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, want);
      pages.forEach((p) => out.addPage(p));
      const blob = new Blob([await out.save()], { type: 'application/pdf' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name.replace(/\.pdf$/i, '') + '-split.pdf'; a.click();
      URL.revokeObjectURL(a.href);
      setMsg(`Extracted ${want.length} page${want.length === 1 ? '' : 's'}.`);
    } catch (e) { setMsg('Error: ' + (e as Error).message); }
    setBusy(false);
  }

  return (
    <>
      <label className="kami-out" style={{ display: 'block', textAlign: 'center', padding: '1.4rem', cursor: 'pointer', border: '2px dashed var(--kami-border-strong)' }}
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0] || null); }}>
        <input type="file" accept="application/pdf" onChange={(e) => pick(e.target.files?.[0] || null)} style={{ display: 'none' }} />
        {file ? `${file.name} — ${total} pages` : 'Drop a PDF here, or click to pick'}
      </label>
      <div className="kami-row kami-section">
        <span className="kami-label" style={{ width: '6rem' }}>pages</span>
        <input className="kami-input" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="e.g. 1-3, 5, 8-10" style={{ flex: 1 }} />
      </div>
      <button className="kami-btn is-primary kami-section" onClick={split} disabled={busy || !file}>{busy ? 'Splitting…' : 'Extract pages'}</button>
      {msg && <p className="kami-note kami-section">{msg}</p>}
    </>
  );
}
