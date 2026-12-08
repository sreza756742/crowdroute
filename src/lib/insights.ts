import { eventScore } from './scoring';
import type { Event } from './schemas';
import { aucklandHour } from './time';

export interface HourBucket { hour: number; count: number; weight: number }

/** Finish-time distribution for a day, from 10am to 1am (late hours wrap past midnight). */
export function finishHistogram(events: Event[], firstHour = 10, lastHour = 25): HourBucket[] {
  const buckets = Array.from({ length: lastHour - firstHour + 1 }, (_, index) => ({ hour: firstHour + index, count: 0, weight: 0 }));
  for (const event of events) {
    let hour = aucklandHour(event.est_end_at);
    if (hour < 6) hour += 24;
    const bucket = buckets[Math.min(Math.max(hour, firstHour), lastHour) - firstHour];
    bucket.count += 1;
    bucket.weight += eventScore(event);
  }
  return buckets;
}

export function peakBucket(buckets: HourBucket[]): HourBucket | undefined {
  return buckets.reduce<HourBucket | undefined>((best, bucket) => bucket.weight > 0 && (!best || bucket.weight > best.weight) ? bucket : best, undefined);
}

export function hourLabel(hour: number): string {
  const h = hour % 24;
  return `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`;
}

export type EventStatus = 'upcoming' | 'live' | 'finished';
export function eventStatus(event: Event, now: number): EventStatus {
  if (now >= Date.parse(event.est_end_at)) return 'finished';
  if (now >= Date.parse(event.start_at)) return 'live';
  return 'upcoming';
}
