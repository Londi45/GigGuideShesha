import React, { PropsWithChildren } from 'react';
import styles from './public.module.css';

/** Says what happened and what to do next, when there is nothing to show. */
export const Notice = ({ children, action, onAction }: PropsWithChildren<{ action?: string; onAction?: () => void }>) => (
  <div className={styles.notice} role="status">
    <p>{children}</p>
    {action && (
      <button type="button" className={styles.secondary} onClick={onAction}>{action}</button>
    )}
  </div>
);

export const Loading = () => <p className={styles.loading} role="status">Loading</p>;
