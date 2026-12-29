import { useEffect, useRef, useState } from 'react';

export default function OgImage() {
  const [title, setTitle] = useState('Format messy JSON in one paste');
  const [subtitle, setSubtitle] = useState('kamicrafts / open — no login, no ads');
  const [bg, setBg] = useState('#0a0f0d');
  const [fg, setFg] = useState('#5df2a6');
  const [accent, setAccent] = useState('#5df2a6');
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const w = 1200, h = 630;
    c.width = w; c.height = h;
    const ctx = c.getContext('2d'); if (!ctx) return;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    // accent rule
    ctx.fillStyle = accent; ctx.fillRect(72, h - 88, 56, 6);
    // brand mark
    ctx.fillStyle = accent; ctx.font = '700 28px "SF Mono", Menlo, monospace'; ctx.textBaseline = 'top';
    ctx.fillText('> kamicrafts / open', 72, 72);
    // title
    ctx.fillStyle = fg; ctx.font = '700 78px "SF Mono", Menlo, monospace'; ctx.textBaseline = 'top';
    wrap(ctx, title, 72, 200, w - 144, 92);
    // subtitle
    ctx.fillStyle = fg; ctx.globalAlpha = 0.55; ctx.font = '32px "SF Mono", Menlo, monospace';
    ctx.fillText(subtitle, 72, h - 152); ctx.globalAlpha = 1;
  }, [title, subtitle, bg, fg, accent]);

  function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
    const words = text.split(/\s+/);
    let line = ''; let yy = y;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = w; }
      else { line = test; }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function download() {
    const c = ref.current; if (!c) return;
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'og.png'; a.click();
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '6rem' }}>title</span>
        <input className="kami-input" value={title} onChange={(e) => setTitle(e.target.value)} style={{ flex: 1 }} />
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '6rem' }}>subtitle</span>
        <input className="kami-input" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} style={{ flex: 1 }} />
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '6rem' }}>bg</span>
        <input type="color" className="kami-input" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <span className="kami-label">text</span>
        <input type="color" className="kami-input" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <span className="kami-label">accent</span>
        <input type="color" className="kami-input" value={accent} onChange={(e) => setAccent(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
      </div>
      <div className="kami-section" style={{ background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)', padding: '1rem' }}>
        <canvas ref={ref} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 'var(--kami-radius)' }} />
      </div>
      <button className="kami-btn is-primary kami-section" onClick={download}>Download 1200×630 PNG</button>
    </>
  );
}
