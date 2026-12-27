import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AccountCard } from './AccountCard';
import { GoogleButton } from './GoogleButton';
import { Notice } from './Notice';
import { PasswordField } from './PasswordField';
import { useSignIn } from './signIn';
import styles from './public.module.css';
import { URL_FORGOT_PASSWORD, URL_JOIN_PAGE, URL_REGISTER_PAGE } from '@/routes';

/** One page for everybody. Afterwards each person lands in their own place. */
export const SignInPage = () => {
  const { withPassword } = useSignIn();
  const query = useSearchParams().toString();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { emailAddress, password } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setSending(true);
    setError(undefined);
    try {
      await withPassword(emailAddress, password);
    } catch (problem) {
      setError((problem as Error).message);
      setSending(false);
    }
  };

  return (
    <AccountCard title="Welcome back" about="Your nights, your clubs and your gigs are waiting." says="The night starts here.">
      <GoogleButton />
      <form className={styles.join} onSubmit={submit}>
        <label className={styles.wide}><span>Email address or username</span><input name="emailAddress" required maxLength={256} autoComplete="username" /></label>
        <PasswordField label="Password" name="password" autoComplete="current-password" />
        {error && <div className={styles.wide}><Notice>{error}</Notice></div>}
        <button type="submit" className={styles.primary} disabled={sending}>{sending ? 'Signing in' : 'Sign in'}</button>
      </form>
      <p><Link href={URL_FORGOT_PASSWORD}>Forgot your password?</Link></p>
      <p className={styles.accountFoot}>
        New here? <Link href={`${URL_REGISTER_PAGE}${query && `?${query}`}`}>Create an account</Link>, or <Link href={URL_JOIN_PAGE}>list your club</Link>.
      </p>
    </AccountCard>
  );
};
