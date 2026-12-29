import { useState } from 'react';

type Row = { feature: string; values: string[] };

export default function ComparisonTable() {
  const [products, setProducts] = useState<string[]>(['kamicrafts / open', 'A typical SaaS tool', 'A ChatGPT plugin']);
  const [rows, setRows] = useState<Row[]>([
    { feature: 'Account required', values: ['No', 'Yes', 'Yes'] },
    { feature: 'Ads', values: ['No', 'Sometimes', 'No'] },
    { feature: 'Tracking', values: ['No', 'Yes', 'Yes'] },
    { feature: 'Works offline-ish', values: ['Yes', 'No', 'No'] },
    { feature: 'Price', values: ['Free', '$$', '$ (via ChatGPT)'] },
  ]);
  const [copied, setCopied] = useState(false);

  function setCell(r: number, c: number, v: string) { setRows((rs) => rs.map((row, i) => i === r ? { ...row, values: row.values.map((x, j) => j === c ? v : x) } : row)); }
  function setFeature(r: number, v: string) { setRows((rs) => rs.map((row, i) => i === r ? { ...row, feature: v } : row)); }
  function setProduct(c: number, v: string) { setProducts((ps) => ps.map((p, i) => i === c ? v : p)); }
  function addRow() { setRows([...rows, { feature: 'New row', values: products.map(() => '') }]); }
  function addCol() { setProducts([...products, `Column ${products.length + 1}`]); setRows((rs) => rs.map((r) => ({ ...r, values: [...r.values, ''] }))); }
  function rmRow(r: number) { setRows(rows.filter((_, i) => i !== r)); }
  function rmCol(c: number) { setProducts(products.filter((_, i) => i !== c)); setRows((rs) => rs.map((r) => ({ ...r, values: r.values.filter((_, i) => i !== c) }))); }

  function toMd() {
    const head = `| Feature | ${products.join(' | ')} |\n|---|${products.map(() => '---').join('|')}|`;
    const body = rows.map((r) => `| ${r.feature} | ${r.values.join(' | ')} |`).join('\n');
    return head + '\n' + body;
  }
  async function copy() { try { await navigator.clipboard.writeText(toMd()); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* noop */ } }

  return (
    <>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '.4rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)', fontWeight: 500 }}>Feature</th>
              {products.map((p, c) => (
                <th key={c} style={{ textAlign: 'left', padding: '.4rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)', fontWeight: 500 }}>
                  <input className="kami-input" value={p} onChange={(e) => setProduct(c, e.target.value)} style={{ width: '100%' }} />
                  <button className="kami-btn is-small kami-section" onClick={() => rmCol(c)}>&times;</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td style={{ padding: '.35rem .5rem' }}><input className="kami-input" value={r.feature} onChange={(e) => setFeature(i, e.target.value)} style={{ width: '100%' }} /></td>
                {r.values.map((v, c) => (
                  <td key={c} style={{ padding: '.35rem .5rem' }}><input className="kami-input" value={v} onChange={(e) => setCell(i, c, e.target.value)} style={{ width: '100%' }} /></td>
                ))}
                <td><button className="kami-btn is-small" onClick={() => rmRow(i)}>&times;</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="kami-row kami-section">
        <button className="kami-btn is-primary" onClick={addRow}>+ Add row</button>
        <button className="kami-btn" onClick={addCol}>+ Add column</button>
        <button className="kami-btn is-small" onClick={copy}>{copied ? 'Copied' : 'Copy as Markdown'}</button>
      </div>
    </>
  );
}
