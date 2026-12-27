"use client";

import React from 'react';
import Link from 'next/link';
import { AccountCard } from '@/components/public/AccountCard';
import { URL_SIGN_IN_PAGE } from '@/routes';

/** Gig Guide cannot send emails yet. Until then an admin sets a new password on the Users page. */
export default function ForgotPasswordPage() {
  return (
    <AccountCard
      title="Forgot your password?"
      about="We cannot email you a new one yet. Ask the Gig Guide team to set a new password for your account."
      says="It happens to the best."
    >
      <p>Use it once to sign in. Then choose your own under Change password.</p>
      <p><Link href={URL_SIGN_IN_PAGE}>Back to sign in</Link></p>
    </AccountCard>
  );
}
