import type { Sim, SimEvent } from './types';

export const now = (sim: Sim): number => sim.s.tick;

export function emit(sim: Sim, e: SimEvent): void {
  if (sim.live) sim.out.push(e);
}

/** Adds to a counter for this run and for all time. */
export function count(sim: Sim, key: string, n = 1): void {
  const run = sim.s.run.stats;
  const life = sim.s.meta.stats;
  run[key] = (run[key] ?? 0) + n;
  life[key] = (life[key] ?? 0) + n;
}
