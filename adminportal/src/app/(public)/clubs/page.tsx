"use client";

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Club, Page, usePublicApi, useLoad } from '@/components/public/api';
import { place, shortDay, time } from '@/components/public/format';
import { Loading, Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';

const DISTANCES = [5, 10, 25, 50, 100];

interface Position {
  latitude: number;
  longitude: number;
}

const locationProblem = (error: GeolocationPositionError) =>
  error.code === error.PERMISSION_DENIED
    ? 'Your browser is not sharing your location. Allow it in the browser settings, or search by town.'
    : 'We could not work out where you are. Try again, or search by town.';

const ClubList = ({ clubs }: { clubs: Club[] }) => {
  const api = usePublicApi();

  return (
    <ul className={styles.clubs}>
      {clubs.map((club) => (
        <li key={club.id}>
          <Link href={`/clubs/${club.id}`} className={styles.club}>
            {club.logoUrl
              ? <img className={styles.logo} src={api.picture(club.logoUrl)} alt="" />
              : <span className={styles.logo} aria-hidden="true">{club.name.charAt(0)}</span>}
            <span>
              <span className={styles.ticketName}>{club.name}</span>
              <span className={styles.muted}>{place(club)}</span>
            </span>
            {club.distanceKm != null && <strong className={styles.distance}>{club.distanceKm} km</strong>}
          </Link>
          {club.nextGigs && club.nextGigs.length > 0 && (
            <ul className={styles.nextGigs}>
              {club.nextGigs.map((gig) => (
                <li key={gig.id}>
                  <Link href={`/gigs/${gig.id}`}>{gig.name}</Link>
                  <span className={styles.muted}>{shortDay(gig.startDateTime)}, {time(gig.startDateTime)}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
};

export default function ClubsPage() {
  const api = usePublicApi();
  const [position, setPosition] = useState<Position>();
  const [radiusKm, setRadiusKm] = useState(25);
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const locate = () => {
    setProblem(undefined);
    if (!navigator.geolocation) {
      setProblem('This browser cannot share a location. Search by town instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setText('');
        setSearch('');
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
      },
      (error) => {
        setLocating(false);
        setProblem(locationProblem(error));
      },
      { timeout: 15000, maximumAge: 5 * 60 * 1000 }
    );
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
        <button type="button" className={styles.primary} onClick={locate} disabled={locating}>
          {locating ? 'Finding you' : 'Find clubs near me'}
        </button>
        {position && (
          <label>
            <span>Within</span>
            <select value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))}>
              {DISTANCES.map((km) => <option key={km} value={km}>{km} km</option>)}
            </select>
          </label>
        )}
        <label className={styles.searchField}>
          <span>Or search by club, suburb or town</span>
          <input
            type="search"
            value={text}
            maxLength={100}
            onChange={(e) => {
              setText(e.target.value);
              setPosition(undefined);
            }}
          />
        </label>
      </div>
      <p className={styles.muted}>We use your location only for this search. We do not save it.</p>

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
