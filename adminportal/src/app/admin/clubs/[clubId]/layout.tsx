"use client";

import React, { PropsWithChildren, useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { Failed } from '@/components/admin/Failed';
import styles from '@/components/admin/admin.module.css';
import { AccessContext, clubForAdmin } from '@/components/backstage/AccessContext';
import { useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';
import { ConfirmButton, Problem } from '@/components/backstage/fields';
import { URL_ADMIN_CLUBS_PAGE } from '@/routes';

/** The owner's screens for any club, under a bar with what only an admin can do. */
export default function AdminClubLayout({ children }: PropsWithChildren) {
  const { clubId } = useParams<{ clubId: string }>();
  const pathname = usePathname();
  const api = useBackstageApi();
  const [problem, setProblem] = useState<string>();
  const club = useMemo(() => clubForAdmin(clubId), [clubId]);
  const load = useCallback(() => api.get<{ isActive: boolean }>('Club', clubId, 'id isActive'), [api, clubId]);
  const { data, error, reload } = useLoaded(load);

  const setLive = async (isActive: boolean) => {
    setProblem(undefined);
    try {
      await api.save('Club', { id: clubId, isActive });
      await reload();
    } catch (failure) {
      setProblem((failure as Error).message);
    }
  };

  if (error && !data) return <Failed error={error} onRetry={reload} />;

  const home = `${URL_ADMIN_CLUBS_PAGE}/${clubId}`;
  return (
    <AccessContext.Provider value={club}>
      <div className={styles.clubBar}>
        <nav aria-label="This club">
          <Link href={home} aria-current={pathname === home ? 'page' : undefined}>The club</Link>
          <Link href={club.gigsUrl} aria-current={pathname.startsWith(club.gigsUrl) ? 'page' : undefined}>Its gigs</Link>
        </nav>
        {data && (
          <div className={styles.standing}>
            <span className={data.isActive ? undefined : styles.notLive}>{data.isActive ? 'Customers can find it' : 'Customers cannot see it'}</span>
            {data.isActive ? (
              <ConfirmButton question="Hide this club and its gigs from customers? Its owner and staff cannot open it either." yes="Yes, take it offline" no="Keep it live" onYes={() => setLive(false)}>
                Take it offline
              </ConfirmButton>
            ) : (
              <button type="button" className={backstage.primary} onClick={() => setLive(true)}>Make live</button>
            )}
          </div>
        )}
        <Problem>{problem}</Problem>
      </div>
      {children}
    </AccessContext.Provider>
  );
}
