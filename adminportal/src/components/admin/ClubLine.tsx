import React, { ReactNode } from 'react';
import Link from 'next/link';
import { useUploadedPicture } from '@/components/backstage/api';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import { URL_ADMIN_CLUBS_PAGE } from '@/routes';
import { standingOf } from './clubs';
import styles from './admin.module.css';

export interface Club {
  id: string;
  name: string;
  email?: string;
  isActive: boolean;
  logo?: string;
  coverImage?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  address?: { suburb?: string; town?: string };
  owner?: { fullName: string };
}

/** One club in a list, with room for buttons under it. */
export const ClubLine = ({ club, children }: { club: Club; children?: ReactNode }) => {
  const cover = useUploadedPicture(club.coverImage) ?? club.coverImageUrl;
  const place = [club.address?.suburb, club.address?.town].filter(Boolean).join(', ');

  return (
    <li className={styles.line}>
      <Link href={`${URL_ADMIN_CLUBS_PAGE}/${club.id}`} className={styles.lineLink}>
        <span className={styles.thumb}><Picture src={cover} fallback={<LightArt seed={club.id} width={240} height={180} />} /></span>
        <span className={styles.lineText}>
          <strong>{club.name}</strong>
          <small>{place || club.email || 'No address yet'}</small>
          {!club.isActive && <small className={styles.notLive}>{standingOf(club)}</small>}
        </span>
      </Link>
      {children && <div className={styles.lineButtons}>{children}</div>}
    </li>
  );
};
