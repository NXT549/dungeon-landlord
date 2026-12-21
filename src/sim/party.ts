import { B, fixtureDef, heroDef, zoneAt } from '../data';
import type { FixtureDef } from '../data/types';
import { HERO_SAYS, STOLEN } from '../data/flavour';
import { aliveCount, fightTick, hurtHero, nerveBreaks, poisonHero, startFight, tenantAct } from './combat';
import { count, emit, fill, log, now, secs } from './core';
import { earn, showGold, ticket } from './economy';
import { num } from './format';
import { distances, entranceOf, exitOf, stepTowards } from './grid';
import { skillsOf } from './heroes';
import { mod } from './mods';
import { finish } from './outcome';
import { chance, int, pick, range } from './rng';
import { baitValue, trapDamage } from './rooms';
import { chooseNext } from './route';
import { visitShop, visitVending } from './shop';
import type { Floor, Hero, Party, Room, Sim } from './types';

/**
 * A raid, one event at a time. A party does nothing until its `wake` tick, so a quiet dungeon costs
 * nothing to simulate and twelve hours away runs through the same code as live play.
 */

const bit = (cell: number): number => 1 << cell;
const alive = (p: Party): Hero[] => p.heroes.filter((h) => h.alive);

export function partyHealth(p: Party): number {
  let hp = 0;
  let max = 0;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    hp += h.hp;
    max += h.maxHp;
  }
  return max > 0 ? hp / max : 0;
}

export const partyLevel = (p: Party): number => p.heroes.reduce((sum, h) => sum + h.level, 0) / p.heroes.length;

// ---------------------------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------------------------

function pause(sim: Sim, p: Party, seconds: number): void {
  p.phase = 'busy';
  p.t0 = now(sim);
  p.t1 = p.t0 + secs(seconds);
  p.wake = p.t1;
}

function walkTo(sim: Sim, p: Party, to: number): void {
  let speed = 0;
  let n = 0;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    speed += heroDef(h.cls).speed ?? 1;
    n++;
  }
  speed = (speed / Math.max(1, n)) * mod(sim, 'walk', 1) * (p.leaving === 2 ? B.fleeSpeed : 1);
  p.phase = 'walk';
  p.to = to;
  p.t0 = now(sim);
  p.t1 = p.t0 + secs(B.walk / speed);
  p.wake = p.t1;
}

/** Heroes talk, but only when somebody is there to hear it. */
export function say(sim: Sim, p: Party, lines: readonly string[], odds: number): void {
  if (!sim.live || !chance(sim.s, 'text', odds)) return;
  const who = alive(p);
  const h = who[int(sim.s, 'text', who.length)];
  if (h) emit(sim, { t: 'say', party: p.id, hero: h.id, text: pick(sim.s, 'text', lines) });
}

const note = (p: Party, kind: string): void => {
  if (!p.facts.kinds.includes(kind)) p.facts.kinds.push(kind);
};

// ---------------------------------------------------------------------------------------------
// Coming in and going down
// ---------------------------------------------------------------------------------------------

function settle(sim: Sim, p: Party, floor: number): void {
  p.floor = floor;
  p.cell = entranceOf(sim.s.run.floors[floor]!.zone);
  p.to = -1;
  p.from = -1;
  p.seen = bit(p.cell);
  p.steps = 0;
  p.leaving = 0;
  p.goal = -1;
  p.shopped = false;
  p.waiting = false;
  pause(sim, p, 1.1);
}

function payTicket(sim: Sim, p: Party): void {
  const price = ticket(sim, sim.s.run.floors[p.floor]!.zone);
  let paid = 0;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    // Children and Legends go half price. He still has the card.
    const due = Math.min(h.purse, h.cls === 'legend' ? price / 2 : price);
    h.purse -= due;
    paid += due;
  }
  const got = earn(sim, 'Tickets', paid);
  p.earned += got;
  p.facts.paid += paid;
  showGold(sim, got, p.floor, p.cell, 'ticket');
}

export function enter(sim: Sim, p: Party, floor: number): void {
  p.startFloor = floor;
  p.facts.wait = (now(sim) - p.queuedAt) / B.TPS;
  settle(sim, p, floor);
  sim.s.run.parties.push(p);
  payTicket(sim, p);
  // Per-floor counts let a new floor's extras arrive as it gets busy, not all at once.
  count(sim, `raids.f${floor + 1}`);
  emit(sim, { t: 'enter', party: p.id });
  say(sim, p, p.kind === 'legend' ? HERO_SAYS.kevin : HERO_SAYS.enter, 0.6);
}

