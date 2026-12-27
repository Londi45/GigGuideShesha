"use client";

import React, { PropsWithChildren, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, withAuth } from '@shesha-io/reactjs';
import { Logo } from '@/components/brand/Logo';
import { LightArt } from '@/components/brand/LightArt';
import { isCustomer, useAccess } from '@/components/backstage/access';
import { AccessContext, ownClub } from '@/components/backstage/AccessContext';
import styles from '@/components/backstage/backstage.module.css';
import {
  URL_BACKSTAGE_CLUB_PAGE, URL_BACKSTAGE_DOOR_PAGE, URL_BACKSTAGE_PAGE, URL_CHANGE_PASSWORD, URL_GENERAL_DASHBOARD_PAGE,
  URL_MY_NIGHTS_PAGE,
} from '@/routes';

const LINKS = [
  { href: URL_BACKSTAGE_PAGE, label: 'Gigs' },
  { href: URL_BACKSTAGE_DOOR_PAGE, label: 'Door' },
  { href: URL_BACKSTAGE_CLUB_PAGE, label: 'Club' },
];

/** Where a club's owner and staff work. Admins have the admin pages. */
const BackstageLayout = withAuth<PropsWithChildren>(({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { loginInfo, logoutUser } = useAuth();
  const { access, failed, reload } = useAccess();
  const elsewhere = access && ((access.isAdmin && URL_GENERAL_DASHBOARD_PAGE) || (isCustomer(access) && URL_MY_NIGHTS_PAGE));
  const club = useMemo(() => ownClub(access?.clubId ?? '', access?.isOwner ?? false), [access]);
  // The gigs page is the start of every other address, so it comes last
  const current = [...LINKS].reverse().find(({ href }) => pathname.startsWith(href))?.href;

  useEffect(() => {
    if (elsewhere) router.replace(elsewhere);
  }, [elsewhere, router]);

  return (
    <div className={styles.stage}>
      <header className={styles.header}>
        <Link href={URL_BACKSTAGE_PAGE} aria-label="Your gigs"><Logo /></Link>
        {access?.clubId && (
          <nav className={styles.nav}>
            {LINKS.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={href === current ? 'page' : undefined}>{label}</Link>
            ))}
          </nav>
        )}
        <details className={styles.account}>
          <summary>{loginInfo?.fullName ?? 'Account'}</summary>
          <div>
            <a href={URL_CHANGE_PASSWORD}>Change password</a>
            <button type="button" onClick={() => void logoutUser()}>Sign out</button>
          </div>
        </details>
      </header>

      {failed && (
        <div className={styles.waiting}>
          <h1>We cannot open your club</h1>
          <p>Check your connection, then try again.</p>
          <button type="button" className={styles.primary} onClick={reload}>Try again</button>
        </div>
      )}
      {access?.isWaitingForClub && !access.clubId && (
        <div className={styles.waiting}>
          <LightArt seed="waiting" width={1440} height={800} moving />
          <h1>Your club is nearly on stage</h1>
          <p>We check every new club first. Once yours is approved, you can add your gigs here.</p>
          <button type="button" className={styles.primary} onClick={reload}>Check again</button>
        </div>
      )}
      {access?.clubId && (
        <AccessContext.Provider value={club}>{children}</AccessContext.Provider>
      )}
    </div>
  );
});

export default BackstageLayout;
