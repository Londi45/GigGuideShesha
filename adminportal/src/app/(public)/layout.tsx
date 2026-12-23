"use client";

import React, { PropsWithChildren } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { CustomerProvider, useCustomer } from '@/components/public/customer';
import { URL_MY_NIGHTS_PAGE, URL_SIGN_IN_PAGE } from '@/routes';
import styles from '@/components/public/public.module.css';

const LINKS = [
  { href: '/gigs', label: 'Gigs' },
  { href: '/clubs', label: 'Clubs' },
];

const MyLink = ({ pathname }: { pathname: string }) => {
  const { checking, signedIn } = useCustomer();
  if (checking) return null;
  const href = signedIn ? URL_MY_NIGHTS_PAGE : URL_SIGN_IN_PAGE;
  return <Link href={href} aria-current={pathname === href ? 'page' : undefined}>{signedIn ? 'My nights' : 'Sign in'}</Link>;
};

/** What went wrong with a tap on "Follow" or "I am going". */
const TapProblem = () => {
  const { mine, problem } = useCustomer();
  return mine && problem ? <div className={styles.toast} role="alert">{problem}</div> : null;
};

/** Every page a customer sees. Signing in is only needed to keep things. */
export default function PublicLayout({ children }: PropsWithChildren) {
  const pathname = usePathname();

  return (
    <CustomerProvider>
      <div className={styles.site}>
        <header className={styles.header}>
          <Link href="/gigs" className={styles.brand} aria-label="Gig Guide, all gigs"><Logo /></Link>
          <nav className={styles.nav}>
            {LINKS.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</Link>
            ))}
            <MyLink pathname={pathname} />
          </nav>
        </header>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <Link href="/join">List your club</Link>
          <Link href="/login">Club sign-in</Link>
        </footer>
        <TapProblem />
      </div>
    </CustomerProvider>
  );
}
