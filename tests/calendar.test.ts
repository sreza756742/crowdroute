import { describe, expect, it } from 'vitest';
import { buildIcs } from '../src/lib/calendar';
import type { Event, Venue } from '../src/lib/schemas';

const event: Event = {
  id: 'abc', title: 'Rock, Paper; Scissors', category: 'concert', venue_id: 'spark-arena',
  start_at: '2026-12-08T06:00:00.000Z', est_end_at: '2026-12-08T09:00:00.000Z', end_time_source: 'estimated', crowd_band: 'large',
  source_name: 'Fixture', source_url: 'https://example.com/e', confidence: .9, updated_at: '2026-12-07T00:00:00.000Z', dedupe_key: 'k'
};
const venue: Venue = { id: 'spark-arena', name: 'Spark Arena', address: '42 Mahuhu Crescent', lat: null, lng: null, area: 'central', capacity: null, notes: null };

describe('calendar export', () => {
  it('builds a valid single-event iCalendar file in UTC', () => {
    const ics = buildIcs(event, venue, new Date('2026-12-07T00:00:00.000Z'));
    expect(ics).toContain('DTSTART:20261208T060000Z');
    expect(ics).toContain('DTEND:20261208T090000Z');
    expect(ics).toContain('SUMMARY:Rock\\, Paper\\; Scissors');
    expect(ics).toContain('LOCATION:Spark Arena\\, 42 Mahuhu Crescent');
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR');
  });
});
