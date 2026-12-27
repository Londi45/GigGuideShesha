import { useEffect, useState } from 'react';
import { useHttpClient } from '@shesha-io/reactjs';
import { Photo } from './draw';

/** Large enough for the tallest poster, small enough to send from a phone. */
const LONGEST_SIDE = 1800;

export const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('This picture could not be made. Try again.'))), type, quality);
  });

/** Makes a photo from a phone small and upright. A PNG keeps its see-through background. */
export const prepare = async (file: File) => {
  let original: ImageBitmap;
  try {
    original = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('This file does not open as a picture. Use a JPG, PNG or WebP.');
  }
  const scale = Math.min(1, LONGEST_SIDE / Math.max(original.width, original.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(original.width * scale));
  canvas.height = Math.max(1, Math.round(original.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot open pictures here.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(original, 0, 0, canvas.width, canvas.height);
  original.close();

  const isJpeg = file.type === 'image/jpeg';
  const blob = await toBlob(canvas, isJpeg ? 'image/jpeg' : 'image/png', 0.88);
  const name = file.name.replace(/\.[^.]*$/, '') || 'photo';
  return {
    file: new File([blob], `${name}.${isJpeg ? 'jpg' : 'png'}`, { type: blob.type }),
    photo: await createImageBitmap(canvas),
  };
};

/** The pictures behind these ids, ready to draw. The backend only gives them to somebody who is signed in. */
export const useStoredPhotos = (fileIds: string[]) => {
  const http = useHttpClient();
  const [photos, setPhotos] = useState<Record<string, Photo>>({});
  const wanted = [...new Set(fileIds)].sort().join(',');

  useEffect(() => {
    let current = true;
    void Promise.all((wanted ? wanted.split(',') : []).map(async (id) => {
      try {
        const { data } = await http.get<Blob>(`/api/StoredFile/Download?id=${id}`, { responseType: 'blob' });
        return [id, await createImageBitmap(data)] as const;
      } catch (error) {
        console.error('A photo could not be loaded', error);
        return undefined;
      }
    })).then((loaded) => {
      if (current) setPhotos(Object.fromEntries(loaded.filter((entry) => entry !== undefined)));
    });
    return () => {
      current = false;
    };
  }, [http, wanted]);

  return photos;
};
