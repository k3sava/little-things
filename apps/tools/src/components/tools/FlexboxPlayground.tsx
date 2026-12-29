import { useState } from 'react';

const DIR = ['row', 'row-reverse', 'column', 'column-reverse'] as const;
const WRAP = ['nowrap', 'wrap', 'wrap-reverse'] as const;
const JUST = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'] as const;
const ALIGN = ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'] as const;

export default function FlexboxPlayground() {
  const [direction, setDirection] = useState<typeof DIR[number]>('row');
  const [wrap, setWrap] = useState<typeof WRAP[number]>('wrap');
  const [justify, setJustify] = useState<typeof JUST[number]>('flex-start');
  const [align, setAlign] = useState<typeof ALIGN[number]>('stretch');
  const [gap, setGap] = useState(8);
  const [items, setItems] = useState(5);
  const [copied, setCopied] = useState(false);

  const css = `display: flex;\nflex-direction: ${direction};\nflex-wrap: ${wrap};\njustify-content: ${justify};\nalign-items: ${align};\ngap: ${gap}px;`;
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  function Row({ label, opts, value, set }: { label: string; opts: readonly string[]; value: string; set: (v: any) => void }) {
    return (
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>{label}</span>
        {opts.map((o) => <button key={o} className="kami-pill" aria-pressed={value === o} onClick={() => set(o)}>{o}</button>)}
      </div>
    );
  }

  return (
    <>
      <Row label="flex-direction" opts={DIR} value={direction} set={setDirection} />
      <Row label="flex-wrap" opts={WRAP} value={wrap} set={setWrap} />
      <Row label="justify-content" opts={JUST} value={justify} set={setJustify} />
      <Row label="align-items" opts={ALIGN} value={align} set={setAlign} />
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>gap</span>
        <input type="range" min={0} max={40} value={gap} onChange={(e) => setGap(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{gap}px</span>
      </div>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>items</span>
        <input type="range" min={1} max={10} value={items} onChange={(e) => setItems(Number(e.target.value))} style={{ flex: 1 }} />
        <span className="kami-muted" style={{ width: '3rem', textAlign: 'right' }}>{items}</span>
      </div>
      <div className="kami-section" style={{ minHeight: '220px', padding: '1rem', background: 'var(--kami-surface-2)', border: '1px solid var(--kami-border)', borderRadius: 'var(--kami-radius-lg)', display: 'flex', flexDirection: direction, flexWrap: wrap, justifyContent: justify, alignItems: align, gap: `${gap}px` }}>
        {Array.from({ length: items }).map((_, i) => (
          <div key={i} style={{ width: '64px', height: `${40 + (i % 3) * 24}px`, background: 'var(--kami-accent)', color: 'var(--kami-accent-ink)', display: 'grid', placeItems: 'center', borderRadius: '4px', fontFamily: 'var(--kami-font-mono)', fontSize: '.9rem' }}>{i + 1}</div>
        ))}
      </div>
      <label className="kami-label kami-section">CSS</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
    </>
  );
}
