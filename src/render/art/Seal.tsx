/** Wax, a ribbon, and whatever was on the ring. 64 by 78, with the wax round 32, 28. */
import type { ComponentChildren } from 'preact';
import type { PatronId } from '../../data';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';
import { grid } from './strokes';

interface Wax {
  /** The wax, its shadow and its light, and the ribbon. */
  c: string;
  d: string;
  l: string;
  ribbon: string;
  /** Drawn round 0, 0, about 13 either way, in the light colour over the dark. */
  Ring: (p: { l: string; d: string }) => ComponentChildren;
}

const SEALS: Record<PatronId, Wax> = {
  // A chequered cloth, which is how they count, and a crown, which is why.
  exchequer: {
    c: C.redDark, d: C.redDeep, l: '#e98a78', ribbon: C.lilacDark,
    Ring: ({ l, d }) => (
      <>
        <path d="M-9 1h18v9H-9z" fill={l} />
        <path d={grid(-9, 1, 3, 1, 6, 0, 'h3v3h-3z') + grid(-6, 4, 3, 1, 6, 0, 'h3v3h-3z') + grid(-9, 7, 3, 1, 6, 0, 'h3v3h-3z')} fill={d} />
        <path d="M-7-2.6-8.6-10l4.4 3L0-12.4l4.2 5.4 4.4-3L7-2.6z" fill={l} />
        <path d="M0-12.4l4.2 5.4 4.4-3L7-2.6H2Q3.4-8 0-12.4z" fill={d} fill-opacity="0.45" />
        <Line d="M-6.6-1h13.2M-8.6-10.6h.01M0-13h.01M8.6-10.6h.01" c={l} w={1.6} />
      </>
    ),
  },
  castellan: {
    c: C.stoneDeep, d: '#3b3537', l: '#cfc6bd', ribbon: C.redDark,
    Ring: ({ l, d }) => (
      <>
        <path d="M-7 10V-6h-2.4v-6h3.6v2.6h3.6V-12h4.4v2.6h3.6V-12h3.6v6H7v16z" fill={l} />
        <path d="M2.4 10V-6H7v16z" fill={d} fill-opacity="0.45" />
        <path d="M-3 10V4.4a3 3 0 0 1 6 0V10zM-1-3.6h2V1h-2z" fill={d} />
        <Line d="M-7 1.4h3M-5.6 5h2.4M-6.6-2.4h3.4M4 2.4h2.6M4.6-2h2" c={d} w={0.7} />
      </>
    ),
  },
  abbess: {
    c: C.green, d: C.greenDark, l: '#b7e0c4', ribbon: C.cream,
    Ring: ({ l, d }) => (
      <>
        <path d="M-2.2-12.4h4.4L1.6-6l6.2-.6v4.4L1.6-2.8 2.4 11h-4.8l.8-13.8-6.2.6v-4.4l6.2.6z" fill={l} />
        <path d="M.4-12.4h1.8L1.6-6l6.2-.6v4.4L1.6-2.8 2.4 11H.8z" fill={d} fill-opacity="0.45" />
        <Line d="M-8.4 2.4h.01M-7 6h.01M-4.8 9h.01M8.4 2.4h.01M7 6h.01M4.8 9h.01M-8.6-9.4h.01M8.6-9.4h.01" c={l} w={1.9} />
      </>
    ),
  },
  // His father's cup. It's the only thing his father left in the house.
  baron: {
    c: C.lilacDark, d: '#2f2456', l: '#c9bcec', ribbon: C.yellow,
    Ring: ({ l, d }) => (
      <>
        <path d="M-7.4-11.4h14.8Q7.2-1 1.6.8L1.8 6q4.2.6 4.6 4.4h-12.8Q-6 6.6-1.8 6L-1.6.8Q-7.2-1-7.4-11.4z" fill={l} />
        <path d="M2-11.4h5.4Q7.2-1 1.6.8L1.8 6q4.2.6 4.6 4.4H2.6Q2.4 7 .4 6L.6.6Q3.6-2 2-11.4z" fill={d} fill-opacity="0.45" />
        <Line d="M-7-8.4H7M-1.4 3.4h2.8" c={d} w={0.9} />
        <Line d="M-4.4-5.4h.01M0-4.4h.01M4.4-5.4h.01" c={d} w={1.7} />
        <Line d="M-7.4-9q-4 .4-2.8 3.8T-5-2M7.4-9q4 .4 2.8 3.8T5-2" c={l} w={1.3} />
      </>
    ),
  },
  harbour: {
    c: C.tealDark, d: '#0f3b43', l: '#a7dbd8', ribbon: C.red,
    Ring: ({ l, d }) => (
      <>
        <Line d="M0-8V9.4M-5-4.6H5" c={l} w={2.4} />
        <circle cy="-10.2" r="2.2" fill="none" stroke={l} stroke-width="1.6" />
        <Line d="M-9.6 2.4Q-8.4 9.4 0 9.8 8.4 9.4 9.6 2.4" c={l} w={2.4} />
        <path d="M-12.4 5-9.8-.6-6 4zM12.4 5 9.8-.6 6 4z" fill={l} />
        <Line d="M2-12q6 1.4 4 6t-6 6-4.4 6.4" c={d} w={1.7} />
        <Line d="M2-12q6 1.4 4 6t-6 6-4.4 6.4" c={l} w={0.7} dash="1.2 1" />
      </>
    ),
  },
};

