import { useState } from 'react';

const CHECKS: { label: string; weight: number; help: string }[] = [
  { label: 'Answer-first TL;DR (<200 tokens) above the fold', weight: 12, help: 'Crawlers and answer engines extract the first passage; lead with the answer.' },
  { label: 'H2-bounded passages, one answer per H2', weight: 10, help: 'AI chunks at the passage, not the page.' },
  { label: '/llms.txt exists at site root or under a known path', weight: 8, help: 'Directly machine-readable enumeration of pages.' },
  { label: 'robots.txt explicitly allows GPTBot, ClaudeBot, PerplexityBot', weight: 6, help: "Don't gate the answer engines." },
  { label: 'Per-page JSON-LD (WebPage / SoftwareApplication / FAQPage)', weight: 10, help: 'Schema is still load-bearing for citations.' },
  { label: 'Canonical URL set in <head>', weight: 6, help: 'Prevents AI from picking the wrong URL.' },
  { label: 'TTFB under ~500 ms for AI-bot user agents', weight: 8, help: 'TTFB above ~1.5s = silent 499 exclusion before the page is judged.' },
  { label: 'Markdown variant served via UA negotiation', weight: 6, help: '~80% token savings vs HTML; more signal survives context.' },
  { label: 'FAQ section with question-as-H3 + plain-answer pattern', weight: 8, help: 'Lifts AI citation for question-shaped queries.' },
  { label: 'First-hand practitioner voice + named author schema', weight: 10, help: 'First-hand experience is its own E-E-A-T primitive.' },
  { label: 'External mentions in real communities (Reddit / dev posts)', weight: 10, help: 'AEO is decided off-domain; on-domain alone caps you.' },
  { label: 'One canonical page per concept (no -free / -online variants)', weight: 6, help: 'March 2026 core update penalized fragmented utility pages.' },
];

export default function AeoReadinessScorer() {
  const [state, setState] = useState<boolean[]>(() => CHECKS.map(() => false));
  const score = state.reduce((sum, on, i) => sum + (on ? CHECKS[i].weight : 0), 0);
  const max = CHECKS.reduce((s, c) => s + c.weight, 0);
  const pct = Math.round((score / max) * 100);
  const verdict = pct >= 85 ? 'Strong — keep iterating on copy quality.'
    : pct >= 60 ? 'Solid foundation. Fix the gaps in the heaviest signals.'
    : pct >= 35 ? 'Half-built. Crawlers see you; engines may skip the page.'
    : 'Most signals missing. Ship the infrastructure first, then the content.';

  return (
    <>
      <div className="kami-stats">
        <div className="kami-stat"><b>{score}</b><span>score / {max}</span></div>
        <div className="kami-stat"><b style={{ color: pct >= 60 ? 'var(--kami-ok)' : pct >= 35 ? 'var(--kami-warn)' : 'var(--kami-danger)' }}>{pct}%</b><span>complete</span></div>
        <div className="kami-stat"><b>{state.filter(Boolean).length} / {CHECKS.length}</b><span>signals on</span></div>
      </div>
      <p className="kami-note kami-section">{verdict}</p>
      <div className="kami-section">
        {CHECKS.map((c, i) => (
          <label key={i} className="kami-row" style={{ padding: '.45rem 0', borderBottom: '1px solid var(--kami-border)', cursor: 'pointer' }}>
            <input type="checkbox" checked={state[i]} onChange={(e) => setState(state.map((v, j) => j === i ? e.target.checked : v))} style={{ marginRight: '.5rem' }} />
            <span style={{ flex: 1 }}>{c.label} <span className="kami-muted">({c.weight})</span></span>
          </label>
        ))}
      </div>
      <details className="kami-section">
        <summary className="kami-label" style={{ cursor: 'pointer' }}>Why each signal counts</summary>
        <ul style={{ paddingLeft: '1.2rem', color: 'var(--kami-ink-dim)', marginTop: '.5rem', lineHeight: 1.6 }}>
          {CHECKS.map((c) => <li key={c.label}><b style={{ color: 'var(--kami-ink)' }}>{c.label}:</b> {c.help}</li>)}
        </ul>
      </details>
    </>
  );
}
