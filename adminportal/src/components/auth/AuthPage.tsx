import React, { FC, PropsWithChildren } from 'react';
import styles from './auth.module.css';

interface AuthPageProps {
  /** "stage" is the DJ and crowd, "queue" is the line outside the club. */
  scene: 'stage' | 'queue';
  about: string;
}

/** The Gig Guide picture on the left with a sign-in or registration form next to it. */
export const AuthPage: FC<PropsWithChildren<AuthPageProps>> = ({ scene, about, children }) => (
  <main className={styles.page}>
    <section className={`${styles.stub} ${styles[scene]}`}>
      <div className={styles.perforation} />
      <h1 className={styles.name}>Gig Guide</h1>
      <p className={styles.about}>{about}</p>
    </section>
    <section className={styles.form}>{children}</section>
  </main>
);
