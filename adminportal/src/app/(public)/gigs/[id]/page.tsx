"use client";

import React, { useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { GigDetails, useLoad, usePublicApi } from '@/components/public/api';
import { clock, directionsUrl, isOnNow, longDay, place, priceLine, shortDay, time } from '@/components/public/format';
import { CalendarButton, GoingButton, ShareButton } from '@/components/public/CustomerButtons';
import { GigPicture } from '@/components/public/GigList';
import { Crowd, EntryPrices, FactList, LineUp, Specials } from '@/components/public/GigParts';
import { Icon } from '@/components/public/Icon';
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
        <p><Link href="/gigs">See all gigs</Link></p>
      </>
    );
  if (!gig) return <Loading />;

  const directions = directionsUrl(gig);
  const live = isOnNow(gig);

  return (
    <article className={styles.gig}>
      <header className={styles.gigHero}>
        <span className={styles.glow} aria-hidden="true"><GigPicture gig={gig} wide /></span>
        <span className={styles.gigPicture}><GigPicture gig={gig} wide /></span>
        <div className={styles.gigTitle}>
          {live && <span className={styles.liveBadge}>On now</span>}
          <h1>{gig.name}</h1>
          <p>{longDay(gig.startDateTime)}, {time(gig.startDateTime)}</p>
          <p><Link href={`/clubs/${gig.clubId}`}>{gig.clubName}</Link>{place(gig) && `, ${place(gig)}`}</p>
          <div className={styles.buttons}>
            <GoingButton gig={gig} />
            <CalendarButton gig={gig} />
            <ShareButton name={gig.name} />
          </div>
          {gig.going > 0 && (
            <p className={styles.goingCount}><Icon name="crowd" />{gig.going === 1 ? '1 person is' : `${gig.going.toLocaleString('en-ZA')} people are`} going</p>
          )}
        </div>
      </header>

      <div className={styles.story}>
        {gig.description && <p className={styles.description}>{gig.description}</p>}
        {gig.lineUp.length > 0 && <section className={styles.block}><h2>Artists</h2><LineUp artists={gig.lineUp} /></section>}
        {gig.discounts.length > 0 && <section className={styles.block}><h2>Specials</h2><Specials gig={gig} /></section>}
        <section className={styles.block}><h2>Crowd</h2><Crowd gig={gig} /></section>
      </div>

      <aside className={styles.panel}>
        <h2>{priceLine(gig) ?? 'Entry'}</h2>
        <EntryPrices gig={gig} />
        <FactList
          facts={[
            ['clock', 'Starts', time(gig.startDateTime)],
            ['ticket', 'Last entry', gig.lastEntryTime && clock(gig.lastEntryTime)],
            ['moon', 'Ends', shortDay(gig.endDateTime) === shortDay(gig.startDateTime)
              ? time(gig.endDateTime)
              : `${time(gig.endDateTime)}, ${shortDay(gig.endDateTime)}`],
            ['music', 'Music', gig.genre],
            ['person', 'Age', gig.ageRestriction],
            ['shirt', 'Dress code', gig.dressCode],
            ['near', 'Address', gig.address],
          ]}
        />
        {directions && (
          <a className={styles.primary} href={directions} target="_blank" rel="noreferrer"><Icon name="near" />Get directions</a>
        )}
      </aside>
    </article>
  );
}
