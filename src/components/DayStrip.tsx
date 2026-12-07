import { ratingLabels } from '../lib/labels';
import type { Day } from '../lib/schemas';
import { formatDay, relativeDayLabel } from '../lib/time';

export function DayStrip({ days, selected, today, eventCounts, onSelect }: { days: Day[]; selected: string; today: string; eventCounts: Map<string, number>; onSelect: (date: string) => void }) {
  const maxScore = Math.max(1, ...days.map((day) => day.score));
  return <nav className="day-strip" aria-label="Choose a day">
    {days.map((day) => {
      const isSelected = day.date === selected;
      const count = eventCounts.get(day.date) ?? 0;
      return <button key={day.date} className={`day-chip ${day.rating} ${isSelected ? 'selected' : ''}`} aria-pressed={isSelected}
        aria-label={`${formatDay(day.date, 'long')}: ${ratingLabels[day.rating]}, ${count} event${count === 1 ? '' : 's'}`} onClick={() => onSelect(day.date)}>
        <span className="day-name">{relativeDayLabel(day.date, today) ?? formatDay(day.date).split(',')[0]}</span>
        <strong>{Number(day.date.slice(8))}</strong>
        <span className="day-meter" aria-hidden="true"><span style={{ width: `${Math.max(6, (day.score / maxScore) * 100)}%` }} /></span>
        <small>{ratingLabels[day.rating]}</small>
      </button>;
    })}
  </nav>;
}
