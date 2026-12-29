import { useEffect, useMemo, useState } from 'react';
import type { StoreApi } from '../state/store';
import { decodeComposition } from '../state/urlState';
import { renderCompositionSvg } from '../export/svg';

export function FavoritesStrip({ store }: { store: StoreApi }) {
  const { favorites, loadFavorite, removeFavorite } = store;
  if (favorites.length === 0) {
    return <div className="sg-fav-strip sg-fav-empty">Press <span className="sg-kbd">F</span> to pin the current state.</div>;
  }
  return (
    <div className="sg-fav-strip">
      {favorites.map((f) => (
        <FavThumb key={f.id} id={f.id} c={f.c} onLoad={() => loadFavorite(f.c)} onRemove={() => removeFavorite(f.id)} />
      ))}
    </div>
  );
}

function FavThumb({ id, c, onLoad, onRemove }: { id: string; c: string; onLoad: () => void; onRemove: () => void }) {
  const svg = useMemo(() => {
    const comp = decodeComposition(c);
    if (!comp) return '';
    return renderCompositionSvg(comp);
  }, [c]);
  return (
    <div className="sg-fav-thumb">
      <button onClick={onLoad} className="sg-fav-load" dangerouslySetInnerHTML={{ __html: svg }} aria-label="Load favorite"/>
      <button onClick={onRemove} className="sg-fav-rm" aria-label="Remove favorite">×</button>
    </div>
  );
}
