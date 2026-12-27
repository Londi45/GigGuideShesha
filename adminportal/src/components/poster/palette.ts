export interface Palette {
  /** Behind the text, from top to bottom */
  ground: [string, string, string];
  /** The lines between the photos and the light beams */
  line: string;
  /** Small text that stands out. Readable on the ground. */
  accent: string;
}

const VIOLET: Palette = { ground: ['#4a1fd0', '#2a1080', '#120a3a'], line: '#ff4f9a', accent: '#ffb52e' };
const SUNSET: Palette = { ground: ['#b8185a', '#6e0f48', '#28072e'], line: '#ffb52e', accent: '#ffd76b' };
const OCEAN: Palette = { ground: ['#0c5fd0', '#0a3a9a', '#07164f'], line: '#3fe0d0', accent: '#8ff5e0' };
const FOREST: Palette = { ground: ['#0a7f78', '#075a5c', '#052a3a'], line: '#ffcf4a', accent: '#ffe08a' };
const FIRE: Palette = { ground: ['#b8292f', '#6e1230', '#2a0620'], line: '#ff9a3c', accent: '#ffc98a' };
const GOLD: Palette = { ground: ['#1f3a8a', '#14235e', '#0a1030'], line: '#ffc27a', accent: '#ffd9a0' };

/** By the backend's MusicGenre list */
const BY_GENRE: Record<number, Palette> = {
  1: SUNSET, 2: OCEAN, 3: FIRE, 4: VIOLET, 5: SUNSET, 6: FOREST, 7: OCEAN, 8: GOLD,
  9: GOLD, 10: FIRE, 11: VIOLET, 12: OCEAN, 13: FOREST, 14: VIOLET, 15: VIOLET,
};

export const paletteOf = (genre?: number) => (genre && BY_GENRE[genre]) || VIOLET;
