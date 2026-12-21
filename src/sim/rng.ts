import type { GameState, Stream } from './types';

/**
 * Seeded random numbers (mulberry32). Each stream has its own counter in the save, so a joke in
 * the raid log can't change who wins a fight.
 */
export function rnd(s: GameState, k: Stream): number {
  const a = (s.rng[k] = (s.rng[k] + 0x6d2b79f5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const range = (s: GameState, k: Stream, lo: number, hi: number): number => lo + (hi - lo) * rnd(s, k);

export const int = (s: GameState, k: Stream, n: number): number => Math.floor(rnd(s, k) * n);

export const chance = (s: GameState, k: Stream, p: number): boolean => rnd(s, k) < p;

export const pick = <T>(s: GameState, k: Stream, list: readonly T[]): T => list[int(s, k, list.length)]!;

export function weighted<T>(s: GameState, k: Stream, list: readonly T[], weight: (item: T) => number): T {
  let total = 0;
  for (const item of list) total += Math.max(0, weight(item));
  let roll = rnd(s, k) * total;
  for (const item of list) {
    roll -= Math.max(0, weight(item));
    if (roll < 0) return item;
  }
  return list[list.length - 1]!;
}

/** Spreads one seed across the four streams. */
export function seedStreams(seed: number): Record<Stream, number> {
  const mix = (n: number): number => Math.imul((seed ^ n) >>> 0, 0x9e3779b1) | 0;
  return { spawn: mix(0x51), fight: mix(0xf1), world: mix(0x77), text: mix(0x7e) };
}
