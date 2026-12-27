import { EntryType, Gig } from '@/components/backstage/api';
import { clockPart, datePart, endOfNight, money, priceLine, toClock } from '@/components/backstage/night';
import { AGES, DRESS_CODES, Option } from '@/components/backstage/options';
import { Fact } from './draw';

export interface Venue {
  name: string;
  address?: { addressLine1?: string; suburb?: string; town?: string };
}

const labelOf = (options: Option[], value?: number) => options.find(([option]) => option === value)?.[1];

const shortDay = (value: string) =>
  new Intl.DateTimeFormat('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(value)).replace(',', '');

const day = (value: string) => {
  const date = new Date(value);
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-ZA', options).format(date);
  return `${part({ weekday: 'short' })} ${date.getDate()} ${part({ month: 'long' })}`;
};

const when = ({ startDateTime, endDateTime, lastEntryTime }: Gig): Fact => {
  const date = datePart(startDateTime);
  const starts = clockPart(startDateTime);
  const oneNight = endOfNight(date, starts, clockPart(endDateTime)).slice(0, 16) === endDateTime.slice(0, 16);
  return {
    title: oneNight ? day(startDateTime) : `${shortDay(startDateTime)} to ${shortDay(endDateTime)}`,
    lines: [`Starts ${starts}`, lastEntryTime != null ? `Last entry ${toClock(lastEntryTime)}` : ''].filter(Boolean),
  };
};

const where = ({ name, address }: Venue): Fact => ({
  title: name,
  lines: [address?.addressLine1, [address?.suburb, address?.town].filter(Boolean).join(', ')].filter((line): line is string => Boolean(line)),
});

/** The cheapest way in is large, the next ones are small. */
const price = (prices: EntryType[]): Fact | undefined => {
  const title = priceLine(prices);
  if (!title) return undefined;
  const [, ...others] = prices.filter((p) => p.availableQuantity > 0).sort((a, b) => a.price - b.price);
  return { title, lines: others.slice(0, 2).map((p) => `${p.name} ${money(p.price)}`) };
};

const who = ({ ageRestriction, dressCode }: Gig): Fact | undefined => {
  const [title, ...lines] = [labelOf(AGES, ageRestriction), labelOf(DRESS_CODES, dressCode)].filter((label) => label !== undefined);
  return title ? { title, lines } : undefined;
};

export const factsOf = (gig: Gig, venue: Venue | undefined, prices: EntryType[]) =>
  [when(gig), venue && where(venue), price(prices), who(gig)].filter((fact) => fact !== undefined);
