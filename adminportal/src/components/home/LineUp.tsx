import React from 'react';
import Link from 'next/link';
import { LightArt } from '@/components/brand/LightArt';
import { URL_EVENT_DETAILS_PAGE } from '@/routes';
import { UpcomingEvent } from './useHomeData';
import styles from './home.module.css';

// Values of the EventStatus list in the backend (RefListEventStatus)
const STATUS: Record<number, { label: string; className?: string }> = {
  1: { label: 'Draft', className: styles.draft },
  2: { label: 'Published' },
  3: { label: 'Cancelled', className: styles.cancelled },
  4: { label: 'Completed' },
};
const PUBLISHED = 2;

const format = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-ZA', options).format(new Date(value));

const time = (value: string) => format(value, { hour: '2-digit', minute: '2-digit', hour12: false });

const day = (value: string) => format(value, { weekday: 'short', day: 'numeric', month: 'short' });

const when = ({ startDateTime: start, endDateTime: end }: UpcomingEvent) =>
  day(start) === day(end) ? `${time(start)} to ${time(end)}` : `${time(start)} to ${day(end)}, ${time(end)}`;

export const LineUp = ({ events }: { events: UpcomingEvent[] }) => (
  <ul className={styles.lineUp}>
    {events.map((event) => {
      const onNow = event.status === PUBLISHED && new Date(event.startDateTime) <= new Date();
      const status = onNow ? { label: 'On now', className: styles.live } : STATUS[event.status];

      return (
        <li key={event.id}>
          <Link
            href={`${URL_EVENT_DETAILS_PAGE}?id=${event.id}`}
            className={`${styles.event} ${onNow ? styles.onNow : ''}`}
          >
            <div className={styles.date}>
              <span className={styles.day}>{format(event.startDateTime, { day: 'numeric' })}</span>
              <span>{format(event.startDateTime, { weekday: 'short' })} {format(event.startDateTime, { month: 'short' })}</span>
            </div>
            <LightArt seed={event.id} width={80} height={100} className={styles.art} />
            <div className={styles.details}>
              <h3 className={styles.name}>{event.name}</h3>
              <p className={styles.where}>
                {event.club?.name ? `${event.club.name}, ` : ''}{when(event)}
              </p>
            </div>
            <div className={styles.facts}>
              {status && <span className={`${styles.status} ${status.className ?? ''}`}>{status.label}</span>}
              {event.capacity != null && `Holds ${event.capacity.toLocaleString('en-ZA')}`}
            </div>
          </Link>
        </li>
      );
    })}
  </ul>
);
