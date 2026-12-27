import React from 'react';
import styles from '@/components/backstage/backstage.module.css';

export const Failed = ({ error, onRetry }: { error: string; onRetry: () => void }) => (
  <main className={styles.waiting}>
    <h1>This did not load</h1>
    <p>{error}</p>
    <button type="button" className={styles.primary} onClick={onRetry}>Try again</button>
  </main>
);
