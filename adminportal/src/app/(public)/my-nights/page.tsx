"use client";

import React, { useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Club, Gig, Page, useLoad, usePublicApi } from '@/components/public/api';
import { ClubList } from '@/components/public/ClubList';
import { Mine, useCustomer } from '@/components/public/customer';
import { shortDay } from '@/components/public/format';
import { GigList } from '@/components/public/GigList';
import { Loading, Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';
import { URL_CHANGE_PASSWORD, URL_MY_NIGHTS_PAGE, URL_SIGN_IN_PAGE } from '@/routes';

const NOTHING = { items: [], totalCount: 0 };
const MANY = { maxResultCount: 50 };

const Nights = ({ mine }: { mine: Mine }) => {
  const api = usePublicApi();
  const { clubIds, gigIds, cancelled } = mine;

  const load = useCallback(async () => {
    const [going, fromClubs, clubs] = await Promise.all([
      gigIds.length ? api.get<Page<Gig>>('Public/GetGigs', { ids: gigIds, ...MANY }) : NOTHING,
      clubIds.length ? api.get<Page<Gig>>('Public/GetGigs', { clubIds, ...MANY }) : NOTHING,
      clubIds.length ? api.get<Page<Club>>('Public/GetClubs', { ids: clubIds, ...MANY }) : NOTHING,
    ]);
    return { going: going.items, fromClubs: fromClubs.items.filter((gig) => !gigIds.includes(gig.id)), clubs: clubs.items };
  }, [api, clubIds, gigIds]);
  const { data, error, retry } = useLoad(load);

  if (error) return <Notice action="Try again" onAction={retry}>{error}</Notice>;
  if (!data) return <Loading />;

  return (
    <>
      {cancelled.map((gig) => (
        <Notice key={gig.id}>{gig.name} at {gig.clubName} on {shortDay(gig.startDateTime)} has been cancelled.</Notice>
      ))}

      <section className={styles.mine}>
        <h2>You are going</h2>
        {data.going.length > 0
          ? <GigList gigs={data.going} />
          : <p>Nothing planned yet. <Link href="/gigs">Find a gig</Link> and tap &ldquo;I am going&rdquo;.</p>}
      </section>

      <section className={styles.mine}>
        <h2>At the clubs you follow</h2>
        {data.fromClubs.length > 0 && <GigList gigs={data.fromClubs} />}
        {data.fromClubs.length === 0 && (
          <p>{clubIds.length > 0
            ? 'No other gigs at your clubs right now. New ones show up here.'
            : <>Follow a club, and its gigs show up here. <Link href="/clubs">Find a club</Link></>}</p>
        )}
      </section>

      {data.clubs.length > 0 && (
        <section className={styles.mine}>
          <h2>Your clubs</h2>
          <ClubList clubs={data.clubs} />
        </section>
      )}
    </>
  );
};

/** The customer's own page. */
export default function MyNightsPage() {
  const router = useRouter();
  const { checking, signedIn, mine, problem, reload, signOut } = useCustomer();

  useEffect(() => {
    if (!checking && !signedIn) router.replace(`${URL_SIGN_IN_PAGE}?returnTo=${URL_MY_NIGHTS_PAGE}`);
  }, [checking, signedIn, router]);

  if (!mine) return problem && signedIn ? <Notice action="Try again" onAction={reload}>{problem}</Notice> : <Loading />;

  return (
    <>
      <h1 className={styles.pageTitle}>{mine.firstName ? `Your nights, ${mine.firstName}` : 'Your nights'}</h1>
      <Nights mine={mine} />
      <div className={styles.buttons}>
        <button type="button" className={styles.secondary} onClick={signOut}>Sign out</button>
        <a className={styles.secondary} href={URL_CHANGE_PASSWORD}>Change password</a>
      </div>
    </>
  );
}
