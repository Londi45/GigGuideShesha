"use client";

import React, { useCallback } from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { useMyClub } from '@/components/backstage/AccessContext';
import { GIG_PROPERTIES, Gig, useBackstageApi, useLoaded } from '@/components/backstage/api';
import { clockPart, countdown, isOnNow, isOver } from '@/components/backstage/night';
import { STATUS } from '@/components/backstage/options';
import styles from '@/components/backstage/backstage.module.css';
import { URL_BACKSTAGE_PAGE } from '@/routes';

/** Pick the gig to count guests for. Running gigs come first, with their numbers. */
export default function DoorsPage() {
  const api = useBackstageApi();
  const { clubId } = useMyClub();
  const load = useCallback(
    () => api.getAll<Gig>(
      'Event',
      GIG_PROPERTIES,
      { and: [{ '==': [{ var: 'club.id' }, clubId] }, { '==': [{ var: 'status' }, STATUS.published] }] },
      'startDateTime asc'
    ),
    [api, clubId]
  );
  const { data, error, reload } = useLoaded(load);

  if (error)
    return (
      <main className={styles.waiting}>
        <h1>The door did not load</h1>
        <p>{error}</p>
        <button type="button" className={styles.primary} onClick={reload}>Try again</button>
      </main>
    );
  if (!data) return <main className={styles.main} aria-busy="true" />;

  const gigs = data.filter((gig) => !isOver(gig));
  if (gigs.length === 0)
    return (
      <main className={styles.waiting}>
        <LightArt seed="door" width={1440} height={800} moving />
        <h1>Nobody to check in yet</h1>
        <p>Publish a gig, and you can check guests in and out here.</p>
        <Link href={URL_BACKSTAGE_PAGE} className={styles.primary}>Go to your gigs</Link>
      </main>
    );

  return (
    <main className={styles.main}>
      <h1 className={styles.pageName}>Check guests in</h1>
      <ul className={styles.strips}>
        {gigs.map((gig) => (
          <li key={gig.id}>
            <Link href={`/door?eventId=${gig.id}`} className={`${styles.strip} ${styles.doorStrip}`}>
              <span className={styles.stripArt}><LightArt seed={gig.id} width={720} height={160} /></span>
              <span className={styles.stripName}>
                <strong>{gig.name}</strong>
                <small className={isOnNow(gig) ? styles.live : undefined}>
                  {isOnNow(gig) ? `On now, until ${clockPart(gig.endDateTime)}` : `${countdown(gig.startDateTime)}, ${clockPart(gig.startDateTime)}`}
                </small>
              </span>
              <span className={styles.inside}><b>{gig.liveMaleCount + gig.liveFemaleCount}</b> of {gig.capacity} inside</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
