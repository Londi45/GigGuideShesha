import React from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import { Gig, useUploadedPicture } from './api';
import { clockPart, dayNumber, isOnNow, isOver, month, statusOf, weekday } from './night';
import styles from './backstage.module.css';

export const GigArt = ({ gig, wide }: { gig: Gig; wide?: boolean }) => {
  const uploaded = useUploadedPicture(gig.image);
  const picture = uploaded ?? gig.imageUrl;
  return <Picture src={picture} fallback={<LightArt seed={gig.id} width={wide ? 1440 : 720} height={wide ? 640 : 160} moving={wide} />} />;
};

interface GigStripProps {
  gig: Gig;
  href: string;
  /** For lists with gigs of several clubs */
  clubName?: string;
  /** What customers will miss */
  missing?: string[];
  /** Instead of the gig's status */
  state?: string;
}

/** One gig in a list. */
export const GigStrip = ({ gig, href, clubName, missing = [], state }: GigStripProps) => (
  <li>
    <Link href={href} className={`${styles.strip} ${isOver(gig) ? styles.over : ''}`}>
      <span className={styles.stripArt}><GigArt gig={gig} /></span>
      <span className={styles.date}>
        <b>{dayNumber(gig.startDateTime)}</b>
        <span>{month(gig.startDateTime)}<br />{weekday(gig.startDateTime)}</span>
      </span>
      <span className={styles.stripName}>
        <strong>{gig.name}</strong>
        <small>
          {clubName && `${clubName}, `}{clockPart(gig.startDateTime)} to {clockPart(gig.endDateTime)}
          {missing.length > 0 && `, still needs ${missing.join(' and ')}`}
        </small>
      </span>
      <span className={isOnNow(gig) ? styles.live : styles.state}>{state ?? statusOf(gig)}</span>
    </Link>
  </li>
);
