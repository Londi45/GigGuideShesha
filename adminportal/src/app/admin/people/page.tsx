"use client";

import React, { useCallback, useState } from 'react';
import { Failed } from '@/components/admin/Failed';
import { Account, PersonLine } from '@/components/admin/PersonLine';
import { SearchField, useSearch } from '@/components/admin/search';
import styles from '@/components/admin/admin.module.css';
import { useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';

const MOST_AT_ONCE = 50;

/** Everybody with a login, the newest first. */
export default function PeoplePage() {
  const api = useBackstageApi();
  const [open, setOpen] = useState<number>();
  const { text, setText, search, size, showMore } = useSearch();

  const load = useCallback(async () => {
    const pages: { totalCount: number; items: Account[] }[] = [];
    for (let skip = 0; skip < size; skip += MOST_AT_ONCE)
      pages.push(await api.ask('People/GetAll', { search, skipCount: String(skip), maxResultCount: String(Math.min(size - skip, MOST_AT_ONCE)) }));
    return { totalCount: pages[0].totalCount, items: pages.flatMap((page) => page.items) };
  }, [api, search, size]);
  const { data, error, reload } = useLoaded(load);

  if (error && !data) return <Failed error={error} onRetry={reload} />;

  return (
    <main className={backstage.main}>
      <h1 className={backstage.pageName}>People</h1>
      <SearchField label="Name or email address" value={text} onChange={setText} />
      {data && (
        <p className={`${backstage.soft} ${styles.count}`}>
          {data.totalCount === 1 ? '1 person' : `${data.totalCount.toLocaleString('en-ZA')} people`}, the newest first
        </p>
      )}
      <ul className={`${styles.list} ${styles.narrow}`}>
        {data?.items.map((account) => (
          <PersonLine
            key={account.userId}
            account={account}
            isOpen={open === account.userId}
            onOpen={() => setOpen(open === account.userId ? undefined : account.userId)}
            onChanged={reload}
          />
        ))}
      </ul>
      {data?.items.length === 0 && <p className={backstage.nothing}>Nobody matches your search.</p>}
      {data && data.totalCount > data.items.length && (
        <button type="button" className={`${backstage.quiet} ${styles.more}`} onClick={showMore}>Show more people</button>
      )}
    </main>
  );
}
