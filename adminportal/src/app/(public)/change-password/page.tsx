"use client";

import React, { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AccountCard } from '@/components/public/AccountCard';
import { usePublicApi } from '@/components/public/api';
import { useCustomer } from '@/components/public/customer';
import { Notice } from '@/components/public/Notice';
import { PasswordField } from '@/components/public/PasswordField';
import { saveSession } from '@/components/public/session';
import { useLanding } from '@/components/public/signIn';
import styles from '@/components/public/public.module.css';
import { URL_CHANGE_PASSWORD, URL_SIGN_IN_PAGE } from '@/routes';

/** For everybody with a login. New staff come here first, because the owner chose their password. */
export default function ChangePasswordPage() {
  const api = usePublicApi();
  const router = useRouter();
  const land = useLanding();
  const { checking, signedIn } = useCustomer();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!checking && !signedIn) router.replace(`${URL_SIGN_IN_PAGE}?returnTo=${URL_CHANGE_PASSWORD}`);
  }, [checking, signedIn, router]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { currentPassword, newPassword, repeatPassword } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (newPassword !== repeatPassword) {
      setError('The two new passwords are not the same.');
      return;
    }
    setSending(true);
    setError(undefined);
    try {
      const userName = await api.post<string>('Password/Change', { currentPassword, newPassword });
      // The new password ends every sign-in, also this one
      saveSession(await api.authenticate(userName, newPassword));
      await land();
    } catch (problem) {
      setError((problem as Error).message);
      setSending(false);
    }
  };

  return (
    <AccountCard title="Choose a new password" about="At least 8 characters. Pick one you do not use anywhere else. Your other phones and computers are signed out." says="Your name on the list.">
      <form className={styles.join} onSubmit={submit}>
        <PasswordField label="The password you have now" name="currentPassword" autoComplete="current-password" />
        <PasswordField label="New password" name="newPassword" minLength={8} autoComplete="new-password" />
        <PasswordField label="New password again" name="repeatPassword" autoComplete="new-password" />
        {error && <div className={styles.wide}><Notice>{error}</Notice></div>}
        <button type="submit" className={styles.primary} disabled={sending}>{sending ? 'Saving' : 'Save my password'}</button>
      </form>
    </AccountCard>
  );
}
