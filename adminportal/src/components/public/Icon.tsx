import React from 'react';

/** Line icons, drawn on a 24 by 24 grid. */
const PATHS = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.2 16.2 20.5 20.5',
  near: 'M12 21s7-6.2 7-11.3A7 7 0 0 0 5 9.7C5 14.8 12 21 12 21M12 7.3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  ticket: 'M4 7h16v3.5a1.7 1.7 0 0 0 0 3.4V17H4v-3.1a1.7 1.7 0 0 0 0-3.4zM14 7.5v2M14 11.2v1.8M14 14.7v1.8',
  club: 'M4 20V9l8-5 8 5v11M9.5 20v-6h5v6M3 20h18',
  moon: 'M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7',
  person: 'M12 4.5a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4M4.8 20c.7-3.6 3.5-5.5 7.2-5.5s6.5 1.9 7.2 5.5',
  heart: 'M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20',
  check: 'M5 12.5 10 17.5 19.5 7',
  calendar: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8v4.4l2.8 1.8',
  share: 'M12 15V4M8 7.5 12 3.5l4 4M5 13v7h14v-7',
  music: 'M9 17.5V6l10-2v11.5M6.5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M16.5 13a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  shirt: 'M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3a3 3 0 0 1-6 0',
  car: 'M4 16v-4l2-5h12l2 5v4zM6 16v2.5M18 16v2.5M4.5 12h15M7.5 14h.01M16.5 14h.01',
  star: 'm12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z',
  crowd: 'M9 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6M3.5 19c.5-3 2.5-4.7 5.5-4.7s5 1.7 5.5 4.7M15.5 6.5a2.8 2.8 0 0 1 0 5.3M17 14.6c2 .6 3.2 2.1 3.5 4.4',
  phone: 'M6 4h3.5l1.5 4.5-2 1.5a11 11 0 0 0 5 5l1.5-2 4.5 1.5V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2',
  mail: 'M4 6h16v12H4zM4 7l8 6.5L20 7',
  right: 'M5 12h14M13 6l6 6-6 6',
  left: 'M19 12H5M11 6l-6 6 6 6',
} as const;

export type IconName = keyof typeof PATHS;

/** Decoration next to words. A button with only an icon needs its own aria-label. */
export const Icon = ({ name, size = 22, filled }: { name: IconName; size?: number; filled?: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={PATHS[name]} />
  </svg>
);