/** They've reached the stairs. On to the next floor, or home for tea? */
function reachStairs(sim: Sim, p: Party): void {
  const run = sim.s.run;
  count(sim, 'cleared');
  const next = run.floors[p.floor + 1];
  if (next) {
    if (p.kind === 'legend') {
      const k = p.heroes.find((h) => h.cls === 'legend');
      if (k) k.hp = Math.min(k.maxHp, k.hp + k.maxHp * B.legendSnack);
      settle(sim, p, p.floor + 1);
      payTicket(sim, p);
      return;
    }
    const price = ticket(sim, next.zone);
    const keen = partyHealth(p) >= 0.6 && partyLevel(p) >= zoneAt(next.zone).minLevel - 3;
    if (keen && p.kind === 'normal' && alive(p).every((h) => h.purse >= price)) {
      settle(sim, p, p.floor + 1);
      payTicket(sim, p);
      return;
    }
  }
  finish(sim, p, 'out');
}

/** Runs for the nearest way out. */
export function flee(sim: Sim, p: Party): void {
  say(sim, p, HERO_SAYS.flee, 0.8);
  const bomber = p.heroes.find((h) => h.alive && h.smoke);
  if (bomber) {
    bomber.smoke = false;
    finish(sim, p, 'fled');
    return;
  }
  const floor = sim.s.run.floors[p.floor]!;
  const entrance = entranceOf(floor.zone);
  const exit = exitOf(floor.zone);
  p.leaving = 2;
  p.goal = distances(floor, entrance)[p.cell]! <= distances(floor, exit)[p.cell]! ? entrance : exit;
  moveOn(sim, p);
}

// ---------------------------------------------------------------------------------------------
// The loop
// ---------------------------------------------------------------------------------------------

/** Called when a party's `wake` tick comes round. */
export function advance(sim: Sim, p: Party): void {
  switch (p.phase) {
    case 'walk':
      arrive(sim, p);
      return;
    case 'busy':
      if (p.waiting) lookIn(sim, p, false);
      else moveOn(sim, p);
      return;
    case 'fight': {
      const result = fightTick(sim, p);
      if (result === 'dead') finish(sim, p, 'dead');
      else if (result === 'flee') flee(sim, p);
      else if (result === 'won') {
        say(sim, p, p.kind === 'legend' ? HERO_SAYS.kevin : HERO_SAYS.win, 0.4);
        pause(sim, p, 0.9);
      }
      return;
    }
    default:
      return;
  }
}

/** The shop comes first, while they still have money and arms. */
function wayToShop(p: Party, floor: Floor): number {
  if (p.shopped || p.leaving !== 0 || p.kind === 'legend') return -1;
  const shop = floor.rooms.findIndex((r) => r.fix === 'shop' && r.on);
  if (shop < 0 || distances(floor, shop)[p.cell]! >= 99) {
    p.shopped = true;
    return -1;
  }
  return stepTowards(floor, p.cell, shop);
}

function moveOn(sim: Sim, p: Party): void {
  const floor = sim.s.run.floors[p.floor]!;
  if (p.leaving === 2 && p.cell === p.goal) {
    finish(sim, p, 'fled');
    return;
  }
  if (p.leaving !== 2 && p.cell === exitOf(floor.zone)) {
    reachStairs(sim, p);
    return;
  }
  const shop = wayToShop(p, floor);
  const to = shop >= 0 && shop !== p.cell ? shop : chooseNext(sim, p);
  if (to === p.cell) {
    finish(sim, p, p.leaving === 2 ? 'fled' : 'out');
    return;
  }
  walkTo(sim, p, to);
}

function arrive(sim: Sim, p: Party): void {
  p.from = p.cell;
  p.cell = p.to;
  p.to = -1;
  const fresh = (p.seen & bit(p.cell)) === 0;
  p.seen |= bit(p.cell);
  p.steps++;
  for (const h of p.heroes) {
    if (!h.alive || h.dotN === 0) continue;
    h.dotN--;
    hurtHero(sim, p, h, h.dot, { by: 'poison' }, 'poison');
  }
  if (aliveCount(p) === 0) {
    finish(sim, p, 'dead');
    return;
  }
  if (fresh && p.leaving !== 2 && p.kind !== 'legend') pocket(sim, p);
  lookIn(sim, p, fresh);
}

