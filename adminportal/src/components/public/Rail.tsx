import React, { PropsWithChildren, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import styles from './public.module.css';

interface SectionProps {
  title: string;
  about?: string;
  /** What stands on the right of the title */
  more?: ReactNode;
}

export const Section = ({ title, about, more, children }: PropsWithChildren<SectionProps>) => (
  <section className={styles.section}>
    <div className={styles.sectionHead}>
      <div>
        <h2>{title}</h2>
        {about && <p>{about}</p>}
      </div>
      {more}
    </div>
    {children}
  </section>
);

/** Cards next to each other. Swipe on a phone, arrows with a mouse. */
export const Rail = ({ title, about, more, children }: PropsWithChildren<SectionProps>) => {
  const list = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  const look = useCallback(() => {
    const { scrollLeft = 0, clientWidth = 0, scrollWidth = 0 } = list.current ?? {};
    setEnds({ start: scrollLeft < 8, end: scrollLeft + clientWidth > scrollWidth - 8 });
  }, []);

  useEffect(() => {
    look();
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, [look, children]);

  const move = (direction: 1 | -1) =>
    list.current?.scrollBy({ left: direction * list.current.clientWidth * 0.85, behavior: 'smooth' });

  const arrows = !(ends.start && ends.end) && (
    <span className={styles.arrows}>
      <button type="button" aria-label="Back" disabled={ends.start} onClick={() => move(-1)}><Icon name="left" /></button>
      <button type="button" aria-label="More" disabled={ends.end} onClick={() => move(1)}><Icon name="right" /></button>
    </span>
  );

  return (
    <Section title={title} about={about} more={<div className={styles.sectionMore}>{more}{arrows}</div>}>
      <ul className={styles.rail} ref={list} onScroll={look}>{children}</ul>
    </Section>
  );
};
