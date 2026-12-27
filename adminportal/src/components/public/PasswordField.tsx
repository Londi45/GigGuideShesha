import React, { InputHTMLAttributes, useState } from 'react';
import styles from './public.module.css';

/** A password that can be shown, to check what was typed. */
export const PasswordField = ({ label, ...input }: { label: string } & InputHTMLAttributes<HTMLInputElement>) => {
  const [shown, setShown] = useState(false);

  return (
    <div className={`${styles.wide} ${styles.password}`}>
      <label><span>{label}</span><input {...input} type={shown ? 'text' : 'password'} required maxLength={100} /></label>
      <button type="button" aria-pressed={shown} aria-label="Show the password" onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button>
    </div>
  );
};
