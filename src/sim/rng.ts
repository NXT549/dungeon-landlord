/**
 * Seeded random numbers (mulberry32). Each stream has its own counter in the save, so a new face at the gate can
 * never change what bread costs in Cragfast. Add new ones at the end: a stream's place in the list is part of its seed.
 */
export const STREAMS = ['land', 'people', 'market', 'events', 'offers', 'road', 'callers', 'hall'] as const;
export type Stream = (typeof STREAMS)[number];
export type Streams = Record<Stream, number>;

/** A number from 0 up to, but never quite, 1. */
export function rnd(s: { rng: Streams }, k: Stream): number {
  const a = (s.rng[k] = (s.rng[k] + 0x6d2b79f5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Spreads one seed across the streams. */
export function seedStreams(seed: number): Streams {
  return Object.fromEntries(STREAMS.map((k, i) => [k, Math.imul((seed ^ (0x77 + i * 0x3d)) >>> 0, 0x9e3779b1) | 0])) as Streams;
}

/** A whole number from `lo` to `hi`, both included. */
export const between = (s: { rng: Streams }, k: Stream, lo: number, hi: number): number => lo + Math.floor(rnd(s, k) * (hi - lo + 1));

/** One of a list. */
export const pick = <T>(s: { rng: Streams }, k: Stream, list: readonly T[]): T => list[Math.floor(rnd(s, k) * list.length)]!;

/** Whether something with this chance happens. */
export const chance = (s: { rng: Streams }, k: Stream, p: number): boolean => rnd(s, k) < p;
