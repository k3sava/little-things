import { useEffect, useRef, useState } from 'react';
import type { StoreApi } from '../state/store';
import type { AspectKey } from '../types';

const ASPECTS: { key: AspectKey; label: string; w: number; h: number }[] = [
  { key: '16:9', label: '16:9', w: 1600, h: 900 },
  { key: '3:1', label: '3:1', w: 1800, h: 600 },
  { key: '4:5', label: '4:5', w: 1200, h: 1500 },
  { key: '1:1', label: '1:1', w: 1200, h: 1200 },
  { key: '9:16', label: '9:16', w: 900, h: 1600 },
];

export function Toolbar({ store, onRandomizeAll, onPin, onShare, onUndo, onRedo, onSampleToggle, sampleOn, onKeymap, urlSize }: {
  store: StoreApi;
  onRandomizeAll: () => void;
  onPin: () => void;
  onShare: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSampleToggle: () => void;
  sampleOn: boolean;
  onKeymap: () => void;
  urlSize: number;
}) {
  const { state, dispatch } = store;
  const [showDims, setShowDims] = useState(false);
  const dimGroupRef = useRef<HTMLDivElement>(null);

  // Close custom-dim popover on click outside or Escape.
  useEffect(() => {
    if (!showDims) return;
    function onDocClick(e: MouseEvent) {
      if (dimGroupRef.current && !dimGroupRef.current.contains(e.target as Node)) setShowDims(false);
    }
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setShowDims(false); }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [showDims]);

  return (
    <div className="sg-toolbar">
      <div className="sg-toolbar-group" ref={dimGroupRef}>
        <span className="sg-tk-label">aspect</span>
        {ASPECTS.map((a) => (
          <button
            key={a.key}
            className={`sg-pill ${state.canvas.aspect === a.key ? 'is-on' : ''}`}
            onClick={() => dispatch({ type: 'SET_CANVAS', canvas: { aspect: a.key, width: a.w, height: a.h } })}
            title={`${a.w} × ${a.h}`}
            aria-pressed={state.canvas.aspect === a.key}
          >{a.label}</button>
        ))}
        <button
          className={`sg-pill ${state.canvas.aspect === 'free' ? 'is-on' : ''}`}
          onClick={() => setShowDims((s) => !s)}
          title="Custom dimensions"
        >Custom</button>
        {showDims && (
          <div className="sg-dim-popover">
            <label>
              <span className="sg-tk-label">W</span>
              <input type="number" min={64} max={8192} step={4} value={state.canvas.width}
                onChange={(e) => dispatch({ type: 'SET_CANVAS', canvas: { width: Math.max(64, Math.min(8192, Number(e.target.value) || 100)), aspect: 'free' } })}
                className="sg-dim-input" />
            </label>
            <label>
              <span className="sg-tk-label">H</span>
              <input type="number" min={64} max={8192} step={4} value={state.canvas.height}
                onChange={(e) => dispatch({ type: 'SET_CANVAS', canvas: { height: Math.max(64, Math.min(8192, Number(e.target.value) || 100)), aspect: 'free' } })}
                className="sg-dim-input" />
            </label>
          </div>
        )}
      </div>
      <div className="sg-toolbar-group">
        <span className="sg-tk-label">bg</span>
        <button className={`sg-pill ${state.canvas.bgMode === 'light' ? 'is-on' : ''}`} onClick={() => dispatch({ type: 'SET_CANVAS', canvas: { bgMode: 'light' } })} aria-pressed={state.canvas.bgMode === 'light'}>Light</button>
        <button className={`sg-pill ${state.canvas.bgMode === 'dark' ? 'is-on' : ''}`} onClick={() => dispatch({ type: 'SET_CANVAS', canvas: { bgMode: 'dark' } })} aria-pressed={state.canvas.bgMode === 'dark'}>Dark</button>
        <button className={`sg-pill ${state.canvas.bgMode === 'custom' ? 'is-on' : ''}`} onClick={() => dispatch({ type: 'SET_CANVAS', canvas: { bgMode: 'custom' } })} aria-pressed={state.canvas.bgMode === 'custom'}>Custom</button>
        {state.canvas.bgMode === 'custom' && (
          <input type="color" value={state.canvas.customBg || '#888888'} onChange={(e) => dispatch({ type: 'SET_CANVAS', canvas: { customBg: e.target.value } })} className="sg-color-input"/>
        )}
      </div>
      <div className="sg-toolbar-group sg-toolbar-right">
        <button className="sg-mini-btn" onClick={onUndo} title="Undo (⌘Z)">↶</button>
        <button className="sg-mini-btn" onClick={onRedo} title="Redo (⌘⇧Z)">↷</button>
        <button className="sg-mini-btn" onClick={onSampleToggle} title="Toggle WCAG sample text (W)" aria-pressed={sampleOn}>{sampleOn ? 'Hide text' : 'Sample text'}</button>
        <button
          className={`sg-mini-btn ${state.canvas.animate ? 'is-on' : ''}`}
          onClick={() => dispatch({ type: 'SET_CANVAS', canvas: { animate: !state.canvas.animate } })}
          title="Animate motion-capable layers (A)"
          aria-pressed={state.canvas.animate}
        >{state.canvas.animate ? '◉ Animating' : '◯ Animate'}</button>
        <button className="sg-mini-btn" onClick={onRandomizeAll} title="Randomize all layers (Space)">Randomize</button>
        <button className="sg-mini-btn" onClick={onPin} title="Pin to favorites (F)">★ Pin</button>
        <button className="sg-mini-btn" onClick={onShare} title="Copy share URL (⌘⇧S)">Share <span className="sg-tk-tiny">{(urlSize / 1024).toFixed(1)}KB</span></button>
        <button className="sg-mini-btn" onClick={onKeymap} title="Keymap (?)">?</button>
      </div>
    </div>
  );
}
