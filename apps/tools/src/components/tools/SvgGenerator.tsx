import { useEffect, useState } from 'react';
import { useStore } from './svg-generator/state/store';
import { Toolbar } from './svg-generator/ui/Toolbar';
import { LeftRail } from './svg-generator/ui/LeftRail';
import { Canvas } from './svg-generator/ui/Canvas';
import { RightRail } from './svg-generator/ui/RightRail';
import { FavoritesStrip } from './svg-generator/ui/FavoritesStrip';
import { KeymapOverlay } from './svg-generator/ui/KeymapOverlay';
import { CommandPalette } from './svg-generator/ui/CommandPalette';
import { exportAs, downloadExport } from './svg-generator/export';
import type { ExportFormat } from './svg-generator/types';
import './svg-generator/svg-generator.css';

export default function SvgGenerator() {
  const store = useStore();
  const { state, dispatch, undo, redo, pinFavorite, urlSize } = store;
  const [tab, setTab] = useState<'layer' | 'compose' | 'palette' | 'export'>('layer');
  const [currentExport, setCurrentExport] = useState<ExportFormat>('svg');
  const [sampleOn, setSampleOn] = useState(false);
  const [showKeymap, setShowKeymap] = useState(false);
  const [showCmdk, setShowCmdk] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function flash(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1400);
  }

  async function copyShareUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash('Share URL copied');
    } catch { flash('Could not copy'); }
  }

  async function copyCurrentExport() {
    try {
      const r = await exportAs(state, currentExport);
      if (currentExport === 'png') {
        const blob = await (await fetch(r.text)).blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      } else {
        await navigator.clipboard.writeText(r.text);
      }
      flash(`${currentExport.toUpperCase()} copied`);
    } catch {
      flash('Copy failed — try Download');
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // ignore inputs
      const tgt = e.target as HTMLElement;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable)) return;

      const meta = e.metaKey || e.ctrlKey;
      const k = e.key;

      if (k === ' ') { e.preventDefault(); dispatch({ type: 'RANDOMIZE_ALL' }); return; }
      if (!meta && k.toLowerCase() === 'l') {
        e.preventDefault();
        dispatch({ type: 'TOGGLE_LOCK_ALL', layerId: state.selectedLayerId });
        return;
      }
      if (meta && k.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
      if (meta && (k === 'Z' || (k.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
      if (meta && k.toLowerCase() === 'd') {
        e.preventDefault();
        dispatch({ type: 'DUPLICATE_LAYER', layerId: state.selectedLayerId });
        return;
      }
      if (meta && k.toLowerCase() === 'c') {
        e.preventDefault();
        copyCurrentExport();
        return;
      }
      if (meta && k.toLowerCase() === 'k') {
        // Take over Cmd-K from the kami site palette: stop the document-level
        // listener from firing too (otherwise both palettes open and kami's
        // covers ours at z-110 vs 60).
        e.preventDefault();
        e.stopImmediatePropagation();
        setShowCmdk((s) => !s);
        return;
      }
      if (meta && e.shiftKey && k.toLowerCase() === 's') {
        e.preventDefault();
        copyShareUrl();
        return;
      }
      if (!meta && (k === '1' || k === '2' || k === '3' || k === '4' || k === '5' || k === '6')) {
        const map: ExportFormat[] = ['svg', 'png', 'css', 'react', 'tailwind', 'clip'];
        setCurrentExport(map[Number(k) - 1]);
        setTab('export');
        return;
      }
      if (k === '[') { e.preventDefault(); dispatch({ type: 'REORDER_LAYER', layerId: state.selectedLayerId, delta: -1 }); return; }
      if (k === ']') { e.preventDefault(); dispatch({ type: 'REORDER_LAYER', layerId: state.selectedLayerId, delta: 1 }); return; }
      if (!meta && k.toLowerCase() === 'v') { e.preventDefault(); dispatch({ type: 'TOGGLE_LAYER_VISIBLE', layerId: state.selectedLayerId }); return; }
      if (!meta && k.toLowerCase() === 'w') { e.preventDefault(); setSampleOn((s) => !s); return; }
      if (!meta && k.toLowerCase() === 'a') { e.preventDefault(); dispatch({ type: 'SET_CANVAS', canvas: { animate: !state.canvas.animate } }); return; }
      if (!meta && k.toLowerCase() === 'f') { e.preventDefault(); pinFavorite(); flash('Pinned to favorites'); return; }
      if (k === '?') { e.preventDefault(); setShowKeymap((s) => !s); return; }
      if (k === 'Escape') { setShowKeymap(false); setShowCmdk(false); return; }
    }
    // Capture phase so our handler runs BEFORE the kami chrome's document-level
    // Cmd-K listener; we can then stopImmediatePropagation for shortcuts we own.
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true } as any);
  }, [state.selectedLayerId, dispatch, undo, redo, pinFavorite, currentExport]);

  return (
    <div className="sg-root">
      <Toolbar
        store={store}
        onRandomizeAll={() => dispatch({ type: 'RANDOMIZE_ALL' })}
        onPin={() => { pinFavorite(); flash('Pinned to favorites'); }}
        onShare={copyShareUrl}
        onUndo={undo}
        onRedo={redo}
        onSampleToggle={() => setSampleOn((s) => !s)}
        sampleOn={sampleOn}
        onKeymap={() => setShowKeymap(true)}
        urlSize={urlSize}
      />
      <div className="sg-grid">
        <LeftRail store={store} />
        <div className="sg-center">
          <Canvas store={store} comp={state} showSampleText={sampleOn} />
          <FavoritesStrip store={store} />
        </div>
        <RightRail
          store={store}
          tab={tab}
          setTab={setTab}
          currentExport={currentExport}
          setCurrentExport={setCurrentExport}
        />
      </div>
      {showKeymap && <KeymapOverlay onClose={() => setShowKeymap(false)} />}
      {showCmdk && <CommandPalette store={store} onClose={() => setShowCmdk(false)} />}
      {toast && <div className="sg-toast">{toast}</div>}
      <style>{`
        .sg-toast {
          position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%);
          padding: .55rem 1rem; border-radius: 999px;
          background: rgba(0,0,0,.85); color: #fff; font-size: .82rem; z-index: 40;
          box-shadow: 0 4px 18px rgba(0,0,0,.3);
        }
      `}</style>
    </div>
  );
}
