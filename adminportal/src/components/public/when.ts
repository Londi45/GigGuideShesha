export type When = 'any' | 'today' | 'weekend' | 'week';

export const WHEN: { value: When; label: string }[] = [
  { value: 'any', label: 'Any day' },
  { value: 'today', label: 'Today' },
  { value: 'weekend', label: 'This weekend' },
  { value: 'week', label: 'Next 7 days' },
];

/** Local time without a zone, which is how the backend stores it. */
const localTime = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);

const daysFromToday = (days: number, hour = 0) => {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return localTime(date);
};

export const period = (when: When): { from?: string; to?: string } => {
  // Nights run late, so a day ends at 05:00 the next morning.
  if (when === 'today') return { to: daysFromToday(1, 5) };
  if (when === 'week') return { to: daysFromToday(7) };
  if (when === 'weekend') {
    const today = new Date().getDay();
    const untilMonday = (8 - today) % 7 || 7;
    // Friday 17:00 to Monday 05:00. On a Friday, Saturday or Sunday this is the current weekend.
    return { from: daysFromToday(untilMonday - 3, 17), to: daysFromToday(untilMonday, 5) };
  }
  return {};
};
