import React from 'react';
import { Artist, EntryType, Gig, Special } from './api';
import { Choice, Field, Tick } from './fields';
import { Lines } from './Lines';
import { clockPart, datePart, duringNight, hours, money, toClock, toSeconds } from './night';
import { DISCOUNT } from './options';

interface GigLinesProps<T> {
  gig: Gig;
  items: T[];
  onChanged: () => Promise<void>;
}

/** Empty text is stored as nothing. */
const orNull = (text: string) => text.trim() || null;

/** How far into the night a time is, to put lines in the order they happen. */
export const intoNight = (gig: Gig, seconds?: number) => {
  if (seconds == null) return Infinity;
  const start = toSeconds(clockPart(gig.startDateTime)) ?? 0;
  return (seconds - start + 86400) % 86400;
};

export const ArtistLines = ({ gig, items, onChanged }: GigLinesProps<Artist>) => (
  <Lines
    entity="Artist"
    gigId={gig.id}
    items={items}
    onChanged={onChanged}
    addLabel="Add an artist"
    empty="Who is playing? Headliners are shown in big letters."
    show={(artist) => ({ name: artist.name, right: toClock(artist.setTime), lead: artist.isHeadliner })}
    toDraft={(artist) => ({
      name: artist?.name ?? '',
      setTime: toClock(artist?.setTime),
      isHeadliner: artist?.isHeadliner ?? false,
      link: artist?.link ?? '',
    })}
    toValues={(draft) => ({ ...draft, name: draft.name.trim(), setTime: toSeconds(draft.setTime), link: orNull(draft.link) })}
    fields={(draft, change) => (
      <>
        <Field label="Artist" required maxLength={200} autoFocus value={draft.name} onChange={(name) => change({ name })} />
        <Field label="On stage at" type="time" value={draft.setTime} onChange={(setTime) => change({ setTime })} />
        <Field label="Link to their music or page" type="url" placeholder="https://" maxLength={500} value={draft.link} onChange={(link) => change({ link })} />
        <Tick label="Headliner" checked={draft.isHeadliner} onChange={(isHeadliner) => change({ isHeadliner })} />
      </>
    )}
  />
);

export const EntryLines = ({ gig, items, onChanged }: GigLinesProps<EntryType>) => (
  <Lines
    entity="EntryType"
    gigId={gig.id}
    items={items}
    onChanged={onChanged}
    addLabel="Add a price"
    empty="What does it cost to get in? For free entry before 20:00, add a price of 0 with an end time."
    show={(entry) => ({
      name: entry.name,
      details: [
        hours(toClock(entry.fromTime), toClock(entry.untilTime)),
        entry.availableQuantity > 0 ? `${entry.availableQuantity} left` : 'Sold out',
      ].filter(Boolean).join(', '),
      right: money(entry.price),
    })}
    toDraft={(entry) => ({
      name: entry?.name ?? '',
      price: entry ? String(entry.price) : '',
      quantity: entry ? String(entry.availableQuantity) : String(gig.capacity),
      from: toClock(entry?.fromTime),
      until: toClock(entry?.untilTime),
      description: entry?.description ?? '',
    })}
    toValues={(draft) => ({
      name: draft.name.trim(),
      price: Number(draft.price),
      availableQuantity: Number(draft.quantity),
      fromTime: toSeconds(draft.from),
      untilTime: toSeconds(draft.until),
      description: orNull(draft.description),
    })}
    fields={(draft, change) => (
      <>
        <Field label="Name" placeholder="General, VIP, Early" required maxLength={255} autoFocus value={draft.name} onChange={(name) => change({ name })} />
        <Field label="Price in rand" type="number" min={0} step="0.01" inputMode="decimal" required hint="0 means free" value={draft.price} onChange={(price) => change({ price })} />
        <Field label="From" type="time" hint="Empty: from the start" value={draft.from} onChange={(from) => change({ from })} />
        <Field label="Until" type="time" hint="Empty: until the end" value={draft.until} onChange={(until) => change({ until })} />
        <Field label="Tickets left" type="number" min={0} step={1} inputMode="numeric" required hint="0 means sold out" value={draft.quantity} onChange={(quantity) => change({ quantity })} />
        <Field label="What is included" maxLength={2000} value={draft.description} onChange={(description) => change({ description })} />
      </>
    )}
  />
);

export const SpecialLines = ({ gig, items, onChanged }: GigLinesProps<Special>) => {
  const date = datePart(gig.startDateTime);
  const starts = clockPart(gig.startDateTime);

  return (
    <Lines
      entity="Discount"
      gigId={gig.id}
      items={items}
      onChanged={onChanged}
      addLabel="Add a special"
      empty="Happy hour, birthday tables, early bird. A good special fills the first hours."
      show={(special) => ({
        name: special.discountType,
        details: hours(clockPart(special.validFrom), clockPart(special.validUntil)),
        right: special.valueType === DISCOUNT.percentage ? `${special.discountValue}% off` : `R${special.discountValue} off`,
      })}
      toDraft={(special) => ({
        name: special?.discountType ?? '',
        value: special ? String(special.discountValue) : '',
        type: special?.valueType ?? DISCOUNT.percentage,
        from: clockPart(special?.validFrom),
        until: clockPart(special?.validUntil),
        // A special can also run on another day, for example an early bird. Untouched times keep their day.
        original: special,
        description: special?.description ?? '',
      })}
      toValues={(draft) => ({
        discountType: draft.name.trim(),
        discountValue: Number(draft.value),
        valueType: draft.type,
        validFrom: draft.original && clockPart(draft.original.validFrom) === draft.from
          ? draft.original.validFrom ?? null
          : duringNight(date, starts, draft.from),
        validUntil: draft.original && clockPart(draft.original.validUntil) === draft.until
          ? draft.original.validUntil ?? null
          : duringNight(date, starts, draft.until),
        description: orNull(draft.description),
      })}
      fields={(draft, change) => (
        <>
          <Field label="Name" placeholder="Happy hour" required maxLength={100} autoFocus value={draft.name} onChange={(name) => change({ name })} />
          <Field label={draft.type === DISCOUNT.percentage ? 'Percent off' : 'Rand off'} type="number" min={0} max={draft.type === DISCOUNT.percentage ? 100 : undefined} step="0.01" inputMode="decimal" required value={draft.value} onChange={(value) => change({ value })} />
          <Choice label="Counted in" options={[[DISCOUNT.percentage, 'Percent'], [DISCOUNT.amount, 'Rand']]} value={draft.type} onChange={(type) => type && change({ type })} />
          <Field label="Starts" type="time" value={draft.from} onChange={(from) => change({ from })} />
          <Field label="Ends" type="time" value={draft.until} onChange={(until) => change({ until })} />
          <Field label="What is included" maxLength={2000} value={draft.description} onChange={(description) => change({ description })} />
        </>
      )}
    />
  );
};
