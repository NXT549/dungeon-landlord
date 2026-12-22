import { B } from '../data';
import { offlineRate } from './economy';
import { mod } from './mods';
import { step } from './step';
import type { Sim } from './types';

/** Longest absence that still counts, in seconds. */
export const offlineCap = (sim: Sim): number => mod(sim, 'offlineCap', B.offlineCap) * 3600;

/** What happened while the player was out. */
export interface AwayReport {
  /** Real seconds away, and how many of those the businesses kept running. */
  away: number;
  counted: number;
  rate: number;
  gold: number;
  /** Renown earned, regions won, and price wars that ran out. */
  renown: number;
  taken: string[];
  willing: string[];
}

/** Catches up on time away. Staffed businesses keep earning; the rest finish one cycle and stop. */
export function catchUp(sim: Sim, seconds: number): AwayReport {
  const counted = Math.floor(Math.max(0, Math.min(seconds, offlineCap(sim))));
  const run = sim.s.run;
  const before = run.earned;
  const was = { renown: run.renown, regions: [...run.regions], willing: [...run.willing] };
  sim.live = false;
  sim.offline = true;
  step(sim, counted * B.TPS);
  sim.live = true;
  sim.offline = false;
  return {
    away: seconds,
    counted,
    rate: offlineRate(sim),
    gold: run.earned - before,
    renown: run.renown - was.renown,
    taken: run.regions.filter((id) => !was.regions.includes(id)),
    willing: run.willing.filter((id) => !was.willing.includes(id)),
  };
}
