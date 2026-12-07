import type { Area, Category, CrowdBand, Day } from './schemas';

export const categoryLabels: Record<Category, string> = { concert: 'Concerts', festival: 'Festivals', sport: 'Sport', racing: 'Racing', show: 'Shows', other: 'Other' };
export const categorySingular: Record<Category, string> = { concert: 'Concert', festival: 'Festival', sport: 'Sport', racing: 'Racing', show: 'Show', other: 'Event' };
export const areaLabels: Record<Area, string> = { central: 'Central', north: 'North', south: 'South', east: 'East', west: 'West' };
export const ratingLabels: Record<Day['rating'], string> = { quiet: 'Quiet', busy: 'Busy', very_busy: 'Very busy' };
export const crowdLabels: Record<CrowdBand, string> = { unknown: 'Crowd unconfirmed', small: 'Small crowd', medium: 'Medium crowd', large: 'Large crowd', very_large: 'Very large crowd' };
