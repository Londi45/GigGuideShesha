import React from 'react';
import { Picture } from '@/components/brand/Picture';
import { StandIn } from '@/components/brand/StandIn';
import { GigDetails, usePublicApi } from './api';
import { clock, isOnNow, momentOf, money, shortDay, time } from './format';
import { Icon, IconName } from './Icon';
import styles from './public.module.css';

/** What to know, each with its icon. Leaves out what the club did not fill in. */
export const FactList = ({ facts }: { facts: [icon: IconName, label: string, value?: string | false][] }) => (
  <dl className={styles.facts}>
    {facts.filter(([, , value]) => value).map(([icon, label, value]) => (
      <div key={label}><Icon name={icon} /><dt>{label}</dt><dd>{value}</dd></div>
    ))}
  </dl>
);

type LineUpArtist = GigDetails['lineUp'][number];

const ArtistPhoto = ({ artist: { photoUrl, photoX, photoY }, number }: { artist: LineUpArtist; number: number }) => (
  <Picture
    src={usePublicApi().picture(photoUrl)}
    fallback={<StandIn number={number} />}
    loading="lazy"
    style={{ objectPosition: `${(photoX ?? 0.5) * 100}% ${(photoY ?? 0.4) * 100}%` }}
  />
);

export const LineUp = ({ artists }: { artists: LineUpArtist[] }) => (
  <ul className={styles.lineUp}>
    {artists.map((artist, i) => {
      const { name, setTime, isHeadliner, link } = artist;
      return (
        <li key={`${name}${setTime}`} className={isHeadliner ? styles.headliner : undefined}>
          <span className={styles.performer}>
            <ArtistPhoto artist={artist} number={i} />
            {link ? <a href={link} target="_blank" rel="noreferrer">{name}</a> : <span>{name}</span>}
          </span>
          {setTime && <time>{clock(setTime)}</time>}
        </li>
      );
    })}
  </ul>
);

type Entry = GigDetails['entryTypes'][number];

const hoursOf = ({ fromTime, untilTime }: Entry) => {
  if (fromTime && untilTime) return `${clock(fromTime)} to ${clock(untilTime)}`;
  if (fromTime) return `From ${clock(fromTime)}`;
  return untilTime && `Before ${clock(untilTime)}`;
};

export const EntryPrices = ({ gig }: { gig: GigDetails }) => {
  if (gig.entryTypes.length === 0) return <p>Prices are not up yet. Ask the club.</p>;

  return (
    <ul className={styles.prices}>
      {gig.entryTypes.map((entry) => {
        const ended = Boolean(entry.untilTime) && momentOf(gig, entry.untilTime) <= new Date();
        const details = [hoursOf(entry), entry.description].filter(Boolean).join('. ');

        return (
          <li key={`${entry.name}${entry.fromTime}`} className={entry.soldOut || ended ? styles.passed : undefined}>
            <span>
              {entry.name}
              {details && <span className={styles.muted}>{details}</span>}
            </span>
            <strong>{(entry.soldOut && 'Sold out') || (ended && 'Ended') || money(entry.price)}</strong>
          </li>
        );
      })}
    </ul>
  );
};

type Special = GigDetails['discounts'][number];

/** 18:00 to 20:00 on the day of the gig itself. Other days are named. */
const specialHours = (gig: GigDetails, { validFrom, validUntil }: Special) => {
  const gigDay = shortDay(gig.startDateTime);
  // After midnight still belongs to the same night
  const duringGig = (value: string) => new Date(value) >= new Date(gig.startDateTime) && new Date(value) <= new Date(gig.endDateTime);
  const moment = (value: string, otherDay = gigDay) =>
    shortDay(value) === otherDay || duringGig(value) ? time(value) : `${shortDay(value)}, ${time(value)}`;

  if (validFrom && validUntil) return `${moment(validFrom)} to ${moment(validUntil, shortDay(validFrom))}`;
  if (validFrom) return `From ${moment(validFrom)}`;
  return validUntil ? `Until ${moment(validUntil)}` : 'All night';
};

export const Specials = ({ gig }: { gig: GigDetails }) => (
  <ul className={styles.prices}>
    {gig.discounts.map((special) => {
      const now = new Date();
      const running = isOnNow(gig)
        && (!special.validFrom || new Date(special.validFrom) <= now)
        && (!special.validUntil || new Date(special.validUntil) > now);

      return (
        <li key={`${special.name}${special.validFrom}`}>
          <span>
            {special.description || special.name}
            <span className={running ? styles.live : styles.muted}>
              {running && 'On now. '}
              {specialHours(gig, special)}
            </span>
          </span>
          <strong>{special.isPercentage ? `${special.value}% off` : `${money(special.value)} off`}</strong>
        </li>
      );
    })}
  </ul>
);

/** The mix the club plans and, once the gig has started, how full it is. */
export const Crowd = ({ gig }: { gig: GigDetails }) => {
  const { maleRatio, femaleRatio, capacity, guestsInside } = gig;
  const full = capacity != null && guestsInside != null && guestsInside >= capacity;

  return (
    <div className={styles.crowd}>
      {maleRatio != null && femaleRatio != null && (
        <>
          <div className={styles.bar} aria-hidden="true">
            {maleRatio > 0 && <span style={{ width: `${maleRatio}%` }} />}
            {femaleRatio > 0 && <span className={styles.women} style={{ width: `${femaleRatio}%` }} />}
          </div>
          <p className={styles.crowdLabels}>
            <span>{maleRatio}% men</span>
            <span>{femaleRatio}% women</span>
          </p>
          <p className={styles.muted}>The mix the club plans for.</p>
        </>
      )}
      {full && <p className={styles.live}>It is full right now.</p>}
      {!full && guestsInside != null && capacity != null && <p>{guestsInside} of {capacity} inside now.</p>}
      {guestsInside == null && capacity != null && <p>Room for {capacity.toLocaleString('en-ZA')} people.</p>}
    </div>
  );
};
