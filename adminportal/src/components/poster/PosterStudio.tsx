import React, { PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Artist, EntryType, Gig, useBackstageApi, useLoaded } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';
import { PictureButton, Problem } from '@/components/backstage/fields';
import { drawPoster, Photo, PosterArtist } from './draw';
import { factsOf, Venue } from './facts';
import { loadFonts } from './fonts';
import { Framing, LEAST_ZOOM, MOST_ZOOM, moveBy, sliders, START, zoomTo } from './framing';
import { Format, isInside, MOST_PHOTOS, Panel, photoWall, Point, SIZE } from './layout';
import { prepare, toBlob, useStoredPhotos } from './photos';
import styles from './poster.module.css';

const FORMATS: { value: 'story' | 'square'; label: string }[] = [
  { value: 'story', label: 'Tall, for stories' },
  { value: 'square', label: 'Square, for posts' },
];

/** Moving a photo is saved once the hand rests. */
const SAVE_AFTER = 700;

const framingOf = ({ photoX, photoY, photoZoom }: Artist): Framing => ({
  x: photoX ?? START.x,
  y: photoY ?? START.y,
  zoom: photoZoom ?? START.zoom,
});

const rounded = (value: number) => Math.round(value * 10000) / 10000;

/** Saves the last position of each photo, also when the page is left in the meantime. */
const useSavedFramings = (onProblem: (message?: string) => void) => {
  const api = useBackstageApi();
  const [framings, setFramings] = useState<Record<string, Framing>>({});
  const [saving, setSaving] = useState(false);
  const waiting = useRef<Record<string, Framing>>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const saveNow = useCallback(async () => {
    clearTimeout(timer.current);
    const changes = Object.entries(waiting.current);
    if (changes.length === 0) return;
    waiting.current = {};
    try {
      await Promise.all(changes.map(([id, { x, y, zoom }]) =>
        api.save('Artist', { id, photoX: rounded(x), photoY: rounded(y), photoZoom: rounded(zoom) })));
      onProblem(undefined);
    } catch (error) {
      onProblem((error as Error).message);
    }
    setSaving(Object.keys(waiting.current).length > 0);
  }, [api, onProblem]);

  useEffect(() => () => void saveNow(), [saveNow]);

  const change = (id: string, framing: Framing) => {
    setFramings((all) => ({ ...all, [id]: framing }));
    waiting.current[id] = framing;
    setSaving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void saveNow(), SAVE_AFTER);
  };

  return { framings, change, saving };
};

interface PosterStudioProps {
  /** With what is being typed on the page, so the poster changes along */
  gig: Gig;
  clubId: string;
  /** Headliners first */
  artists: Artist[];
  prices: EntryType[];
  /** The gig's own picture, for as long as there are no artists */
  pictureId?: string;
  /** The gig is over or cancelled: the poster can still be saved, not changed. */
  locked: boolean;
  onChanged: () => Promise<void>;
  onPicture: (file: File) => Promise<void>;
}

