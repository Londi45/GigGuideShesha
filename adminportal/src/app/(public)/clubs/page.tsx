"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { Club, Page, usePublicApi, useLoad } from '@/components/public/api';
import { ClubList } from '@/components/public/ClubList';
import { DistanceSelect, LocationPromise, useNearMe } from '@/components/public/NearMe';
import { Loading, Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';

export default function ClubsPage() {
  const api = usePublicApi();
  const { position, radiusKm, setRadiusKm, locating, problem, locate, clear } = useNearMe();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const clearSearch = () => {
    setText('');
    setSearch('');
  };

  const load = useCallback(async (): Promise<{ near: boolean; clubs: Club[]; totalCount: number }> => {
    if (position) {
      const clubs = await api.post<Club[]>('Public/FindClubsNear', { ...position, radiusKm });
      return { near: true, clubs, totalCount: clubs.length };
    }
    const page = await api.get<Page<Club>>('Public/GetClubs', { search, maxResultCount: 50 });
    return { near: false, clubs: page.items, totalCount: page.totalCount };
  }, [api, position, radiusKm, search]);
  const { data, error, retry } = useLoad(load);

  return (
    <>
      <h1 className={styles.pageTitle}>{position ? 'Clubs near you' : 'Find a club'}</h1>

      <div className={styles.filters}>
        <button type="button" className={styles.primary} onClick={() => locate(clearSearch)} disabled={locating}>
          {locating ? 'Finding you' : 'Find clubs near me'}
        </button>
        {position && <DistanceSelect value={radiusKm} onChange={setRadiusKm} />}
        <label className={styles.searchField}>
          <span>Or search by club, suburb or town</span>
          <input
            type="search"
            value={text}
            maxLength={100}
            onChange={(e) => {
              setText(e.target.value);
              clear();
            }}
          />
        </label>
      </div>
      <LocationPromise />

      {problem && <Notice>{problem}</Notice>}
      {error && <Notice action="Try again" onAction={retry}>{error}</Notice>}
      {!data && !error && <Loading />}
      {data?.clubs.length === 0 && (
        <Notice>
          {data.near
            ? `No clubs within ${radiusKm} km. Try a bigger distance, or search by town.`
            : 'No clubs match your search. Try another town.'}
        </Notice>
      )}
      {data && data.clubs.length > 0 && <ClubList clubs={data.clubs} />}
      {data && data.totalCount > data.clubs.length && (
        <p className={styles.muted}>Showing the first {data.clubs.length} of {data.totalCount} clubs. Search to find the rest.</p>
      )}
    </>
  );
}
