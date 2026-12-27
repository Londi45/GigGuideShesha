"use client";

import React, { PropsWithChildren } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@shesha-io/reactjs';
import { AdminOnly } from '@/components/backstage/access';
import styles from '@/components/backstage/backstage.module.css';
import { Logo } from '@/components/brand/Logo';
import {
  URL_ADMIN_CLUBS_PAGE, URL_ADMIN_GIGS_PAGE, URL_ADMIN_PEOPLE_PAGE, URL_CHANGE_PASSWORD, URL_FORMS_PAGE,
  URL_GENERAL_DASHBOARD_PAGE, URL_GIGS_PAGE,
} from '@/routes';

const LINKS = [
  { href: URL_GENERAL_DASHBOARD_PAGE, label: 'Home' },
  { href: URL_ADMIN_CLUBS_PAGE, label: 'Clubs' },
  { href: URL_ADMIN_GIGS_PAGE, label: 'Gigs' },
  { href: URL_ADMIN_PEOPLE_PAGE, label: 'People' },
];

const AdminHeader = () => {
  const pathname = usePathname();
  const { loginInfo, logoutUser } = useAuth();
  // Home is the start of every other address, so it comes last
  const current = [...LINKS].reverse().find(({ href }) => pathname.startsWith(href))?.href;

  return (
    <header className={styles.header}>
      <Link href={URL_GENERAL_DASHBOARD_PAGE} aria-label="Admin home"><Logo /></Link>
      <nav className={styles.nav}>
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={href === current ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      <details className={styles.account}>
        <summary>{loginInfo?.fullName ?? 'Account'}</summary>
        <div>
          <a href={URL_GIGS_PAGE}>See the site as a customer</a>
          <a href={URL_CHANGE_PASSWORD}>Change password</a>
          <a href={URL_FORMS_PAGE}>Forms and settings</a>
          <button type="button" onClick={() => void logoutUser()}>Sign out</button>
        </div>
      </details>
    </header>
  );
};

/** Where the Gig Guide team works. The same rooms as backstage, with every club in them. */
export default function AdminLayout({ children }: PropsWithChildren) {
  return (
    <AdminOnly>
      <div className={styles.stage}>
        <AdminHeader />
        {children}
      </div>
    </AdminOnly>
  );
}
