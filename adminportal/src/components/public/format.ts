import { Gig } from './api';

const format = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-ZA', options).format(new Date(value));

export const dayNumber = (value: string) => format(value, { day: 'numeric' });

export const weekdayAndMonth = (value: string) =>
  `${format(value, { weekday: 'short' })} ${format(value, { month: 'short' })}`;

export const longDay = (value: string) => format(value, { weekday: 'long', day: 'numeric', month: 'long' });

export const shortDay = (value: string) => format(value, { weekday: 'short', day: 'numeric', month: 'short' });

export const time = (value: string) => format(value, { hour: '2-digit', minute: '2-digit', hour12: false });

export const isOnNow = (gig: Gig) => new Date(gig.startDateTime) <= new Date();

export const money = (value: number) =>
  value === 0 ? 'Free' : `R${value.toLocaleString('en-ZA', { minimumFractionDigits: value % 1 ? 2 : 0 })}`;

export const place = ({ suburb, town }: { suburb?: string; town?: string }) => [suburb, town].filter(Boolean).join(', ');

export const directionsUrl = (to: { latitude?: number; longitude?: number; address?: string }) => {
  const destination = to.latitude != null && to.longitude != null ? `${to.latitude},${to.longitude}` : to.address;
  return destination && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
};
