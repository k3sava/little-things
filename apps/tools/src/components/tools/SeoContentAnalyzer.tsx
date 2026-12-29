import { useState } from 'react';

function analyze(text: string, keyword: string) {
  const kw = keyword.trim().toLowerCase();
  const words = text.toLowerCase().match(/\b[\w']+\b/g) || [];
  const wc = words.length;
  const kwCount = kw ? words.filter((w) => w === kw).length : 0;
  const kwPhrase = kw && text.toLowerCase().includes(kw) ? (text.toLowerCase().split(kw).length - 1) : 0;
  const density = kw ? (kwCount / Math.max(1, wc)) * 100 : 0;
  const h1 = (text.match(/^# .+$/gm) || []).length;
  const h2 = (text.match(/^## .+$/gm) || []).length;
  const h3 = (text.match(/^### .+$/gm) || []).length;
  const para = text.split(/\n{2,}/).filter((p) => p.trim()).length;
  const sentences = (text.match(/[.!?]+(\s|$)/g) || []).length;
  const titleMatch = (text.match(/^# (.+)$/m) || [])[1] || '';
  const firstHas = kw && /^[\s\S]{0,200}/.test(text) && text.toLowerCase().slice(0, 200).includes(kw);
  const titleHas = !!titleMatch && titleMatch.toLowerCase().includes(kw);
  return { wc, sentences, para, h1, h2, h3, kwCount, kwPhrase, density, titleHas, firstHas, titleMatch };
}

export default function SeoContentAnalyzer() {
  const [text, setText] = useState('# How to format messy JSON\n\nFormat JSON in your browser without uploading it anywhere.\n\n## Why it matters\n\nMessy JSON is hard to read.\n\n## How it works\n\nPaste, format, copy.');
  const [keyword, setKeyword] = useState('format json');
  const a = analyze(text, keyword);
  const idealDensity = a.density >= 0.5 && a.density <= 2.5;
  const idealLength = a.wc >= 300 && a.wc <= 2500;

  return (
    <>
      <div className="kami-row">
        <span className="kami-label" style={{ width: '8rem' }}>target keyword</span>
        <input className="kami-input" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ flex: 1 }} />
      </div>
      <label className="kami-label kami-section" htmlFor="sa-in">content (Markdown)</label>
      <textarea id="sa-in" className="kami-textarea" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: '12rem' }} />
      <div className="kami-stats">
        <div className="kami-stat"><b>{a.wc}</b><span>words</span></div>
        <div className="kami-stat"><b>{a.sentences}</b><span>sentences</span></div>
        <div className="kami-stat"><b>{a.para}</b><span>paragraphs</span></div>
        <div className="kami-stat"><b>{a.h1} / {a.h2} / {a.h3}</b><span>h1 / h2 / h3</span></div>
        <div className="kami-stat"><b>{a.kwPhrase}</b><span>keyword phrase</span></div>
        <div className="kami-stat"><b>{a.density.toFixed(2)}%</b><span>density</span></div>
      </div>
      <div className="kami-section">
        <ul style={{ paddingLeft: '1.2rem', color: 'var(--kami-ink-dim)', lineHeight: 1.7 }}>
          <li>{a.h1 === 1 ? '✓ Exactly one H1.' : a.h1 === 0 ? '✗ Missing H1 — add `# Title` at the top.' : `✗ ${a.h1} H1s — keep just one.`}</li>
          <li>{a.h2 >= 2 ? '✓ Multiple H2 sections — good chunking.' : '✗ Few H2s — break the body into 3+ H2 passages.'}</li>
          <li>{a.titleHas ? '✓ Keyword in the title.' : '✗ Keyword not in the H1 — add it naturally.'}</li>
          <li>{a.firstHas ? '✓ Keyword in the first ~200 chars.' : '✗ Keyword not in the opening — lead with it once.'}</li>
          <li>{idealDensity ? '✓ Keyword density in the natural 0.5-2.5% range.' : a.density > 2.5 ? '✗ Density above 2.5% — reads as stuffing.' : '✗ Density under 0.5% — mention it 2-3 more times.'}</li>
          <li>{idealLength ? '✓ Length in the 300-2500-word sweet spot.' : a.wc < 300 ? '✗ Under 300 words — add depth.' : '✗ Over 2500 words — consider splitting.'}</li>
        </ul>
      </div>
    </>
  );
}
