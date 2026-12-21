import { B, heroDef, zoneAt } from '../data';
import type { HeroDef, PartyKind } from '../data/types';
import { INSPECTOR_NAMES, RESULT_QUIPS, ROYAL_NAMES } from '../data/flavour';
import { clamp, count, emit, fill, log, newId, now, secs } from './core';
import { demand, occupancy, queueCap } from './economy';
import { availableClasses, guildLevel, heroName, makeHero } from './heroes';
import { mod } from './mods';
import { enter, partyLevel } from './party';
import { callRegular, leaveQueue } from './regulars';
import { chance, pick, range, rnd, weighted } from './rng';
import type { Hero, Party, Sim } from './types';

/** Deepest open floor that takes people of this level. */
export function floorFor(sim: Sim, level: number): number {
  let best = 0;
  sim.s.run.floors.forEach((f, i) => {
    if (zoneAt(f.zone).minLevel <= level + 1) best = i;
  });
  return best;
}

export function makeParty(sim: Sim, kind: PartyKind, heroes: Hero[]): Party {
  const p: Party = {
    id: newId(sim), kind, heroes, phase: 'queue', floor: 0, startFloor: 0, cell: 0, to: -1, from: -1, t0: now(sim), t1: now(sim), wake: 0,
    seen: 0, steps: 0, leaving: 0, goal: -1, lost: 0, loot: 0, earned: 0, foes: [], helpAt: 0, stuck: false, waiting: false, nerve: 0,
    queuedAt: now(sim), shopped: false,
    facts: {
      kinds: [], traps: 0, fights: 0, empties: 0, amenities: 0, bought: 0, dear: 0, toll: false, wait: 0, paid: 0, fameBonus: 0, starBonus: 0,
      scare: '', scareCell: -1, scareFloor: 0, fallen: [], gear: 0, killer: 0,
    },
  };
  p.startFloor = floorFor(sim, partyLevel(p));
  return p;
}

function pickClass(sim: Sim, level: number, taken: string[]): HeroDef {
  const pool = availableClasses(sim).filter((d) => (d.minLevel ?? 1) <= level);
  return weighted(sim.s, 'spawn', pool, (d) => d.weight * (taken.includes(d.id) ? 0.35 : 1));
}

const wealth = (sim: Sim): number => (chance(sim.s, 'spawn', mod(sim, 'vip', 0.02)) ? 4 : 1);

function partySize(sim: Sim): number {
  const base = weighted(sim.s, 'spawn', [0, 1, 2, 3], (i) => B.sizeWeights[i]!) + 1;
  const extra = mod(sim, 'partySize', 0);
  return clamp(base + Math.floor(extra) + (chance(sim.s, 'spawn', extra % 1) ? 1 : 0), 1, 4);
}

/** Whoever happens to be passing. */
export function normalParty(sim: Sim): Party {
  const top = guildLevel(sim);
  const base = 1 + (top - 1) * rnd(sim.s, 'spawn') ** B.levelSkew;
  const size = partySize(sim);
  const heroes: Hero[] = [];
  const taken: string[] = [];
  const regular = callRegular(sim);
  if (regular) {
    regular.here = true;
    heroes.push(makeHero(sim, regular.cls, regular.level, { regular, wealth: wealth(sim) }));
    taken.push(regular.cls);
  }
  while (heroes.length < size) {
    const level = Math.max(1, base * range(sim.s, 'spawn', 0.93, 1.07));
    const def = pickClass(sim, level, taken);
    taken.push(def.id);
    heroes.push(makeHero(sim, def.id, level, { wealth: wealth(sim) }));
  }
  // The big ones walk in front.
  heroes.sort((a, b) => Number(heroDef(b.cls).front) - Number(heroDef(a.cls).front));
  return makeParty(sim, 'normal', heroes);
}

