import { useState } from 'react';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';
const FORMATS: { id: Format; label: string; ext: string }[] = [
  { id: 'image/png', label: 'PNG', ext: 'png' },
  { id: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { id: 'image/webp', label: 'WebP', ext: 'webp' },
];

export default function ImageConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<Format>('image/webp');
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ url: string; size: number; name: string } | null>(null);

  async function convert(f: File | null) {
    setOut(null); if (!f) return;
    setFile(f); setBusy(true);
    try {
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.src = url;
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      if (format === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(img, 0, 0);
      const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), format, quality)!);
      URL.revokeObjectURL(url);
      const ext = FORMATS.find((x) => x.id === format)!.ext;
      const dlUrl = URL.createObjectURL(blob);
      setOut({ url: dlUrl, size: blob.size, name: f.name.replace(/\.[^.]+$/, '') + '.' + ext });
    } catch { /* noop */ }
    setBusy(false);
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">to</span>
        {FORMATS.map((f) => <button key={f.id} className="kami-pill" aria-pressed={format === f.id} onClick={() => setFormat(f.id)}>{f.label}</button>)}
        {format !== 'image/png' && (
          <>
            <span className="kami-label">quality</span>
            <input type="range" min={0.4} max={1} step={0.05} value={quality} onChange={(e) => setQuality(Number(e.target.value))} style={{ width: '10rem' }} />
            <span className="kami-muted">{(quality * 100).toFixed(0)}%</span>
          </>
        )}
      </div>
      <label className="kami-out kami-section" style={{ display: 'block', textAlign: 'center', padding: '1.4rem', cursor: 'pointer', border: '2px dashed var(--kami-border-strong)' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); convert(e.dataTransfer.files[0] || null); }}>
        <input type="file" accept="image/*" onChange={(e) => convert(e.target.files?.[0] || null)} style={{ display: 'none' }} />
        {busy ? 'Converting…' : file ? `${file.name} (${Math.round(file.size / 1024)} KB) — re-convert by dropping another` : 'Drop an image here, or click to pick'}
      </label>
      {out && (
        <>
          <p className="kami-note kami-section">Converted: {Math.round(out.size / 1024)} KB</p>
          <a className="kami-btn is-primary" href={out.url} download={out.name}>Download {out.name}</a>
        </>
      )}
    </>
  );
}
