"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminOnly } from '@/components/backstage/access';
import { URL_GENERAL_DASHBOARD_PAGE } from '@/routes';

const ToAdmin = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace(URL_GENERAL_DASHBOARD_PAGE);
  }, [router]);
  return null;
};

/** Admins go to their pages. AdminOnly sends everybody else to theirs, or to the sign-in page. */
export default function StartPage() {
  return <AdminOnly><ToAdmin /></AdminOnly>;
}
