import type { GameState, Stream } from './types';

/**
 * Seeded random numbers (mulberry32). Each stream has its own counter in the save, so weather on the
 * map can never change who wins a war.
 */
export function rnd(s: GameState, k: Stream): number {
  const a = (s.rng[k] = (s.rng[k] + 0x6d2b79f5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Spreads one seed across the streams. */
export function seedStreams(seed: number): Record<Stream, number> {
  const mix = (n: number): number => Math.imul((seed ^ n) >>> 0, 0x9e3779b1) | 0;
  return { world: mix(0x77), war: mix(0xf1) };
}
