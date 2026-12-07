import { ArrowLeft, CalendarPlus, CalendarDays, Clock3, ExternalLink, MapPin, Navigation, Share2, Users } from 'lucide-react';
import { downloadIcs } from '../lib/calendar';
import { eventStatus } from '../lib/insights';
import { categorySingular, crowdLabels } from '../lib/labels';
import type { Event, Meta, Venue } from '../lib/schemas';
import { aucklandDate, formatDay, formatTime } from '../lib/time';
import { UpdateStatus } from './Header';

export function EventDetail({ event, venue, meta, now, onBack }: { event: Event; venue?: Venue; meta: Meta; now: number; onBack: () => void }) {
  const query = venue ? (venue.lat !== null && venue.lng !== null ? `${venue.lat},${venue.lng}` : [venue.name, venue.address].filter(Boolean).join(', ')) : undefined;
  const status = eventStatus(event, now);
  const durationMinutes = Math.round((Date.parse(event.est_end_at) - Date.parse(event.start_at)) / 60_000);
  const progress = Math.min(100, Math.max(0, ((now - Date.parse(event.start_at)) / (durationMinutes * 60_000)) * 100));
  const canShare = typeof navigator.share === 'function';

  return <div className="page detail-page">
    <header className="detail-nav">
      <button className="icon-button" onClick={onBack} aria-label="Back"><ArrowLeft /></button>
      <span>Event details</span>
      <UpdateStatus updatedAt={meta.last_successful_run_at} />
    </header>
    <main className="detail-main">
      <span className={`category category-${event.category}`}>{categorySingular[event.category]}</span>
      <h1 className="detail-title">{event.title}</h1>
      <p className="detail-subtitle"><MapPin aria-hidden="true" /> {venue?.name ?? 'Venue unavailable'} · {formatDay(aucklandDate(event.start_at), 'long')}</p>

      <section className={`finish-hero status-${status}`}>
        <div>
          <span>ESTIMATED FINISH</span>
          <strong>{formatTime(event.est_end_at)}</strong>
          <p>{event.end_time_source === 'reported' ? 'Reported by the event source' : event.end_time_source === 'manual' ? 'Set manually by an editor' : 'Estimated from a typical event duration'}</p>
        </div>
        <div className="finish-timeline" aria-hidden="true">
          <div className="track"><span style={{ width: `${progress}%` }} /></div>
          <div className="track-labels"><span>{formatTime(event.start_at)}</span><span>{status === 'live' ? 'On now' : status === 'finished' ? 'Finished' : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60 ? `${durationMinutes % 60}m` : ''}`.trim()}</span><span>{formatTime(event.est_end_at)}</span></div>
        </div>
      </section>

      <dl className="detail-facts">
        <div><dt><Clock3 aria-hidden="true" /> Starts</dt><dd>{formatTime(event.start_at)}, {formatDay(aucklandDate(event.start_at), 'long')}</dd></div>
        <div><dt><MapPin aria-hidden="true" /> Venue</dt><dd>{venue?.name ?? 'Unavailable'}{venue?.address && <small>{venue.address}</small>}</dd></div>
        <div><dt><Users aria-hidden="true" /> Expected crowd</dt><dd>{crowdLabels[event.crowd_band]}{venue?.capacity ? <small>Venue capacity {venue.capacity.toLocaleString('en-NZ')}</small> : null}</dd></div>
        <div><dt><CalendarDays aria-hidden="true" /> Source</dt><dd>{event.source_name}</dd></div>
      </dl>

      <div className="detail-actions">
        {query && <a className="button primary" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`} target="_blank" rel="noreferrer"><Navigation aria-hidden="true" /> Open in Maps</a>}
        <button className="button secondary" onClick={() => downloadIcs(event, venue)}><CalendarPlus aria-hidden="true" /> Add to calendar</button>
        {canShare && <button className="button secondary" onClick={() => navigator.share({ title: event.title, text: `${event.title} — est. finish ${formatTime(event.est_end_at)}`, url: location.href }).catch(() => undefined)}><Share2 aria-hidden="true" /> Share</button>}
        <a className="button secondary" href={event.source_url} target="_blank" rel="noreferrer">View source <ExternalLink aria-hidden="true" /></a>
      </div>
      <p className="disclaimer">Finish time and crowd size are planning estimates, not guarantees of demand or surge pricing.</p>
    </main>
  </div>;
}
