"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { Club, Page, usePublicApi, useLoad } from '@/components/public/api';
import { ClubList } from '@/components/public/ClubList';
import { Icon } from '@/components/public/Icon';
import { DistanceSelect, LocationPromise, useNearMe } from '@/components/public/NearMe';
import { Loading, Notice } from '@/components/public/Notice';
import { Section } from '@/components/public/Rail';
import { LightArt } from '@/components/brand/LightArt';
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
      <div className={`${styles.hero} ${styles.heroLow}`}>
        <LightArt seed="clubs-0" width={1440} height={420} className={styles.heroArt} moving />
        <h1>Find your club</h1>
        <p>The ones around the corner, and the ones worth the drive.</p>
      </div>

      <form className={styles.finder} role="search" onSubmit={(e) => e.preventDefault()}>
        <div className={styles.finderTop}>
          <label className={styles.bigSearch}>
            <Icon name="search" size={26} />
            <span className={styles.hidden}>Club, suburb or town</span>
            <input
              type="search"
              placeholder="Club, suburb or town"
              value={text}
              maxLength={100}
              onChange={(e) => {
                setText(e.target.value);
                clear();
              }}
            />
          </label>
          {position && <DistanceSelect value={radiusKm} onChange={setRadiusKm} />}
          {position
            ? <button type="button" className={styles.secondary} onClick={clear}>Show all clubs</button>
            : (
              <button type="button" className={styles.primary} onClick={() => locate(clearSearch)} disabled={locating}>
                <Icon name="near" />{locating ? 'Finding you' : 'Near me'}
              </button>
            )}
        </div>
        {position && <LocationPromise />}
      </form>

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
      {data && data.clubs.length > 0 && (
        <Section title={`${data.totalCount} ${data.totalCount === 1 ? 'club' : 'clubs'}${data.near ? ' near you' : ''}`}>
          <ClubList clubs={data.clubs} />
        </Section>
      )}
      {data && data.totalCount > data.clubs.length && (
        <p className={styles.muted}>These are the first {data.clubs.length}. Search to find the rest.</p>
      )}
    </>
  );
}
