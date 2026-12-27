"use client";

import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AccountCard } from '@/components/public/AccountCard';
import { usePublicApi } from '@/components/public/api';
import { GoogleButton } from '@/components/public/GoogleButton';
import { Notice } from '@/components/public/Notice';
import { PasswordField } from '@/components/public/PasswordField';
import { useSignIn } from '@/components/public/signIn';
import styles from '@/components/public/public.module.css';
import { URL_JOIN_PAGE, URL_SIGN_IN_PAGE } from '@/routes';

/** A customer's account. Everything can be looked at without one. */
export default function RegisterPage() {
  const api = usePublicApi();
  const { withPassword } = useSignIn();
  const query = useSearchParams().toString();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSending(true);
    setError(undefined);
    try {
      await api.post('SignUp/Customer', input);
      await withPassword(input.emailAddress, input.password);
    } catch (problem) {
      setError((problem as Error).message);
      setSending(false);
    }
  };

  return (
    <AccountCard title="Create your account" about="Follow your favourite clubs and keep your nights in one place. It is free." says="Never miss your song.">
      <GoogleButton />
      <form className={styles.join} onSubmit={submit}>
        <label><span>First name</span><input name="firstName" required maxLength={50} autoComplete="given-name" /></label>
        <label><span>Last name</span><input name="lastName" required maxLength={50} autoComplete="family-name" /></label>
        <label className={styles.wide}><span>Email address</span><input name="emailAddress" type="email" required maxLength={100} autoComplete="email" /></label>
        <PasswordField label="Password, at least 8 characters" name="password" minLength={8} autoComplete="new-password" />
        {error && <div className={styles.wide}><Notice>{error}</Notice></div>}
        <button type="submit" className={styles.primary} disabled={sending}>{sending ? 'One moment' : 'Create account'}</button>
      </form>
      <p>Already have one? <Link href={`${URL_SIGN_IN_PAGE}${query && `?${query}`}`}>Sign in</Link></p>
      <p className={styles.accountFoot}>Do you run a club? <Link href={URL_JOIN_PAGE}>List your club</Link></p>
    </AccountCard>
  );
}
