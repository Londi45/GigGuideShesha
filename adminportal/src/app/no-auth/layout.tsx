"use client";

import React, { PropsWithChildren } from 'react';
import { useParams } from 'next/navigation';
import { AuthPage } from '@/components/auth/AuthPage';

/** Shesha's own registration and password pages get the Gig Guide look; other public pages are left alone. */
export default function NoAuthLayout({ children }: PropsWithChildren) {
  const { path } = useParams<{ path?: string[] }>();

  if (path?.[0]?.toLowerCase() !== 'shesha')
    return <>{children}</>;

  return (
    <AuthPage scene="stage" about="Your clubs, your nights, one place.">
      {children}
    </AuthPage>
  );
}
