import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { About } from './components/About';
import { DayStrip } from './components/DayStrip';
import { DaySummary } from './components/DaySummary';
import { EventCard } from './components/EventCard';
import { EventDetail } from './components/EventDetail';
import { FilterSheet } from './components/FilterSheet';
import { Header } from './components/Header';
import { EmptyState, ErrorState, LoadingState } from './components/States';
import { useHashRoute } from './hooks/useHashRoute';
import { useNow } from './hooks/useNow';
import { useTheme } from './hooks/useTheme';
import { loadDashboardData, type DashboardData } from './lib/data';
import { areaLabels, categoryLabels } from './lib/labels';
import type { Area, Category, Event } from './lib/schemas';
import { aucklandDate } from './lib/time';

export default function App() {
  const [data, setData] = useState<DashboardData>();
  const [error, setError] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [categories, setCategories] = useState<Set<Category>>(new Set());
  const [areas, setAreas] = useState<Set<Area>>(new Set());
  const [query, setQuery] = useState('');
  const { theme, cycleTheme } = useTheme();
  const { route, navigate, back } = useHashRoute();
  const now = useNow();
  const today = aucklandDate(new Date(now));

  const load = useCallback(() => {
    loadDashboardData().then((next) => {
      setData(next);
      const current = aucklandDate(new Date());
      setSelectedDate(next.days.find((day) => day.date === current)?.date ?? next.days.find((day) => day.date > current)?.date ?? next.days[0]?.date ?? '');
    }).catch((reason: unknown) => { console.error('Failed to load dashboard data', reason); setError(true); });
  }, []);
  useEffect(load, [load]);
  const closeFilters = useCallback(() => setShowFilters(false), []);
  useEffect(() => { window.scrollTo(0, 0); }, [route.name]);

  const venues = useMemo(() => new Map(data?.venues.map((venue) => [venue.id, venue])), [data]);
  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, Event[]>();
    for (const event of data?.events ?? []) {
      const date = aucklandDate(event.start_at);
      grouped.set(date, [...(grouped.get(date) ?? []), event]);
    }
    return grouped;
  }, [data]);
  const eventCounts = useMemo(() => new Map([...eventsByDate].map(([date, events]) => [date, events.length])), [eventsByDate]);
  const dayEvents = useMemo(() => eventsByDate.get(selectedDate) ?? [], [eventsByDate, selectedDate]);
  const visibleEvents = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return dayEvents
      .filter((event) => categories.size === 0 || categories.has(event.category))
      .filter((event) => { const venue = venues.get(event.venue_id); return areas.size === 0 || (venue !== undefined && areas.has(venue.area)); })
      .filter((event) => !needle || event.title.toLowerCase().includes(needle) || (venues.get(event.venue_id)?.name.toLowerCase().includes(needle) ?? false))
      .sort((a, b) => a.est_end_at.localeCompare(b.est_end_at));
  }, [dayEvents, categories, areas, query, venues]);

  if (error) return <ErrorState onRetry={() => { setError(false); load(); }} />;
  if (!data) return <LoadingState />;
  if (route.name === 'about') return <About meta={data.meta} onBack={back} />;
  if (route.name === 'event') {
    const event = data.events.find((item) => item.id === route.id);
    if (event) return <EventDetail event={event} venue={venues.get(event.venue_id)} meta={data.meta} now={now} onBack={back} />;
  }

  const filterCount = categories.size + areas.size;
  const clearAll = () => { setCategories(new Set()); setAreas(new Set()); setQuery(''); };
  const removeCategory = (value: Category) => { const next = new Set(categories); next.delete(value); setCategories(next); };
  const removeArea = (value: Area) => { const next = new Set(areas); next.delete(value); setAreas(next); };

  return <>
    <Header theme={theme} onCycleTheme={cycleTheme} onAbout={() => navigate({ name: 'about' })} updatedAt={data.meta.last_successful_run_at} />
    <div className="page">
      <section className="week" aria-labelledby="week-heading">
        <h1 id="week-heading">Week ahead</h1>
        <p className="lede">Where Auckland’s crowds are heading, and when they’re likely to leave.</p>
        <DayStrip days={data.days} selected={selectedDate} today={today} eventCounts={eventCounts} onSelect={setSelectedDate} />
      </section>
      <div className="home-grid">
        <aside className="home-aside">
          <DaySummary day={data.days.find((day) => day.date === selectedDate)} date={selectedDate} today={today} events={dayEvents} venues={venues} />
        </aside>
        <main className="home-main">
          <div className="toolbar">
            <label className="search">
              <Search aria-hidden="true" />
              <input type="search" placeholder="Search events or venues" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search events or venues" />
              {query && <button className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}><X /></button>}
            </label>
            <button className="filter-button" onClick={() => setShowFilters(true)}><SlidersHorizontal aria-hidden="true" /> Filters {filterCount > 0 && <span className="count">{filterCount}</span>}</button>
          </div>
          {filterCount > 0 && <div className="active-filters" aria-label="Active filters">
            {[...categories].map((value) => <button key={value} onClick={() => removeCategory(value)} aria-label={`Remove ${categoryLabels[value]} filter`}>{categoryLabels[value]} <X aria-hidden="true" /></button>)}
            {[...areas].map((value) => <button key={value} onClick={() => removeArea(value)} aria-label={`Remove ${areaLabels[value]} filter`}>{areaLabels[value]} <X aria-hidden="true" /></button>)}
            <button className="link-button" onClick={() => { setCategories(new Set()); setAreas(new Set()); }}>Clear all</button>
          </div>}
          <p className="result-count" aria-live="polite">{visibleEvents.length} of {dayEvents.length} event{dayEvents.length === 1 ? '' : 's'} · sorted by finish time</p>
          {visibleEvents.length === 0
            ? <EmptyState filtered={filterCount > 0 || query.trim() !== ''} onClear={clearAll} />
            : <div className="event-list">{visibleEvents.map((event) => <EventCard key={event.id} event={event} venue={venues.get(event.venue_id)} now={now} onOpen={() => navigate({ name: 'event', id: event.id })} />)}</div>}
        </main>
      </div>
      <footer className="site-footer"><span>Times and crowds are estimates. Not affiliated with any ride platform.</span><button className="link-button" onClick={() => navigate({ name: 'about' })}>About the data</button></footer>
    </div>
    {showFilters && <FilterSheet categories={categories} areas={areas} setCategories={setCategories} setAreas={setAreas} onClose={closeFilters} />}
  </>;
}
