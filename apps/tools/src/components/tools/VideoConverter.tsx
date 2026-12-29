import { useState } from 'react';

type Out = 'video/webm' | 'video/mp4';
const OUTS: { id: Out; label: string; ext: string }[] = [
  { id: 'video/webm', label: 'WebM (VP9)', ext: 'webm' },
  { id: 'video/mp4', label: 'MP4', ext: 'mp4' },
];

function pickCodec(format: Out) {
  if (format === 'video/webm') {
    if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')) return 'video/webm;codecs=vp9,opus';
    return 'video/webm';
  }
  if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')) return 'video/mp4;codecs=avc1.42E01E,mp4a.40.2';
  return 'video/mp4';
}

export default function VideoConverter() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<Out>('video/webm');
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [out, setOut] = useState<{ url: string; name: string; size: number } | null>(null);
  const [err, setErr] = useState('');

  async function convert(f: File | null) {
    setOut(null); setErr(''); if (!f) return;
    setFile(f); setBusy(true); setPct(0);
    try {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(f); video.muted = true; video.playsInline = true;
      await new Promise<void>((res, rej) => { video.onloadedmetadata = () => res(); video.onerror = () => rej(new Error('Cannot read video')); });
      const stream = (video as any).captureStream();
      const mime = pickCodec(format);
      if (!MediaRecorder.isTypeSupported(mime)) throw new Error(`${format} not supported in this browser`);
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4_000_000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<void>((res) => { rec.onstop = () => res(); });
      rec.start(250);
      video.currentTime = 0; await video.play();
      const tick = setInterval(() => { if (video.duration) setPct(Math.min(99, (video.currentTime / video.duration) * 100)); }, 200);
      await new Promise<void>((res) => { video.onended = () => res(); });
      clearInterval(tick);
      rec.stop(); await done;
      const blob = new Blob(chunks, { type: mime });
      const ext = OUTS.find((x) => x.id === format)!.ext;
      setOut({ url: URL.createObjectURL(blob), name: f.name.replace(/\.[^.]+$/, '') + '.' + ext, size: blob.size });
      setPct(100);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">to</span>
        {OUTS.map((o) => <button key={o.id} className="kami-pill" aria-pressed={format === o.id} onClick={() => setFormat(o.id)}>{o.label}</button>)}
      </div>
      <label className="kami-out kami-section" style={{ display: 'block', textAlign: 'center', padding: '1.4rem', cursor: 'pointer', border: '2px dashed var(--kami-border-strong)' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); convert(e.dataTransfer.files[0] || null); }}>
        <input type="file" accept="video/*" onChange={(e) => convert(e.target.files?.[0] || null)} style={{ display: 'none' }} />
        {busy ? `Converting… ${pct.toFixed(0)}%` : file ? `${file.name} (${Math.round(file.size / 1024)} KB) — convert another by dropping` : 'Drop a short video here, or click to pick'}
      </label>
      {err && <p className="kami-error kami-section">{err}</p>}
      {busy && (
        <div className="kami-bar kami-section"><div className="kami-bar-fill" style={{ width: `${pct}%` }} /></div>
      )}
      {out && (
        <>
          <video src={out.url} controls className="kami-section" style={{ width: '100%', borderRadius: 'var(--kami-radius-lg)', border: '1px solid var(--kami-border)' }} />
          <a className="kami-btn is-primary kami-section" href={out.url} download={out.name}>Download {Math.round(out.size / 1024)} KB</a>
        </>
      )}
      <p className="kami-note kami-section">Conversion uses your browser's MediaRecorder API — quality and supported codecs vary by browser. Long videos are slow because they play through in real time.</p>
    </>
  );
}
