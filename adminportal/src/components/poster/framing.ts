import { Panel } from './layout';

/** Which part of a photo is shown. The same numbers work for every poster size. */
export interface Framing {
  /** The point of the photo that comes in the middle of its place, from 0 to 1 */
  x: number;
  y: number;
  /** At 1 the photo just fills its place */
  zoom: number;
}

export const LEAST_ZOOM = 0.5;
export const MOST_ZOOM = 3;

/** Faces are usually a little above the middle. Just larger than needed, so a new photo can move every way. */
export const START: Framing = { x: 0.5, y: 0.42, zoom: 1.08 };

interface Size { width: number; height: number }

const between = (low: number, value: number, high: number) => Math.min(Math.max(value, low), high);

/** Along one side: a large photo always covers its place, a small one always stays inside it. */
const along = (place: number, photo: number, middle: number) => {
  const room = place - photo;
  return { start: between(Math.min(0, room), place / 2 - middle * photo, Math.max(0, room)), room };
};

export const place = (photo: Size, panel: Panel, { x, y, zoom }: Framing) => {
  const scale = Math.max(panel.width / photo.width, panel.height / photo.height) * zoom;
  const width = photo.width * scale;
  const height = photo.height * scale;
  const across = along(panel.width, width, x);
  const down = along(panel.height, height, y);
  return { left: panel.x + across.start, top: panel.y + down.start, width, height, roomAcross: across.room, roomDown: down.room };
};

const middleOf = (placeSize: number, photoSize: number, start: number) => between(0, (placeSize / 2 - start) / photoSize, 1);

/** Moves the photo by this much on the poster. It stops at the edge, so dragging back answers at once. */
export const moveBy = (photo: Size, panel: Panel, framing: Framing, dx: number, dy: number): Framing => {
  const now = place(photo, panel, framing);
  const moved = (size: number, photoSize: number, start: number, room: number, by: number) =>
    middleOf(size, photoSize, between(Math.min(0, room), start + by, Math.max(0, room)));
  return {
    ...framing,
    x: Math.abs(now.roomAcross) < 1 ? framing.x : moved(panel.width, now.width, now.left - panel.x, now.roomAcross, dx),
    y: Math.abs(now.roomDown) < 1 ? framing.y : moved(panel.height, now.height, now.top - panel.y, now.roomDown, dy),
  };
};

export const zoomTo = (framing: Framing, zoom: number): Framing => ({ ...framing, zoom: between(LEAST_ZOOM, zoom, MOST_ZOOM) });

/** For the sliders: 0 is as far left or up as the photo goes, 1 as far right or down. Empty when it cannot move that way. */
export const sliders = (photo: Size, panel: Panel, framing: Framing) => {
  const now = place(photo, panel, framing);
  const at = (start: number, room: number) => (Math.abs(room) < 1 ? undefined : (start - Math.min(0, room)) / Math.abs(room));
  return {
    across: at(now.left - panel.x, now.roomAcross),
    down: at(now.top - panel.y, now.roomDown),
    roomAcross: Math.abs(now.roomAcross),
    roomDown: Math.abs(now.roomDown),
  };
};
