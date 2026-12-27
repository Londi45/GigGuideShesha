import React, { ImgHTMLAttributes, ReactNode, useState } from 'react';

interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  src?: string;
  /** Shown when there is no picture, and also when it does not load */
  fallback: ReactNode;
}

/** Never leaves a hole on the page. Decoration, unless it gets an alt text. */
export const Picture = ({ src, fallback, alt = '', ...image }: PictureProps) => {
  const [broken, setBroken] = useState<string>();
  return src && src !== broken
    ? <img {...image} src={src} alt={alt} onError={() => setBroken(src)} />
    : <>{fallback}</>;
};
