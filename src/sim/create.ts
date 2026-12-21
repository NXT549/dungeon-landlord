import { B, PERK_START, charterDef, fixtureDef } from '../data';
import { DUNGEON_NAMES, KEVINS } from '../data/flavour';
import { newId, now, secs } from './core';
import { makeHero } from './heroes';
import { buildMods, refreshMods } from './mods';
import { checkUnlocks } from './progress';
import { pick, seedStreams } from './rng';
import { digFree, install, makeFloor } from './rooms';
import { joinQueue, makeKevin, makeParty } from './spawn';
import { hire, indexTenants } from './tenants';
import type { GameState, Ledger, Meta, Run, Sim } from './types';

/** Bump when the shape of GameState changes, and add a migration in src/sim/save. */
export const SAVE_VERSION = 3;

const emptyLedger = (): Ledger => ({ inn: {}, out: {}, minIn: {}, minOut: {}, history: [], rate: 0, fameRate: 0, minFame: 0 });

export const blankMeta = (): Meta => ({
  deeds: 0, deedsEarned: 0, perks: {}, runs: [], stats: {}, achievements: [], curios: {}, known: [], tips: [], between: false,
  keepsake: { tenant: null, gear: [] },
});

export function blankRun(n: number, name: string, charter: string, tick: number): Run {
  return {
    n, name, charter,
    gold: B.startGold, fame: 0, peakFame: 0, favours: 0, fee: 1,
    floors: [makeFloor(0)], queue: [], parties: [], tenants: [], applicants: [], listingAt: tick,
    shop: {
      stock: {}, target: {}, rack: [],
      markup: { weapon: 1, armor: 1, trinket: 1, consumable: 1, used: 1 },
    },
    upgrades: {}, unlocked: {}, goals: [], contracts: [], contractAt: tick, event: null,
    eventAt: tick + secs(B.letterFirst), lastEvents: [], boosts: [],
    legend: {
      name: KEVINS[(n - 1) % KEVINS.length]!, level: 1, visits: 0, kos: 0, next: tick + secs(B.legendEvery), best: 0, bestFloor: 0,
      history: [], appeals: 0, atDoor: false, here: false,
    },
    regulars: [], reviews: [], log: [], stats: {}, ledger: emptyLedger(), outcomes: [], recentStars: [],
    spawnAt: tick + secs(16), autoGates: true, staffOff: [], startedAt: tick,
  };
}

/** Wraps a plain state with the lookups the rules need. Used for new games and loaded ones. */
export function attach(s: GameState): Sim {
  const sim: Sim = { s, mods: buildMods(s), out: [], live: true, offline: false, tenants: new Map() };
  indexTenants(sim);
  return sim;
}

/** Fittings from the Good Bones perk. */
function goodBones(sim: Sim, level: number): void {
  const put = (cell: number, fix: string): void => {
    if (sim.mods.banKinds.includes(fixtureDef(fix).kind) || sim.mods.banItems.includes(fix)) return;
    if (!sim.s.run.floors[0]!.rooms[cell]!.dug) digFree(sim, 0, cell);
    install(sim, 0, cell, fix);
  };
  put(6, 'spikes');
  put(2, 'chest');
  put(12, 'lair');
  put(13, 'spikes');
  digFree(sim, 0, 11);
  if (level < 2) return;
  put(1, 'shop');
  put(7, 'darts');
  put(8, 'lair');
  put(17, 'chest');
  for (const cell of [6, 13, 7, 12, 8]) {
    const room = sim.s.run.floors[0]!.rooms[cell]!;
    if (room.fix) room.lvl = 3;
  }
}

const STAFF_BY_LEVEL = [[], ['doorman', 'janitor'], ['doorman', 'janitor', 'technician', 'clerk'], ['doorman', 'janitor', 'technician', 'clerk', 'baiter']];

/** Signs the lease on a new building. Perks decide what's already in it. */
export function startRun(sim: Sim, charter: string, name: string): void {
  const s = sim.s;
  const { meta } = s;
  const perk = (id: string): number => meta.perks[id] ?? 0;
  s.run = blankRun(meta.runs.length + 1, name, charterDef(charter).id, s.tick);
  meta.between = false;
  const run = s.run;
  run.gold += PERK_START.gold[Math.min(perk('inheritance'), PERK_START.gold.length - 1)]!;
  run.fame = PERK_START.fame[Math.min(perk('reputation'), PERK_START.fame.length - 1)]!;
  run.peakFame = run.fame;
  for (const id of STAFF_BY_LEVEL[Math.min(perk('staffed'), 3)]!) run.upgrades[id] = 1;
  indexTenants(sim);
  refreshMods(sim);

  const wasLive = sim.live;
  sim.live = false;
  if (perk('goodbones') > 0) goodBones(sim, perk('goodbones'));
  moveInKeepsakes(sim);
  checkUnlocks(sim);
  openingDay(sim);
  sim.live = wasLive;
}

function moveInKeepsakes(sim: Sim): void {
  const { run, meta } = sim.s;
  const { tenant, gear } = meta.keepsake;
  const keep = [0, 2, 5][Math.min(meta.perks.heirlooms ?? 0, 2)]!;
  run.shop.rack.push(...gear.slice(0, keep).map((g) => ({ ...g, id: newId(sim) })));
  if (tenant && (meta.perks.sitting ?? 0) > 0) {
    const floor = run.floors[0]!;
    let cell = floor.rooms.findIndex((r) => r.fix === 'lair' && r.tenant === 0);
    if (cell < 0) {
      cell = 12;
      install(sim, 0, cell, 'lair');
    }
    // The lair has to be good enough for someone of their standing.
    floor.rooms[cell]!.lvl = Math.max(floor.rooms[cell]!.lvl, Math.ceil(tenant.level / 4));
    const id = newId(sim);
    run.applicants.push({
      id, name: tenant.name, species: tenant.species, level: Math.max(1, Math.round(tenant.level / 2)), traits: tenant.traits, rent: tenant.offered,
      previous: 'The last place.', reason: 'You.', expires: now(sim) + secs(60),
    });
    hire(sim, id, 0, cell);
  }
  meta.keepsake = { tenant: null, gear: [] };
}

/** The first customers: a boy with a packed lunch, and whoever agreed to mind him. */
function openingDay(sim: Sim): void {
  const l = sim.s.run.legend;
  const minder = makeHero(sim, 'knight', 1, { wealth: 1.3 });
  l.here = true;
  joinQueue(sim, makeParty(sim, 'legend', [minder, makeKevin(sim)]));
}

export function newGame(seed: number): Sim {
  const s: GameState = {
    v: SAVE_VERSION, seed, rng: seedStreams(seed), tick: 0, nextId: 1,
    run: blankRun(1, '', 'standard', 0),
    meta: blankMeta(),
  };
  const sim = attach(s);
  startRun(sim, 'standard', pick(s, 'text', DUNGEON_NAMES));
  return sim;
}
