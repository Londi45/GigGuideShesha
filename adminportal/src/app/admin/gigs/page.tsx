"use client";

import React, { useCallback, useState } from 'react';
import { Failed } from '@/components/admin/Failed';
import { AdminGig, ADMIN_GIG_PROPERTIES, GigList, gigsThatAre } from '@/components/admin/gigs';
import { SearchField, useSearch } from '@/components/admin/search';
import styles from '@/components/admin/admin.module.css';
import { useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';
import { GigStrip } from '@/components/backstage/GigStrip';
import { URL_ADMIN_GIGS_PAGE } from '@/routes';

const LISTS: { value: GigList; label: string; empty: string }[] = [
  { value: 'coming', label: 'Coming up', empty: 'No club has published a gig.' },
  { value: 'drafts', label: 'Drafts', empty: 'No club is working on a new gig.' },
  { value: 'past', label: 'Past', empty: 'Finished and cancelled gigs end up here.' },
];

/** The gigs of every club. A new one is planned from its club. */
export default function AdminGigsPage() {
  const api = useBackstageApi();
  const [list, setList] = useState(LISTS[0]);
  const { text, setText, search, size, showFromStart, showMore } = useSearch();

  const load = useCallback(() => api.getPage<AdminGig>(
    'Event', ADMIN_GIG_PROPERTIES, gigsThatAre(list.value, search), `startDateTime ${list.value === 'past' ? 'desc' : 'asc'}`, size
  ), [api, list, search, size]);
  const { data, error, reload } = useLoaded(load);

  if (error && !data) return <Failed error={error} onRetry={reload} />;

  return (
    <main className={backstage.main}>
      <h1 className={backstage.pageName}>Gigs</h1>
      <SearchField label="Gig or club" value={text} onChange={setText} />
      <div className={backstage.listHead}>
        <div className={backstage.switch} role="group" aria-label="Which gigs">
          {LISTS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={option === list}
              onClick={() => {
                setList(option);
                showFromStart();
              }}
            >
              {option.label} {option === list && data && <span>{data.totalCount}</span>}
            </button>
          ))}
        </div>
      </div>
      {data && data.items.length > 0 && (
        <ul className={backstage.strips}>
          {data.items.map((gig) => <GigStrip key={gig.id} gig={gig} href={`${URL_ADMIN_GIGS_PAGE}/${gig.id}`} clubName={gig.club?.name} />)}
        </ul>
      )}
      {data?.items.length === 0 && <p className={backstage.nothing}>{search ? 'Nothing matches your search.' : list.empty}</p>}
      {data && data.totalCount > data.items.length && (
        <button type="button" className={`${backstage.quiet} ${styles.more}`} onClick={showMore}>Show more gigs</button>
      )}
    </main>
  );
}
