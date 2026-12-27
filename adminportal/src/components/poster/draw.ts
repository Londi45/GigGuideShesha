import { BACKDROPS, EAR_CUP, EAR_CUPS, HEAD, HEADBAND, SHOULDERS } from '@/components/brand/artistShape';
import { PLAIN, WIDE } from './fonts';
import { Framing, place } from './framing';
import { Format, MOST_PHOTOS, Panel, photoWall, SIZE, topCount } from './layout';
import { Palette, paletteOf } from './palette';

export type Photo = ImageBitmap;

export interface PosterArtist { id: string; name: string; isHeadliner: boolean; photo?: Photo; framing: Framing }

export interface Fact { title: string; lines: string[] }

export interface PosterContent {
  name: string;
  genre?: number;
  /** In the order they are shown: headliners first */
  artists: PosterArtist[];
  /** When, where, what it costs and who can come in */
  facts: Fact[];
  /** Used when there are no artists yet */
  picture?: Photo;
}

type Ctx = CanvasRenderingContext2D;

const LOGO: [path: string, colour: string][] = [
  // The ring and the pointer of Gig Guide's mark, in a box of 32
  ['M24.4 7.9A11.7 11.7 0 1 0 27.7 16', '#6c5cff'],
  ['M13 15.2 30.3 11.6v8.8L13 16.8z', '#4fa3ff'],
];

const outline = (ctx: Ctx, { shape }: Panel) => {
  ctx.beginPath();
  shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

const drawBackdrop = (ctx: Ctx, panel: Panel, [ground, ray]: [string, string]) => {
  ctx.fillStyle = ground;
  ctx.fillRect(panel.x, panel.y, panel.width, panel.height);
  ctx.fillStyle = ray;
  const middle = [panel.x + panel.width / 2, panel.y + panel.height * 0.52];
  const far = panel.width + panel.height;
  const step = Math.PI / 16;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(middle[0], middle[1]);
    for (const angle of [i * 2 * step, (i * 2 + 1) * step])
      ctx.lineTo(middle[0] + far * Math.cos(angle), middle[1] + far * Math.sin(angle));
    ctx.fill();
  }
};

const drawStandIn = (ctx: Ctx, panel: Panel, index: number, palette: Palette) => {
  const scale = Math.min(panel.width / 440, panel.height / 400);
  const height = 510 * scale;
  ctx.save();
  // Standing on the bottom edge. In a low place the head matters more than the shoulders.
  const top = height > panel.height ? panel.y - 66 * scale : panel.y + panel.height - height;
  ctx.translate(panel.x + panel.width / 2 - 250 * scale, top);
  ctx.scale(scale, scale);
  ctx.fillStyle = palette.ground[2];
  ctx.fill(new Path2D(SHOULDERS));
  ctx.fillRect(60, 515, 380, 500);
  ctx.fill(new Path2D(HEAD));
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = index % 2 ? '#ffffff' : palette.ground[0];
  ctx.lineWidth = 20;
  ctx.stroke(new Path2D(HEADBAND));
  ctx.beginPath();
  EAR_CUPS.forEach(([x, y]) => ctx.roundRect(x, y, EAR_CUP.width, EAR_CUP.height, EAR_CUP.radius));
  ctx.fill();
  ctx.restore();
};

const drawPanel = (ctx: Ctx, panel: Panel, index: number, palette: Palette, artist?: PosterArtist, picture?: Photo) => {
  ctx.save();
  outline(ctx, panel);
  ctx.clip();
  drawBackdrop(ctx, panel, BACKDROPS[index % BACKDROPS.length]);
  const photo = artist ? artist.photo : picture;
  if (photo) {
    const { left, top, width, height } = place(photo, panel, artist?.framing ?? { x: 0.5, y: 0.5, zoom: 1 });
    ctx.drawImage(photo, left, top, width, height);
  } else {
    drawStandIn(ctx, panel, index, palette);
  }
  ctx.restore();
};

const setFont = (ctx: Ctx, family: string, weight: number, size: number, spacing = 0) => {
  ctx.font = `${weight} ${size}px "${family}", Archivo, Arial, sans-serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${(spacing * size).toFixed(2)}px`;
};

