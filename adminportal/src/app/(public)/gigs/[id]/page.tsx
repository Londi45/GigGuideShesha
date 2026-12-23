"use client";

import React, { useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { GigDetails, useLoad, usePublicApi } from '@/components/public/api';
import { directionsUrl, isOnNow, longDay, money, place, shortDay, time } from '@/components/public/format';
import { Loading, Notice } from '@/components/public/Notice';
import styles from '@/components/public/public.module.css';

export default function GigPage() {
  const { id } = useParams<{ id: string }>();
  const api = usePublicApi();
  const load = useCallback(() => api.get<GigDetails>('Public/GetGig', { id }), [api, id]);
  const { data: gig, error, retry } = useLoad(load);

  if (error)
    return (
      <>
        <Notice action="Try again" onAction={retry}>{error}</Notice>
        <Link href="/gigs">See all gigs</Link>
      </>
    );
  if (!gig) return <Loading />;

  const directions = directionsUrl(gig);
  const picture = api.picture(gig.imageUrl);
  const facts = [
    ['Music', gig.genre],
    ['Age', gig.ageRestriction],
    ['Dress code', gig.dressCode],
  ].filter(([, value]) => value);

  return (
    <article className={styles.details}>
      {picture && <img className={styles.picture} src={picture} alt="" />}
      <div>
        <h1>{gig.name}</h1>
        <p className={styles.lead}>
          {isOnNow(gig) && <strong className={styles.live}>On now. </strong>}
          {longDay(gig.startDateTime)}, {time(gig.startDateTime)} to {time(gig.endDateTime)}
        </p>
        <p className={styles.lead}>
          <Link href={`/clubs/${gig.clubId}`}>{gig.clubName}</Link>
          {place(gig) && `, ${place(gig)}`}
        </p>
        {gig.description && <p className={styles.description}>{gig.description}</p>}
        {facts.length > 0 && (
          <dl className={styles.facts}>
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        )}
      </div>

      <aside className={styles.panel}>
        <h2>Entry</h2>
        {gig.entryTypes.length === 0 && <p>Prices are not up yet. Ask the club.</p>}
        <ul className={styles.prices}>
          {gig.entryTypes.map((type) => (
            <li key={type.name}>
              <span>
                {type.name}
                {type.description && <span className={styles.muted}>{type.description}</span>}
              </span>
              <strong>{money(type.price)}</strong>
            </li>
          ))}
        </ul>
        {gig.discounts.length > 0 && (
          <>
            <h2>Specials</h2>
            <ul className={styles.prices}>
              {gig.discounts.map((discount) => (
                <li key={discount.name}>
                  <span>
                    {discount.description || discount.name}
                    {discount.validUntil && (
                      <span className={styles.muted}>Until {shortDay(discount.validUntil)}, {time(discount.validUntil)}</span>
                    )}
                  </span>
                  <strong>{discount.isPercentage ? `${discount.value}% off` : `${money(discount.value)} off`}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
        {gig.address && <><h2>Where</h2><p>{gig.address}</p></>}
        {directions && (
          <a className={styles.primary} href={directions} target="_blank" rel="noreferrer">Get directions</a>
        )}
      </aside>
    </article>
  );
}
