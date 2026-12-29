import { useEffect, useRef, useState } from 'react';
import type { StoreApi } from '../state/store';
import { parseCommand, llmCommand, EXAMPLE_PROMPTS } from '../ai/commands';

export function CommandPalette({ store, onClose }: { store: StoreApi; onClose: () => void }) {
  const { state, dispatch } = store;
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  async function run() {
    if (!input.trim()) return;
    setPending(true);
    const local = parseCommand(input, state);
    let chosen = local;
    if (local.kind === 'error') {
      const llm = await llmCommand(input, state);
      if (llm) chosen = llm;
    }
    if (chosen.kind === 'actions') {
      for (const a of chosen.actions) dispatch(a);
      setFeedback({ ok: true, msg: chosen.description });
      setInput('');
      // Keep success feedback long enough to read.
      setTimeout(() => onClose(), 1100);
    } else {
      setFeedback({ ok: false, msg: chosen.message });
      // Don't auto-close on error — let the user fix their input.
    }
    setPending(false);
  }

  function runExample(p: string) {
    setInput(p);
    setTimeout(() => run(), 30);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') { e.preventDefault(); run(); }
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  }

  return (
    <div className="sg-cmdk" role="dialog" aria-label="Command palette">
      <button className="sg-cmdk-scrim" aria-label="Close" onClick={onClose} />
      <div className="sg-cmdk-card">
        <div className="sg-cmdk-input-row">
          <span className="sg-cmdk-prompt">›</span>
          <input
            ref={inputRef}
            className="sg-cmdk-input"
            placeholder="warmer · add noise · remove last · randomize · dark · 16:9 · animate…"
            value={input}
            onChange={(e) => { setInput(e.target.value); setFeedback(null); }}
            onKeyDown={onKeyDown}
            disabled={pending}
          />
          <span className="sg-kbd">↵</span>
        </div>
        {feedback && (
          <div className={`sg-cmdk-feedback ${feedback.ok ? 'is-ok' : 'is-err'}`}>{feedback.msg}</div>
        )}
        <div className="sg-cmdk-examples">
          <div className="sg-cmdk-examples-label">try</div>
          <div className="sg-cmdk-pills">
            {EXAMPLE_PROMPTS.map((p) => (
              <button key={p} className="sg-pill" onClick={() => runExample(p)} disabled={pending}>{p}</button>
            ))}
          </div>
        </div>
        <div className="sg-cmdk-hint">Plain-English commands run locally — no API key, no network. Try a verb (add/remove/randomize), a color word (warmer/cooler), a mode (dark/light/animate), or an aspect (square/banner/portrait).</div>
      </div>
    </div>
  );
}
