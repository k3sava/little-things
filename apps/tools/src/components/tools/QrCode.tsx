import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

export default function QrCode() {
  const [text, setText] = useState('https://tools.iamkesava.com/open');
  const [size, setSize] = useState(320);
  const [fg, setFg] = useState('#0a0f0d');
  const [bg, setBg] = useState('#5df2a6');
  const [margin, setMargin] = useState(2);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !text.trim()) return;
    QRCode.toCanvas(canvasRef.current, text, { width: size, margin, color: { dark: fg, light: bg } }).catch(() => { /* noop */ });
  }, [text, size, fg, bg, margin]);

  function download() {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a'); a.href = url; a.download = 'qr.png'; a.click();
  }

  return (
    <>
      <label className="kami-label" htmlFor="qr-in">URL or text</label>
      <textarea id="qr-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: '4rem' }} />
      <div className="kami-row kami-section">
        <span className="kami-label">size</span>
        <input type="range" min={120} max={600} step={20} value={size} onChange={(e) => setSize(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted">{size}px</span>
        <span className="kami-label">margin</span>
        <input type="range" min={0} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} style={{ width: '8rem' }} />
        <span className="kami-muted">{margin}</span>
      </div>
      <div className="kami-row">
        <span className="kami-label">foreground</span>
        <input type="color" className="kami-input" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <input className="kami-input" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: '7rem' }} />
        <span className="kami-label">background</span>
        <input type="color" className="kami-input" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <input className="kami-input" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: '7rem' }} />
      </div>
      <div className="kami-section" style={{ display: 'grid', placeItems: 'center', padding: '1.4rem', background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)' }}>
        <canvas ref={canvasRef} style={{ maxWidth: '100%' }} />
      </div>
      <button className="kami-btn is-primary kami-section" onClick={download}>Download PNG</button>
    </>
  );
}
