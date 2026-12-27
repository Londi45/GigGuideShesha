import React from 'react';
import { BACKDROPS, EAR_CUP, EAR_CUPS, HEAD, HEADBAND, SHOULDERS } from './artistShape';

/** For an artist without a photo. The number decides the colour, so neighbours differ. Decoration only. */
export const StandIn = ({ number }: { number: number }) => (
  <svg viewBox="0 0 500 500" aria-hidden="true" focusable="false">
    <rect width="500" height="500" fill={BACKDROPS[number % BACKDROPS.length][0]} />
    <g fill="#120a3a">
      <path d={SHOULDERS} />
      <path d={HEAD} />
    </g>
    <path d={HEADBAND} fill="none" stroke="#ffffff" strokeWidth="20" />
    {EAR_CUPS.map(([x, y]) => <rect key={x} x={x} y={y} width={EAR_CUP.width} height={EAR_CUP.height} rx={EAR_CUP.radius} fill="#ffffff" />)}
  </svg>
);
