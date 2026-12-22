import { B } from '../data';
import { buildMods } from './mods';
import { checkUnlocks } from './progress';
import { seedStreams } from './rng';
import type { GameState, Meta, Run, Sim } from './types';

/** Bump when the shape of GameState changes, and add a migration in src/sim/save. */
export const SAVE_VERSION = 7;

export const blankMeta = (): Meta => ({ stats: {}, crowns: 0, spent: 0, perks: [], achievements: [], reigns: [], crowned: null });

export const blankRun = (n: number, tick: number): Run => ({
  n,
  gold: B.startGold,
  earned: 0,
  // You inherited one tap. It mostly works.
  owned: { ale: 1 },
  timers: {},
  managers: [],
  upgrades: [],
  stewards: {},
  purse: 0,
  renown: 0,
  gear: 0,
  quests: {},
  traps: {},
  clerk: false,
  regions: [],
  willing: [],
  priceWar: null,
  war: null,
  raid: null,
  raidIn: 0,
  notoriety: 0,
  wounded: 0,
  marshal: false,
  goals: [],
  unlocked: {},
  stats: {},
  startedAt: tick,
});

/** Wraps a plain state with what the rules need. Used for new games and loaded ones. */
export function attach(s: GameState): Sim {
  return { s, mods: buildMods(s), out: [], live: true, offline: false };
}

export function newGame(seed: number): Sim {
  const sim = attach({ v: SAVE_VERSION, seed, rng: seedStreams(seed), tick: 0, run: blankRun(1, 0), meta: blankMeta() });
  checkUnlocks(sim);
  return sim;
}
