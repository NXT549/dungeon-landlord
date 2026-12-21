import { B } from '../data/balance';
import { contractsTick } from './contracts';
import { now } from './core';
import { minuteTick } from './economy';
import { lettersTick } from './letters';
import { refreshMods } from './mods';
import { advance } from './party';
import { checkProgress } from './progress';
import { legendTick, queueTick, spawnTick } from './spawn';
import { staffTick } from './staff';
import { listingsTick, tenantsTick } from './tenants';
import type { Sim } from './types';

/** The clock stops while there are papers to sign. */
export const stopped = (sim: Sim): boolean => sim.s.meta.between || sim.s.run.legend.atDoor;

function everySecond(sim: Sim, second: number): void {
  const run = sim.s.run;
  const t = now(sim);
  queueTick(sim);
  staffTick(sim, second);
  tenantsTick(sim, second);
  listingsTick(sim);
  contractsTick(sim);
  legendTick(sim);
  if (!sim.offline) lettersTick(sim);
  if (run.boosts.some((b) => t >= b.ends)) {
    run.boosts = run.boosts.filter((b) => t < b.ends);
    refreshMods(sim);
  }
  if (second % 5 === 0) {
    for (const f of run.floors) for (const r of f.rooms) if (r.flood > 0 && t >= r.flood) r.flood = 0;
  }
  if (sim.live || second % 5 === 0) checkProgress(sim);
}

/**
 * Moves time forward. Nothing happens between events, so this jumps from one to the next: the next
 * arrival, the next party to wake, or the next whole second. The result is the same however the
 * ticks are sliced up.
 */
export function step(sim: Sim, ticks: number): void {
  const s = sim.s;
  const end = s.tick + ticks;
  while (s.tick < end) {
    if (stopped(sim)) return;
    const run = s.run;
    let next = (Math.floor(s.tick / B.TPS) + 1) * B.TPS;
    if (run.spawnAt < next) next = run.spawnAt;
    for (const p of run.parties) if (p.wake < next) next = p.wake;
    next = Math.max(s.tick + 1, next);
    if (next > end) {
      s.tick = end;
      return;
    }
    s.tick = next;
    if (next >= run.spawnAt) spawnTick(sim);
    const parties = run.parties;
    for (const p of parties) if (p.phase !== 'gone' && p.wake <= next) advance(sim, p);
    if (next % B.TPS === 0) everySecond(sim, next / B.TPS);
    if (next % (60 * B.TPS) === 0 && !stopped(sim)) minuteTick(sim);
  }
}