/** Parties that only turn up because of a letter. */
export function specialParty(sim: Sim, kind: PartyKind): Party {
  const s = sim.s;
  const top = Math.max(2, guildLevel(sim));
  const one = (cls: string, level: number, name?: string, rich = 1): Hero => makeHero(sim, cls, level, { name, wealth: rich });
  switch (kind) {
    case 'inspector':
      return makeParty(sim, kind, [one('inspector', top * 0.85, pick(s, 'text', INSPECTOR_NAMES))]);
    case 'royal':
      return makeParty(sim, kind, [
        one('knight', top, 'Royal Guard (Left)'),
        one('knight', top, 'Royal Guard (Right)'),
        one('royal', top * 0.9, pick(s, 'text', ROYAL_NAMES)),
        one('cleric', top, 'Royal Physician'),
      ]);
    case 'ghosts':
      return makeParty(sim, kind, ['knight', 'barbarian', 'wizard', 'rogue'].map((cls) => one(cls, top * 0.9, `The Late ${heroName(sim)}`)));
    case 'tour':
      return makeParty(sim, kind, ['hunter', 'bard', 'hunter', 'knight'].map((cls) => one(cls, 1 + (top - 1) * 0.7, undefined, 1.4)));
    default:
      return normalParty(sim);
  }
}

export function joinQueue(sim: Sim, p: Party, front = false): void {
  p.queuedAt = now(sim);
  if (front) sim.s.run.queue.unshift(p);
  else sim.s.run.queue.push(p);
}

export function scheduleSpawn(sim: Sim): void {
  sim.s.run.spawnAt = now(sim) + secs((60 / demand(sim)) * range(sim.s, 'spawn', 0.7, 1.3));
}

export function spawnTick(sim: Sim): void {
  if (sim.s.run.queue.length < queueCap(sim)) joinQueue(sim, normalParty(sim));
  else count(sim, 'turnedAway');
  scheduleSpawn(sim);
}

/** Nobody waits for ever. */
export function queueTick(sim: Sim): void {
  const run = sim.s.run;
  const limit = secs(mod(sim, 'patience', B.patience));
  const gone = run.queue.filter((p) => p.kind === 'normal' && now(sim) - p.queuedAt > limit);
  if (gone.length === 0) return;
  run.queue = run.queue.filter((p) => !gone.includes(p));
  for (const p of gone) {
    leaveQueue(sim, p);
    count(sim, 'walkouts');
    log(sim, 'raid', fill(pick(sim.s, 'text', RESULT_QUIPS.walkout), { n: p.heroes.length }));
  }
}

export const partiesOn = (sim: Sim, floor: number): number =>
  sim.s.run.parties.reduce((n, p) => n + (p.floor === floor && p.kind !== 'legend' ? 1 : 0), 0);

/** Opens the gates: everyone whose floor has room goes in. Returns how many parties did. */
export function admit(sim: Sim): number {
  const run = sim.s.run;
  if (run.queue.length === 0) return 0;
  const cap = occupancy(sim);
  const free = run.floors.map((_, i) => cap - partiesOn(sim, i));
  const staying: Party[] = [];
  const going: Party[] = [];
  for (const p of run.queue) {
    const floor = Math.min(p.startFloor, run.floors.length - 1);
    if (free[floor]! > 0) {
      free[floor] = free[floor]! - 1;
      going.push(p);
    } else staying.push(p);
  }
  run.queue = staying;
  for (const p of going) enter(sim, p, Math.min(p.startFloor, run.floors.length - 1));
  return going.length;
}

// ---------------------------------------------------------------------------------------------
// Kevin
// ---------------------------------------------------------------------------------------------

export function makeKevin(sim: Sim): Hero {
  const l = sim.s.run.legend;
  return makeHero(sim, 'legend', Math.floor(l.level), { name: l.name });
}

/** He doesn't queue. He's very polite about it. */
export function summonLegend(sim: Sim): boolean {
  const l = sim.s.run.legend;
  if (l.here || l.atDoor) return false;
  l.here = true;
  const p = makeParty(sim, 'legend', [makeKevin(sim)]);
  log(sim, 'legend', l.level < 10 ? `${l.name} is here. He’s brought his own lunch.` : `${l.name} is here, and he’s been practising.`);
  emit(sim, { t: 'legend', what: 'arrive' });
  enter(sim, p, 0);
  return true;
}

export function legendTick(sim: Sim): void {
  const l = sim.s.run.legend;
  if (!l.here && !l.atDoor && now(sim) >= l.next) summonLegend(sim);
}
