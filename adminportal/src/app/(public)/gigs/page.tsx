"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Club, GenreCount, Gig, Page, useLoad, usePublicApi } from '@/components/public/api';
import { ClubCard } from '@/components/public/ClubList';
import { GENRES } from '@/components/public/genres';
import { GigList, Spotlight } from '@/components/public/GigList';
import { Icon } from '@/components/public/Icon';
import { DistanceSelect, LocationPromise, useNearMe } from '@/components/public/NearMe';
import { Loading, Notice } from '@/components/public/Notice';
import { Rail, Section } from '@/components/public/Rail';
import { LightArt } from '@/components/brand/LightArt';
import { period, WHEN, When } from '@/components/public/when';
import styles from '@/components/public/public.module.css';
import { URL_JOIN_PAGE } from '@/routes';

const PAGE_SIZE = 20;
/** One large gig and three next to it */
const IN_SPOTLIGHT = 4;

const NO_CLUBS: Page<Club> = { items: [], totalCount: 0 };
const NO_COUNTS: GenreCount[] = [];

export default function GigsPage() {
  const api = usePublicApi();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState<number>();
  const [when, setWhen] = useState<When>('any');
  const [size, setSize] = useState(PAGE_SIZE);
  const { position, radiusKm, setRadiusKm, locating, problem, locate, clear: showEverywhere } = useNearMe();
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(text.trim());
      setSize(PAGE_SIZE);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback(async () => {
    const filters = { search, genre, ...period(when) };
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

  // The page is about the gigs, so without clubs it only misses a section
  const loadClubs = useCallback(() => api.get<Page<Club>>('Public/GetClubs', { maxResultCount: 12 }).catch(() => NO_CLUBS), [api]);
  const clubs = useLoad(loadClubs).data?.items ?? [];

  const loadCounts = useCallback(() => api.get<GenreCount[]>('Public/GetGenres').catch(() => NO_COUNTS), [api]);
  const counts = useLoad(loadCounts).data ?? NO_COUNTS;

  const filtered = Boolean(search || genre || when !== 'any');
  const looking = filtered || Boolean(position);
  const clear = () => {
    setText('');
    setSearch('');
    setGenre(undefined);
    setWhen('any');
  };
  const pickGenre = (value: number) => {
    setGenre(genre === value ? undefined : value);
    setSize(PAGE_SIZE);
  };

  const noGigs = () => {
    if (position) {
      return (
        <Notice action="Show gigs everywhere" onAction={showEverywhere}>
          {`No gigs within ${radiusKm} km${filtered ? ' match your search' : ''}. Try a bigger distance.`}
        </Notice>
      );
    }
    if (filtered) return <Notice action="Clear the search" onAction={clear}>No gigs match your search.</Notice>;
    return <Notice>No gigs are planned right now. Clubs add new ones all the time, so check back soon.</Notice>;
  };

  const gigs = data?.items ?? [];
  const spotlight = looking ? [] : gigs.slice(0, IN_SPOTLIGHT);
  const others = gigs.slice(spotlight.length);
  const sounds = GENRES
    .map((sound) => ({ ...sound, gigs: counts.find((count) => count.genre === sound.value)?.gigs ?? 0 }))
    .filter((sound) => sound.gigs > 0);
  const found = data && `${data.totalCount} ${data.totalCount === 1 ? 'gig' : 'gigs'}${position ? ' near you' : ''}`;

  return (
    <>
      <div className={styles.hero} ref={top}>
        <LightArt seed="tonight-10" width={1440} height={560} className={styles.heroArt} moving />
        <h1>Where to tonight?</h1>
        <p>Clubs, artists and specials near you, with the door price before you leave home.</p>
      </div>

      <form className={styles.finder} role="search" onSubmit={(e) => e.preventDefault()}>
        <div className={styles.finderTop}>
          <label className={styles.bigSearch}>
            <Icon name="search" size={26} />
            <span className={styles.hidden}>Artist, gig, club or town</span>
            <input type="search" placeholder="Artist, gig, club or town" value={text} maxLength={100} onChange={(e) => setText(e.target.value)} />
          </label>
          {position ? (
            <button type="button" className={styles.secondary} onClick={showEverywhere}>Show gigs everywhere</button>
          ) : (
            <button type="button" className={styles.primary} onClick={() => locate(() => setSize(PAGE_SIZE))} disabled={locating}>
              <Icon name="near" />{locating ? 'Finding you' : 'Near me'}
            </button>
          )}
        </div>
        <div className={styles.finderRow}>
          <div className={styles.when} role="group" aria-label="When">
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
          </div>
          {position && (
            <DistanceSelect
              value={radiusKm}
              onChange={(km) => {
                setRadiusKm(km);
                setSize(PAGE_SIZE);
              }}
            />
          )}
        </div>
        <div className={styles.chips} role="group" aria-label="Music">
          {GENRES.map(({ value, name, from }) => (
            <button
              key={value}
              type="button"
              aria-pressed={genre === value}
              style={{ '--dot': from } as React.CSSProperties}
              onClick={() => pickGenre(value)}
            >
              {name}
            </button>
          ))}
        </div>
        {position && <LocationPromise />}
      </form>

      {problem && <Notice>{problem}</Notice>}
      {error && <Notice action="Try again" onAction={retry}>{error}</Notice>}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && noGigs()}

      {spotlight.length > 0 && <Spotlight gigs={spotlight} />}

      {!looking && sounds.length > 1 && (
        <Section title="Pick your sound">
          <ul className={styles.sounds}>
            {sounds.map(({ value, name, from, to, gigs: count }) => (
              <li key={value}>
                <button
                  type="button"
                  style={{ '--from': from, '--to': to } as React.CSSProperties}
                  onClick={() => {
                    pickGenre(value);
                    top.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  <strong>{name}</strong>
                  <span>{count === 1 ? '1 gig' : `${count} gigs`}</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {others.length > 0 && (
        <Section
          title={looking ? found ?? '' : 'More nights out'}
          more={filtered && <button type="button" className={styles.link} onClick={clear}>Clear the search</button>}
        >
          <GigList gigs={others} />
        </Section>
      )}
      {data && data.totalCount > gigs.length && (
        <button type="button" className={styles.more} onClick={() => setSize(size + PAGE_SIZE)}>Show more gigs</button>
      )}

      {!looking && clubs.length > 0 && (
        <Rail
          title="Clubs to know"
          about="Follow one, and its next gigs wait for you in My nights."
          more={<Link href="/clubs" className={styles.link}>All clubs</Link>}
        >
          {clubs.map((club) => <ClubCard key={club.id} club={club} />)}
        </Rail>
      )}

      {!looking && (
        <section className={styles.owners}>
          <LightArt seed="owners-0" width={1440} height={420} className={styles.heroArt} />
          <div>
            <h2>Run a club? Fill it.</h2>
            <p>Put up your gigs, artists and specials for free, and count your guests at the door.</p>
          </div>
          <Link href={URL_JOIN_PAGE} className={styles.light}>List your club</Link>
        </section>
      )}
    </>
  );
}
