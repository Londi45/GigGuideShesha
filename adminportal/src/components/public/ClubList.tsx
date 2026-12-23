import React from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { Club, usePublicApi } from './api';
import { FollowButton } from './CustomerButtons';
import { place, shortDay, time } from './format';
import styles from './public.module.css';

/** Clubs, each with a button to follow it. */
export const ClubList = ({ clubs }: { clubs: Club[] }) => {
  const api = usePublicApi();

  return (
    <ul className={styles.clubs}>
      {clubs.map((club) => (
        <li key={club.id}>
          <div className={styles.clubRow}>
            <Link href={`/clubs/${club.id}`} className={styles.club}>
              {club.logoUrl
                ? <img className={styles.logo} src={api.picture(club.logoUrl)} alt="" />
                : <span className={styles.logo} aria-hidden="true"><LightArt seed={club.id} width={100} height={100} /><b>{club.name.charAt(0)}</b></span>}
              <span>
                <span className={styles.clubName}>{club.name}</span>
                <span className={styles.muted}>{place(club)}</span>
              </span>
              {club.distanceKm != null && <strong className={styles.distance}>{club.distanceKm} km</strong>}
            </Link>
            <FollowButton club={club} />
          </div>
          {club.nextGigs && club.nextGigs.length > 0 && (
            <ul className={styles.nextGigs}>
              {club.nextGigs.map((gig) => (
                <li key={gig.id}>
                  <Link href={`/gigs/${gig.id}`}>{gig.name}</Link>
                  <span className={styles.muted}>{shortDay(gig.startDateTime)}, {time(gig.startDateTime)}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
};