/** Finders keepers. */
function pocket(sim: Sim, p: Party): void {
  const room = sim.s.run.floors[p.floor]!.rooms[p.cell]!;
  const n = room.pile + room.pileRent;
  if (n <= 0) return;
  room.pile = 0;
  room.pileRent = 0;
  p.loot += n;
  count(sim, 'stolen');
  emit(sim, { t: 'steal', floor: p.floor, cell: p.cell, n });
  const thief = alive(p)[0]!;
  if (sim.live) log(sim, 'raid', fill(pick(sim.s, 'text', STOLEN), { h: thief.name, g: `${num(n)} gold` }), { where: zoneAt(p.floor).code });
}

function lookIn(sim: Sim, p: Party, fresh: boolean): void {
  p.waiting = false;
  const floor = sim.s.run.floors[p.floor]!;
  const room = floor.rooms[p.cell]!;
  if (!room.fix || !room.on) {
    if (fresh && p.cell !== entranceOf(floor.zone) && p.cell !== exitOf(floor.zone)) p.facts.empties++;
    moveOn(sim, p);
    return;
  }
  const def = fixtureDef(room.fix);
  if (p.leaving === 2) {
    runPast(sim, p, room, def);
    return;
  }
  switch (def.kind) {
    case 'trap':
      meetTrap(sim, p, room, def);
      return;
    case 'lair':
      meetTenant(sim, p, room, fresh);
      return;
    case 'bait':
      note(p, def.id);
      if (room.full && p.kind !== 'legend') takeBait(sim, p, floor, room);
      else moveOn(sim, p);
      return;
    case 'shop':
      if (p.shopped || p.kind === 'legend') moveOn(sim, p);
      else {
        p.shopped = true;
        note(p, def.id);
        const bought = visitShop(sim, p, room.lvl);
        emit(sim, { t: 'use', party: p.id, floor: p.floor, cell: p.cell, fix: def.id });
        if (bought > 0) say(sim, p, HERO_SAYS.shop, 0.5);
        pause(sim, p, B.shopPause);
      }
      return;
    case 'amenity':
      note(p, def.id);
      useAmenity(sim, p, room, def, fresh);
      return;
  }
}

function takeBait(sim: Sim, p: Party, floor: Floor, room: Room): void {
  room.full = false;
  p.loot += baitValue(floor, room);
  count(sim, 'baitTaken');
  emit(sim, { t: 'bait', floor: p.floor, cell: p.cell, party: p.id });
  say(sim, p, HERO_SAYS.loot, 0.5);
  pause(sim, p, B.lootPause);
}

function meetTenant(sim: Sim, p: Party, room: Room, fresh: boolean): void {
  const t = sim.tenants.get(room.tenant);
  if (!t) {
    if (fresh) p.facts.empties++;
    moveOn(sim, p);
    return;
  }
  note(p, t.species);
  if (t.ko > 0) {
    moveOn(sim, p);
    return;
  }
  if (t.fight > 0 && sim.s.run.parties.some((q) => q.id === t.fight)) {
    // Somebody's already in there. Form an orderly queue.
    p.waiting = true;
    pause(sim, p, 1);
    return;
  }
  startFight(sim, p, t);
}

// ---------------------------------------------------------------------------------------------
// Traps
// ---------------------------------------------------------------------------------------------

function meetTrap(sim: Sim, p: Party, room: Room, def: FixtureDef): void {
  note(p, def.id);
  if (room.charges <= 0) {
    moveOn(sim, p);
    return;
  }
  const s = sim.s;
  const stealth = mod(sim, 'stealth', 0);
  let disarm = 0;
  let detect = 0;
  for (const h of p.heroes) {
    if (!h.alive) continue;
    disarm = Math.max(disarm, heroDef(h.cls).disarm ?? 0);
    detect = Math.max(detect, heroDef(h.cls).detect ?? 0);
  }
  if (disarm > 0 && chance(s, 'world', Math.max(0.05, disarm - stealth))) {
    room.charges = 0;
    count(sim, 'disarmed');
    emit(sim, { t: 'trap', floor: p.floor, cell: p.cell, fix: def.id, how: 'disarm' });
    pause(sim, p, B.trapPause);
    return;
  }
  if (detect > 0 && chance(s, 'world', Math.max(0.03, detect - stealth))) {
    emit(sim, { t: 'trap', floor: p.floor, cell: p.cell, fix: def.id, how: 'spot' });
    pause(sim, p, 0.7);
    return;
  }
  fireTrap(sim, p, room, def);
  if (aliveCount(p) === 0) {
    finish(sim, p, 'dead');
    return;
  }
  say(sim, p, HERO_SAYS.trap, 0.3);
  const spec = def.trap!;
  if (spec.loop) {
    p.cell = entranceOf(sim.s.run.floors[p.floor]!.zone);
    p.from = -1;
  }
  p.stuck = spec.hold !== undefined || spec.loop === true;
  if (nerveBreaks(sim, p)) {
    flee(sim, p);
    return;
  }
  pause(sim, p, B.trapPause + (spec.hold ?? 0));
}

