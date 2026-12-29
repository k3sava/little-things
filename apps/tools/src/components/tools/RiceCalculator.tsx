import { useState } from 'react';

type Row = { name: string; r: number; i: number; c: number; e: number };

function score(row: Row) { return row.e > 0 ? Math.round(((row.r * row.i * (row.c / 100)) / row.e) * 10) / 10 : 0; }

export default function RiceCalculator() {
  const [rows, setRows] = useState<Row[]>([
    { name: 'Onboarding revamp', r: 500, i: 3, c: 80, e: 4 },
    { name: 'Search redesign', r: 1200, i: 2, c: 90, e: 6 },
    { name: 'Dark mode polish', r: 200, i: 1, c: 95, e: 2 },
  ]);
  const ranked = [...rows].map((row, idx) => ({ row, idx, score: score(row) })).sort((a, b) => b.score - a.score);
  function update(idx: number, key: keyof Row, val: any) { setRows((rs) => rs.map((r, i) => i === idx ? { ...r, [key]: val } : r)); }
  function add() { setRows([...rows, { name: 'New initiative', r: 100, i: 1, c: 80, e: 2 }]); }
  function rm(idx: number) { setRows(rows.filter((_, i) => i !== idx)); }
  return (
    <>
      <table className="kami-stack" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' }}>
        <thead>
          <tr>
            {['Initiative', 'Reach', 'Impact (1-3)', 'Confidence %', 'Effort', 'Score', ''].map((h) => (
              <th key={h} style={{ textAlign: 'left', padding: '.4rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)', fontWeight: 500 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ranked.map(({ row, idx, score: s }) => (
            <tr key={idx}>
              <td data-label="Initiative" style={{ padding: '.35rem .5rem' }}><input aria-label="Initiative" className="kami-input" value={row.name} onChange={(e) => update(idx, 'name', e.target.value)} style={{ width: '100%' }} /></td>
              <td data-label="Reach" style={{ padding: '.35rem .5rem' }}><input aria-label="Reach" className="kami-input" type="number" min={0} value={row.r} onChange={(e) => update(idx, 'r', Number(e.target.value) || 0)} style={{ width: '6rem' }} /></td>
              <td data-label="Impact (1-3)" style={{ padding: '.35rem .5rem' }}><input aria-label="Impact (1-3)" className="kami-input" type="number" min={0} max={3} step={0.5} value={row.i} onChange={(e) => update(idx, 'i', Number(e.target.value) || 0)} style={{ width: '5rem' }} /></td>
              <td data-label="Confidence %" style={{ padding: '.35rem .5rem' }}><input aria-label="Confidence %" className="kami-input" type="number" min={0} max={100} value={row.c} onChange={(e) => update(idx, 'c', Number(e.target.value) || 0)} style={{ width: '5rem' }} /></td>
              <td data-label="Effort" style={{ padding: '.35rem .5rem' }}><input aria-label="Effort" className="kami-input" type="number" min={0.1} step={0.5} value={row.e} onChange={(e) => update(idx, 'e', Number(e.target.value) || 0.1)} style={{ width: '5rem' }} /></td>
              <td data-label="Score" style={{ padding: '.35rem .5rem', color: 'var(--kami-accent)', fontWeight: 600 }}>{s}</td>
              <td><button className="kami-btn is-small" onClick={() => rm(idx)}>&times;</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="kami-row kami-section">
        <button className="kami-btn is-primary" onClick={add}>+ Add initiative</button>
        <span className="kami-muted">Score = (Reach × Impact × Confidence/100) / Effort. Sorted high to low.</span>
      </div>
    </>
  );
}
