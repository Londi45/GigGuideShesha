import React from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import { Club, usePublicApi } from './api';
import { FollowHeart } from './CustomerButtons';
import { place, shortDay, time } from './format';
import styles from './public.module.css';

export const ClubLogo = ({ club }: { club: Pick<Club, 'id' | 'name' | 'logoUrl'> }) => {
  const picture = usePublicApi().picture(club.logoUrl);
  return (
    <span className={styles.logo}>
      <Picture src={picture} loading="lazy" fallback={<b aria-hidden="true">{club.name.charAt(0).toUpperCase()}</b>} />
    </span>
  );
};

/** A club with its cover, and a heart to follow it. */
export const ClubCard = ({ club }: { club: Club }) => {
  const cover = usePublicApi().picture(club.coverImageUrl);
  const where = [place(club), club.distanceKm != null && `${club.distanceKm} km away`].filter(Boolean).join(', ');

  return (
    <li className={styles.clubCard}>
      <Link href={`/clubs/${club.id}`} className={styles.card}>
        <span className={styles.picture}>
          <Picture src={cover} loading="lazy" fallback={<LightArt seed={club.id} width={500} height={320} />} />
        </span>
        <ClubLogo club={club} />
        <span className={styles.cardText}>
          <strong className={styles.cardName}>{club.name}</strong>
          {where && <span className={styles.muted}>{where}</span>}
        </span>
      </Link>
      <FollowHeart club={club} />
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
  );
};

export const ClubList = ({ clubs }: { clubs: Club[] }) => (
  <ul className={styles.cards}>{clubs.map((club) => <ClubCard key={club.id} club={club} />)}</ul>
);
