"use client";

import React, { useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ClubDetails, Gig, Page, useLoad, usePublicApi } from '@/components/public/api';
import { directionsUrl } from '@/components/public/format';
import { FollowButton, ShareButton } from '@/components/public/CustomerButtons';
import { GigList } from '@/components/public/GigList';
import { LightArt } from '@/components/brand/LightArt';
import { Loading, Notice } from '@/components/public/Notice';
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
        <Link href="/clubs">See all clubs</Link>
      </>
    );
  if (!data) return <Loading />;

  const { club, gigs } = data;
  const directions = directionsUrl(club);
  const picture = api.picture(club.coverImageUrl);
  const extras = [club.hasParking && 'Parking', club.hasVipArea && 'VIP area'].filter(Boolean).join(', ');
  const facts = [
    ['Open', hours(club)],
    ['Dress code', club.dressCode],
    ['Has', extras],
  ].filter(([, value]) => value);
  const links = [
    ['Website', club.website],
    ['Facebook', club.facebookLink],
    ['Instagram', club.instagramLink],
    ['X', club.twitterLink],
    ['TikTok', club.tiktokLink],
  ].filter((link): link is [string, string] => Boolean(link[1]));

  return (
    <article className={styles.details}>
      <header className={styles.clubCover}>
        {picture
          ? <img className={styles.nextArt} src={picture} alt="" />
          : <LightArt seed={club.id} width={1440} height={420} className={styles.nextArt} />}
        <h1>{club.name}</h1>
      </header>
      <div>
        <div className={styles.buttons}><FollowButton club={club} /><ShareButton name={club.name} /></div>
        {club.description && <p className={styles.description}>{club.description}</p>}
        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
        <h2>Coming up</h2>
        {gigs.items.length > 0
          ? <GigList gigs={gigs.items} hideClub />
          : <p>No gigs planned right now.</p>}
      </div>

      <aside className={styles.panel}>
        <h2>Where</h2>
        <p>{club.address || 'Ask the club for the address.'}</p>
        {directions && (
          <a className={styles.primary} href={directions} target="_blank" rel="noreferrer">Get directions</a>
        )}
        {(club.phone || club.email) && (
          <>
            <h2>Contact</h2>
            {club.phone && <p><a href={`tel:${club.phone.replace(/[^+0-9]/g, '')}`}>{club.phone}</a></p>}
            {club.email && <p><a href={`mailto:${club.email}`}>{club.email}</a></p>}
          </>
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
