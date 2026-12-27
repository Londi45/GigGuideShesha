"use client";

import React, { useCallback, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Club, ClubLine } from '@/components/admin/ClubLine';
import { CLUB_PROPERTIES, clubsThatAre } from '@/components/admin/clubs';
import { Failed } from '@/components/admin/Failed';
import { SearchField, useSearch } from '@/components/admin/search';
import styles from '@/components/admin/admin.module.css';
import { useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';

const LISTS = [
  { isActive: true, label: 'Live', empty: 'No club is live yet.' },
  { isActive: false, label: 'Not live', empty: 'Nobody is waiting. New and imported clubs show up here.' },
];

export default function AdminClubsPage() {
  const api = useBackstageApi();
  const startsWithWaiting = useSearchParams().get('show') === 'waiting';
  const [list, setList] = useState(LISTS[startsWithWaiting ? 1 : 0]);
  const { text, setText, search, size, showFromStart, showMore } = useSearch();

  const load = useCallback(
    () => api.getPage<Club>('Club', CLUB_PROPERTIES, clubsThatAre(list.isActive, search), 'name asc', size),
    [api, list, search, size]
  );
  const { data, error, reload } = useLoaded(load);

  if (error && !data) return <Failed error={error} onRetry={reload} />;

  return (
    <main className={backstage.main}>
      <h1 className={backstage.pageName}>Clubs</h1>
      <SearchField label="Club, suburb or town" value={text} onChange={setText} />
      <div className={backstage.listHead}>
        <div className={backstage.switch} role="group" aria-label="Which clubs">
          {LISTS.map((option) => (
            <button
              key={option.label}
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
        <ul className={`${styles.list} ${styles.twoColumns}`}>{data.items.map((club) => <ClubLine key={club.id} club={club} />)}</ul>
      )}
      {data?.items.length === 0 && <p className={backstage.nothing}>{search ? 'Nothing matches your search.' : list.empty}</p>}
      {data && data.totalCount > data.items.length && (
        <button type="button" className={`${backstage.quiet} ${styles.more}`} onClick={showMore}>Show more clubs</button>
      )}
    </main>
  );
}
