import React from 'react';
import Link from 'next/link';
import { Gig } from './api';
import { dayNumber, isOnNow, money, place, time, weekdayAndMonth } from './format';
import styles from './public.module.css';

/** Gigs as tickets: the date is the stub, torn off by the dashed line. */
export const GigList = ({ gigs, hideClub }: { gigs: Gig[]; hideClub?: boolean }) => (
  <ul className={styles.tickets}>
    {gigs.map((gig) => (
      <li key={gig.id}>
        <Link href={`/gigs/${gig.id}`} className={`${styles.ticket} ${isOnNow(gig) ? styles.onNow : ''}`}>
          <span className={styles.stub}>
            <span className={styles.day}>{dayNumber(gig.startDateTime)}</span>
            <span>{weekdayAndMonth(gig.startDateTime)}</span>
          </span>
          <span className={styles.ticketBody}>
            <span className={styles.ticketName}>{gig.name}</span>
            <span className={styles.muted}>
              {[!hideClub && gig.clubName, !hideClub && place(gig), gig.genre].filter(Boolean).join(', ')}
            </span>
          </span>
          <span className={styles.ticketFacts}>
            <strong>{isOnNow(gig) ? `On now, until ${time(gig.endDateTime)}` : time(gig.startDateTime)}</strong>
            {gig.priceFrom != null && (
              <span className={styles.muted}>{gig.priceFrom === 0 ? 'Free entry' : `From ${money(gig.priceFrom)}`}</span>
            )}
          </span>
        </Link>
      </li>
    ))}
  </ul>
);
