import React, { FC, PropsWithChildren } from 'react';
import { LightArt } from '@/components/brand/LightArt';
import { Logo } from '@/components/brand/Logo';
import styles from './auth.module.css';

interface AuthPageProps {
  /** Any word. Each one gives its own stage lights. */
  scene: string;
  about: string;
}

/** Stage lights on the left with a sign-in or registration form next to it. */
export const AuthPage: FC<PropsWithChildren<AuthPageProps>> = ({ scene, about, children }) => (
  <main className={styles.page}>
    <section className={styles.stage}>
      <LightArt seed={scene} width={900} height={1000} className={styles.art} moving />
      <a href="/gigs" className={styles.logo} aria-label="Gig Guide, all gigs"><Logo /></a>
      <p className={styles.about}>{about}</p>
    </section>
    <section className={styles.form}>{children}</section>
  </main>
);
