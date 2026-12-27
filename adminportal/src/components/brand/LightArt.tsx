import React, { useId } from 'react';

/** The mood of a night: the room from ceiling to floor, and its lamps. */
const MOODS = [
  { room: ['#4a24c9', '#170b52'], lamps: ['#8f7bff', '#ff6fc4', '#6fd8ff'] },
  { room: ['#d11f6d', '#430b4c'], lamps: ['#ffb347', '#ff7ac0', '#ffe08a'] },
  { room: ['#0c6fd6', '#0a1a5c'], lamps: ['#5fe3ff', '#8fb0ff', '#7dffd9'] },
  { room: ['#e2571c', '#5a0f3a'], lamps: ['#ffd76b', '#ff8a5c', '#ff9bd0'] },
  { room: ['#0a8f86', '#08265a'], lamps: ['#8dffcb', '#66d9ff', '#e4ff8a'] },
];

type Point = [number, number];
interface Beam {
  from: Point;
  to: Point;
  /** Half the width at the lamp and at the far end */
  near: number;
  far: number;
  colour: string;
  strength: number;
}

/* eslint-disable no-bitwise */
/** The same text always gives the same numbers, so a gig keeps its poster. */
const numbers = (seed: string) => {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  // mulberry32
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};
/* eslint-enable no-bitwise */

const moodOf = (seed: string) => MOODS[Math.floor(numbers(`${seed}mood`)() * MOODS.length)];

const beamsFor = (seed: string, width: number, height: number): Beam[] => {
  const next = numbers(seed);
  const between = (low: number, high: number) => low + next() * (high - low);
  const unit = Math.min(width, height);
  const colours = moodOf(seed).lamps;
  const layout = Math.floor(next() * 4);
  const fromLeft = next() < 0.5;
  const count = 4 + Math.floor(next() * 3);

  return Array.from({ length: count }, (_, i): Beam => {
    const part = count === 1 ? 0.5 : i / (count - 1);
    const colour = colours[i % 3];
    const strength = colour === colours[2] ? 0.62 : between(0.7, 0.95);
    const shared = { colour, strength, near: unit * 0.008 };

    if (layout === 0) {
      // One lamp, fanned out over the floor
      const lamp: Point = [width * (fromLeft ? 0.16 : 0.84), -unit * 0.05];
      return { ...shared, from: lamp, to: [width * (part * 1.5 - 0.25), height * 1.12], far: unit * between(0.07, 0.17) };
    }
    if (layout === 1) {
      // Lamps on both sides, crossing in the middle
      const left = i % 2 === 0;
      const depth = Math.floor(i / 2) * 0.13;
      return {
        ...shared,
        from: [left ? -unit * 0.05 : width + unit * 0.05, height * (0.02 + depth)],
        to: [left ? width * (1.05 - depth) : width * (depth - 0.05), height * 1.08],
        far: unit * between(0.1, 0.2),
      };
    }
    if (layout === 2) {
      // A row of lamps above the stage
      const x = width * (0.08 + part * 0.84);
      return { ...shared, from: [x, -unit * 0.05], to: [x + unit * between(-0.32, 0.32), height * 1.05], far: unit * between(0.08, 0.2) };
    }
    // Two lamps close together above the middle
    return {
      ...shared,
      from: [width * (i % 2 ? 0.44 : 0.56), -unit * 0.05],
      to: [width * (part * 1.9 - 0.45), height * between(1.1, 1.3)],
      far: unit * between(0.09, 0.19),
    };
  });
};

const outline = ({ from, to, near, far }: Beam) => {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const across: Point = [(from[1] - to[1]) / length, (to[0] - from[0]) / length];
  const corner = (point: Point, size: number) =>
    `${(point[0] + across[0] * size).toFixed(1)},${(point[1] + across[1] * size).toFixed(1)}`;
  return [corner(from, near), corner(to, far), corner(to, -far), corner(from, -near)].join(' ');
};

interface Guest { x: number; y: number; size: number; arms: boolean }

