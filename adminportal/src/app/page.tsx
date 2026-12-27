"use client";

import React from 'react';
import Link from 'next/link';
import { Button, Skeleton } from 'antd';
import { useLayoutSelection, PageWithLayout } from '@shesha-io/reactjs';
import { LAYOUT_MODE, ACTIVE_HEADER, ACTIVE_FOOTER } from '@/app-constants/layout';
import { AdminOnly } from '@/components/backstage/access';
import { DemoData } from '@/components/home/DemoData';
import { LineUp } from '@/components/home/LineUp';
import { useHomeData } from '@/components/home/useHomeData';
import styles from '@/components/home/home.module.css';
import { URL_CLUBS_PAGE, URL_CLUB_DETAILS_PAGE, URL_EVENTS_PAGE } from '@/routes';

const HomeContent = () => {
  const { data, failed, reload } = useHomeData();

  if (failed)
    return (
      <div className={styles.page}>
        <div className={styles.message}>
          <p>The line-up could not be loaded. Check that the backend is running, then try again.</p>
          <Button type="primary" onClick={reload}>Try again</Button>
        </div>
      </div>
    );

  return (
    <div className={styles.page}>
      <section>
        <div className={styles.heading}>
          <h1>Coming up</h1>
          <Link href={URL_EVENTS_PAGE}>Manage events</Link>
        </div>

        {!data && <div className={styles.message}><Skeleton active /></div>}
        {data && data.events.items.length > 0 && <LineUp events={data.events.items} />}
        {data && data.events.items.length === 0 && (
          <div className={styles.message}>
            <p>No upcoming events. Add one from the events list and it will show here.</p>
            <Link href={URL_EVENTS_PAGE}>Go to events</Link>
          </div>
        )}
      </section>

      <aside className={styles.clubs}>
        <h2>Clubs</h2>
        {!data && <Skeleton active title={false} />}
        {data && (
          <ul>
            {data.clubs.items.map((club) => (
              <li key={club.id}>
                <Link href={`${URL_CLUB_DETAILS_PAGE}?id=${club.id}`}>{club.name}</Link>
              </li>
            ))}
          </ul>
        )}
        <Link href={URL_CLUBS_PAGE}>
          {data && data.clubs.totalCount > data.clubs.items.length
            ? `Manage all ${data.clubs.totalCount} clubs`
            : 'Manage clubs'}
        </Link>
        <DemoData onChanged={reload} />
      </aside>
    </div>
  );
};

const Home: PageWithLayout<{}> = () => {
  const { LayoutComponent } = useLayoutSelection(LAYOUT_MODE);

  return (
    <AdminOnly>
      <LayoutComponent
        noPadding
        headerFormId={ACTIVE_HEADER}
        footerFormId={ACTIVE_FOOTER}
      >
        <HomeContent />
      </LayoutComponent>
    </AdminOnly>
  );
};

export default Home;
