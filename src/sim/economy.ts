import { B } from '../data';
import { count } from './core';
import { mod } from './mods';
import type { Sim } from './types';

/** How much of normal income arrives while the player is away. */
export const offlineRate = (sim: Sim): number => Math.min(1, mod(sim, 'offlineRate', B.offlineRate));

/** Every coin that comes in goes through here. */
export function earn(sim: Sim, amount: number): number {
  if (!(amount > 0)) return 0;
  const n = sim.offline ? amount * offlineRate(sim) : amount;
  sim.s.run.gold += n;
  sim.s.run.earned += n;
  sim.s.run.purse += n * B.stewardThrift;
  count(sim, 'goldEarned', n);
  return n;
}

export function spend(sim: Sim, amount: number): boolean {
  // A penny of slack, so a price that was worked out as a sum can't be a rounding error out of reach.
  if (sim.s.run.gold + 1e-6 < amount) return false;
  sim.s.run.gold = Math.max(0, sim.s.run.gold - amount);
  return true;
}
