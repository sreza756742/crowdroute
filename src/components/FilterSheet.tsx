import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { areaLabels, categoryLabels } from '../lib/labels';
import type { Area, Category } from '../lib/schemas';

interface Props { categories: Set<Category>; areas: Set<Area>; setCategories: (value: Set<Category>) => void; setAreas: (value: Set<Area>) => void; onClose: () => void }

function toggle<T>(current: Set<T>, item: T): Set<T> {
  const next = new Set(current);
  if (next.has(item)) next.delete(item); else next.add(item);
  return next;
}

export function FilterSheet({ categories, areas, setCategories, setAreas, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; previous?.focus(); };
  }, [onClose]);

  return <div className="sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="filter-sheet" role="dialog" aria-modal="true" aria-labelledby="filters-title">
      <div className="sheet-handle" aria-hidden="true" />
      <header><h2 id="filters-title">Filter events</h2><button ref={closeRef} className="icon-button" aria-label="Close filters" onClick={onClose}><X /></button></header>
      <fieldset><legend>Category</legend><div className="choice-grid">
        {(Object.entries(categoryLabels) as [Category, string][]).map(([value, label]) => <button key={value} aria-pressed={categories.has(value)} className={categories.has(value) ? 'active' : ''} onClick={() => setCategories(toggle(categories, value))}>{label}</button>)}
      </div></fieldset>
      <fieldset><legend>Area</legend><div className="choice-grid">
        {(Object.entries(areaLabels) as [Area, string][]).map(([value, label]) => <button key={value} aria-pressed={areas.has(value)} className={areas.has(value) ? 'active' : ''} onClick={() => setAreas(toggle(areas, value))}>{label}</button>)}
      </div></fieldset>
      <div className="sheet-actions"><button className="button secondary" onClick={() => { setCategories(new Set()); setAreas(new Set()); }}>Clear all</button><button className="button primary" onClick={onClose}>Show events</button></div>
    </section>
  </div>;
}
