/** The two strokes every drawing here needs. */
import { C } from './palette';

/** A pen line: seams, strings, whiskers, spokes. */
export const Line = ({ d, c = C.ink, w = 0.5, o }: { d: string; c?: string; w?: number; o?: number }) => (
  <path d={d} fill="none" stroke={c} stroke-width={w} stroke-linecap="round" stroke-linejoin="round" stroke-opacity={o} />
);

/** Lit windows, with their frames. */
export const Panes = ({ d, c = C.yellow, w = 0.7 }: { d: string; c?: string; w?: number }) => (
  <path d={d} fill={c} stroke={C.brown} stroke-width={w} />
);