/** Breaks between words. A word that is wider than the line stays whole, so the caller can choose a smaller size. */
const wrap = (ctx: Ctx, words: string[], width: number) => {
  const lines: string[] = [];
  for (const word of words) {
    const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ctx.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
};

interface Block { text: string; width: number; height: number; largest: number; smallest: number; leading: number }

/** The largest size at which the text fits. At the smallest size, lines that do not fit are left out. */
const fit = (ctx: Ctx, font: (size: number) => void, { text, width, height, largest, smallest, leading }: Block) => {
  const words = text.split(/\s+/).filter(Boolean);
  for (let size = largest; ; size -= 2) {
    font(size);
    const lines = wrap(ctx, words, width);
    const fits = lines.length * size * leading <= height && lines.every((line) => ctx.measureText(line).width <= width);
    if (fits || size <= smallest) return { size, lines: lines.slice(0, Math.max(1, Math.floor(height / (size * leading)))) };
  }
};

const shorten = (ctx: Ctx, text: string, width: number) => {
  if (ctx.measureText(text).width <= width) return text;
  let length = text.length;
  while (length > 1 && ctx.measureText(`${text.slice(0, length)}…`).width > width) length--;
  return `${text.slice(0, length).trimEnd()}…`;
};

const drawGround = (ctx: Ctx, width: number, height: number, from: number, { ground, line }: Palette) => {
  const fill = ctx.createLinearGradient(0, from * 0.6, 0, height);
  ground.forEach((colour, i) => fill.addColorStop(i / 2, colour));
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, width, height);

  const light = ctx.createLinearGradient(0, from, 0, height);
  light.addColorStop(0, `${line}55`);
  light.addColorStop(1, `${line}00`);
  ctx.fillStyle = light;
  for (const x of [-260, 60, 380, width - 190, width + 140]) {
    ctx.beginPath();
    ctx.moveTo(width / 2, from - 60);
    ctx.lineTo(x, height);
    ctx.lineTo(x + 130, height);
    ctx.fill();
  }
};

/** Drawn over the photos, so their edges are always clean. */
const drawEdges = (ctx: Ctx, panels: Panel[], width: number, height: number, colour: string, thickness: number) => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.strokeStyle = colour;
  ctx.lineWidth = thickness;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const { shape: [, topRight, bottomRight, bottomLeft] } of panels) {
    if (topRight[0] < width) {
      ctx.moveTo(topRight[0], topRight[1]);
      ctx.lineTo(bottomRight[0], bottomRight[1]);
    }
    if (bottomLeft[1] < height || bottomRight[1] < height) {
      ctx.moveTo(bottomRight[0], bottomRight[1]);
      ctx.lineTo(bottomLeft[0], bottomLeft[1]);
    }
  }
  ctx.stroke();
  ctx.restore();
};

/** Returns how wide it is. */
const drawBrand = (ctx: Ctx, right: number, middle: number, size: number) => {
  setFont(ctx, WIDE, 700, size);
  const text = 'Gig Guide';
  const mark = size * 1.15;
  const width = ctx.measureText(text).width + mark + size * 1.9;
  const height = size * 2;
  const left = right - width;
  ctx.fillStyle = 'rgba(10, 6, 40, 0.72)';
  ctx.beginPath();
  ctx.roundRect(left, middle - height / 2, width, height, height / 2);
  ctx.fill();
  ctx.save();
  ctx.translate(left + size * 0.7, middle - mark / 2);
  ctx.scale(mark / 32, mark / 32);
  const [[ring, ringColour], [pointer, pointerColour]] = LOGO;
  ctx.strokeStyle = ringColour;
  ctx.lineWidth = 5.2;
  ctx.stroke(new Path2D(ring));
  ctx.fillStyle = pointerColour;
  ctx.fill(new Path2D(pointer));
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + size * 0.7 + mark + size * 0.4, middle + size * 0.06);
  ctx.textBaseline = 'alphabetic';
  return width;
};

/** A square poster has room for three: who can come in moves under the date. */
const forSquare = (facts: Fact[]) => {
  if (facts.length < 4) return facts;
  const [when, where, price, who] = facts;
  return [{ title: when.title, lines: [when.lines[0], who.title] }, where, price];
};

const drawFacts = (ctx: Ctx, all: Fact[], format: 'story' | 'square', bottom: number, margin: number, width: number) => {
  const story = format === 'story';
  const facts = story ? all : forSquare(all);
  const columns = story ? 2 : Math.max(facts.length, 1);
  const gap = story ? 40 : 26;
  const column = (width - margin * 2 - gap * (columns - 1)) / columns;
  const small = story ? 30 : 22;
  const largest = story ? 43 : 31;

  const titleFont = (size: number) => setFont(ctx, WIDE, 800, size, -0.02);
  // One size for all of them, small enough for the longest
  let titleSize = largest;
  titleFont(titleSize);
  while (titleSize > small && facts.some(({ title }) => ctx.measureText(title).width > column)) titleFont(--titleSize);

  const measured = facts.map(({ title, lines }) => {
    titleFont(titleSize);
    const shown = shorten(ctx, title, column);
    setFont(ctx, PLAIN, 500, small);
    const wrapped = lines.flatMap((line) => wrap(ctx, line.split(/\s+/), column));
    return { title: shown, lines: wrapped.slice(0, story ? 2 : 3).map((line) => shorten(ctx, line, column)) };
  });

  const rows = Array.from({ length: Math.ceil(measured.length / columns) }, (_, i) => measured.slice(i * columns, (i + 1) * columns));
  const heightOf = (row: typeof measured) => titleSize * 1.1 + 6 + Math.max(...row.map(({ lines }) => lines.length)) * small * 1.27;
  const between = story ? 30 : 0;
  const total = rows.reduce((sum, row) => sum + heightOf(row), 0) + between * (rows.length - 1);

  let top = bottom - total;
  for (const row of rows) {
    row.forEach(({ title, lines }, i) => {
      const x = margin + i * (column + gap);
      titleFont(titleSize);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(title, x, top + titleSize * 0.86);
      setFont(ctx, PLAIN, 500, small);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      lines.forEach((line, n) => ctx.fillText(line, x, top + titleSize * 1.1 + 6 + small * (0.9 + n * 1.27)));
    });
    top += heightOf(row) + between;
  }
  return bottom - total;
};

