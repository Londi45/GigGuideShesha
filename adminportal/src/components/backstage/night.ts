import { EntryType, Gig } from './api';
import { STATUS } from './options';

const DAY = 86400000;
const two = (value: number) => String(value).padStart(2, '0');

/** 64800 becomes 18:00 */
export const toClock = (seconds?: number | null) =>
  seconds == null ? '' : `${two(Math.floor(seconds / 3600))}:${two(Math.floor((seconds % 3600) / 60))}`;

/** 18:00 becomes 64800, nothing becomes null */
export const toSeconds = (clock: string) => {
  if (!clock) return null;
  const [hours, minutes] = clock.split(':').map(Number);
  return hours * 3600 + minutes * 60;
};

export const datePart = (value?: string) => value?.slice(0, 10) ?? '';
export const clockPart = (value?: string) => value?.slice(11, 16) ?? '';

const toDatePart = (date: Date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

export const today = () => toDatePart(new Date());

const nextDay = (date: string) => {
  const day = new Date(`${date}T12:00:00`);
  day.setDate(day.getDate() + 1);
  return toDatePart(day);
};

/** A time without a date means a moment during the night: at a gig from 20:00, 01:00 is the next morning. */
export const duringNight = (date: string, starts: string, clock: string) =>
  clock ? `${clock < starts ? nextDay(date) : date}T${clock}:00` : null;

/** The end of the gig. The same time as the start is a full day later. */
export const endOfNight = (date: string, starts: string, ends: string) =>
  `${ends <= starts ? nextDay(date) : date}T${ends}:00`;

const format = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-ZA', options).format(new Date(value));

export const dayNumber = (value: string) => format(value, { day: 'numeric' });
export const month = (value: string) => format(value, { month: 'long' });
export const weekday = (value: string) => format(value, { weekday: 'long' });
export const longDay = (value: string) => format(value, { weekday: 'long', day: 'numeric', month: 'long' });

export const isOver = (gig: Gig) =>
  gig.status === STATUS.cancelled || gig.status === STATUS.completed || new Date(gig.endDateTime) < new Date();

export const isOnNow = (gig: Gig) =>
  gig.status === STATUS.published && !isOver(gig) && new Date(gig.startDateTime) <= new Date();

/** Tonight, tomorrow, in 5 days */
export const countdown = (value: string) => {
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((midnight(new Date(value)) - midnight(new Date())) / DAY);
  if (days <= 0) return Number(clockPart(value).slice(0, 2)) >= 17 ? 'Tonight' : 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
};

export const statusOf = (gig: Gig) => {
  if (isOnNow(gig)) return 'On now';
  if (gig.status === STATUS.draft) return 'Draft';
  if (gig.status === STATUS.cancelled) return 'Cancelled';
  return isOver(gig) ? 'Finished' : 'Published';
};

export const money = (value: number) =>
  value === 0 ? 'Free' : `R${value.toLocaleString('en-ZA', { minimumFractionDigits: value % 1 ? 2 : 0 })}`;

/** Free before 20:00, From R100, Sold out: the same words customers read. */
export const priceLine = (prices: EntryType[]) => {
  if (prices.length === 0) return undefined;
  const cheapest = prices.filter((p) => p.availableQuantity > 0).sort((a, b) => a.price - b.price)[0];
  if (!cheapest) return 'Sold out';
  if (cheapest.untilTime != null) return `${money(cheapest.price)} before ${toClock(cheapest.untilTime)}`;
  return cheapest.price === 0 ? 'Free entry' : `From ${money(cheapest.price)}`;
};

/** 18:00 to 20:00, from 20:00, before 20:00 */
export const hours = (from?: string, until?: string) => {
  if (from && until) return `${from} to ${until}`;
  if (from) return `From ${from}`;
  return until ? `Before ${until}` : '';
};
