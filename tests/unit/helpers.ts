import { B } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { newGame } from '../../src/sim/create';
import { makeHero } from '../../src/sim/heroes';
import { makeParty } from '../../src/sim/spawn';
import { makeApplicant, refreshTenant } from '../../src/sim/tenants';
import type { Hero, Party, Sim, Tenant } from '../../src/sim/types';
import { Bot, type Strategy } from '../../tools/sim/bot';

/** A new game with Kevin and the queue kept out of the way, and plenty of money. */
export function quietGame(seed = 1, gold = 1e6): Sim {
  const sim = newGame(seed);
  const run = sim.s.run;
  run.queue = [];
  run.legend.next = 1e12;
  run.spawnAt = 1e12;
  run.eventAt = 1e12;
  run.gold = gold;
  for (const key of ['tab.tenants', 'tab.shop', 'tab.upgrades', 'fixture.lair', 'fixture.shop']) run.unlocked[key] = 0;
  return sim;
}

/** A party standing in a room, as if they had walked there. */
export function partyAt(sim: Sim, heroes: Hero[], floor = 0, cell = 1): Party {
  const p = makeParty(sim, 'normal', heroes);
  p.phase = 'busy';
  p.floor = floor;
  p.cell = cell;
  sim.s.run.parties.push(p);
  return p;
}

export const hero = (sim: Sim, cls = 'knight', level = 1): Hero => makeHero(sim, cls, level);

/** Builds a lair and moves a tenant of this species and level in. */
export function lodge(sim: Sim, species: string, level: number, floor = 0, cell = 7): Tenant {
  const run = sim.s.run;
  if (!run.floors[floor]!.rooms[cell]!.dug) dispatch(sim, { do: 'dig', floor, cell });
  const built = dispatch(sim, { do: 'build', floor, cell, fix: 'lair' });
  if (!built.ok) throw new Error(built.why);
  const a = makeApplicant(sim);
  a.species = species;
  a.level = level;
  run.applicants.push(a);
  const hired = dispatch(sim, { do: 'hire', applicant: a.id, floor, cell });
  if (!hired.ok) throw new Error(hired.why);
  const t = run.tenants.at(-1)!;
  t.level = level;
  refreshTenant(sim, t);
  t.hp = t.maxHp;
  return t;
}

/** Lets a bot play for a while, in game minutes. */
export function play(sim: Sim, minutes: number, strategy: Strategy = 'balanced', seed = 1): Bot {
  const bot = new Bot(sim, strategy, seed);
  // The bot plays at up to 2.33x, so stop on game time rather than its own clock.
  const end = sim.s.tick + minutes * 60 * B.TPS;
  bot.play(1e9, () => sim.s.tick >= end);
  return bot;
}
