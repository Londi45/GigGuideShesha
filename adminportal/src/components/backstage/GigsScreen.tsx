import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { NEW_GIG, useMyClub } from '@/components/backstage/AccessContext';
import { GIG_PROPERTIES, Gig, ofClub, useBackstageApi, useLoaded } from '@/components/backstage/api';
import {
  clockPart, countdown, isOnNow, isOver, longDay,
} from '@/components/backstage/night';
import { GigArt, GigStrip } from '@/components/backstage/GigStrip';
import { STATUS } from '@/components/backstage/options';
import styles from '@/components/backstage/backstage.module.css';

const isPublished = (gig: Gig) => gig.status === STATUS.published && !isOver(gig);

const LISTS = [
  { label: 'Coming up', holds: isPublished, empty: 'Nothing published yet. Open a draft and publish it, and it hangs here.' },
  { label: 'Drafts', holds: (gig: Gig) => gig.status === STATUS.draft && !isOver(gig), empty: 'No drafts. A new gig starts here, and only you see it until you publish.' },
  { label: 'Past', holds: isOver, empty: 'Finished and cancelled gigs end up here.' },
];

/** The night that needs attention first: running now, or the next one. */
const Headline = ({ gig }: { gig: Gig }) => {
  const { gigUrl } = useMyClub();
  const live = isOnNow(gig);
  const inside = gig.liveMaleCount + gig.liveFemaleCount;

  return (
    <section className={styles.headline}>
      <GigArt gig={gig} wide />
      <div className={styles.headlineText}>
        <p className={live ? styles.live : undefined}>{live ? `On now, until ${clockPart(gig.endDateTime)}` : countdown(gig.startDateTime)}</p>
        <h1>{gig.name}</h1>
        {live ? (
          <div className={styles.house}>
            <strong>{inside}</strong>
            <span>of {gig.capacity} inside</span>
            <i style={{ transform: `scaleX(${Math.min(inside / gig.capacity, 1)})` }} />
          </div>
        ) : (
          <p>{longDay(gig.startDateTime)}, doors at {clockPart(gig.startDateTime)}</p>
        )}
        <div className={styles.actions}>
          {live && <Link href={`/door?eventId=${gig.id}`} className={styles.primary}>Check guests in</Link>}
          <Link href={gigUrl(gig.id)} className={live ? styles.quiet : styles.primary}>Work on this gig</Link>
        </div>
      </div>
    </section>
  );
};

/** The club's gigs. Opens after sign-in. */
export const GigsScreen = () => {
  const api = useBackstageApi();
  const { clubId, gigUrl } = useMyClub();
  const [chosen, setChosen] = useState<number>();

  const load = useCallback(async () => {
    type Part = { event: { id: string } };
    const ofClubGigs = { '==': [{ var: 'event.club.id' }, clubId] };
    const [gigs, artists, prices] = await Promise.all([
      api.getAll<Gig>('Event', GIG_PROPERTIES, ofClub(clubId), 'startDateTime asc'),
      api.getAll<Part>('Artist', 'id event { id }', ofClubGigs),
      api.getAll<Part>('EntryType', 'id event { id }', ofClubGigs),
    ]);
    const idsOf = (parts: Part[]) => new Set(parts.map((part) => part.event.id));
    return { gigs, withArtists: idsOf(artists), withPrices: idsOf(prices) };
  }, [api, clubId]);
  const { data, error, reload } = useLoaded(load);

  if (error)
    return (
      <main className={styles.waiting}>
        <h1>The gigs did not load</h1>
        <p>{error}</p>
        <button type="button" className={styles.primary} onClick={reload}>Try again</button>
      </main>
    );
  if (!data) return <main className={styles.main} aria-busy="true" />;

  const { gigs, withArtists, withPrices } = data;
  const headline = gigs.find(isOnNow) ?? gigs.find(isPublished);
  const lists = LISTS.map((list) => ({ ...list, gigs: gigs.filter(list.holds) }));
  // Start where there is something to see
  const selected = chosen ?? Math.max(lists.findIndex((list) => list.gigs.length > 0), 0);
  const shown = selected === 2 ? [...lists[2].gigs].reverse() : lists[selected].gigs;

  const missingFor = (gig: Gig) =>
    isOver(gig) ? [] : [!withArtists.has(gig.id) && 'artists', !withPrices.has(gig.id) && 'prices'].filter((x): x is string => Boolean(x));

  return (
    <main className={styles.main}>
      {headline && <Headline gig={headline} />}

      <div className={styles.listHead}>
        <div className={styles.switch} role="group" aria-label="Which gigs">
          {lists.map(({ label, gigs: { length } }, i) => (
            <button key={label} type="button" aria-pressed={i === selected} onClick={() => setChosen(i)}>
              {label} <span>{length}</span>
            </button>
          ))}
        </div>
        <Link href={gigUrl(NEW_GIG)} className={headline ? styles.quiet : styles.primary}>Plan a new gig</Link>
      </div>

      {shown.length > 0
        ? <ul className={styles.strips}>{shown.map((gig) => <GigStrip key={gig.id} gig={gig} href={gigUrl(gig.id)} missing={missingFor(gig)} />)}</ul>
        : <p className={styles.nothing}>{lists[selected].empty}</p>}
    </main>
  );
};
