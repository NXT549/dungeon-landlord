import { B } from '../data/balance';
import { secs, stat } from './core';
import { offlineRate } from './economy';
import { mod } from './mods';
import { internTick } from './staff';
import { step } from './step';
import type { Line, Sim } from './types';

/** Longest absence that still counts, in seconds. */
export const offlineCap = (sim: Sim, lines?: Line[]): number => {
  lines?.push({ label: 'Hours anyone will keep going', op: '=', value: B.offlineCap });
  return mod(sim, 'offlineCap', B.offlineCap, lines) * 3600;
};

/** What happened while the player was out. */
export interface AwayReport {
  /** Real seconds away, and how many of those the dungeon kept running. */
  away: number;
  counted: number;
  rate: number;
  gold: number;
  spent: number;
  fame: number;
  raids: number;
  kills: number;
  survivors: number;
  gear: number;
  stolen: number;
  movedOut: number;
  legendFrom: number;
  legendTo: number;
  news: string[];
}

const KEYS = ['raids', 'kills', 'survivors', 'gearFound', 'stolen', 'movedOut', 'goldEarned', 'goldSpent'] as const;

/**
 * Catches up on time away by running the real simulation, with nobody watching. Chores without
 * staff fall to the intern, letters stay in the post, and Kevin waits before finishing the job.
 */
export function catchUp(sim: Sim, seconds: number): AwayReport {
  const run = sim.s.run;
  const counted = Math.floor(Math.max(0, Math.min(seconds, offlineCap(sim))));
  const before = KEYS.map((k) => stat(sim.s, k));
  const fame = run.fame;
  const legendFrom = Math.floor(run.legend.level);
  const lastLog = run.log.at(-1)?.id ?? 0;

  sim.live = false;
  sim.offline = true;
  // A letter nobody opened goes back in the pile.
  run.event = null;
  let left = counted * B.TPS;
  const round = secs(B.internSeconds);
  while (left > 0) {
    const n = Math.min(round, left);
    step(sim, n);
    internTick(sim);
    left -= n;
  }
  sim.live = true;
  sim.offline = false;
  // Let the player take their coat off before anything else arrives.
  run.eventAt = Math.max(run.eventAt, sim.s.tick + secs(90));

  const gained = (k: (typeof KEYS)[number]): number => stat(sim.s, k) - before[KEYS.indexOf(k)]!;
  return {
    away: seconds,
    counted,
    rate: offlineRate(sim),
    gold: gained('goldEarned'),
    spent: gained('goldSpent'),
    fame: run.fame - fame,
    raids: gained('raids'),
    kills: gained('kills'),
    survivors: gained('survivors'),
    gear: gained('gearFound'),
    stolen: gained('stolen'),
    movedOut: gained('movedOut'),
    legendFrom,
    legendTo: Math.floor(run.legend.level),
    news: run.log
      .filter((e) => e.id > lastLog && (e.kind === 'news' || e.kind === 'tenant' || e.kind === 'legend'))
      .slice(-6)
      .map((e) => e.text),
  };
}
