"use client";

import React, { PropsWithChildren } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from '@/components/public/public.module.css';

const LINKS = [
  { href: '/gigs', label: 'Gigs' },
  { href: '/clubs', label: 'Clubs near me' },
];

/** Every page a customer sees. No login. */
export default function PublicLayout({ children }: PropsWithChildren) {
  const pathname = usePathname();

  return (
    <div className={styles.site}>
      <header className={styles.header}>
        <Link href="/gigs" className={styles.brand}>Gig Guide</Link>
        <nav className={styles.nav}>
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <span>Own a club?</span>
        <Link href="/join">List your club</Link>
        <Link href="/login">Club sign-in</Link>
      </footer>
    </div>
  );
}
