"use client";

import React, { PropsWithChildren } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { CustomerProvider, useCustomer } from '@/components/public/customer';
import { Icon, IconName } from '@/components/public/Icon';
import { URL_JOIN_PAGE, URL_MY_NIGHTS_PAGE, URL_SIGN_IN_PAGE } from '@/routes';
import styles from '@/components/public/public.module.css';

type Tab = { href: string; label: string; icon: IconName };

/** The customer's pages. The same links stand on top of the page and, on a phone, at the bottom. */
const useTabs = (): Tab[] => {
  const { checking, signedIn } = useCustomer();
  return [
    { href: '/gigs', label: 'Gigs', icon: 'ticket' },
    { href: '/clubs', label: 'Clubs', icon: 'club' },
    signedIn || checking
      ? { href: URL_MY_NIGHTS_PAGE, label: 'My nights', icon: 'moon' }
      : { href: URL_SIGN_IN_PAGE, label: 'Sign in', icon: 'person' },
  ];
};

const Tabs = ({ className, label }: { className: string; label: string }) => {
  const pathname = usePathname();
  return (
    <nav className={className} aria-label={label}>
      {useTabs().map(({ href, label: name, icon }) => (
        <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}><Icon name={icon} />{name}</Link>
      ))}
    </nav>
  );
};

/** What went wrong with a tap on "Follow" or "I am going". */
const TapProblem = () => {
  const { mine, problem } = useCustomer();
  return mine && problem ? <div className={styles.toast} role="alert">{problem}</div> : null;
};

/** Every page a customer sees. Signing in is only needed to keep things. */
export default function PublicLayout({ children }: PropsWithChildren) {
  return (
    <CustomerProvider>
      <div className={styles.site}>
        <header className={styles.header}>
          <Link href="/gigs" className={styles.brand} aria-label="Gig Guide, all gigs"><Logo /></Link>
          <Tabs className={styles.nav} label="Pages" />
          <Link href={URL_JOIN_PAGE} className={styles.listClub}>List your club</Link>
        </header>
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <Logo />
          <p>Know the line-up, the price and the crowd before you go.</p>
          <nav aria-label="For clubs">
            <Link href={URL_JOIN_PAGE}>List your club</Link>
            <Link href={URL_SIGN_IN_PAGE}>Club sign-in</Link>
          </nav>
        </footer>
        <Tabs className={styles.dock} label="Pages, bottom" />
        <TapProblem />
      </div>
    </CustomerProvider>
  );
}
