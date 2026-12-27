"use client";

import React, { useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Failed } from '@/components/admin/Failed';
import { AccessContext, clubForAdmin } from '@/components/backstage/AccessContext';
import { useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';
import { GigScreen } from '@/components/backstage/GigScreen';

/** The owner's screen for one gig, of any club. */
export default function AdminGigPage() {
  const { id } = useParams<{ id: string }>();
  const api = useBackstageApi();
  const load = useCallback(async () => clubForAdmin((await api.get<{ club: { id: string } }>('Event', id, 'id club { id }')).club.id), [api, id]);
  const { data: club, error, reload } = useLoaded(load);

  if (error) return <Failed error={error} onRetry={reload} />;
  if (!club) return <main className={backstage.main} aria-busy="true" />;
  return <AccessContext.Provider value={club}><GigScreen /></AccessContext.Provider>;
}
