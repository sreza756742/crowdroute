export const AUCKLAND_TIME_ZONE = 'Pacific/Auckland';

export function aucklandLocalToUtc(localDateTime: string): string {
  const match = localDateTime.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!match) throw new Error(`Invalid Auckland local timestamp: ${localDateTime}`);
  const [, year, month, day, hour, minute, second = '00'] = match;
  const naiveUtc = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second);
  let candidate = naiveUtc;
  for (let pass = 0; pass < 2; pass += 1) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: AUCKLAND_TIME_ZONE,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date(candidate));
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const renderedAsUtc = Date.UTC(+values.year, +values.month - 1, +values.day, +values.hour, +values.minute, +values.second);
    candidate -= renderedAsUtc - naiveUtc;
  }
  return new Date(candidate).toISOString();
}

const dateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone: AUCKLAND_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFormatter = new Intl.DateTimeFormat('en-NZ', { timeZone: AUCKLAND_TIME_ZONE, hour: 'numeric', minute: '2-digit' });
const hourFormatter = new Intl.DateTimeFormat('en-NZ', { timeZone: AUCKLAND_TIME_ZONE, hour: 'numeric', hourCycle: 'h23' });

/** Calendar date (YYYY-MM-DD) of an instant in Auckland. */
export function aucklandDate(iso: string | Date): string {
  return dateFormatter.format(typeof iso === 'string' ? new Date(iso) : iso);
}

/** Hour of day (0–23) of an instant in Auckland. */
export function aucklandHour(iso: string): number {
  return Number(hourFormatter.format(new Date(iso))) % 24;
}

/** Whole days between two YYYY-MM-DD dates (b - a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export function relativeDayLabel(date: string, today = aucklandDate(new Date())): string | undefined {
  const diff = daysBetween(today, date);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return undefined;
}

export function formatTime(iso: string): string {
  return timeFormatter.format(new Date(iso));
}

export function formatDay(date: string, style: 'short' | 'long' = 'short'): string {
  return new Intl.DateTimeFormat('en-NZ', { timeZone: AUCKLAND_TIME_ZONE, weekday: style, month: 'short', day: 'numeric' }).format(new Date(`${date}T12:00:00+12:00`));
}

export function relativeUpdated(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - new Date(iso).valueOf()) / 60_000));
  if (minutes < 60) return minutes <= 1 ? 'just now' : `${minutes} minutes ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  return `${Math.round(hours / 24)} days ago`;
}

export function isStale(iso: string, now = Date.now()): boolean {
  return now - new Date(iso).valueOf() > 24 * 3_600_000;
}
