import { describe, expect, it } from 'vitest';
import { aucklandDate, aucklandHour, daysBetween, relativeDayLabel, relativeUpdated } from '../src/lib/time';

describe('Auckland time helpers', () => {
  it('maps a UTC instant to the Auckland calendar date', () => expect(aucklandDate('2026-12-07T12:25:00.000Z')).toBe('2026-12-08'));
  it('reports the Auckland hour of day', () => expect(aucklandHour('2026-12-08T09:00:00.000Z')).toBe(22));
  it('counts days between dates', () => expect(daysBetween('2026-12-08', '2026-12-10')).toBe(2));
  it('labels days relative to today rather than by list position', () => {
    expect(relativeDayLabel('2026-12-08', '2026-12-08')).toBe('Today');
    expect(relativeDayLabel('2026-12-09', '2026-12-08')).toBe('Tomorrow');
    expect(relativeDayLabel('2026-12-07', '2026-12-08')).toBe('Yesterday');
    expect(relativeDayLabel('2026-12-12', '2026-12-08')).toBeUndefined();
  });
  it('describes update age in friendly units', () => {
    const now = Date.parse('2026-12-08T12:00:00.000Z');
    expect(relativeUpdated('2026-12-08T11:59:30.000Z', now)).toBe('just now');
    expect(relativeUpdated('2026-12-08T11:20:00.000Z', now)).toBe('40 minutes ago');
    expect(relativeUpdated('2026-12-08T09:00:00.000Z', now)).toBe('3 hours ago');
    expect(relativeUpdated('2026-12-05T12:00:00.000Z', now)).toBe('3 days ago');
  });
});
