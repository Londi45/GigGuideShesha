import React from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import { Gig, usePublicApi } from './api';
import { useCustomer } from './customer';
import { dayNumber, isOnNow, monthShort, place, priceLine, shortDay, time } from './format';
import { Icon } from './Icon';
import styles from './public.module.css';

type WithPicture = Pick<Gig, 'id' | 'imageUrl'>;

export const GigPicture = ({ gig, wide }: { gig: WithPicture; wide?: boolean }) => {
  const picture = usePublicApi().picture(gig.imageUrl);
  return <Picture src={picture} loading="lazy" fallback={<LightArt seed={gig.id} width={wide ? 900 : 500} height={wide ? 620 : 400} />} />;
};

/** Tonight, Tomorrow or the date. */
const dayOf = (gig: Gig) => {
  const start = new Date(gig.startDateTime);
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((midnight(start) - midnight(new Date())) / 86400000);
  if (days === 0) return start.getHours() >= 17 ? 'Tonight' : 'Today';
  return days === 1 ? 'Tomorrow' : shortDay(gig.startDateTime);
};

const when = (gig: Gig) =>
  isOnNow(gig) ? `Until ${time(gig.endDateTime)}` : `${dayOf(gig)}, ${time(gig.startDateTime)}`;

const artistsLine = ({ artists }: Gig) =>
  artists.length > 3 ? `${artists.slice(0, 3).join(', ')} and more` : artists.join(', ');

const goingLine = (going: number) => `${going.toLocaleString('en-ZA')} going`;

/** The date as a leaf from a calendar, or that it is happening now. */
const Leaf = ({ gig }: { gig: Gig }) =>
  isOnNow(gig)
    ? <span className={styles.liveBadge}>On now</span>
    : <span className={styles.leaf} aria-hidden="true"><b>{dayNumber(gig.startDateTime)}</b>{monthShort(gig.startDateTime)}</span>;

/** "now" says that it is on now, for a card without a leaf. */
const Facts = ({ gig, hideClub, now }: { gig: Gig; hideClub?: boolean; now?: boolean }) => (
  <>
    <span className={now ? styles.liveWords : styles.cardWhen}>{now ? `On now, until ${time(gig.endDateTime)}` : when(gig)}</span>
    <strong className={styles.cardName}>{gig.name}</strong>
    {gig.artists.length > 0 && <span className={styles.cardArtists}>{artistsLine(gig)}</span>}
    {!hideClub && (
      <span className={styles.cardPlace}>
        <Icon name="near" size={16} />
        <span>{[gig.clubName, gig.suburb || gig.town].filter(Boolean).join(', ')}{gig.distanceKm != null && `, ${gig.distanceKm} km away`}</span>
      </span>
    )}
  </>
);

const Extras = ({ gig }: { gig: Gig }) => {
  const mine = useCustomer().has('gig', gig.id);
  const price = priceLine(gig);
  if (!price && !mine && !gig.going) return null;

  return (
    <span className={styles.cardFoot}>
      {price && <b>{price}</b>}
      {mine && <span className={styles.goingMark}><Icon name="check" size={16} />You are going</span>}
      {!mine && gig.going > 0 && <span>{goingLine(gig.going)}</span>}
    </span>
  );
};

const GigCard = ({ gig, hideClub }: { gig: Gig; hideClub?: boolean }) => (
  <li>
    <Link href={`/gigs/${gig.id}`} className={styles.card}>
      <span className={styles.picture}><GigPicture gig={gig} /><Leaf gig={gig} /></span>
      <span className={styles.cardText}><Facts gig={gig} hideClub={hideClub} /><Extras gig={gig} /></span>
    </Link>
  </li>
);

export const GigList = ({ gigs, hideClub }: { gigs: Gig[]; hideClub?: boolean }) => (
  <ul className={styles.cards}>
    {gigs.map((gig) => <GigCard key={gig.id} gig={gig} hideClub={hideClub} />)}
  </ul>
);

/** The first gigs: the next one large, the others beside it. */
export const Spotlight = ({ gigs: [first, ...others] }: { gigs: Gig[] }) => (
  <section className={`${styles.spotlight} ${others.length === 0 ? styles.alone : ''}`}>
    <h2 className={styles.hidden}>Up next</h2>
    <Link href={`/gigs/${first.id}`} className={styles.star}>
      <GigPicture gig={first} wide />
      <Leaf gig={first} />
      <span className={styles.starText}>
        <span>{when(first)}</span>
        <strong>{first.name}</strong>
        {first.artists.length > 0 && <span>{artistsLine(first)}</span>}
        <span>{[first.clubName, place(first)].filter(Boolean).join(', ')}</span>
        <span className={styles.starFoot}>
          <span className={styles.light}>See the gig<Icon name="right" size={20} /></span>
          {priceLine(first) && <b>{priceLine(first)}</b>}
          {first.going > 0 && <span>{goingLine(first.going)}</span>}
        </span>
      </span>
    </Link>
    {others.length > 0 && (
      <ul className={styles.beside}>
        {others.map((gig) => (
          <li key={gig.id}>
            <Link href={`/gigs/${gig.id}`} className={styles.row}>
              <span className={styles.rowPicture}><GigPicture gig={gig} /></span>
              <span className={styles.cardText}>
                <Facts gig={gig} now={isOnNow(gig)} />
                <Extras gig={gig} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </section>
);
