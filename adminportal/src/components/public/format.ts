import { Gig } from './api';

const format = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-ZA', options).format(new Date(value));

export const dayNumber = (value: string) => format(value, { day: 'numeric' });

export const weekdayAndMonth = (value: string) =>
  `${format(value, { weekday: 'short' })} ${format(value, { month: 'short' })}`;

export const longDay = (value: string) => format(value, { weekday: 'long', day: 'numeric', month: 'long' });

export const shortDay = (value: string) => format(value, { weekday: 'short', day: 'numeric', month: 'short' });

export const time = (value: string) => format(value, { hour: '2-digit', minute: '2-digit', hour12: false });

/** 20:00:00 from the backend becomes 20:00 */
export const clock = (value: string) => value.slice(0, 5);

/** The moment during the gig when the clock shows this time. After midnight belongs to the same night. */
export const momentOf = (gig: Gig, value: string) => {
  const start = new Date(gig.startDateTime);
  const [hours, minutes] = value.split(':').map(Number);
  const moment = new Date(start);
  moment.setHours(hours, minutes, 0, 0);
  // Seconds do not count: a gig that starts at 20:00:30 still starts at 20:00.
  if (moment.getTime() < start.getTime() - 60000) moment.setDate(moment.getDate() + 1);
  return moment;
};

export const isOnNow = (gig: Gig) => new Date(gig.startDateTime) <= new Date();

export const money = (value: number) =>
  value === 0 ? 'Free' : `R${value.toLocaleString('en-ZA', { minimumFractionDigits: value % 1 ? 2 : 0 })}`;

/** Free before 20:00, From R100, Sold out. Empty while the club has no prices. */
export const priceLine = ({ priceFrom, priceUntil, soldOut }: Gig) => {
  if (soldOut) return 'Sold out';
  if (priceFrom == null) return undefined;
  if (priceUntil) return `${money(priceFrom)} before ${clock(priceUntil)}`;
  return priceFrom === 0 ? 'Free entry' : `From ${money(priceFrom)}`;
};

export const place = ({ suburb, town }: { suburb?: string; town?: string }) => [suburb, town].filter(Boolean).join(', ');

export const directionsUrl = (to: { latitude?: number; longitude?: number; address?: string }) => {
  const destination = to.latitude != null && to.longitude != null ? `${to.latitude},${to.longitude}` : to.address;
  return destination && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
};
