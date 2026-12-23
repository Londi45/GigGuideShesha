"use client";

import React, { useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { GigDetails, useLoad, usePublicApi } from '@/components/public/api';
import { clock, directionsUrl, isOnNow, longDay, place, shortDay, time } from '@/components/public/format';
import { Poster } from '@/components/public/GigList';
import { CalendarButton, GoingButton, ShareButton } from '@/components/public/CustomerButtons';
import { Crowd, EntryPrices, LineUp, Specials } from '@/components/public/GigParts';
import { Loading, Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';

export default function GigPage() {
  const { id } = useParams<{ id: string }>();
  const api = usePublicApi();
  const load = useCallback(() => api.get<GigDetails>('Public/GetGig', { id }), [api, id]);
  const { data: gig, error, retry } = useLoad(load);

  if (error)
    return (
      <>
        <Notice action="Try again" onAction={retry}>{error}</Notice>
        <Link href="/gigs">See all gigs</Link>
      </>
    );
  if (!gig) return <Loading />;

  const directions = directionsUrl(gig);
  const facts = [
    ['Starts', time(gig.startDateTime)],
    ['Last entry', gig.lastEntryTime && clock(gig.lastEntryTime)],
    ['Ends', shortDay(gig.endDateTime) === shortDay(gig.startDateTime)
      ? time(gig.endDateTime)
      : `${time(gig.endDateTime)}, ${shortDay(gig.endDateTime)}`],
    ['Music', gig.genre],
    ['Age', gig.ageRestriction],
    ['Dress code', gig.dressCode],
  ].filter(([, value]) => value);

  return (
    <article className={styles.gig}>
      <Poster gig={gig} large />
      <div className={styles.gigAbout}>
        <h1>{gig.name}</h1>
        <p className={styles.gigWhen}>
          {isOnNow(gig) && <strong className={styles.live}>On now. </strong>}
          {longDay(gig.startDateTime)}
        </p>
        <p className={styles.gigWhere}>
          <Link href={`/clubs/${gig.clubId}`}>{gig.clubName}</Link>
          {place(gig) && `, ${place(gig)}`}
        </p>
        <div className={styles.buttons}>
          <GoingButton gig={gig} />
          {directions && <a className={styles.secondary} href={directions} target="_blank" rel="noreferrer">Get directions</a>}
          <CalendarButton gig={gig} />
          <ShareButton name={gig.name} />
        </div>
        {gig.going > 0 && <p>{gig.going === 1 ? '1 person is' : `${gig.going.toLocaleString('en-ZA')} people are`} going.</p>}
        {gig.description && <p className={styles.description}>{gig.description}</p>}
        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
        {gig.lineUp.length > 0 && <><h2>Artists</h2><LineUp artists={gig.lineUp} /></>}
        <h2>Entry</h2>
        <EntryPrices gig={gig} />
        {gig.discounts.length > 0 && <><h2>Specials</h2><Specials gig={gig} /></>}
        <h2>Crowd</h2>
        <Crowd gig={gig} />
        {gig.address && <><h2>Where</h2><p>{gig.address}</p></>}
      </div>
    </article>
  );
}
