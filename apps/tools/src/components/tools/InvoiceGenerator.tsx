import { useState } from 'react';
import { jsPDF } from 'jspdf';

type Line = { desc: string; qty: number; rate: number };

export default function InvoiceGenerator() {
  const [from, setFrom] = useState('Your name\nYour studio\nhello@example.com');
  const [to, setTo] = useState('Client Name\nCompany\nbilling@company.com');
  const [invoice, setInvoice] = useState('INV-001');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [due, setDue] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [currency, setCurrency] = useState('USD');
  const [lines, setLines] = useState<Line[]>([
    { desc: 'Positioning workshop', qty: 1, rate: 2400 },
    { desc: 'Messaging document — final', qty: 1, rate: 1800 },
  ]);
  const [notes, setNotes] = useState('Payable on receipt. Bank details on request.');

  function up(i: number, k: keyof Line, v: any) { setLines((ls) => ls.map((l, j) => j === i ? { ...l, [k]: k === 'desc' ? v : Number(v) || 0 } : l)); }
  function add() { setLines([...lines, { desc: 'New item', qty: 1, rate: 0 }]); }
  function rm(i: number) { setLines(lines.filter((_, j) => j !== i)); }
  const subtotal = lines.reduce((s, l) => s + l.qty * l.rate, 0);
  function fmt(n: number) { return n.toLocaleString(undefined, { style: 'currency', currency }); }

  function download() {
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    pdf.setFont('helvetica');
    pdf.setFontSize(22); pdf.text('Invoice', 40, 56);
    pdf.setFontSize(11); pdf.text(`# ${invoice}`, 555 - pdf.getTextWidth(`# ${invoice}`), 56);
    pdf.setFontSize(9); pdf.text(`Issued ${date}   ·   Due ${due}`, 555 - pdf.getTextWidth(`Issued ${date}   ·   Due ${due}`), 72);
    pdf.setFontSize(10); pdf.text('From:', 40, 110); pdf.text('To:', 320, 110);
    pdf.setFontSize(10); pdf.text(from, 40, 126); pdf.text(to, 320, 126);
    // table
    const y0 = 230;
    pdf.setFontSize(10); pdf.setDrawColor(180); pdf.line(40, y0 - 6, 555, y0 - 6);
    pdf.text('Description', 40, y0); pdf.text('Qty', 360, y0); pdf.text('Rate', 420, y0); pdf.text('Amount', 500, y0);
    pdf.line(40, y0 + 6, 555, y0 + 6);
    let y = y0 + 24;
    for (const l of lines) {
      const lineTotal = l.qty * l.rate;
      pdf.text(l.desc.slice(0, 60), 40, y);
      pdf.text(String(l.qty), 360, y);
      pdf.text(fmt(l.rate), 420, y);
      pdf.text(fmt(lineTotal), 500, y);
      y += 20;
    }
    y += 8; pdf.line(40, y, 555, y); y += 22;
    pdf.setFontSize(11); pdf.text('Total', 420, y); pdf.text(fmt(subtotal), 500, y);
    if (notes) { y += 50; pdf.setFontSize(9); pdf.text('Notes', 40, y); pdf.text(notes.split('\n'), 40, y + 14); }
    pdf.save(`${invoice}.pdf`);
  }

  return (
    <>
      <div className="kami-io">
        <div className="kami-io-col">
          <label className="kami-label">from</label>
          <textarea className="kami-textarea" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="kami-io-col">
          <label className="kami-label">to</label>
          <textarea className="kami-textarea" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>
      <div className="kami-row kami-section">
        <span className="kami-label">invoice #</span>
        <input className="kami-input" value={invoice} onChange={(e) => setInvoice(e.target.value)} style={{ width: '8rem' }} />
        <span className="kami-label">date</span>
        <input className="kami-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: '14rem' }} />
        <span className="kami-label">due</span>
        <input className="kami-input" type="date" value={due} onChange={(e) => setDue(e.target.value)} style={{ width: '14rem' }} />
        <span className="kami-label">currency</span>
        <input className="kami-input" value={currency} onChange={(e) => setCurrency(e.target.value)} style={{ width: '5rem' }} maxLength={3} />
      </div>
      <table className="kami-section kami-stack" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' }}>
        <thead><tr>
          <th style={{ textAlign: 'left', padding: '.35rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)' }}>Description</th>
          <th style={{ textAlign: 'right', padding: '.35rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)' }}>Qty</th>
          <th style={{ textAlign: 'right', padding: '.35rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)' }}>Rate</th>
          <th style={{ textAlign: 'right', padding: '.35rem .5rem', borderBottom: '1px solid var(--kami-border)', color: 'var(--kami-ink-dim)' }}>Amount</th>
          <th></th>
        </tr></thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td data-label="Description"><input aria-label="Description" className="kami-input" value={l.desc} onChange={(e) => up(i, 'desc', e.target.value)} style={{ width: '100%' }} /></td>
              <td data-label="Qty"><input aria-label="Qty" className="kami-input" type="number" value={l.qty} onChange={(e) => up(i, 'qty', e.target.value)} style={{ width: '4rem', textAlign: 'right' }} /></td>
              <td data-label="Rate"><input aria-label="Rate" className="kami-input" type="number" step="0.01" value={l.rate} onChange={(e) => up(i, 'rate', e.target.value)} style={{ width: '6rem', textAlign: 'right' }} /></td>
              <td data-label="Amount" style={{ textAlign: 'right', padding: '0 .5rem', color: 'var(--kami-ink)' }}>{fmt(l.qty * l.rate)}</td>
              <td><button className="kami-btn is-small" onClick={() => rm(i)}>&times;</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="kami-row kami-section">
        <button className="kami-btn" onClick={add}>+ Add line</button>
        <span style={{ marginLeft: 'auto', color: 'var(--kami-ink)', fontWeight: 600 }}>Total: {fmt(subtotal)}</span>
      </div>
      <label className="kami-label kami-section">notes</label>
      <textarea className="kami-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} style={{ minHeight: '4rem' }} />
      <button className="kami-btn is-primary kami-section" onClick={download}>Download PDF</button>
    </>
  );
}
