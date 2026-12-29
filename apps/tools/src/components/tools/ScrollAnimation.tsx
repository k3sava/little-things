import { useState } from 'react';

const PRESETS: Record<string, string> = {
  'reveal on scroll': `@keyframes reveal {\n  from { opacity: 0; transform: translateY(24px); }\n  to   { opacity: 1; transform: translateY(0); }\n}\n.reveal {\n  animation: reveal both;\n  animation-timeline: view();\n  animation-range: entry 0% cover 35%;\n}`,
  'parallax slide': `@keyframes parallax {\n  from { transform: translateY(-20%); }\n  to   { transform: translateY(20%); }\n}\n.parallax {\n  animation: parallax both linear;\n  animation-timeline: view();\n  animation-range: cover 0% cover 100%;\n}`,
  'progress bar': `@keyframes fill {\n  from { width: 0%; }\n  to   { width: 100%; }\n}\n.progress {\n  animation: fill both linear;\n  animation-timeline: scroll(root);\n}`,
  'rotate on scroll': `@keyframes spin {\n  from { transform: rotate(0deg); }\n  to   { transform: rotate(360deg); }\n}\n.spin {\n  animation: spin both linear;\n  animation-timeline: view();\n}`,
};

export default function ScrollAnimation() {
  const [preset, setPreset] = useState('reveal on scroll');
  const [copied, setCopied] = useState(false);
  const css = PRESETS[preset];
  async function copy() { try { await navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">preset</span>
        {Object.keys(PRESETS).map((k) => <button key={k} className="kami-pill" aria-pressed={preset === k} onClick={() => setPreset(k)}>{k}</button>)}
      </div>
      <label className="kami-label kami-section">CSS (scroll-driven animations — modern browsers)</label>
      <div className="kami-out">{css}</div>
      <button className="kami-btn is-primary kami-section" onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</button>
      <p className="kami-note kami-section"><b>Heads up:</b> <code>animation-timeline: view()/scroll()</code> is supported in Chrome and Edge (115+) and Safari TP. Firefox is rolling it out. For broader support, fall back to IntersectionObserver + class toggle.</p>
    </>
  );
}
