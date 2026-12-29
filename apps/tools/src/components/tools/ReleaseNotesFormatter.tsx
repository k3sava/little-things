import { useState } from 'react';

const CATEGORIES = ['Added', 'Improved', 'Fixed', 'Changed', 'Removed'];

function categorize(line: string): string {
  const l = line.toLowerCase();
  if (/^(add|new|introduce|launch|ship)/.test(l)) return 'Added';
  if (/^(improve|upgrade|enhance|polish|refine|update)/.test(l)) return 'Improved';
  if (/^(fix|repair|resolve|patch|hotfix)/.test(l)) return 'Fixed';
  if (/^(change|move|rename|rework|refactor)/.test(l)) return 'Changed';
  if (/^(remove|delete|drop|deprecate)/.test(l)) return 'Removed';
  return 'Improved';
}

export default function ReleaseNotesFormatter() {
  const [version, setVersion] = useState('v1.4.0');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [input, setInput] = useState('add per-skin verification\nfix filter pills not hiding cards\nimprove tool sidebar layout\nremove dead aggregate-toys fetch');
  const [copied, setCopied] = useState(false);

  const lines = input.split('\n').map((l) => l.trim().replace(/^[-*]\s*/, '')).filter(Boolean);
  const byCat = new Map<string, string[]>();
  for (const l of lines) {
    const c = categorize(l);
    if (!byCat.has(c)) byCat.set(c, []);
    byCat.get(c)!.push(l[0].toUpperCase() + l.slice(1));
  }

  const md = [
    `## ${version} — ${date}`,
    '',
    ...CATEGORIES.flatMap((c) => byCat.has(c) ? [`### ${c}`, ...byCat.get(c)!.map((l) => `- ${l}`), ''] : []),
  ].join('\n').trim();

  async function copy() { try { await navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div className="kami-row">
        <span className="kami-label">version</span>
        <input className="kami-input" value={version} onChange={(e) => setVersion(e.target.value)} style={{ width: '8rem', flexShrink: 0 }} />
        <span className="kami-label">date</span>
        <input className="kami-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: '14rem', flexShrink: 0 }} />
      </div>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label" htmlFor="rn-in">raw bullets (one per line; verbs categorize automatically)</label>
          <textarea id="rn-in" className="kami-textarea" value={input} onChange={(e) => setInput(e.target.value)} placeholder={'add ...\nfix ...\nremove ...'} />
        </div>
        <div className="kami-io-col">
          <label className="kami-label">formatted (Markdown)</label>
          <div className="kami-out">{md}</div>
          <button className="kami-btn is-primary" onClick={copy}>{copied ? 'Copied' : 'Copy Markdown'}</button>
        </div>
      </div>
    </>
  );
}
