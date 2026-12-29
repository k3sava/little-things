import { useEffect, useRef, useState } from 'react';

const GRADS = [
  'linear-gradient(135deg, #5e5ce6, #ff5ce6, #5cf2a6)',
  'linear-gradient(135deg, #0a84ff, #34c759)',
  'linear-gradient(135deg, #1c1c1e, #3a3a3f)',
  'linear-gradient(135deg, #ffd54a, #ff8a4a)',
  'linear-gradient(135deg, #5df2a6, #06182a)',
];

export default function ScreenshotBeautifier() {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [pad, setPad] = useState(80);
  const [radius, setRadius] = useState(16);
  const [shadow, setShadow] = useState(40);
  const [bg, setBg] = useState(GRADS[0]);
  const ref = useRef<HTMLCanvasElement | null>(null);

  function pick(f: File | null) {
    if (!f) return;
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => { setImg(im); URL.revokeObjectURL(url); };
    im.src = url;
  }

  useEffect(() => {
    const c = ref.current; if (!c || !img) return;
    const w = img.naturalWidth + pad * 2;
    const h = img.naturalHeight + pad * 2;
    c.width = w; c.height = h;
    const ctx = c.getContext('2d'); if (!ctx) return;
    // background gradient (parse linear-gradient simple form)
    const m = /linear-gradient\(([^,]+),(.+)\)/.exec(bg);
    if (m) {
      const stops = m[2].split(',').map((s) => s.trim());
      const g = ctx.createLinearGradient(0, 0, w, h);
      stops.forEach((s, i) => g.addColorStop(i / Math.max(1, stops.length - 1), s));
      ctx.fillStyle = g;
    } else { ctx.fillStyle = '#0a0f0d'; }
    ctx.fillRect(0, 0, w, h);
    // shadow + image
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = shadow; ctx.shadowOffsetY = shadow / 3;
    // rounded clip
    const x = pad, y = pad, iw = img.naturalWidth, ih = img.naturalHeight;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + iw, y, x + iw, y + ih, radius);
    ctx.arcTo(x + iw, y + ih, x, y + ih, radius);
    ctx.arcTo(x, y + ih, x, y, radius);
    ctx.arcTo(x, y, x + iw, y, radius);
    ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + iw, y, x + iw, y + ih, radius);
    ctx.arcTo(x + iw, y + ih, x, y + ih, radius);
    ctx.arcTo(x, y + ih, x, y, radius);
    ctx.arcTo(x, y, x + iw, y, radius);
    ctx.closePath(); ctx.clip();
    ctx.drawImage(img, x, y);
    ctx.restore();
  }, [img, pad, radius, shadow, bg]);

  function download() {
    const c = ref.current; if (!c) return;
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'screenshot.png'; a.click();
  }

  return (
    <>
      <label className="kami-out" style={{ display: 'block', textAlign: 'center', padding: '1.4rem', cursor: 'pointer', border: '2px dashed var(--kami-border-strong)' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0] || null); }}>
        <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0] || null)} style={{ display: 'none' }} />
        {img ? `${img.naturalWidth} × ${img.naturalHeight} — replace by dropping another` : 'Drop a screenshot here, or click to pick'}
      </label>
      <div className="kami-row kami-section">
        <span className="kami-label">padding</span>
        <input type="range" min={0} max={200} value={pad} onChange={(e) => setPad(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted">{pad}px</span>
        <span className="kami-label">radius</span>
        <input type="range" min={0} max={48} value={radius} onChange={(e) => setRadius(Number(e.target.value))} style={{ width: '8rem' }} />
        <span className="kami-muted">{radius}px</span>
      </div>
      <div className="kami-row">
        <span className="kami-label">shadow</span>
        <input type="range" min={0} max={120} value={shadow} onChange={(e) => setShadow(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted">{shadow}px</span>
      </div>
      <div className="kami-row">
        <span className="kami-label">bg</span>
        {GRADS.map((g, i) => (
          <button key={i} aria-label={`Background ${i + 1}`} onClick={() => setBg(g)} style={{ width: '40px', height: '28px', borderRadius: '6px', border: bg === g ? '2px solid var(--kami-accent)' : '1px solid var(--kami-border)', background: g, cursor: 'pointer' }} />
        ))}
      </div>
      {img && (
        <>
          <div className="kami-section" style={{ background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)', padding: '1rem' }}>
            <canvas ref={ref} style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>
          <button className="kami-btn is-primary kami-section" onClick={download}>Download PNG</button>
        </>
      )}
    </>
  );
}
