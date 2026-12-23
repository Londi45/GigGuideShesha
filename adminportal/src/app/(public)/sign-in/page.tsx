"use client";

import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Notice } from '@/components/public/Notice';
import { useSignIn } from '@/components/public/signIn';
import styles from '@/components/public/public.module.css';
import { URL_FORGOT_PASSWORD, URL_REGISTER_PAGE } from '@/routes';

export default function SignInPage() {
  const signIn = useSignIn();
  const query = useSearchParams().toString();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { emailAddress, password } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSending(true);
    setError(undefined);
    try {
      await signIn(emailAddress, password);
    } catch (problem) {
      setError((problem as Error).message);
      setSending(false);
    }
  };

  return (
    <>
      <h1 className={styles.pageTitle}>Sign in</h1>
      <p className={styles.lead}>Follow your favourite clubs and keep your nights in one place.</p>
      <form className={`${styles.join} ${styles.narrow}`} onSubmit={submit}>
        <label className={styles.wide}><span>Email address</span><input name="emailAddress" required maxLength={256} autoComplete="username" /></label>
        <label className={styles.wide}><span>Password</span><input name="password" type="password" required autoComplete="current-password" /></label>
        {error && <div className={styles.wide}><Notice>{error}</Notice></div>}
        <button type="submit" className={styles.primary} disabled={sending}>{sending ? 'Signing in' : 'Sign in'}</button>
      </form>
      <p>New here? <Link href={`${URL_REGISTER_PAGE}${query && `?${query}`}`}>Create an account</Link></p>
      <p><a href={URL_FORGOT_PASSWORD}>Forgot your password?</a></p>
    </>
  );
}