const PLUS = '+';

/** Large names. The plus between two of them has its own colour. */
const drawNames = (ctx: Ctx, lines: string[], x: number, top: number, size: number, leading: number, accent: string) => {
  setFont(ctx, WIDE, 850, size, -0.035);
  lines.forEach((line, i) => {
    let at = x;
    line.split(' ').forEach((word) => {
      ctx.fillStyle = word === PLUS ? accent : '#ffffff';
      ctx.fillText(word, at, top + size * (0.8 + i * leading));
      at += ctx.measureText(`${word} `).width;
    });
  });
  return top + size * (0.8 + (lines.length - 1) * leading + 0.22);
};

const drawText = (ctx: Ctx, content: PosterContent, format: 'story' | 'square', from: number, palette: Palette) => {
  const { width, height } = SIZE[format];
  const { artists, facts, name } = content;
  const story = format === 'story';
  const margin = story ? 56 : 40;
  const inner = width - margin * 2;

  const factsTop = facts.length ? drawFacts(ctx, facts, format, height - (story ? 64 : 34), margin, width) : height - margin;
  const line = factsTop - (story ? 34 : 22);
  if (facts.length) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(margin, line, inner, story ? 4 : 3);
  }

  // The name of the night, next to our own. Without artists it is the large text instead.
  const brandSize = story ? 30 : 23;
  const middle = line - brandSize - (story ? 24 : 16);
  const brand = drawBrand(ctx, width - margin, middle, brandSize);
  if (artists.length) {
    const font = (size: number) => setFont(ctx, WIDE, 650, size);
    const largest = story ? 44 : 33;
    const night = fit(ctx, font, { text: name, width: inner - brand - 24, height: brandSize * 2.8, largest, smallest: story ? 26 : 20, leading: 1.08 });
    font(night.size);
    ctx.fillStyle = palette.accent;
    night.lines.forEach((text, i) =>
      ctx.fillText(text, margin, middle + night.size * (0.35 + (i - (night.lines.length - 1) / 2) * 1.08)));
  }

  const top = from + (story ? 46 : 24);
  const space = middle - brandSize - (story ? 34 : 18) - top;
  const big = topCount(artists.length, artists.filter((a) => a.isHeadliner).length);
  const others = artists.slice(big).map((artist) => artist.name).join(', ');
  const small = others
    ? fit(ctx, (size) => setFont(ctx, WIDE, 700, size), {
      text: others, width: inner, height: space * (story ? 0.4 : 0.5), largest: story ? 43 : 33, smallest: story ? 26 : 18, leading: 1.2,
    })
    : undefined;
  const smallHeight = small ? small.lines.length * small.size * 1.2 + (story ? 20 : 10) : 0;

  const leading = 0.95;
  const names = fit(ctx, (size) => setFont(ctx, WIDE, 850, size, -0.035), {
    text: artists.length ? artists.slice(0, big).map((artist) => artist.name).join(` ${PLUS} `) : name || 'Your next night',
    width: inner,
    height: space - smallHeight,
    largest: story ? 150 : 96,
    smallest: story ? 44 : 30,
    leading,
  });
  const end = drawNames(ctx, names.lines, margin, top, names.size, leading, palette.accent);
  if (small) {
    setFont(ctx, WIDE, 700, small.size);
    ctx.fillStyle = '#ffffff';
    small.lines.forEach((text, i) => ctx.fillText(text, margin, end + (story ? 20 : 10) + small.size * (0.8 + i * 1.2)));
  }
};

/** Draws the whole poster. The canvas gets the size that belongs to the format. */
export const drawPoster = (canvas: HTMLCanvasElement, format: Format, content: PosterContent, selected?: string) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = SIZE[format];
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const { artists, picture, genre } = content;
  const palette = paletteOf(genre);
  const wall = photoWall(format, artists.length, artists.filter((a) => a.isHeadliner).length);

  ctx.imageSmoothingQuality = 'high';
  drawGround(ctx, width, height, wall.height, palette);
  wall.panels.forEach((panel, i) => drawPanel(ctx, panel, i, palette, artists[i], picture));
  drawEdges(ctx, wall.panels, width, height, palette.line, format === 'story' ? 15 : 12);
  if (format !== 'picture') drawText(ctx, content, format, wall.height, palette);

  const chosen = artists.slice(0, MOST_PHOTOS).findIndex((artist) => artist.id === selected);
  if (chosen >= 0) {
    ctx.save();
    outline(ctx, wall.panels[chosen]);
    ctx.clip();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.restore();
  }
};
