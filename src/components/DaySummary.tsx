import { finishHistogram, hourLabel, peakBucket } from '../lib/insights';
import { ratingLabels } from '../lib/labels';
import type { Day, Event, Venue } from '../lib/schemas';
import { formatDay, relativeDayLabel } from '../lib/time';

export function DaySummary({ day, date, today, events, venues }: { day?: Day; date: string; today: string; events: Event[]; venues: Map<string, Venue> }) {
  const buckets = finishHistogram(events);
  const peak = peakBucket(buckets);
  const maxWeight = Math.max(1, ...buckets.map((bucket) => bucket.weight));
  const venueCount = new Set(events.map((event) => event.venue_id)).size;
  const largestVenue = events.map((event) => venues.get(event.venue_id)).filter((venue): venue is Venue => Boolean(venue?.capacity))
    .sort((a, b) => (b.capacity ?? 0) - (a.capacity ?? 0))[0];
  const relative = relativeDayLabel(date, today);

  return <section className="day-summary" aria-labelledby="day-heading">
    <div className="day-summary-head">
      <div>
        <p className="kicker">{relative ? `${relative} · ` : ''}Expected demand</p>
        <h2 id="day-heading">{formatDay(date, 'long')}</h2>
      </div>
      {day && <span className={`rating-badge ${day.rating}`}>{ratingLabels[day.rating]}</span>}
    </div>
    <dl className="stats">
      <div><dt>Events</dt><dd>{events.length}</dd></div>
      <div><dt>Venues</dt><dd>{venueCount}</dd></div>
      <div><dt>Peak finish</dt><dd>{peak ? `${hourLabel(peak.hour)}–${hourLabel(peak.hour + 1)}` : '—'}</dd></div>
    </dl>
    {events.length > 0 && <figure className="histogram">
      <figcaption>Finish times{largestVenue && <span> · biggest venue: {largestVenue.name}</span>}</figcaption>
      <div className="bars" role="img" aria-label={`Event finishes by hour. ${buckets.filter((b) => b.count).map((b) => `${hourLabel(b.hour)}: ${b.count}`).join(', ')}`}>
        {buckets.map((bucket) => <span key={bucket.hour} className={`bar ${bucket === peak ? 'peak' : ''}`} title={`${hourLabel(bucket.hour)} · ${bucket.count} finishing`}>
          <span style={{ height: `${bucket.weight ? Math.max(8, (bucket.weight / maxWeight) * 100) : 0}%` }} />
        </span>)}
      </div>
      <div className="bar-axis" aria-hidden="true">{buckets.filter((_, index) => index % 3 === 0).map((bucket) => <span key={bucket.hour}>{hourLabel(bucket.hour)}</span>)}</div>
    </figure>}
  </section>;
}