/** The people in front of the stage, seen from behind. Two rows, the nearer one larger. */
const crowdFor = (seed: string, width: number, height: number): Guest[] => {
  const next = numbers(`${seed}crowd`);
  const unit = Math.min(width, height);
  return [0, 1].flatMap((row) => {
    const size = unit * (0.034 + row * 0.016);
    const count = Math.ceil(width / (size * 2.7)) + 1;
    return Array.from({ length: count }, (_, i): Guest => ({
      x: (i + next() * 0.7) * size * 2.7,
      y: height - size * (2.6 - row * 1.1 + next() * 0.9),
      size,
      arms: next() < 0.24,
    }));
  });
};

/** Head, shoulders and, for some, both arms in the air. */
const figure = ({ x, y, size, arms }: Guest) => {
  const at = (dx: number, dy: number) => `${(x + dx * size).toFixed(1)} ${(y + dy * size).toFixed(1)}`;
  const head = `M${at(-0.62, 0)}a${(size * 0.62).toFixed(1)} ${(size * 0.74).toFixed(1)} 0 1 0 ${(size * 1.24).toFixed(1)} 0a${(size * 0.62).toFixed(1)} ${(size * 0.74).toFixed(1)} 0 1 0 ${(size * -1.24).toFixed(1)} 0`;
  const body = `M${at(-1.5, 6)}C${at(-1.6, 1.4)} ${at(-1, 0.9)} ${at(0, 0.8)}C${at(1, 0.9)} ${at(1.6, 1.4)} ${at(1.5, 6)}Z`;
  const raised = `M${at(-1.35, 1.8)}L${at(-1.62, -1.5)}L${at(-1.32, -1.55)}L${at(-0.75, 1.3)}ZM${at(1.35, 1.8)}L${at(1.42, -1.8)}L${at(1.12, -1.85)}L${at(0.75, 1.3)}Z`;
  return `${head}${body}${arms ? raised : ''}`;
};

interface LightArtProps {
  /** Any text, for example a gig's id. Decides the lamps, their colours and where they point. */
  seed: string;
  width?: number;
  height?: number;
  className?: string;
  /** Lets the lamps sway. For one large picture on a page. */
  moving?: boolean;
}

/** A poster made of stage light, for gigs and clubs without a photo. Decoration only. */
export const LightArt = ({ seed, width = 400, height = 500, className, moving }: LightArtProps) => {
  const id = useId();
  const { room } = moodOf(seed);
  // Too small to recognise anybody
  const crowd = height >= 300 ? crowdFor(seed, width, height) : [];

  return (
    <svg
      className={`gg-light ${moving ? 'gg-light-moving' : ''} ${className ?? ''}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-room`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={room[0]} />
          <stop offset="1" stopColor={room[1]} />
        </linearGradient>
        {beamsFor(seed, width, height).map((beam, i) => (
          <linearGradient
            key={i}
            id={`${id}-${i}`}
            gradientUnits="userSpaceOnUse"
            x1={beam.from[0]}
            y1={beam.from[1]}
            x2={beam.to[0]}
            y2={beam.to[1]}
          >
            <stop offset="0" stopColor="#ffffff" stopOpacity={beam.strength} />
            <stop offset="0.07" stopColor={beam.colour} stopOpacity={beam.strength} />
            <stop offset="0.55" stopColor={beam.colour} stopOpacity={beam.strength * 0.42} />
            <stop offset="1" stopColor={beam.colour} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <rect width={width} height={height} fill={`url(#${id}-room)`} />
      {beamsFor(seed, width, height).map((beam, i) => (
        <polygon
          key={i}
          points={outline(beam)}
          fill={`url(#${id}-${i})`}
          style={{ mixBlendMode: 'screen', transformOrigin: `${beam.from[0]}px ${beam.from[1]}px`, animationDelay: `${i * -2.3}s` }}
        />
      ))}
      {crowd.length > 0 && <path d={crowd.map(figure).join('')} fill="#0c0730" fillOpacity="0.86" />}
    </svg>
  );
};
