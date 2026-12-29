import { useEffect, useRef, useState } from 'react';

const SIZES = [32, 64, 128, 256] as const;

export default function Favicon() {
  const [kind, setKind] = useState<'text' | 'emoji'>('emoji');
  const [text, setText] = useState('🌿');
  const [bg, setBg] = useState('#0a0f0d');
  const [fg, setFg] = useState('#5df2a6');
  const [rounded, setRounded] = useState(true);

  const r32 = useRef<HTMLCanvasElement | null>(null);
  const r64 = useRef<HTMLCanvasElement | null>(null);
  const r128 = useRef<HTMLCanvasElement | null>(null);
  const r256 = useRef<HTMLCanvasElement | null>(null);
  const refs = [r32, r64, r128, r256];

  useEffect(() => {
    SIZES.forEach((size, i) => {
      const c = refs[i].current; if (!c) return;
      c.width = size; c.height = size;
      const ctx = c.getContext('2d'); if (!ctx) return;
      ctx.clearRect(0, 0, size, size);
      if (rounded) {
        ctx.beginPath();
        const radius = size * 0.18;
        ctx.moveTo(radius, 0);
        ctx.arcTo(size, 0, size, size, radius);
        ctx.arcTo(size, size, 0, size, radius);
        ctx.arcTo(0, size, 0, 0, radius);
        ctx.arcTo(0, 0, size, 0, radius);
        ctx.closePath(); ctx.clip();
      }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = fg;
      ctx.font = `${size * (kind === 'emoji' ? 0.7 : 0.6)}px ${kind === 'emoji' ? '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' : 'system-ui,sans-serif'}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((text || '?').slice(0, 2), size / 2, size / 2 + size * 0.02);
    });
  }, [text, bg, fg, rounded, kind]);

  function download(idx: number) {
    const c = refs[idx].current; if (!c) return;
    const url = c.toDataURL('image/png');
    const a = document.createElement('a'); a.href = url; a.download = `favicon-${SIZES[idx]}.png`; a.click();
  }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">type</span>
        <button className="kami-pill" aria-pressed={kind === 'emoji'} onClick={() => { setKind('emoji'); setText('🌿'); }}>emoji</button>
        <button className="kami-pill" aria-pressed={kind === 'text'} onClick={() => { setKind('text'); setText('K'); }}>letter</button>
        <input className="kami-input" value={text} onChange={(e) => setText(e.target.value)} style={{ width: '5rem', textAlign: 'center', fontSize: '1.2rem' }} maxLength={4} />
      </div>
      <div className="kami-row">
        <span className="kami-label">bg</span>
        <input type="color" className="kami-input" value={bg} onChange={(e) => setBg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <span className="kami-label">fg</span>
        <input type="color" className="kami-input" value={fg} onChange={(e) => setFg(e.target.value)} style={{ width: '3rem', padding: 0, height: '2.2rem' }} />
        <button className="kami-pill" aria-pressed={rounded} onClick={() => setRounded(!rounded)}>rounded</button>
      </div>
      <div className="kami-section" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', placeItems: 'center', padding: '1.4rem', background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)' }}>
        <div style={{ textAlign: 'center' }}><canvas ref={r32} style={{ display: 'block', margin: 'auto' }} /><button className="kami-btn is-small kami-section" onClick={() => download(0)}>32px</button></div>
        <div style={{ textAlign: 'center' }}><canvas ref={r64} style={{ display: 'block', margin: 'auto' }} /><button className="kami-btn is-small kami-section" onClick={() => download(1)}>64px</button></div>
        <div style={{ textAlign: 'center' }}><canvas ref={r128} style={{ display: 'block', margin: 'auto' }} /><button className="kami-btn is-small kami-section" onClick={() => download(2)}>128px</button></div>
        <div style={{ textAlign: 'center' }}><canvas ref={r256} style={{ display: 'block', margin: 'auto' }} /><button className="kami-btn is-small kami-section" onClick={() => download(3)}>256px</button></div>
      </div>
    </>
  );
}
