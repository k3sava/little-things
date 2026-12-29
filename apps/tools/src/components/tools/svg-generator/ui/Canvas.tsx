import { useEffect, useMemo, useRef, useState } from 'react';
import type { Composition, Layer } from '../types';
import type { StoreApi } from '../state/store';
import { renderCompositionSvg } from '../export/svg';
import { contrastRatio, badge, sampleAverageColor } from '../a11y/contrastMeter';

type Props = {
  store: StoreApi;
  comp: Composition;
  showSampleText: boolean;
};

/** Build a stable render key that EXCLUDES selectedLayerId — selecting a different layer
 *  doesn't change the rendered SVG, just the controls panel. Without this, dangerouslySetInnerHTML
 *  re-injects the SVG on every layer click and SMIL animations restart from t=0. */
function renderKey(c: Composition): string {
  return JSON.stringify({
    cw: c.canvas.width, ch: c.canvas.height,
    a: c.canvas.animate, as: c.canvas.animSpeed,
    p: c.palette.id, ps: c.palette.stops,
    l: c.layers.map((l) => ({ i: l.id, g: l.generatorId, p: l.params, b: l.blend, o: l.opacity, v: l.visible })),
  });
}

export function Canvas({ store, comp, showSampleText }: Props) {
  const { dispatch } = store;
  const key = renderKey(comp);
  const svgMarkup = useMemo(() => renderCompositionSvg(comp), [key]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [textPos, setTextPos] = useState({ x: 0.35, y: 0.5 });
  const [sampleColor, setSampleColor] = useState('#888');
  const textDragRef = useRef<{ active: boolean }>({ active: false });
  const blobDragRef = useRef<{ active: boolean; layerId: string; blobIndex: number }>({ active: false, layerId: '', blobIndex: -1 });
  const blobDragRefMoved = useRef(false);
  const [hovered, setHovered] = useState<{ layerId: string; blobIndex: number } | null>(null);

  const selectedLayer = comp.layers.find((l) => l.id === comp.selectedLayerId);

  // Sample average color under the sample text box.
  useEffect(() => {
    if (!showSampleText) return;
    let cancelled = false;
    (async () => {
      const c = await sampleAverageColor(svgMarkup,
        { x: textPos.x * comp.canvas.width, y: textPos.y * comp.canvas.height - 30,
          w: 280, h: 60 },
        comp.canvas.width, comp.canvas.height);
      if (!cancelled) setSampleColor(c);
    })().catch(() => {});
    return () => { cancelled = true; };
  }, [svgMarkup, textPos, showSampleText, comp.canvas.width, comp.canvas.height]);

  const bg = comp.canvas.bgMode === 'dark' ? '#0a0a0a'
    : comp.canvas.bgMode === 'custom' ? (comp.canvas.customBg || '#ffffff')
    : '#ffffff';

  const fg = bg && bg.length >= 4 && parseInt((bg.startsWith('#') ? bg : '#' + bg).slice(1, 3), 16) < 128 ? '#ffffff' : '#0f172a';
  const ratio = contrastRatio(fg, sampleColor);
  const b = badge(ratio);

  function onPointerDown(e: React.PointerEvent) {
    const tgt = e.target as HTMLElement;
    if (showSampleText && tgt.classList.contains('sg-sample-text')) {
      textDragRef.current.active = true;
      tgt.setPointerCapture(e.pointerId);
      return;
    }
    // Mesh blob handle?
    const handle = tgt.closest('.sg-blob-handle') as HTMLElement | null;
    if (handle) {
      const lid = handle.dataset.layerId || '';
      const bi = Number(handle.dataset.blobIndex || -1);
      blobDragRef.current = { active: true, layerId: lid, blobIndex: bi };
      blobDragRefMoved.current = false;
      handle.setPointerCapture(e.pointerId);
      return;
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    if (textDragRef.current.active) {
      setTextPos({ x: Math.max(0.18, Math.min(0.82, nx)), y: Math.max(0.12, Math.min(0.88, ny)) });
      return;
    }
    if (blobDragRef.current.active) {
      const { layerId, blobIndex } = blobDragRef.current;
      const layer = comp.layers.find((l) => l.id === layerId);
      if (!layer) return;
      const cx = Math.max(0, Math.min(1, nx));
      const cy = Math.max(0, Math.min(1, ny));
      if (blobIndex === -1 && layer.generatorId === 'blob') {
        // Single-blob layer: update cx/cy.
        dispatch({ type: 'SET_LAYER_PARAMS', layerId, params: { ...layer.params, cx, cy } });
      } else if (Array.isArray(layer.params.blobs)) {
        const blobs = layer.params.blobs.slice();
        blobs[blobIndex] = { ...blobs[blobIndex], x: cx, y: cy };
        dispatch({ type: 'SET_LAYER_PARAM', layerId, key: 'blobs', value: blobs });
      }
      blobDragRefMoved.current = true;
      return;
    }
  }

  function onPointerUp(e: React.PointerEvent) {
    if (textDragRef.current.active) {
      textDragRef.current.active = false;
      try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    }
    if (blobDragRef.current.active) {
      blobDragRef.current.active = false;
      try { (e.target as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
    }
  }

  // Render handles for the selected layer when it's mesh OR blob.
  let meshHandles: Array<{ layerId: string; blobIndex: number; x: number; y: number; color: string }> = [];
  if (selectedLayer && selectedLayer.generatorId === 'mesh' && Array.isArray(selectedLayer.params.blobs)) {
    meshHandles = (selectedLayer.params.blobs as any[]).slice(0, selectedLayer.params.blobCount || 0).map((blob, i) => ({
      layerId: selectedLayer.id,
      blobIndex: i,
      x: blob.x,
      y: blob.y,
      color: blob.color,
    }));
  } else if (selectedLayer && selectedLayer.generatorId === 'blob') {
    meshHandles = [{
      layerId: selectedLayer.id,
      blobIndex: -1, // sentinel: a blob layer has a single center
      x: selectedLayer.params.cx ?? 0.5,
      y: selectedLayer.params.cy ?? 0.5,
      color: selectedLayer.params.fill || '#888',
    }];
  }

  const allHidden = comp.layers.every((l) => !l.visible);

  return (
    <div className="sg-canvas-wrap" style={{ background: bg }}>
      <div
        ref={containerRef}
        className="sg-canvas-inner"
        style={{ aspectRatio: `${comp.canvas.width} / ${comp.canvas.height}` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <div className="sg-canvas-svg" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
        {allHidden && (
          <div className="sg-canvas-empty">
            <div className="sg-canvas-empty-card">
              <strong>No visible layers.</strong>
              <span>Toggle a layer on in the Compose tab (●) or add a new one from the left rail.</span>
            </div>
          </div>
        )}
        {/* Mesh blob direct-manipulation handles */}
        {meshHandles.length > 0 && (
          <div className="sg-handles-layer" aria-hidden>
            {meshHandles.map((h) => (
              <div
                key={h.layerId + ':' + h.blobIndex}
                className={`sg-blob-handle ${hovered?.layerId === h.layerId && hovered?.blobIndex === h.blobIndex ? 'is-hover' : ''}`}
                data-layer-id={h.layerId}
                data-blob-index={h.blobIndex}
                style={{
                  left: `${h.x * 100}%`,
                  top: `${h.y * 100}%`,
                  background: h.color,
                }}
                onMouseEnter={() => setHovered({ layerId: h.layerId, blobIndex: h.blobIndex })}
                onMouseLeave={() => setHovered(null)}
                title={`Mesh blob ${h.blobIndex + 1} — drag to reposition`}
              />
            ))}
          </div>
        )}
        {showSampleText && (
          <div
            className="sg-sample-text"
            style={{
              left: `${textPos.x * 100}%`,
              top: `${textPos.y * 100}%`,
              color: fg,
            }}
          >
            <span className="sg-sample-headline">The quick brown fox</span>
            <span className="sg-sample-body">jumps over the lazy dog</span>
            <span className={`sg-wcag sg-wcag-${b.pass}`}>{b.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}
