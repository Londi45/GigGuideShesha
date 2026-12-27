import React, { FC, PropsWithChildren } from 'react';
import { Logo } from '@/components/brand/Logo';
import styles from './auth.module.css';

interface AuthPageProps {
  about: string;
}

/** Around Shesha's own account forms, like the one for a forgotten password. */
export const AuthPage: FC<PropsWithChildren<AuthPageProps>> = ({ about, children }) => (
  <main className={styles.page}>
    <section className={styles.stage}>
      <img src="/images/night-out.jpg" alt="" className={styles.art} />
      <a href="/gigs" className={styles.logo} aria-label="Gig Guide, all gigs"><Logo /></a>
      <p className={styles.about}>{about}</p>
    </section>
    <section className={styles.form}>{children}</section>
  </main>
);
