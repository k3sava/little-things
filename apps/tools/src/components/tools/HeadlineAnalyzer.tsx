import { useState } from 'react';

const EMOTIONAL = new Set('amazing best better bold breakthrough easy effortless essential exclusive fast free full great honest huge important incredible insane killer new perfect powerful proven quick real remarkable rich shocking simple smart strong stunning sudden surprising true trusted ultimate unique unstoppable winning'.split(' '));
const POWER = new Set('act announce believe build change create deliver discover earn ensure explore find guarantee help improve increase launch learn make master prove reach reveal save scale ship solve start stop transform win'.split(' '));
const COMMON = new Set('a an and as at be but by for from has have he her his i in is it its of on or she that the their they this to was we were will with you your'.split(' '));

export default function HeadlineAnalyzer() {
  const [h, setH] = useState('Format messy JSON in one paste — no login, no ads');
  const words = h.toLowerCase().match(/[a-z']+/g) || [];
  const wc = words.length;
  const cc = h.length;
  const emo = words.filter((w) => EMOTIONAL.has(w)).length;
  const pow = words.filter((w) => POWER.has(w)).length;
  const common = words.filter((w) => COMMON.has(w)).length;
  const uncommonPct = wc > 0 ? Math.round(((wc - common) / wc) * 100) : 0;
  const lengthScore = wc >= 6 && wc <= 12 ? 25 : (wc < 6 ? 10 : 14);
  const score = Math.min(100, emo * 12 + pow * 9 + (uncommonPct / 4) + lengthScore);

  const tips: string[] = [];
  if (wc < 6) tips.push('Most strong headlines run 6-12 words. This is on the short side.');
  if (wc > 12) tips.push('Most strong headlines run 6-12 words. This may be a sentence, not a hook.');
  if (emo === 0) tips.push('No emotional words detected — adding one tasteful "essential" or "honest" word lifts response.');
  if (pow === 0) tips.push('No verb-power detected — try starting with a strong verb (Format, Find, Make).');
  if (uncommonPct < 50) tips.push('More than half the words are common filler — trim the obvious and lead with the unique.');

  return (
    <>
      <label className="kami-label" htmlFor="ha-in">your headline</label>
      <textarea id="ha-in" className="kami-textarea" value={h} onChange={(e) => setH(e.target.value)} style={{ minHeight: '4rem' }} />
      <div className="kami-stats">
        <div className="kami-stat"><b>{Math.round(score)}</b><span>score / 100</span></div>
        <div className="kami-stat"><b>{wc}</b><span>words ({cc} chars)</span></div>
        <div className="kami-stat"><b>{emo}</b><span>emotional words</span></div>
        <div className="kami-stat"><b>{pow}</b><span>power verbs</span></div>
        <div className="kami-stat"><b>{uncommonPct}%</b><span>uncommon words</span></div>
      </div>
      {tips.length > 0 && (
        <div className="kami-section">
          <span className="kami-label">notes</span>
          <ul style={{ paddingLeft: '1.2rem', color: 'var(--kami-ink-dim)', marginTop: '.4rem', lineHeight: 1.6 }}>
            {tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      )}
    </>
  );
}