function fireTrap(sim: Sim, p: Party, room: Room, def: FixtureDef): void {
  const s = sim.s;
  const spec = def.trap!;
  let damage = trapDamage(sim, p.floor, p.cell);
  room.charges--;
  room.fired++;
  count(sim, 'trapsFired');
  p.facts.traps++;
  p.facts.scare = def.name;
  p.facts.scareCell = p.cell;
  p.facts.scareFloor = p.floor;
  emit(sim, { t: 'trap', floor: p.floor, cell: p.cell, fix: def.id, how: 'fire' });

  const poker = p.heroes.find((h) => h.alive && h.pole);
  if (poker) {
    poker.pole = false;
    damage *= 0.5;
  }
  const hit = (h: Hero): void => {
    const k = skillsOf(h);
    if (k.dodge > 0 && chance(s, 'fight', k.dodge)) {
      emit(sim, { t: 'hit', side: 'hero', party: p.id, id: h.id, n: 0, how: 'miss' });
      return;
    }
    const n = damage * range(s, 'fight', 0.85, 1.15) * (1 - k.guard);
    if (!hurtHero(sim, p, h, n, { by: 'trap', fix: def.id }, 'hit') && spec.poison) poisonHero(h, (n * spec.poison) / 3);
  };
  if (spec.target === 'all') for (const h of alive(p)) hit(h);
  else {
    for (let i = 0; i < (spec.hits ?? 1); i++) {
      const standing = alive(p);
      if (standing.length === 0) break;
      const front = standing.filter((h) => heroDef(h.cls).front);
      const pool = spec.target === 'front' && front.length > 0 ? front : standing;
      hit(pool[int(s, 'fight', pool.length)]!);
    }
  }
  if (spec.fear) p.nerve = Math.min(0.35, p.nerve + spec.fear);
}

/** Fleeing parties don't look where they're going. */
function runPast(sim: Sim, p: Party, room: Room, def: FixtureDef): void {
  if (def.kind === 'trap' && room.charges > 0 && chance(sim.s, 'world', 0.5)) fireTrap(sim, p, room, def);
  else if (def.kind === 'lair') {
    const t = sim.tenants.get(room.tenant);
    if (t && t.ko === 0 && t.fight === 0 && chance(sim.s, 'world', 0.6)) tenantAct(sim, p, t);
  }
  if (aliveCount(p) === 0) finish(sim, p, 'dead');
  else moveOn(sim, p);
}

// ---------------------------------------------------------------------------------------------
// Amenities
// ---------------------------------------------------------------------------------------------

function useAmenity(sim: Sim, p: Party, room: Room, def: FixtureDef, fresh: boolean): void {
  const a = def.amenity!;
  const bonus = 1 + 0.2 * (room.lvl - 1);
  const price = ticket(sim, sim.s.run.floors[p.floor]!.zone);
  let used = false;
  let paid = 0;

  if (a.heal !== undefined) {
    for (const h of p.heroes) {
      if (!h.alive || h.hp > h.maxHp * 0.94) continue;
      const due = Math.min(h.purse, price * (a.price ?? 0));
      h.purse -= due;
      paid += due;
      const heal = h.maxHp * a.heal * bonus;
      h.hp = Math.min(h.maxHp, h.hp + heal);
      emit(sim, { t: 'hit', side: 'hero', party: p.id, id: h.id, n: heal, how: 'heal' });
      used = true;
    }
  }
  if (a.sellsPotions && visitVending(sim, p) > 0) used = true;
  if (fresh && a.toll !== undefined) {
    for (const h of p.heroes) {
      if (!h.alive) continue;
      const due = Math.min(h.purse, price * a.toll * bonus);
      h.purse -= due;
      paid += due;
    }
    p.facts.toll = true;
    used = true;
  }
  if (fresh && a.fame !== undefined) {
    p.facts.fameBonus += a.fame * bonus;
    used = true;
  }
  if (fresh || used) p.facts.starBonus += a.stars ?? 0;

  if (paid > 0) {
    const got = earn(sim, 'Amenities', paid);
    p.earned += got;
    showGold(sim, got, p.floor, p.cell, 'amenity');
  }
  if (!used) {
    moveOn(sim, p);
    return;
  }
  p.facts.amenities++;
  emit(sim, { t: 'use', party: p.id, floor: p.floor, cell: p.cell, fix: def.id });
  pause(sim, p, B.usePause);
}
