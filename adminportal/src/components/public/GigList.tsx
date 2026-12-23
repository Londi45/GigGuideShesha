import React from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { Gig, usePublicApi } from './api';
import { useCustomer } from './customer';
import { isOnNow, place, priceLine, shortDay, time } from './format';
import styles from './public.module.css';

/** The name fills the poster: short names are set large, and the longest word must still fit on one line. */
const nameSize = (name: string) => {
  const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length));
  const byLength = name.length <= 12 ? 17 : name.length <= 24 ? 13 : 10;
  return `${Math.min(byLength, 128 / longestWord).toFixed(1)}cqw`;
};

export const Poster = ({ gig, large }: { gig: Pick<Gig, 'id' | 'name' | 'imageUrl'>; large?: boolean }) => {
  const picture = usePublicApi().picture(gig.imageUrl);

  return (
    <span className={`${styles.poster} ${large ? styles.posterLarge : ''}`}>
      {picture ? <img src={picture} alt="" loading="lazy" /> : <LightArt seed={gig.id} />}
      <span className={styles.posterName} style={{ fontSize: nameSize(gig.name) }}>{gig.name}</span>
    </span>
  );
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
  isOnNow(gig) ? `On now, until ${time(gig.endDateTime)}` : `${dayOf(gig)}, ${time(gig.startDateTime)}`;

const artistsLine = ({ artists }: Gig) =>
  artists.length > 3 ? `${artists.slice(0, 3).join(', ')} and more` : artists.join(', ');

const GigCard = ({ gig, hideClub }: { gig: Gig; hideClub?: boolean }) => {
  const where = [!hideClub && gig.clubName, !hideClub && (gig.suburb || gig.town)].filter(Boolean).join(', ');
  const price = priceLine(gig);
  const going = useCustomer().has('gig', gig.id);

  return (
    <li>
      <Link href={`/gigs/${gig.id}`} className={styles.card}>
        <Poster gig={gig} />
        <span className={styles.cardLine}>
          <strong className={isOnNow(gig) ? styles.live : undefined}>{when(gig)}</strong>
          {price && <span>{price}</span>}
        </span>
        {gig.artists.length > 0 && <span className={styles.cardArtists}>{artistsLine(gig)}</span>}
        {where && <span className={styles.cardClub}>{where}</span>}
        <span className={styles.cardLine}>
          {gig.genre && <span className={styles.muted}>{gig.genre}</span>}
          {going && <span className={styles.goingMark}>You are going</span>}
          {gig.distanceKm != null && <span className={styles.cardDistance}>{gig.distanceKm} km away</span>}
        </span>
      </Link>
    </li>
  );
};

/** Gigs as a wall of posters. */
export const GigList = ({ gigs, hideClub }: { gigs: Gig[]; hideClub?: boolean }) => (
  <ul className={styles.posters}>
    {gigs.map((gig) => <GigCard key={gig.id} gig={gig} hideClub={hideClub} />)}
  </ul>
);

/** The next gig, across the whole page. */
export const NextGig = ({ gig }: { gig: Gig }) => {
  const picture = usePublicApi().picture(gig.imageUrl);

  return (
    <section className={styles.next}>
      {picture
        ? <img className={styles.nextArt} src={picture} alt="" />
        : <LightArt seed={gig.id} width={1440} height={620} className={styles.nextArt} moving />}
      <div className={styles.nextText}>
        <h2><Link href={`/gigs/${gig.id}`}>{gig.name}</Link></h2>
        {gig.artists.length > 0 && <p className={styles.nextArtists}>{artistsLine(gig)}</p>}
        <p>
          <strong className={isOnNow(gig) ? styles.live : undefined}>{when(gig)}</strong>
          <span>{[gig.clubName, place(gig)].filter(Boolean).join(', ')}</span>
          {priceLine(gig) && <span>{priceLine(gig)}</span>}
        </p>
        <Link href={`/gigs/${gig.id}`} className={styles.primary}>See the gig</Link>
      </div>
    </section>
  );
};
