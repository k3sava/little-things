import { useEffect, useMemo, useRef, useState } from 'react';
import type { StoreApi } from '../state/store';
import { ControlsPanel } from './ControlsPanel';
import { PALETTES, extractFromImage } from '../state/palettes';
import { generatorById, GENERATOR_LIST } from '../generators';
import { exportAs, downloadExport } from '../export';
import type { ExportFormat } from '../types';

type Tab = 'layer' | 'compose' | 'palette' | 'export';

export function RightRail({ store, tab, setTab, currentExport, setCurrentExport }: {
  store: StoreApi;
  tab: Tab;
  setTab: (t: Tab) => void;
  currentExport: ExportFormat;
  setCurrentExport: (f: ExportFormat) => void;
}) {
  const { state } = store;
  const selectedLayer = state.layers.find((l) => l.id === state.selectedLayerId) || state.layers[0];

  return (
    <aside className="sg-right-rail">
      <div className="sg-tabs">
        {(['layer','compose','palette','export'] as Tab[]).map((t) => (
          <button
            key={t}
            className={`sg-tab ${tab === t ? 'is-active' : ''}`}
            onClick={() => setTab(t)}
          >{t}</button>
        ))}
      </div>
      <div className="sg-tab-body">
        {tab === 'layer' && selectedLayer && <ControlsPanel store={store} layer={selectedLayer} />}
        {tab === 'compose' && <ComposeTab store={store} />}
        {tab === 'palette' && <PaletteTab store={store} />}
        {tab === 'export' && <ExportTab store={store} currentExport={currentExport} setCurrentExport={setCurrentExport} />}
      </div>
    </aside>
  );
}

