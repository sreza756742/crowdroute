import { CalendarDays } from 'lucide-react';

export function LoadingState() {
  return <div className="page" aria-busy="true" aria-label="Loading the week ahead">
    <div className="skeleton skeleton-header" />
    <div className="skeleton-row">{Array.from({ length: 8 }, (_, index) => <div key={index} className="skeleton skeleton-chip" />)}</div>
    <div className="skeleton skeleton-panel" />
    {Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton skeleton-card" />)}
  </div>;
}

export function EmptyState({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return <div className="empty-state"><CalendarDays aria-hidden="true" />
    <h3>{filtered ? 'No matching events' : 'No major events listed'}</h3>
    <p>{filtered ? 'Try clearing a filter or search to see more.' : 'A quieter-looking day can be useful too. Check back after the next update.'}</p>
    {filtered && <button className="button primary" onClick={onClear}>Clear filters</button>}
  </div>;
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return <div className="center-state" role="alert"><div className="state-mark">!</div><h1>Couldn’t load event data</h1>
    <p>You may be offline before the first visit. Try again when connected.</p>
    <button className="button primary" onClick={onRetry}>Try again</button></div>;
}
