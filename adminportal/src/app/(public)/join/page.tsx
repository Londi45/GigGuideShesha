"use client";

import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { usePublicApi } from '@/components/public/api';
import { Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';

/** An owner signs up with their club. An admin switches the club on after checking it. */
export default function JoinPage() {
  const api = usePublicApi();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { repeatPassword, ...input } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (input.password !== repeatPassword) {
      setError('The two passwords are not the same.');
      return;
    }

    setSending(true);
    setError(undefined);
    try {
      await api.post('SignUp/Owner', { ...input, mobileNumber: input.mobileNumber || undefined });
      setDone(true);
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (done)
    return (
      <>
        <h1 className={styles.pageTitle}>Your club is on its way</h1>
        <p className={styles.lead}>
          We check every new club first. Once yours is approved, sign in with your email address to add your gigs.
        </p>
        <Link href="/gigs">See what&apos;s on</Link>
      </>
    );

  return (
    <>
      <h1 className={styles.pageTitle}>List your club</h1>
      <p className={styles.lead}>Add your club and your gigs, so people nearby can find you.</p>
      <form className={styles.join} onSubmit={submit}>
        <label className={styles.wide}><span>Club name</span><input name="clubName" required maxLength={200} /></label>
        <label><span>Your first name</span><input name="firstName" required maxLength={50} autoComplete="given-name" /></label>
        <label><span>Your last name</span><input name="lastName" required maxLength={50} autoComplete="family-name" /></label>
        <label><span>Email address</span><input name="emailAddress" type="email" required maxLength={100} autoComplete="email" /></label>
        <label><span>Mobile number (optional)</span><input name="mobileNumber" type="tel" autoComplete="tel" /></label>
        <label><span>Password, at least 8 characters</span><input name="password" type="password" required minLength={8} maxLength={100} autoComplete="new-password" /></label>
        <label><span>Password again</span><input name="repeatPassword" type="password" required autoComplete="new-password" /></label>
        {error && <div className={styles.wide}><Notice>{error}</Notice></div>}
        <button type="submit" className={styles.primary} disabled={sending}>{sending ? 'Sending' : 'List my club'}</button>
      </form>
    </>
  );
}
