export function KeymapOverlay({ onClose }: { onClose: () => void }) {
  const rows: [string, string][] = [
    ['Space', 'Randomize all layers (honors locks)'],
    ['L', 'Lock / unlock every param on selected layer'],
    ['⌘Z / ⌘⇧Z', 'History back / forward'],
    ['⌘D', 'Duplicate selected layer'],
    ['⌘C', 'Copy current export format'],
    ['1 – 6', 'Switch export format (SVG, PNG, CSS, React, Tailwind, clip-path)'],
    ['[ / ]', 'Send layer back / forward'],
    ['V', 'Toggle layer visibility'],
    ['W', 'Toggle WCAG sample-text overlay'],
    ['A', 'Toggle animation on motion-capable layers'],
    ['F', 'Pin current state to favorites'],
    ['⌘K', 'Open command palette (plain-English commands)'],
    ['⌘⇧S', 'Copy share URL'],
    ['?', 'Show / hide this overlay'],
    ['Esc', 'Close overlay'],
  ];
  return (
    <div className="sg-overlay" role="dialog" aria-label="Keyboard shortcuts">
      <div className="sg-overlay-card">
        <div className="sg-overlay-head">
          <h3>Keyboard shortcuts</h3>
          <button className="sg-mini-btn" onClick={onClose}>Close</button>
        </div>
        <table className="sg-overlay-table">
          <tbody>
            {rows.map(([k, d]) => (
              <tr key={k}><td><span className="sg-kbd">{k}</span></td><td>{d}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="sg-overlay-scrim" aria-label="Close" onClick={onClose} />
    </div>
  );
}
