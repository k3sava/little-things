import { useState } from 'react';

// Abramowitz & Stegun normal CDF approximation, good to ~7e-8
function normalCdf(z: number) {
  const b1 = 0.319381530, b2 = -0.356563782, b3 = 1.781477937, b4 = -1.821255978, b5 = 1.330274429;
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-z * z / 2);
  const p = d * (b1 * t + b2 * t ** 2 + b3 * t ** 3 + b4 * t ** 4 + b5 * t ** 5);
  return z > 0 ? 1 - p : p;
}

function pct(n: number) { return (n * 100).toFixed(2) + '%'; }

export default function AbTestCalculator() {
  const [aN, setAN] = useState(1000);
  const [aC, setAC] = useState(80);
  const [bN, setBN] = useState(1000);
  const [bC, setBC] = useState(102);

  const aRate = aN > 0 ? aC / aN : 0;
  const bRate = bN > 0 ? bC / bN : 0;
  const pPool = (aC + bC) / (aN + bN);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / aN + 1 / bN)) || Infinity;
  const z = (bRate - aRate) / se;
  const pVal = 2 * (1 - normalCdf(Math.abs(z)));
  const lift = aRate > 0 ? ((bRate - aRate) / aRate) * 100 : 0;
  const significant = pVal < 0.05;
  const verdict =
    !aN || !bN ? 'Add sample sizes to compare.'
    : significant ? (bRate > aRate ? `B beats A — statistically significant (p < 0.05). Lift ${lift.toFixed(1)}%.`
                                   : `A beats B — statistically significant (p < 0.05). Lift ${lift.toFixed(1)}%.`)
    : `Not significant yet (p = ${pVal.toFixed(3)}). Keep running, or accept the null.`;

  return (
    <>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label">variant A</label>
          <div className="kami-row">
            <span className="kami-muted">visitors</span>
            <input className="kami-input" type="number" min={0} value={aN} onChange={(e) => setAN(Math.max(0, Number(e.target.value) || 0))} style={{ width: '8rem' }} />
            <span className="kami-muted">conversions</span>
            <input className="kami-input" type="number" min={0} value={aC} onChange={(e) => setAC(Math.max(0, Number(e.target.value) || 0))} style={{ width: '8rem' }} />
          </div>
          <p className="kami-note">Rate: <b>{pct(aRate)}</b></p>
        </div>
        <div className="kami-io-col">
          <label className="kami-label">variant B</label>
          <div className="kami-row">
            <span className="kami-muted">visitors</span>
            <input className="kami-input" type="number" min={0} value={bN} onChange={(e) => setBN(Math.max(0, Number(e.target.value) || 0))} style={{ width: '8rem' }} />
            <span className="kami-muted">conversions</span>
            <input className="kami-input" type="number" min={0} value={bC} onChange={(e) => setBC(Math.max(0, Number(e.target.value) || 0))} style={{ width: '8rem' }} />
          </div>
          <p className="kami-note">Rate: <b>{pct(bRate)}</b></p>
        </div>
      </div>
      <div className="kami-stats">
        <div className="kami-stat"><b>{isFinite(z) ? z.toFixed(2) : '—'}</b><span>z-score</span></div>
        <div className="kami-stat"><b>{pVal.toFixed(3)}</b><span>p-value (two-tailed)</span></div>
        <div className="kami-stat"><b>{lift.toFixed(1)}%</b><span>lift (B vs A)</span></div>
        <div className="kami-stat"><b style={{ color: significant ? 'var(--kami-ok)' : 'var(--kami-danger)' }}>{significant ? 'SIGNIFICANT' : 'NOT YET'}</b><span>at α = 0.05</span></div>
      </div>
      <p className="kami-note kami-section">{verdict}</p>
    </>
  );
}