function ComposeTab({ store }: { store: StoreApi }) {
  const { state, dispatch } = store;
  // Display order: top-of-stack first (matches Figma / Photoshop layer panel conventions).
  const reversed = [...state.layers].reverse();
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Pointer-based reorder works on desktop + touch (HTML5 DnD doesn't fire on touch).
  function onPointerDown(e: React.PointerEvent, id: string) {
    // Only start a drag from the grip handle (avoid hijacking row clicks/buttons).
    if (!(e.target as HTMLElement).classList.contains('sg-drag-grip')) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragId(id);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragId || !listRef.current) return;
    // Find row under cursor.
    const rows = Array.from(listRef.current.querySelectorAll<HTMLElement>('.sg-compose-row'));
    let target: HTMLElement | null = null;
    for (const r of rows) {
      const rect = r.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) { target = r; break; }
    }
    const tid = target?.dataset.layerId || null;
    if (tid !== dropTargetId) setDropTargetId(tid);
  }
  function onPointerUp(e: React.PointerEvent) {
    try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    const sourceId = dragId;
    const targetId = dropTargetId;
    setDragId(null);
    setDropTargetId(null);
    if (!sourceId || !targetId || sourceId === targetId) return;
    const targetIdx = state.layers.findIndex((l) => l.id === targetId);
    const sourceIdx = state.layers.findIndex((l) => l.id === sourceId);
    if (targetIdx < 0 || sourceIdx < 0) return;
    // Display is top→bottom (reversed); dropping ON a row inserts above its z-position
    // in the actual layers array (bottom→top).
    const insertAt = sourceIdx < targetIdx ? targetIdx : targetIdx + 1;
    dispatch({ type: 'MOVE_LAYER_TO', layerId: sourceId, toIndex: insertAt });
  }

  return (
    <div className="sg-compose">
      <div className="sg-tab-section-label">Layer stack (top → bottom)</div>
      <p className="sg-tab-hint">Drag to reorder, or use the ▲ / ▼ buttons, or <span className="sg-kbd">[</span> / <span className="sg-kbd">]</span> on the selected layer.</p>
      <div
        className="sg-compose-list"
        ref={listRef}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {reversed.map((l) => {
          const gen = generatorById(l.generatorId);
          const sel = l.id === state.selectedLayerId;
          const isDragging = dragId === l.id;
          const isDropTarget = dropTargetId === l.id && dragId && dragId !== l.id;
          return (
            <div
              key={l.id}
              data-layer-id={l.id}
              className={`sg-compose-row ${sel ? 'is-sel' : ''} ${isDragging ? 'is-dragging' : ''} ${isDropTarget ? 'is-drop-target' : ''}`}
              onPointerDown={(e) => onPointerDown(e, l.id)}
            >
              <span
                className="sg-drag-grip"
                aria-label="Drag to reorder"
                title="Drag to reorder"
              >⋮⋮</span>
              <button
                className="sg-compose-pick"
                onClick={() => dispatch({ type: 'SELECT_LAYER', layerId: l.id })}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d={gen.icon} />
                </svg>
                <span className="sg-compose-name">{gen.name}</span>
              </button>
              <button className="sg-mini-btn sg-vis" onClick={() => dispatch({ type: 'TOGGLE_LAYER_VISIBLE', layerId: l.id })} aria-label="Toggle visibility">
                {l.visible ? '●' : '○'}
              </button>
              <button className="sg-mini-btn" onClick={() => dispatch({ type: 'REORDER_LAYER', layerId: l.id, delta: 1 })} aria-label="Send forward">▲</button>
              <button className="sg-mini-btn" onClick={() => dispatch({ type: 'REORDER_LAYER', layerId: l.id, delta: -1 })} aria-label="Send back">▼</button>
              <button className="sg-mini-btn" onClick={() => dispatch({ type: 'DUPLICATE_LAYER', layerId: l.id })} aria-label="Duplicate">⎘</button>
              <button className="sg-mini-btn sg-rm" onClick={() => dispatch({ type: 'REMOVE_LAYER', layerId: l.id })} aria-label="Remove" disabled={state.layers.length <= 1}>×</button>
            </div>
          );
        })}
      </div>
      <div className="sg-section-divider" />
      <div className="sg-controls-row">
        <div className="sg-controls-label">Add layer</div>
      </div>
      <div className="sg-add-grid">
        {GENERATOR_LIST.map((g) => (
          <button key={g.id} className="sg-add-btn" onClick={() => dispatch({ type: 'ADD_LAYER', generatorId: g.id })}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d={g.icon}/></svg>
            <span>{g.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function PaletteTab({ store }: { store: StoreApi }) {
  const { state, dispatch } = store;
  const [scope, setScope] = useState<'all' | 'selected'>('all');
  const [dragHover, setDragHover] = useState(false);
  const selected = state.layers.find((l) => l.id === state.selectedLayerId);
  const selectedLayerName = selected ? generatorById(selected.generatorId).name : '';

  function applyImageFile(file: File) {
    const img = new Image();
    img.onload = () => {
      try {
        const palette = extractFromImage(img, file.name.replace(/\.[^.]+$/, ''));
        dispatch({ type: 'APPLY_PALETTE_OBJECT', palette, scope });
      } catch (err) { console.error(err); }
    };
    img.src = URL.createObjectURL(file);
  }
  function onImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) applyImageFile(file);
  }
  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragHover(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) applyImageFile(file);
  }
  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    if (!dragHover) setDragHover(true);
  }
  function onDragLeave() { setDragHover(false); }

  return (
    <div className="sg-palette-tab">
      <div className="sg-tab-section-label">Current</div>
      <div className="sg-current-palette">{state.palette.name}</div>
      <div className="sg-palette-stops">
        {state.palette.stops.map((s, i) => (
          <div key={i} className="sg-stop" style={{ background: s }} title={s}/>
        ))}
      </div>
      <div className="sg-section-divider" />
      <div className="sg-tab-section-label">Apply to</div>
      <div className="sg-row-simple sg-row-wrap">
        <button
          className={`sg-pill ${scope === 'all' ? 'is-on' : ''}`}
          onClick={() => setScope('all')}
          title="Recolor every layer in the composition"
        >All layers</button>
        <button
          className={`sg-pill ${scope === 'selected' ? 'is-on' : ''}`}
          onClick={() => setScope('selected')}
          disabled={!selected}
          title={selected ? `Recolor only the selected ${selectedLayerName} layer` : 'No layer selected'}
        >Selected only{selectedLayerName ? ` · ${selectedLayerName}` : ''}</button>
      </div>
      <p className="sg-tab-hint">Picking a palette below recolors the chosen scope while preserving each layer's structure (counts, sizes, positions).</p>
      <div className="sg-section-divider" />
      <div className="sg-tab-section-label">Curated</div>
      <div className="sg-palette-grid">
        {PALETTES.map((p) => (
          <button
            key={p.id}
            className={`sg-palette-card ${state.palette.id === p.id && scope === 'all' ? 'is-sel' : ''}`}
            onClick={() => dispatch({ type: 'SET_PALETTE', paletteId: p.id, scope })}
            title={p.name}
          >
            <div className="sg-palette-strip">
              {p.stops.map((s, i) => <div key={i} style={{ background: s, flex: 1 }}/>)}
            </div>
            <div className="sg-palette-name">{p.name}</div>
          </button>
        ))}
      </div>
      <div className="sg-section-divider" />
      <div className="sg-tab-section-label">From image</div>
      <p className="sg-tab-hint">Drop any image — the 5 dominant colors become a palette and recolor the chosen scope.</p>
      <div
        className={`sg-dropzone ${dragHover ? 'is-over' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
      >
        <label className="sg-mini-btn sg-file-btn">
          Choose image
          <input type="file" accept="image/*" onChange={onImage} style={{ display: 'none' }} />
        </label>
        <span className="sg-dropzone-or">or drop here</span>
      </div>
      <div className="sg-section-divider" />
      <div className="sg-tab-section-label">Export as tokens</div>
      <p className="sg-tab-hint">Lift the active palette into your codebase so SVG and CSS share the same colors.</p>
      <div className="sg-row-simple sg-row-wrap">
        <button className="sg-mini-btn" onClick={() => copy(stopsToCss(state.palette.stops))}>CSS vars</button>
        <button className="sg-mini-btn" onClick={() => copy(stopsToTailwind(state.palette.stops, state.palette.name))}>Tailwind</button>
        <button className="sg-mini-btn" onClick={() => copy(JSON.stringify(state.palette, null, 2))}>JSON</button>
      </div>
    </div>
  );
}

function stopsToCss(stops: string[]) {
  return `:root {\n${stops.map((s, i) => `  --color-${(i + 1) * 100}: ${s};`).join('\n')}\n}`;
}

function stopsToTailwind(stops: string[], name: string) {
  const k = name.toLowerCase().replace(/\s+/g, '-');
  return `colors: {\n  '${k}': {\n${stops.map((s, i) => `    ${(i + 1) * 100}: '${s}',`).join('\n')}\n  },\n}`;
}

function copy(s: string) {
  navigator.clipboard?.writeText(s).catch(() => {});
}

function ExportTab({ store, currentExport, setCurrentExport }: { store: StoreApi; currentExport: ExportFormat; setCurrentExport: (f: ExportFormat) => void }) {
  const { state } = store;
  const [preview, setPreview] = useState<string>('');
  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [pngScale, setPngScale] = useState<1 | 2 | 3>(2);
  const [transparent, setTransparent] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const r = await exportAs(state, currentExport, { pngScale, transparent });
      if (cancelled) return;
      if (currentExport === 'png') {
        setPngDataUrl(r.text);
        setPreview('');
      } else {
        setPngDataUrl('');
        setPreview(r.text);
      }
    })().catch(() => {});
    return () => { cancelled = true; };
  }, [state, currentExport, pngScale, transparent]);

  async function doCopy() {
    const r = await exportAs(state, currentExport, { pngScale, transparent });
    if (currentExport === 'png') {
      try {
        const blob = await (await fetch(r.text)).blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      } catch { /* fallback to download */ await downloadExport(state, 'png', { pngScale, transparent }); }
    } else {
      try { await navigator.clipboard.writeText(r.text); } catch {}
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  const formats: { key: ExportFormat; label: string; n: string }[] = [
    { key: 'svg', label: 'SVG', n: '1' },
    { key: 'png', label: 'PNG', n: '2' },
    { key: 'css', label: 'CSS', n: '3' },
    { key: 'react', label: 'React', n: '4' },
    { key: 'tailwind', label: 'Tailwind', n: '5' },
    { key: 'clip', label: 'clip-path', n: '6' },
  ];

  return (
    <div className="sg-export-tab">
      <div className="sg-format-pills">
        {formats.map((f) => (
          <button
            key={f.key}
            className={`sg-pill ${currentExport === f.key ? 'is-on' : ''}`}
            onClick={() => setCurrentExport(f.key)}
            title={`Switch to ${f.label} export (key ${f.n})`}
          ><span className="sg-kbd">{f.n}</span> {f.label}</button>
        ))}
      </div>
      {currentExport === 'png' && (
        <div className="sg-controls-row">
          <div className="sg-controls-label">Scale</div>
          {[1,2,3].map((n) => (
            <button key={n} className={`sg-pill ${pngScale === n ? 'is-on' : ''}`} onClick={() => setPngScale(n as 1|2|3)}>{n}×</button>
          ))}
          <button className={`sg-pill ${transparent ? 'is-on' : ''}`} onClick={() => setTransparent(!transparent)}>Transparent</button>
        </div>
      )}
      <div className="sg-export-actions">
        <button className="sg-primary-btn" onClick={doCopy}>{copied ? 'Copied' : 'Copy'} <span className="sg-kbd">⌘C</span></button>
        <button className="sg-mini-btn" onClick={() => downloadExport(state, currentExport, { pngScale, transparent })}>Download</button>
      </div>
      {currentExport === 'png' ? (
        pngDataUrl ? (
          <div className="sg-export-png">
            <img src={pngDataUrl} alt="PNG preview" />
            <div className="sg-export-png-meta">{state.canvas.width * pngScale} × {state.canvas.height * pngScale} px</div>
          </div>
        ) : <div className="sg-export-png sg-export-png-loading">rendering…</div>
      ) : (
        <pre className="sg-export-preview"><code>{preview}</code></pre>
      )}
    </div>
  );
}
