"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { Gig, Page, useLoad, usePublicApi } from '@/components/public/api';
import { GigList, NextGig } from '@/components/public/GigList';
import { DistanceSelect, LocationPromise, useNearMe } from '@/components/public/NearMe';
import { Loading, Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';

const PAGE_SIZE = 20;

// Values of the MusicGenre list in the backend (RefListMusicGenre)
const GENRES = [
  'Amapiano', 'House', 'Gqom', 'Hip hop', 'R&B', 'Afrobeats', 'Kwaito', 'Jazz', 'Gospel',
  'Rock', 'Pop', 'Electronic', 'Reggae', 'Mixed', 'Other',
];

type When = 'any' | 'today' | 'weekend' | 'week';

const WHEN: { value: When; label: string }[] = [
  { value: 'any', label: 'Any day' },
  { value: 'today', label: 'Today' },
  { value: 'weekend', label: 'This weekend' },
  { value: 'week', label: 'Next 7 days' },
];

/** Local time without a zone, which is how the backend stores it. */
const localTime = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);

const daysFromToday = (days: number, hour = 0) => {
  const date = new Date();
  date.setHours(hour, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return localTime(date);
};

const period = (when: When): { from?: string; to?: string } => {
  // Nights run late, so a day ends at 05:00 the next morning.
  if (when === 'today') return { to: daysFromToday(1, 5) };
  if (when === 'week') return { to: daysFromToday(7) };
  if (when === 'weekend') {
    const today = new Date().getDay();
    const untilMonday = (8 - today) % 7 || 7;
    // Friday 17:00 to Monday 05:00. On a Friday, Saturday or Sunday this is the current weekend.
    return { from: daysFromToday(untilMonday - 3, 17), to: daysFromToday(untilMonday, 5) };
  }
  return {};
};

export default function GigsPage() {
  const api = usePublicApi();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [when, setWhen] = useState<When>('any');
  const [size, setSize] = useState(PAGE_SIZE);
  const { position, radiusKm, setRadiusKm, locating, problem, locate, clear: showEverywhere } = useNearMe();

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text.trim());
      setSize(PAGE_SIZE);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback(async () => {
    const filters = { search, genre: Number(genre) || undefined, ...period(when) };
    const getPage = (skipCount: number) => {
      const page = { ...filters, skipCount, maxResultCount: PAGE_SIZE };
      return position
        ? api.post<Page<Gig>>('Public/FindGigsNear', { ...page, ...position, radiusKm })
        : api.get<Page<Gig>>('Public/GetGigs', page);
    };
    // The backend gives at most 50 at a time.
    const pages: Page<Gig>[] = [];
    for (let skip = 0; skip < size; skip += PAGE_SIZE)
      pages.push(await getPage(skip));
    return { totalCount: pages[0].totalCount, items: pages.flatMap((page) => page.items) };
  }, [api, search, genre, when, size, position, radiusKm]);
  const { data, error, retry } = useLoad(load);

  const filtered = Boolean(search || genre || when !== 'any');
  const clear = () => {
    setText('');
    setSearch('');
    setGenre('');
    setWhen('any');
  };

  // Opens the page with the first gig, unless the customer is looking for something.
  const nextGig = !filtered && !position ? data?.items[0] : undefined;

  const noGigs = () => {
    if (position) {
      return (
        <Notice action="Show gigs everywhere" onAction={showEverywhere}>
          {`No gigs within ${radiusKm} km${filtered ? ' match your search' : ''}. Try a bigger distance.`}
        </Notice>
      );
    }
    if (filtered) return <Notice action="Clear the filters" onAction={clear}>No gigs match your search.</Notice>;
    return <Notice>No gigs are planned right now. Clubs add new ones all the time, so check back soon.</Notice>;
  };

  return (
    <>
      <h1 className={styles.hidden}>Gigs</h1>
      {nextGig && <NextGig gig={nextGig} />}

      <form className={styles.filters} role="search" onSubmit={(e) => e.preventDefault()}>
        <label className={styles.searchField}>
          <span>Artist, gig, club or town</span>
          <input type="search" value={text} maxLength={100} onChange={(e) => setText(e.target.value)} />
        </label>
        <label>
          <span>Music</span>
          <select
            value={genre}
            onChange={(e) => {
              setGenre(e.target.value);
              setSize(PAGE_SIZE);
            }}
          >
            <option value="">All music</option>
            {GENRES.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
          </select>
        </label>
        <fieldset className={styles.when}>
          <legend>When</legend>
          {WHEN.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={when === value}
              onClick={() => {
                setWhen(value);
                setSize(PAGE_SIZE);
              }}
            >
              {label}
            </button>
          ))}
        </fieldset>
        {position ? (
          <>
            <DistanceSelect
              value={radiusKm}
              onChange={(km) => {
                setRadiusKm(km);
                setSize(PAGE_SIZE);
              }}
            />
            <button type="button" className={styles.secondary} onClick={showEverywhere}>Show gigs everywhere</button>
          </>
        ) : (
          <button
            type="button"
            className={styles.primary}
            onClick={() => locate(() => setSize(PAGE_SIZE))}
            disabled={locating}
          >
            {locating ? 'Finding you' : 'Find gigs near me'}
          </button>
        )}
      </form>
      {position && <LocationPromise />}
      {problem && <Notice>{problem}</Notice>}

      {error && <Notice action="Try again" onAction={retry}>{error}</Notice>}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && noGigs()}
      {data && data.items.length > 0 && <GigList gigs={nextGig ? data.items.slice(1) : data.items} />}
      {data && data.totalCount > data.items.length && (
        <button type="button" className={styles.more} onClick={() => setSize(size + PAGE_SIZE)}>
          Show more gigs
        </button>
      )}
    </>
  );
}