/** Makes the poster from what is known about the gig. Photos are moved and zoomed on the poster itself. */
export const PosterStudio = ({ gig, clubId, artists, prices, pictureId, locked, onChanged, onPicture }: PosterStudioProps) => {
  const api = useBackstageApi();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = useState<'story' | 'square'>('story');
  const [selected, setSelected] = useState<string>();
  const [busy, setBusy] = useState<string>();
  const [done, setDone] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const [fontsReady, setFontsReady] = useState(false);
  /** Photos picked just now. A replaced photo keeps its id in the backend, so these come first. */
  const [picked, setPicked] = useState<Record<string, Photo>>({});
  const { framings, change: changeFraming, saving } = useSavedFramings(setProblem);

  const loadVenue = useCallback(() => api.get<Venue>('Club', clubId, 'id name address { addressLine1 suburb town }'), [api, clubId]);
  const { data: venue } = useLoaded(loadVenue);

  const shown = artists.slice(0, MOST_PHOTOS);
  const stored = useStoredPhotos([
    ...shown.filter((a) => a.photo && !picked[a.id]).map((a) => a.photo as string),
    ...(pictureId && artists.length === 0 ? [pictureId] : []),
  ]);

  const posterArtists = useMemo(() => artists.map((artist): PosterArtist => ({
    id: artist.id,
    name: artist.name,
    isHeadliner: artist.isHeadliner,
    photo: artist.photo ? picked[artist.id] ?? stored[artist.photo] : undefined,
    framing: framings[artist.id] ?? framingOf(artist),
  })), [artists, picked, stored, framings]);

  const content = useMemo(() => ({
    name: gig.name.trim(),
    genre: gig.genre,
    artists: posterArtists,
    facts: factsOf(gig, venue, prices),
    picture: pictureId ? stored[pictureId] : undefined,
  }), [gig, posterArtists, venue, prices, pictureId, stored]);

  useEffect(() => {
    let current = true;
    void loadFonts().then(() => current && setFontsReady(true));
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (canvas.current && fontsReady) drawPoster(canvas.current, format, content, selected);
  }, [format, content, selected, fontsReady]);

  const { panels } = photoWall(format, artists.length, artists.filter((a) => a.isHeadliner).length);
  const chosen = posterArtists.slice(0, MOST_PHOTOS).findIndex((artist) => artist.id === selected);
  const chosenArtist = chosen >= 0 ? posterArtists[chosen] : undefined;
  const movable = !locked && chosenArtist?.photo
    ? { ...chosenArtist, photo: chosenArtist.photo, panel: panels[chosen] }
    : undefined;

  // Always the newest, because the hand is faster than the screen
  const now = useRef<{ id: string; photo: Photo; panel: Panel; framing: Framing }>(undefined);
  now.current = movable;
  const frame = (next: (framing: Framing, photo: Photo, panel: Panel) => Framing) => {
    if (!now.current) return;
    const { id, photo, panel, framing } = now.current;
    const changed = next(framing, photo, panel);
    now.current = { ...now.current, framing: changed };
    setDone(undefined);
    changeFraming(id, changed);
  };

  const fingers = useRef(new Map<number, Point>());
  const pointOf = (e: { clientX: number; clientY: number }): Point => {
    const box = canvas.current?.getBoundingClientRect();
    if (!box) return [0, 0];
    const scale = SIZE[format].width / box.width;
    return [(e.clientX - box.left) * scale, (e.clientY - box.top) * scale];
  };
  const apart = () => {
    const [a, b] = [...fingers.current.values()];
    return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
  };

  const press = (e: PointerEvent<HTMLCanvasElement>) => {
    const point = pointOf(e);
    const hit = panels.findIndex((panel) => isInside(point, panel));
    if (fingers.current.size === 0) setSelected(shown[hit]?.id);
    if (locked || shown[hit]?.id !== selected) return;
    fingers.current.set(e.pointerId, point);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    const before = fingers.current.get(e.pointerId);
    if (!before) return;
    const point = pointOf(e);
    const distance = apart();
    fingers.current.set(e.pointerId, point);
    if (fingers.current.size === 2 && distance > 0) frame((framing) => zoomTo(framing, framing.zoom * (apart() / distance)));
    else frame((framing, photo, panel) => moveBy(photo, panel, framing, point[0] - before[0], point[1] - before[1]));
  };

  const release = (e: PointerEvent) => fingers.current.delete(e.pointerId);

  // React listens to the wheel passively, and then the page would scroll along
  const isMovable = Boolean(movable);
  useEffect(() => {
    const element = canvas.current;
    if (!element || !isMovable) return undefined;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      frame((framing) => zoomTo(framing, framing.zoom * Math.exp(-e.deltaY * 0.0012)));
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMovable]);

  const run = async (id: string, work: () => Promise<string | undefined>) => {
    setBusy(id);
    setProblem(undefined);
    setDone(undefined);
    try {
      setDone(await work());
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  const addPhoto = (artist: Artist, file: File) => run(artist.id, async () => {
    const { file: small, photo } = await prepare(file);
    await api.uploadPicture('Artist', artist.id, 'Photo', small);
    setPicked((all) => ({ ...all, [artist.id]: photo }));
    changeFraming(artist.id, START);
    await onChanged();
    setSelected(artist.id);
    return `${artist.name} is on the poster. Drag the photo to move it.`;
  });

  const removePhoto = (artist: Artist) => run(artist.id, async () => {
    await api.save('Artist', { id: artist.id, photo: null });
    setPicked(({ [artist.id]: _, ...rest }) => rest);
    await onChanged();
    return undefined;
  });

  const make = (wanted: Format, type: string, quality?: number) => {
    const sheet = document.createElement('canvas');
    drawPoster(sheet, wanted, content);
    return toBlob(sheet, type, quality);
  };

  const download = () => run('download', async () => {
    const url = URL.createObjectURL(await make(format, 'image/png'));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${gig.name.replace(/[^\p{L}\p{N} -]/gu, '').trim() || 'Gig'} ${format}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return 'The poster is in your downloads.';
  });

  const useAsPicture = () => run('picture', async () => {
    await onPicture(new File([await make('picture', 'image/jpeg', 0.9)], 'line-up.jpg', { type: 'image/jpeg' }));
    return 'Customers now see these photos in the app.';
  });

  const at = movable && sliders(movable.photo, movable.panel, movable.framing);
  const slideTo = (direction: 'across' | 'down', value: number) =>
    frame((framing, photo, panel) => {
      const current = sliders(photo, panel, framing);
      return direction === 'across'
        ? moveBy(photo, panel, framing, (value - (current.across ?? 0)) * current.roomAcross, 0)
        : moveBy(photo, panel, framing, 0, (value - (current.down ?? 0)) * current.roomDown);
    });

  const ready = fontsReady && Boolean(venue);

  return (
    <div className={styles.studio}>
      <div className={styles.preview}>
        <div className={backstage.choice} role="group" aria-label="Size of the poster">
          {FORMATS.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={format === value} onClick={() => setFormat(value)}>{label}</button>
          ))}
        </div>
        <canvas
          ref={canvas}
          width={SIZE[format].width}
          height={SIZE[format].height}
          className={movable ? styles.moving : undefined}
          role="img"
          aria-label={`Poster for ${gig.name}`}
          onPointerDown={press}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
        />
      </div>

      <div className={styles.tools}>
        {artists.length === 0 && <p className={backstage.soft}>Add the artists first. Then you can give each of them a photo here.</p>}
        <ul className={styles.artists}>
          {shown.map((artist) => {
            const isOpen = artist.id === selected;
            return (
              <li key={artist.id}>
                <div className={styles.artist}>
                  <span>
                    {artist.name}
                    <small>{artist.photo ? 'Has a photo' : 'No photo yet'}</small>
                  </span>
                  {!locked && (
                    <div className={backstage.actions}>
                      {artist.photo && !isOpen && (
                        <button type="button" className={backstage.plain} onClick={() => setSelected(artist.id)}>Move or zoom</button>
                      )}
                      <PictureButton onPick={(file) => addPhoto(artist, file)}>
                        {busy === artist.id ? 'One moment' : `${artist.photo ? 'Change' : 'Add'} photo`}
                      </PictureButton>
                    </div>
                  )}
                </div>
                {isOpen && movable && at && (
                  <>
                    <p className={backstage.soft}>
                      {at.down === undefined || at.across === undefined
                        ? 'Zoom in a little to move the photo every way.'
                        : 'Drag the photo on the poster, or use these.'}
                    </p>
                    <div className={styles.sliders}>
                      <label>
                        <span>Zoom</span>
                        <input type="range" min={LEAST_ZOOM} max={MOST_ZOOM} step={0.01} value={movable.framing.zoom} aria-valuetext={`${Math.round(movable.framing.zoom * 100)}%`} onChange={(e) => frame((framing) => zoomTo(framing, Number(e.target.value)))} />
                      </label>
                      <label>
                        <span>Up and down</span>
                        <input type="range" min={0} max={1} step={0.005} disabled={at.down === undefined} value={at.down ?? 0.5} onChange={(e) => slideTo('down', Number(e.target.value))} />
                      </label>
                      <label>
                        <span>Left and right</span>
                        <input type="range" min={0} max={1} step={0.005} disabled={at.across === undefined} value={at.across ?? 0.5} onChange={(e) => slideTo('across', Number(e.target.value))} />
                      </label>
                    </div>
                    <div className={backstage.actions}>
                      <button type="button" className={backstage.quiet} onClick={() => setSelected(undefined)}>Done</button>
                      <button type="button" className={backstage.plain} onClick={() => frame(() => START)}>Start again</button>
                      <button type="button" className={`${backstage.plain} ${backstage.remove}`} disabled={Boolean(busy)} onClick={() => removePhoto(artist)}>Remove photo</button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        {artists.length > MOST_PHOTOS && <p className={backstage.soft}>The first {MOST_PHOTOS} artists get a photo. The others are on the poster by name.</p>}
        <div className={backstage.actions}>
          <button type="button" className={backstage.primary} disabled={!ready || Boolean(busy)} onClick={download}>Download poster</button>
          {!locked && posterArtists.some((artist) => artist.photo) && (
            <button type="button" className={backstage.quiet} disabled={!ready || Boolean(busy)} onClick={useAsPicture}>Use these photos as the gig&apos;s picture</button>
          )}
        </div>
        <Problem>{problem}</Problem>
        <p className={`${backstage.soft} ${styles.status}`} role="status">{saving ? 'Saving the position' : done}</p>
      </div>
    </div>
  );
};
