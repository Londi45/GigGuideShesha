/** story for WhatsApp status and Instagram stories, square for posts, picture for the gig in the app (no text). */
export type Format = 'story' | 'square' | 'picture';
export type Point = [x: number, y: number];

export const SIZE: Record<Format, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
  picture: { width: 1200, height: 960 },
};

/** Where the photos end when there is one row, and the height of each row when there are two */
const HEIGHTS: Record<Format, { one: number; two: [number, number] }> = {
  story: { one: 960, two: [670, 410] },
  square: { one: 590, two: [440, 232] },
  picture: { one: 960, two: [580, 380] },
};

/** More artists than this are named without a photo. */
export const MOST_PHOTOS = 5;

/** The place of one artist: the box around it, and its real shape with slanted sides. */
export interface Panel { x: number; y: number; width: number; height: number; shape: Point[] }

/** How many stand in the top row. Headliners do, and never more than three share the row below. */
export const topCount = (artists: number, headliners: number) => {
  const shown = Math.min(artists, MOST_PHOTOS);
  if (shown <= 2) return shown;
  return headliners >= 2 || shown > 4 ? 2 : 1;
};

/** One row of artists next to each other. The line between two of them leans to the left. */
const row = (count: number, width: number, top: number, bottom: number, lean: number, bottomAt: (x: number) => number): Panel[] =>
  Array.from({ length: count }, (_, i) => {
    const edge = (at: number, side: 'top' | 'bottom') => {
      if (at === 0) return 0;
      if (at === count) return width;
      return (width * at) / count + (side === 'top' ? lean : -lean);
    };
    const left = edge(i, 'bottom');
    const right = edge(i + 1, 'top');
    return {
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
      shape: [
        [edge(i, 'top'), top],
        [right, top],
        [edge(i + 1, 'bottom'), bottomAt(edge(i + 1, 'bottom'))],
        [left, bottomAt(left)],
      ],
    };
  });

export const photoWall = (format: Format, artists: number, headliners: number) => {
  const { width } = SIZE[format];
  const shown = Math.max(1, Math.min(artists, MOST_PHOTOS));
  const top = Math.max(1, topCount(artists, headliners));
  const { one, two } = HEIGHTS[format];
  const lean = one * 0.062;

  if (shown === top) {
    // The photos end in a point under the line between two artists, or in a slope under one
    const cut = format === 'picture' ? 0 : one * 0.074;
    const tip = top === 1 ? width : width / 2 - lean;
    const bottomAt = (x: number) => one - (cut * Math.abs(x - tip)) / Math.max(tip, width - tip);
    return { panels: row(top, width, 0, one, lean, bottomAt), height: one };
  }

  const height = two[0] + two[1];
  return {
    panels: [
      ...row(top, width, 0, two[0], two[0] * 0.084, () => two[0]),
      ...row(shown - top, width, two[0], height, two[1] * 0.075, () => height),
    ],
    height,
  };
};

export const isInside = ([x, y]: Point, { shape }: Panel) =>
  shape.every(([x1, y1], i) => {
    const [x2, y2] = shape[(i + 1) % shape.length];
    return (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) >= 0;
  });
