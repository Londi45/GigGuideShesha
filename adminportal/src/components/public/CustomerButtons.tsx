import React, { useState } from 'react';
import { ClubDetails, GigDetails } from './api';
import { useCustomer } from './customer';
import { Icon } from './Icon';
import styles from './public.module.css';

export const FollowButton = ({ club }: { club: Pick<ClubDetails, 'id' | 'name'> }) => {
  const { has, toggle } = useCustomer();
  const following = has('club', club.id);

  return (
    <button
      type="button"
      className={`${styles.secondary} ${following ? styles.chosen : ''}`}
      aria-pressed={following}
      aria-label={following ? `Stop following ${club.name}` : `Follow ${club.name}`}
      onClick={() => toggle('club', club.id)}
    >
      <Icon name="heart" filled={following} />{following ? 'Following' : 'Follow'}
    </button>
  );
};

/** The same on a card, as a heart. */
export const FollowHeart = ({ club }: { club: Pick<ClubDetails, 'id' | 'name'> }) => {
  const { has, toggle } = useCustomer();
  const following = has('club', club.id);

  return (
    <button
      type="button"
      className={styles.heart}
      aria-pressed={following}
      aria-label={following ? `Stop following ${club.name}` : `Follow ${club.name}`}
      onClick={() => toggle('club', club.id)}
    >
      <Icon name="heart" filled={following} />
    </button>
  );
};

export const GoingButton = ({ gig }: { gig: Pick<GigDetails, 'id'> }) => {
  const { has, toggle } = useCustomer();
  const going = has('gig', gig.id);

  return (
    <button type="button" className={going ? `${styles.secondary} ${styles.chosen}` : styles.primary} aria-pressed={going} onClick={() => toggle('gig', gig.id)}>
      <Icon name={going ? 'check' : 'ticket'} />{going ? 'You are going' : 'I am going'}
    </button>
  );
};

/** Opens the phone's own share menu. Elsewhere it copies the link. */
export const ShareButton = ({ name }: { name: string }) => {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const link = window.location.href;
    if (navigator.share) {
      // Closing the menu without sharing also ends up here
      await navigator.share({ title: name, url: link }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(link);
    setCopied(true);
  };

  return <button type="button" className={styles.secondary} onClick={() => void share()}><Icon name="share" />{copied ? 'Link copied' : 'Share'}</button>;
};

const calendarText = (text: string) => text.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
const calendarTime = (value: string) => value.slice(0, 19).replace(/[-:]/g, '');

export const CalendarButton = ({ gig }: { gig: GigDetails }) => {
  const save = () => {
    const file = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Gig Guide//Gigs//EN',
      'BEGIN:VEVENT',
      `UID:${gig.id}@gigguide`,
      `DTSTAMP:${calendarTime(new Date().toISOString())}Z`,
      `DTSTART:${calendarTime(gig.startDateTime)}`,
      `DTEND:${calendarTime(gig.endDateTime)}`,
      `SUMMARY:${calendarText(gig.name)}`,
      `LOCATION:${calendarText([gig.clubName, gig.address].filter(Boolean).join(', '))}`,
      `URL:${window.location.href}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${gig.name.replace(/[^\p{L}\p{N} -]/gu, '').trim() || 'gig'}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return <button type="button" className={styles.secondary} onClick={save}><Icon name="calendar" />Add to calendar</button>;
};
