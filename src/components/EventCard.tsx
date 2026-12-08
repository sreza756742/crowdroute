import { ChevronRight, MapPin } from 'lucide-react';
import { eventStatus } from '../lib/insights';
import { categorySingular, crowdLabels } from '../lib/labels';
import type { Event, Venue } from '../lib/schemas';
import { formatTime } from '../lib/time';

export function EventCard({ event, venue, now, onOpen }: { event: Event; venue?: Venue; now: number; onOpen: () => void }) {
  const status = eventStatus(event, now);
  return <button className={`event-card status-${status}`} onClick={onOpen}>
    <div className="event-time">
      <span>{status === 'finished' ? 'FINISHED' : 'EST. FINISH'}</span>
      <strong>{formatTime(event.est_end_at)}</strong>
      <small>Starts {formatTime(event.start_at)}</small>
    </div>
    <div className="event-info">
      <div className="event-tags">
        <span className={`category category-${event.category}`}>{categorySingular[event.category]}</span>
        {status === 'live' && <span className="live-tag"><span aria-hidden="true" />On now</span>}
      </div>
      <h3>{event.title}</h3>
      <p><MapPin aria-hidden="true" /> {venue?.name ?? 'Venue unavailable'}</p>
      <p className="crowd"><span className={`crowd-dot ${event.crowd_band}`} aria-hidden="true" /> {crowdLabels[event.crowd_band]}</p>
    </div>
    <ChevronRight className="card-chevron" aria-hidden="true" />
  </button>;
}
