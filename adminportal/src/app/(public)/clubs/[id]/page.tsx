"use client";

import React, { useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ClubDetails, Gig, Page, useLoad, usePublicApi } from '@/components/public/api';
import { ClubLogo } from '@/components/public/ClubList';
import { directionsUrl, place } from '@/components/public/format';
import { FollowButton, ShareButton } from '@/components/public/CustomerButtons';
import { GigList } from '@/components/public/GigList';
import { FactList } from '@/components/public/GigParts';
import { Icon } from '@/components/public/Icon';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import { Loading, Notice } from '@/components/public/Notice';
import { Section } from '@/components/public/Rail';
import styles from '@/components/public/public.module.css';

const hours = ({ openingTime, closingTime }: ClubDetails) => {
  const [opens, closes] = [openingTime?.slice(0, 5), closingTime?.slice(0, 5)];
  if (opens && closes) return `${opens} to ${closes}`;
  if (opens) return `From ${opens}`;
  return closes && `Until ${closes}`;
};

export default function ClubPage() {
  const { id } = useParams<{ id: string }>();
  const api = usePublicApi();
  const load = useCallback(async () => {
    const [club, gigs] = await Promise.all([
      api.get<ClubDetails>('Public/GetClub', { id }),
      api.get<Page<Gig>>('Public/GetGigs', { clubId: id, maxResultCount: 50 }),
    ]);
    return { club, gigs };
  }, [api, id]);
  const { data, error, retry } = useLoad(load);

  if (error)
    return (
      <>
        <Notice action="Try again" onAction={retry}>{error}</Notice>
        <p><Link href="/clubs">See all clubs</Link></p>
      </>
    );
  if (!data) return <Loading />;

  const { club, gigs } = data;
  const directions = directionsUrl(club);
  const picture = api.picture(club.coverImageUrl);
  const links = [
    ['Website', club.website],
    ['Facebook', club.facebookLink],
    ['Instagram', club.instagramLink],
    ['X', club.twitterLink],
    ['TikTok', club.tiktokLink],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  return (
    <article className={styles.details}>
      <header className={styles.cover}>
        <Picture
          className={styles.heroArt}
          src={picture}
          fallback={<LightArt seed={club.id} width={1440} height={460} className={styles.heroArt} />}
        />
        <ClubLogo club={club} />
        <div>
          <h1>{club.name}</h1>
          {place(club) && <p>{place(club)}</p>}
        </div>
        <div className={styles.buttons}><FollowButton club={club} /><ShareButton name={club.name} /></div>
      </header>

      <div className={styles.story}>
        {club.description && <p className={styles.description}>{club.description}</p>}
        <Section title="Coming up">
          {gigs.items.length > 0
            ? <GigList gigs={gigs.items} hideClub />
            : <p className={styles.muted}>No gigs planned right now. Follow the club to see new ones in My nights.</p>}
        </Section>
      </div>

      <aside className={styles.panel}>
        <h2>Plan your visit</h2>
        <FactList
          facts={[
            ['clock', 'Open', hours(club)],
            ['shirt', 'Dress code', club.dressCode],
            ['car', 'Parking', club.hasParking && 'Yes'],
            ['star', 'VIP area', club.hasVipArea && 'Yes'],
            ['near', 'Address', club.address || 'Ask the club'],
          ]}
        />
        {directions && (
          <a className={styles.primary} href={directions} target="_blank" rel="noreferrer"><Icon name="near" />Get directions</a>
        )}
        {(club.phone || club.email) && (
          <ul className={styles.contact}>
            {club.phone && <li><Icon name="phone" size={18} /><a href={`tel:${club.phone.replace(/[^+0-9]/g, '')}`}>{club.phone}</a></li>}
            {club.email && <li><Icon name="mail" size={18} /><a href={`mailto:${club.email}`}>{club.email}</a></li>}
          </ul>
        )}
        {links.length > 0 && (
          <p className={styles.links}>
            {links.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}
          </p>
        )}
      </aside>
    </article>
  );
}
