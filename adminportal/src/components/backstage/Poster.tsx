import React from 'react';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import styles from './backstage.module.css';

interface PosterProps {
  seed: string;
  name: string;
  picture?: string;
  when: string;
  price?: string;
}

/** Short names are set large, and the longest word must still fit on one line. */
const nameSize = (name: string) => {
  const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length), 1);
  const byLength = name.length <= 12 ? 17 : name.length <= 24 ? 13 : 10;
  return `${Math.min(byLength, 128 / longestWord).toFixed(1)}cqw`;
};

/** The gig as customers see it. It changes while the club types. */
export const Poster = ({ seed, name, picture, when, price }: PosterProps) => (
  <div className={styles.poster}>
    <Picture src={picture} fallback={<LightArt seed={seed} moving />} />
    <div className={styles.posterText}>
      <p className={styles.posterName} style={{ fontSize: nameSize(name) }}>{name || 'Your next night'}</p>
      <p>{when}</p>
      {price && <p>{price}</p>}
    </div>
  </div>
);
