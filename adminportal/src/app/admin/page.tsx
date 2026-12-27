"use client";

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { ClubLine, Club } from '@/components/admin/ClubLine';
import { CLUB_PROPERTIES, clubsThatAre } from '@/components/admin/clubs';
import { DemoData } from '@/components/admin/DemoData';
import { Failed } from '@/components/admin/Failed';
import { AdminGig, ADMIN_GIG_PROPERTIES, gigsThatAre } from '@/components/admin/gigs';
import styles from '@/components/admin/admin.module.css';
import { useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';
import { Problem, Section } from '@/components/backstage/fields';
import { GigStrip } from '@/components/backstage/GigStrip';
import { URL_ADMIN_CLUBS_PAGE, URL_ADMIN_GIGS_PAGE, URL_ADMIN_PEOPLE_PAGE } from '@/routes';

const FEW = 5;

const count = (value: number, one: string, more: string) => ({ value: value.toLocaleString('en-ZA'), label: value === 1 ? one : more });

/** What needs an admin comes first: clubs that want to open, then what is on right now. */
export default function AdminPage() {
  const api = useBackstageApi();
  const [busy, setBusy] = useState<string>();
  const [problem, setProblem] = useState<string>();

  const load = useCallback(async () => {
    const [waiting, live, onNow, coming, people] = await Promise.all([
      api.getPage<Club>('Club', CLUB_PROPERTIES, clubsThatAre(false), 'creationTime desc', FEW),
      api.getPage<Club>('Club', 'id', clubsThatAre(true), '', 1),
      api.getPage<AdminGig>('Event', ADMIN_GIG_PROPERTIES, gigsThatAre('now'), 'startDateTime asc', FEW),
      api.getPage<AdminGig>('Event', 'id', gigsThatAre('coming'), '', 1),
      api.ask<{ totalCount: number }>('People/GetAll', { maxResultCount: '1' }),
    ]);
    return { waiting, onNow, live: live.totalCount, coming: coming.totalCount, people: people.totalCount };
  }, [api]);
  const { data, error, reload } = useLoaded(load);

  const makeLive = async (id: string) => {
    setBusy(id);
    setProblem(undefined);
    try {
      await api.save('Club', { id, isActive: true });
      await reload();
    } catch (failure) {
      setProblem((failure as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  if (error && !data) return <Failed error={error} onRetry={reload} />;
  if (!data) return <main className={backstage.main} aria-busy="true" />;

  const { waiting, onNow } = data;
  const totals = [
    { href: URL_ADMIN_CLUBS_PAGE, ...count(data.live, 'club is live', 'clubs are live') },
    { href: URL_ADMIN_GIGS_PAGE, ...count(data.coming, 'gig is coming up', 'gigs are coming up') },
    { href: URL_ADMIN_PEOPLE_PAGE, ...count(data.people, 'person has a login', 'people have a login') },
  ];

  return (
    <main className={backstage.main}>
      <h1 className={backstage.pageName}>{waiting.totalCount > 0 ? 'Clubs are waiting' : 'All clubs are in'}</h1>

      <div className={styles.home}>
        <div className={styles.first}>
          {waiting.totalCount > 0 ? (
            <Section title="Let them in" note="Customers see a club, and its owner can add gigs, once you make it live.">
              <ul className={styles.list}>
                {waiting.items.map((club) => (
                  <ClubLine key={club.id} club={club}>
                    <button type="button" className={backstage.primary} disabled={busy === club.id} onClick={() => makeLive(club.id)}>
                      {busy === club.id ? 'One moment' : 'Make live'}
                    </button>
                  </ClubLine>
                ))}
              </ul>
              <Problem>{problem}</Problem>
              {waiting.totalCount > FEW && <Link href={`${URL_ADMIN_CLUBS_PAGE}?show=waiting`} className={backstage.plain}>See all {waiting.totalCount}</Link>}
            </Section>
          ) : (
            <p className={backstage.soft}>Nobody is waiting. New clubs show up here.</p>
          )}

          <Section title="On now">
            {onNow.items.length > 0 ? (
              <ul className={backstage.strips}>
                {onNow.items.map((gig) => (
                  <GigStrip
                    key={gig.id}
                    gig={gig}
                    href={`${URL_ADMIN_GIGS_PAGE}/${gig.id}`}
                    clubName={gig.club?.name}
                    state={`${gig.liveMaleCount + gig.liveFemaleCount} of ${gig.capacity} inside`}
                  />
                ))}
              </ul>
            ) : <p className={backstage.soft}>No gig is running at this moment.</p>}
          </Section>
        </div>

        <aside className={styles.second}>
          <ul className={styles.totals}>
            {totals.map(({ href, value, label }) => (
              <li key={href}><Link href={href}><strong>{value}</strong><span>{label}</span></Link></li>
            ))}
          </ul>
          <DemoData onChanged={reload} />
        </aside>
      </div>
    </main>
  );
}
