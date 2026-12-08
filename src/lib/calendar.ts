import type { Event, Venue } from './schemas';

const stamp = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const escape = (value: string) => value.replace(/[\\;,]/g, (match) => `\\${match}`).replace(/\r?\n/g, '\\n');

/** Builds a minimal RFC 5545 calendar entry for an event's expected finish window. */
export function buildIcs(event: Event, venue: Venue | undefined, now = new Date()): string {
  const location = [venue?.name, venue?.address].filter(Boolean).join(', ');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Auckland Driver Events//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${event.id}@auckland-driver-events`,
    `DTSTAMP:${stamp(now.toISOString())}`,
    `DTSTART:${stamp(event.start_at)}`,
    `DTEND:${stamp(event.est_end_at)}`,
    `SUMMARY:${escape(event.title)}`,
    location && `LOCATION:${escape(location)}`,
    `DESCRIPTION:${escape(`Estimated finish. Source: ${event.source_url}`)}`,
    `URL:${event.source_url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Event finishing soon', 'TRIGGER;RELATED=END:-PT30M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''
  ].filter(Boolean).join('\r\n');
}

export function downloadIcs(event: Event, venue: Venue | undefined): void {
  const url = URL.createObjectURL(new Blob([buildIcs(event, venue)], { type: 'text/calendar;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `${event.title.replace(/[^\w]+/g, '-').toLowerCase()}.ics` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}
