import { useEffect, useState } from 'react';
import type { Layer, Control } from '../types';
import type { StoreApi } from '../state/store';
import { generatorById } from '../generators';

/** Color picker + hex text input. Local state allows typing partial values
 *  (e.g. "#ff" mid-edit) without re-rendering the canvas with invalid colors.
 *  Only valid 3/6/8-char hex strings get committed via onChange. */
function ColorControl({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [draft, setDraft] = useState<string>(value || '');
  const [valid, setValid] = useState(true);
  useEffect(() => { setDraft(value || ''); setValid(true); }, [value]);

  function commitFromText(s: string) {
    let v = s.trim();
    if (!v.startsWith('#')) v = '#' + v;
    const ok = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v);
    setValid(ok);
    if (ok) onChange(v);
  }

  return (
    <>
      <div className="sg-color-row">
        <input
          type="color"
          value={value || '#000000'}
          onChange={(e) => { setDraft(e.target.value); setValid(true); onChange(e.target.value); }}
          className="sg-color-input"
        />
        <input
          type="text"
          value={draft}
          onChange={(e) => { setDraft(e.target.value); commitFromText(e.target.value); }}
          onBlur={(e) => { if (!valid) { setDraft(value || ''); setValid(true); } }}
          className={`sg-color-hex ${!valid ? 'is-invalid' : ''}`}
          spellCheck={false}
          maxLength={9}
          placeholder="#hex"
          aria-invalid={!valid}
        />
      </div>
      <div className="sg-controls-val sg-mono" />
    </>
  );
}

export function ControlsPanel({ store, layer }: { store: StoreApi; layer: Layer }) {
  const { dispatch } = store;
  const gen = generatorById(layer.generatorId);

  const setParam = (key: string, value: any) => dispatch({ type: 'SET_LAYER_PARAM', layerId: layer.id, key, value });
  const toggleLock = (key: string) => dispatch({ type: 'TOGGLE_LOCK', layerId: layer.id, key });
  const allLocked = gen.controls.length > 0 && gen.controls.every((c) => layer.locks.includes(c.key));

  return (
    <div className="sg-controls">
      <div className="sg-controls-head">
        <div className="sg-controls-title">{gen.name}</div>
        {gen.motionCapable && <span className="sg-motion-badge" title="Honors the Animate toggle in the toolbar">◉</span>}
        <button
          className="sg-mini-btn"
          onClick={() => dispatch({ type: 'RANDOMIZE_LAYER', layerId: layer.id })}
          title="Randomize this layer (Space)"
        >Randomize</button>
        <button
          className={`sg-mini-btn ${allLocked ? 'is-on' : ''}`}
          onClick={() => dispatch({ type: 'TOGGLE_LOCK_ALL', layerId: layer.id })}
          title={allLocked ? 'All params locked — click to unlock all (L)' : 'Lock all params (L)'}
          aria-pressed={allLocked}
        >{allLocked ? '◉ All locked' : 'Lock all'}</button>
      </div>
      {gen.description && <p className="sg-gen-desc">{gen.description}</p>}
      {(store.state.canvas.animate && !gen.motionCapable) && (
        <p className="sg-animate-warning">
          <span className="sg-warn-dot">◯</span> Animation is on globally, but {gen.name} layers don't animate.
          Add a Mesh, Blob, Wave, Peaks, Scatter, or Squiggle layer to see motion.
        </p>
      )}
      {gen.controls.map((c) => (
        <ControlRow
          key={c.key}
          control={c}
          value={layer.params[c.key]}
          locked={layer.locks.includes(c.key)}
          onChange={(v) => setParam(c.key, v)}
          onLock={() => toggleLock(c.key)}
        />
      ))}

      <div className="sg-section-divider" />
      <div className="sg-row-simple">
        <div className="sg-controls-label">Blend</div>
        <select
          value={layer.blend}
          onChange={(e) => dispatch({ type: 'SET_LAYER_BLEND', layerId: layer.id, blend: e.target.value })}
          className="sg-select sg-grow"
        >
          {['normal','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','soft-light','hard-light','difference','exclusion'].map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>
      <div className="sg-row-simple">
        <div className="sg-controls-label">Opacity</div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={layer.opacity}
          onChange={(e) => dispatch({ type: 'SET_LAYER_OPACITY', layerId: layer.id, opacity: Number(e.target.value) })}
          className="sg-grow"
        />
        <div className="sg-controls-val">{Math.round(layer.opacity * 100)}%</div>
      </div>
    </div>
  );
}

function ControlRow({ control, value, locked, onChange, onLock }: { control: Control; value: any; locked: boolean; onChange: (v: any) => void; onLock: () => void }) {
  return (
    <div className="sg-controls-row" title={control.hint || ''}>
      <button
        className={`sg-lock ${locked ? 'is-locked' : ''}`}
        onClick={onLock}
        title={locked ? `${control.label} is locked — randomize will skip it` : `${control.label} is unlocked — randomize will replace it`}
        aria-label={locked ? 'Unlock' : 'Lock'}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {locked
            ? <><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>
            : <><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0"/></>
          }
        </svg>
      </button>
      <div className="sg-controls-label" title={control.hint || control.label}>{control.label}</div>
      {control.kind === 'slider' && (
        <>
          <input
            type="range"
            min={control.min}
            max={control.max}
            step={control.step ?? 1}
            value={Number(value)}
            onChange={(e) => onChange(Number(e.target.value))}
          />
          <div className="sg-controls-val">
            {typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(2)) : value}{control.suffix || ''}
          </div>
        </>
      )}
      {control.kind === 'color' && (
        <ColorControl value={value} onChange={onChange} />
      )}
      {control.kind === 'toggle' && (
        <>
          <button
            className={`sg-pill ${value ? 'is-on' : ''}`}
            onClick={() => onChange(!value)}
          >{value ? 'On' : 'Off'}</button>
          <div className="sg-controls-val" />
        </>
      )}
      {control.kind === 'select' && (
        <>
          <select value={String(value)} onChange={(e) => onChange(e.target.value)} className="sg-select sg-grow">
            {control.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <div className="sg-controls-val" />
        </>
      )}
    </div>
  );
}
