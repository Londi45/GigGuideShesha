"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useHttpClient, withAuth } from '@shesha-io/reactjs';
import { useAccess } from '@/components/backstage/access';
import { URL_BACKSTAGE_DOOR_PAGE, URL_BACKSTAGE_GIG_PAGE, URL_EVENTS_PAGE, URL_EVENT_DETAILS_PAGE } from '@/routes';
import styles from '@/components/door/door.module.css';

const SERVICE = '/api/services/GigGuide/Door';
const REFRESH_MS = 10000;
const PUBLISHED = 2;

interface DoorCount {
  eventName: string;
  status: number;
  maleCount: number;
  femaleCount: number;
  totalCount: number;
  capacity?: number;
}

type Action = 'CheckIn' | 'CheckOut';

// Values of Shesha's Gender list
const GUESTS = [
  { gender: 1, label: 'Men', one: 'man', count: 'maleCount' },
  { gender: 2, label: 'Women', one: 'woman', count: 'femaleCount' },
] as const;

const messageOf = (error: any) => error?.response?.data?.error?.message;

/** For the phone at the door. Several phones can count the same event; each one catches up every few seconds. */
const DoorPage = () => {
  const http = useHttpClient();
  const isAdmin = useAccess().access?.isAdmin;
  const eventId = useSearchParams().get('eventId');
  const [count, setCount] = useState<DoorCount>();
  const [problem, setProblem] = useState<string>();
  // Answers can arrive out of order when somebody taps fast; only the newest one counts.
  const lastSent = useRef(0);
  const lastShown = useRef(0);

  const send = useCallback(
    async (request: () => Promise<{ data: { result: DoorCount } }>, failure: string) => {
      const number = ++lastSent.current;
      try {
        const { data } = await request();
        if (number < lastShown.current) return;
        lastShown.current = number;
        setCount(data.result);
        setProblem(undefined);
      } catch (error) {
        setProblem(messageOf(error) ?? failure);
      }
    },
    []
  );

  const refresh = useCallback(
    () => send(() => http.get(`${SERVICE}/GetCount?eventId=${eventId}`), 'The count could not be loaded. Check your connection.'),
    [http, eventId, send]
  );

  useEffect(() => {
    if (!eventId) return undefined;
    void refresh();
    const timer = setInterval(() => void refresh(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [eventId, refresh]);

  const record = (action: Action, gender: number) =>
    send(() => http.post(`${SERVICE}/${action}`, { eventId, gender }), 'That guest was not counted. Check your connection and tap again.');

  if (!eventId)
    return (
      <main className={styles.page}>
        <p>Open the door count from an event.</p>
        <Link href={isAdmin ? URL_EVENTS_PAGE : URL_BACKSTAGE_DOOR_PAGE}>Go to events</Link>
      </main>
    );

  const open = count?.status === PUBLISHED;
  const full = count?.capacity != null && count.totalCount >= count.capacity;

  return (
    <main className={`${styles.page} ${full ? styles.full : ''}`}>
      <header className={styles.header}>
        <Link href={isAdmin ? `${URL_EVENT_DETAILS_PAGE}?id=${eventId}` : `${URL_BACKSTAGE_GIG_PAGE}/${eventId}`}>Back to event</Link>
        <h1>{count?.eventName ?? 'Door'}</h1>
      </header>

      <p className={styles.total} aria-live="polite">
        <strong>{count?.totalCount ?? 0}</strong>
        <span>{count?.capacity ? `inside, of ${count.capacity}` : 'inside'}</span>
      </p>
      {full && <p className={styles.fullNote}>The event is full.</p>}
      {count && !open && <p className={styles.note}>The door opens once the event is published.</p>}
      {problem && <p className={styles.note} role="alert">{problem}</p>}

      <div className={styles.guests}>
        {GUESTS.map(({ gender, label, one, count: key }) => (
          <section key={gender}>
            <h2>{label}</h2>
            <p className={styles.count}>{count?.[key] ?? 0}</p>
            <button type="button" className={styles.in} disabled={!open} onClick={() => record('CheckIn', gender)} aria-label={`Check in a ${one}`}>
              In
            </button>
            <button type="button" className={styles.out} disabled={!open || !count?.[key]} onClick={() => record('CheckOut', gender)} aria-label={`Check out a ${one}`}>
              Out
            </button>
          </section>
        ))}
      </div>
    </main>
  );
};

// Sends anybody who is not signed in to the login page and back again
export default withAuth(DoorPage);
