import type { StoreApi } from '../state/store';
import { GENERATOR_LIST } from '../generators';

export function LeftRail({ store }: { store: StoreApi }) {
  const { state, dispatch } = store;
  const activeIds = new Set(state.layers.map((l) => l.generatorId));
  const selectedLayer = state.layers.find((l) => l.id === state.selectedLayerId);

  return (
    <aside className="sg-left-rail">
      <div className="sg-rail-label">add layer</div>
      {GENERATOR_LIST.map((g) => (
        <button
          key={g.id}
          className={`sg-rail-icon ${selectedLayer?.generatorId === g.id ? 'is-active' : ''} ${activeIds.has(g.id) ? 'is-used' : ''}`}
          onClick={() => dispatch({ type: 'ADD_LAYER', generatorId: g.id })}
          title={`Add ${g.name} layer`}
          aria-label={`Add ${g.name} layer`}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d={g.icon} />
          </svg>
        </button>
      ))}
    </aside>
  );
}
