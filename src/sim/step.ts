import { B } from '../data';
import { produce } from './business';
import { checkProgress } from './progress';
import { runPriceWar } from './rivals';
import { runStewards } from './steward';
import { runWar } from './war';
import type { Sim } from './types';

/** Moves time forward by whole ticks, any number of them. */
export function step(sim: Sim, ticks: number): void {
  if (ticks <= 0) return;
  const before = Math.floor(sim.s.tick / B.TPS);
  produce(sim, ticks);
  runPriceWar(sim, ticks);
  runWar(sim, ticks);
  sim.s.tick += ticks;
  if (Math.floor(sim.s.tick / B.TPS) === before) return;
  if (!sim.offline) runStewards(sim);
  checkProgress(sim);
}
