import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { scoreDay } from '../src/lib/scoring.js';
import { daysFileSchema, eventsFileSchema, metaSchema, reviewFileSchema, venuesFileSchema } from '../src/lib/schemas.js';
import { exportEventsSpreadsheet } from './export.js';
import { enrichVenues, processRawEvents } from './process.js';
import { EventfindaSource } from './sources/eventfinda.js';
import { GoogleSheetsSource } from './sources/google-sheets.js';
import { TicketmasterSource } from './sources/ticketmaster.js';
import type { EventSource } from './types.js';

export async function runPipeline(sources: EventSource[], now = new Date(), outputDir = path.resolve('data')): Promise<void> {
  const currentVenues = venuesFileSchema.parse(JSON.parse(await readFile(path.join(outputDir, 'venues.json'), 'utf8')));
  const end = new Date(now.valueOf() + 8 * 24 * 3_600_000);
  // One failing source should not discard every other source's events. The
  // run fails only if *all* sources fail; the drop guard below still protects
  // against a partial outage shrinking the published data too far.
  const results = await Promise.allSettled(sources.map(async (source) => ({ source, items: await source.fetch(now, end) })));
  const settled = results.flatMap((result, index) => {
    if (result.status === 'fulfilled') return [result.value];
    console.error(`Source "${sources[index].name}" failed:`, result.reason);
    return [];
  });
  if (sources.length > 0 && settled.length === 0) throw new Error('Every event source failed; last good data preserved.');
  const raw = settled.flatMap(({ items }) => items);
  const venues = enrichVenues(raw, currentVenues);
  const { events, review } = processRawEvents(raw, venues, now);
  if (sources.length > 0 && events.length === 0) throw new Error('Pipeline produced zero publishable events; last good data preserved.');
  const previous = eventsFileSchema.parse(JSON.parse(await readFile(path.join(outputDir, 'events.json'), 'utf8')));
  if (previous.length > 0 && events.length < previous.length / 2) {
    throw new Error(`Pipeline event count dropped from ${previous.length} to ${events.length}; last good data preserved.`);
  }

  const dates = Array.from({ length: 8 }, (_, offset) => {
    const date = new Date(now.valueOf() + offset * 24 * 3_600_000);
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  });
  const days = dates.map((date) => scoreDay(date, events));
  const meta = {
    last_successful_run_at: now.toISOString(),
    source_counts: Object.fromEntries(settled.map(({ source, items }) => [source.name, items.length])),
    run_id: randomUUID(),
    schema_version: 1 as const
  };
  eventsFileSchema.parse(events); daysFileSchema.parse(days); reviewFileSchema.parse(review); metaSchema.parse(meta);

  const tempDir = path.join(outputDir, `.next-${meta.run_id}`);
  await mkdir(tempDir, { recursive: true });
  await writeJson(tempDir, 'events.json', events);
  await writeJson(tempDir, 'venues.json', venues);
  await writeJson(tempDir, 'days.json', days);
  await writeJson(tempDir, 'review.json', review);
  await writeJson(tempDir, 'meta.json', meta);
  await exportEventsSpreadsheet(events, path.join(tempDir, 'events.xlsx'));
  for (const filename of ['events.json', 'venues.json', 'days.json', 'review.json', 'meta.json', 'events.xlsx']) {
    await rename(path.join(tempDir, filename), path.join(outputDir, filename));
  }
  await rm(tempDir, { recursive: true, force: true });
}

async function writeJson(directory: string, filename: string, value: unknown): Promise<void> {
  await writeFile(path.join(directory, filename), `${JSON.stringify(value, null, 2)}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sources: EventSource[] = [];
  if (process.env.GOOGLE_SHEET_CSV_URL) sources.push(new GoogleSheetsSource(process.env.GOOGLE_SHEET_CSV_URL));
  if (process.env.TICKETMASTER_API_KEY) sources.push(new TicketmasterSource(process.env.TICKETMASTER_API_KEY));
  if (process.env.EVENTFINDA_USERNAME && process.env.EVENTFINDA_PASSWORD) {
    sources.push(new EventfindaSource({
      username: process.env.EVENTFINDA_USERNAME,
      password: process.env.EVENTFINDA_PASSWORD,
      locationId: process.env.EVENTFINDA_LOCATION_ID || '2'
    }));
  }
  if (sources.length === 0) throw new Error('No source credentials are configured. Existing published data was not changed.');
  await runPipeline(sources);
}
