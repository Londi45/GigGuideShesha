import React, { PropsWithChildren } from 'react';
import styles from './public.module.css';

/** A form about somebody's account, next to a picture of the night they are signing in for. */
export const AccountCard = ({ title, about, says, children }: PropsWithChildren<{ title: string; about: string; says: string }>) => (
  <div className={styles.account}>
    <div className={styles.accountPicture}>
      <img src="/images/night-out.jpg" alt="" />
      <p>{says}</p>
    </div>
    <div className={styles.accountForm}>
      <h1>{title}</h1>
      <p className={styles.lead}>{about}</p>
      {children}
    </div>
  </div>
);