/** Wax goes where it likes. */
const BLOB = 'M31 3.6q8-2.4 13.4 2.2 6.8 2 8.2 8.6 5 5 3 11.6 1.8 7.4-3.4 12-1.8 7-8.6 8.2-5 4.6-11.6 3-7.4 2-12-2.6-7-1.4-8.6-8.2-5-5-3-11.6-2-7.4 3-12Q12.8 7.8 19.4 6.4 24.6 1.6 31 3.6z';

export const Seal = still<{ patron: PatronId; size?: number }>(({ patron, size = 64 }) => {
  const { c, d, l, ribbon, Ring } = SEALS[patron];
  return (
    <svg class="seal" viewBox="0 0 64 78" width={size} height={(size * 78) / 64} aria-hidden="true">
      <path d="M27 42 17 74l7.4-3.4L30 77l6-33zM37 42l10 32-7.4-3.4L34 77l-6-33z" fill={ribbon} />
      <path d="M33.4 44 34 77l5.6-6.4L47 74 37 42z" fill={C.ink} fill-opacity="0.22" />
      <Line d="M29.4 46 21.6 70M36.4 46l6 24" c={C.ink} w={0.7} o={0.35} />
      <path d={BLOB} transform="translate(2 1.6)" fill={C.ink} fill-opacity="0.28" />
      <path d={BLOB} fill={c} />
      <path d="M44.4 5.8q6.8 2 8.2 8.6 5 5 3 11.6 1.8 7.4-3.4 12-1.8 7-8.6 8.2-5 4.6-11.6 3-7.4 2-12-2.6 14-1 21-11T44.4 5.8z" fill={d} />
      <circle cx="32" cy="27" r="18.6" fill={d} />
      <circle cx="31.4" cy="26.4" r="18" fill={c} />
      <circle cx="32" cy="27" r="15.8" fill="none" stroke={l} stroke-width="0.9" stroke-dasharray="0.1 2.4" stroke-linecap="round" />
      <Line d="M12.6 19.4q2-7.4 9-10M10.8 26.6q-.2-2 .2-3.6" c={l} w={1.6} o={0.8} />
      <g transform="translate(32.8 28) scale(0.96)" opacity="0.55">
        <Ring l={d} d={d} />
      </g>
      <g transform="translate(32 27.2) scale(0.96)">
        <Ring l={l} d={d} />
      </g>
    </svg>
  );
});
