import React from 'react';
import styles from './brand.module.css';

/** A G with a beam of light as its crossbar. The same drawing is in public/images/logo-mark.svg and the browser tab icon. */
export const LogoMark = ({ size = 28 }: { size?: number }) => (
  <svg className={styles.mark} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <path d="M24.4 7.9A11.7 11.7 0 1 0 27.7 16" fill="none" stroke="#6c5cff" strokeWidth="5.2" />
    <path d="M13 15.2 30.3 11.6v8.8L13 16.8z" fill="#4fa3ff" />
  </svg>
);

export const Logo = () => (
  <span className={styles.logo}>
    <LogoMark />
    Gig Guide
  </span>
);
