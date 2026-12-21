import { B, FIXTURES, fixtureDef, tenantDef, zoneAt } from '../data';
import type { FixtureDef } from '../data/types';
import { best, count, emit } from './core';
import { earn, spend } from './economy';
import { NEAR, entranceOf, exitOf } from './grid';
import { mod } from './mods';
import { trimRack } from './shop';
import { removeTenant } from './tenants';
import type { Floor, Line, Result, Room, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });

export const emptyRoom = (dug: boolean): Room => ({
  dug, fix: '', lvl: 1, on: true, charges: 0, full: false, tenant: 0, pile: 0, pileRent: 0, drops: [], flood: 0, spent: 0, kills: 0, fired: 0,
});

export function makeFloor(zone: number): Floor {
  const z = zoneAt(zone);
  return { zone, rooms: Array.from({ length: B.W * B.H }, (_, cell) => emptyRoom(z.dug.includes(cell))), rev: 1 };
}

export const floorAt = (sim: Sim, floor: number): Floor => sim.s.run.floors[floor]!;

// ---------------------------------------------------------------------------------------------
// What's allowed
// ---------------------------------------------------------------------------------------------

/** Whether the player can buy this at all yet, ignoring where it goes. */
export function fixtureAvailable(sim: Sim, def: FixtureDef): boolean {
  if (sim.s.run.unlocked[`fixture.${def.id}`] === undefined) return false;
  return !sim.mods.banKinds.includes(def.kind) && !sim.mods.banItems.includes(def.id);
}

export function whyNotBuild(sim: Sim, floor: number, cell: number, id: string): string {
  const def = fixtureDef(id);
  const f = sim.s.run.floors[floor];
  const room = f?.rooms[cell];
  if (!f || !room) return 'There’s nothing there.';
  if (!room.dug) return 'Dig the room out first.';
  if (cell === entranceOf(f.zone)) return 'That’s the lift. Heroes need somewhere to arrive.';
  if (cell === exitOf(f.zone)) return 'That’s the stairs. Keep them clear, for the paperwork.';
  if (room.fix) return 'Something’s already in there.';
  if (!fixtureAvailable(sim, def)) return 'You can’t build that yet.';
  if (f.zone < def.zone) return `Only from ${zoneAt(def.zone).code} down.`;
  if (def.perFloor !== undefined && f.rooms.filter((r) => r.fix === id).length >= def.perFloor) {
    return def.perFloor === 1 ? 'One per floor.' : `No more than ${def.perFloor} per floor.`;
  }
  return '';
}

export function whyNotDig(sim: Sim, floor: number, cell: number): string {
  const f = sim.s.run.floors[floor];
  const room = f?.rooms[cell];
  if (!f || !room) return 'There’s nothing there.';
  if (room.dug) return 'That’s already a room.';
  if (!NEAR[cell]!.some((n) => f.rooms[n]!.dug)) return 'Dig next to a room you already have.';
  return '';
}

// ---------------------------------------------------------------------------------------------
// Prices
// ---------------------------------------------------------------------------------------------

export function digCost(sim: Sim, floor: number, lines?: Line[]): number {
  const f = floorAt(sim, floor);
  const z = zoneAt(f.zone);
  const extra = f.rooms.filter((r) => r.dug).length - z.dug.length;
  lines?.push({ label: `Digging on ${z.code}`, op: '=', value: B.digCost * z.price, as: 'g' });
  if (extra > 0) lines?.push({ label: `${extra} rooms dug already`, op: 'x', value: B.digGrowth ** extra });
  return mod(sim, 'digCost', B.digCost * z.price * B.digGrowth ** extra, lines);
}

export function buildCost(sim: Sim, floor: number, id: string, lines?: Line[]): number {
  const def = fixtureDef(id);
  const f = floorAt(sim, floor);
  const z = zoneAt(f.zone);
  const same = f.rooms.filter((r) => r.fix === id).length;
  const growth = def.kind === 'lair' ? 1.3 : 1.15;
  lines?.push({ label: `${def.name} on ${z.code}`, op: '=', value: def.cost * z.price, as: 'g' });
  if (same > 0) lines?.push({ label: `You have ${same} here`, op: 'x', value: growth ** same });
  return mod(sim, 'buildCost', def.cost * z.price * growth ** same, lines);
}

export const maxRoomLevel = (sim: Sim): number => Math.round(mod(sim, 'roomLevel', B.baseRoomLevel));

export function upgradeCost(sim: Sim, floor: number, cell: number): number {
  const f = floorAt(sim, floor);
  const room = f.rooms[cell]!;
  if (!room.fix) return 0;
  const base = fixtureDef(room.fix).cost * zoneAt(f.zone).price;
  return mod(sim, 'buildCost', base * B.roomUpgradeBase * B.roomUpgrade ** (room.lvl - 1));
}

export const sellValue = (room: Room): number => room.spent * B.sellBack;

export function maxCharges(sim: Sim, room: Room): number {
  const trap = room.fix ? fixtureDef(room.fix).trap : undefined;
  return trap ? Math.round(mod(sim, 'trapCharges', trap.charges)) : 0;
}

/** Cost to fully reset a trap from where it is now. */
export function rearmCost(sim: Sim, floor: number, cell: number): number {
  const f = floorAt(sim, floor);
  const room = f.rooms[cell]!;
  const trap = room.fix ? fixtureDef(room.fix).trap : undefined;
  if (!trap) return 0;
  const missing = maxCharges(sim, room) - room.charges;
  if (missing <= 0) return 0;
  const perCharge = (fixtureDef(room.fix).cost * zoneAt(f.zone).price * trap.rearm) / trap.charges;
  return mod(sim, 'rearmCost', perCharge * missing * 1.15 ** (room.lvl - 1));
}

export function baitValue(floor: Floor, room: Room): number {
  const bait = room.fix ? fixtureDef(room.fix).bait : undefined;
  if (bait === undefined) return 0;
  return bait * B.wealthGrowth ** (zoneAt(floor.zone).baseLevel - 1) * B.baitPerLevel ** (room.lvl - 1);
}

export const baitCost = (sim: Sim, floor: number, cell: number): number => {
  const f = floorAt(sim, floor);
  return mod(sim, 'baitCost', baitValue(f, f.rooms[cell]!));
};

/** Damage of one hit, before the victim's armour. */
export function trapDamage(sim: Sim, floor: number, cell: number, lines?: Line[]): number {
  const f = floorAt(sim, floor);
  const room = f.rooms[cell]!;
  const def = fixtureDef(room.fix);
  const z = zoneAt(f.zone);
  let total = def.trap!.damage * B.powerGrowth ** (z.baseLevel - 1);
  lines?.push({ label: `${def.name} on ${z.code}`, op: '=', value: total });
  if (room.lvl > 1) {
    const lvl = B.trapPerLevel ** (room.lvl - 1);
    lines?.push({ label: `Level ${room.lvl}`, op: 'x', value: lvl });
    total *= lvl;
  }
  for (const n of NEAR[cell]!) {
    const t = f.rooms[n]!.tenant > 0 ? sim.tenants.get(f.rooms[n]!.tenant) : undefined;
    const buff = t && t.ko === 0 ? (tenantDef(t.species).trapBuff ?? 0) : 0;
    if (buff > 0) {
      lines?.push({ label: `${t!.name} has been tinkering`, op: 'x', value: 1 + buff });
      total *= 1 + buff;
    }
  }
  return mod(sim, 'trapDamage', total, lines);
}

// ---------------------------------------------------------------------------------------------
// Doing it
// ---------------------------------------------------------------------------------------------

export function dig(sim: Sim, floor: number, cell: number): Result {
  const why = whyNotDig(sim, floor, cell);
  if (why) return no(why);
  if (!spend(sim, 'Digging', digCost(sim, floor))) return no('You can’t afford the shovels.');
  digFree(sim, floor, cell);
  count(sim, 'dug');
  return { ok: true };
}

export function digFree(sim: Sim, floor: number, cell: number): void {
  const f = floorAt(sim, floor);
  f.rooms[cell] = emptyRoom(true);
  f.rev++;
  emit(sim, { t: 'build', floor, cell, what: 'dig' });
}

/** Puts a fixture in a room, ready to use. Used for both purchases and gifts. */
export function install(sim: Sim, floor: number, cell: number, id: string, cost = 0): void {
  const room = emptyRoom(true);
  room.fix = id;
  room.spent = cost;
  room.full = fixtureDef(id).kind === 'bait';
  floorAt(sim, floor).rooms[cell] = room;
  room.charges = maxCharges(sim, room);
  floorAt(sim, floor).rev++;
}

export function build(sim: Sim, floor: number, cell: number, id: string): Result {
  const why = whyNotBuild(sim, floor, cell, id);
  if (why) return no(why);
  const cost = buildCost(sim, floor, id);
  if (!spend(sim, 'Building', cost)) return no('You can’t afford that.');
  const old = floorAt(sim, floor).rooms[cell]!;
  install(sim, floor, cell, id, cost);
  const room = floorAt(sim, floor).rooms[cell]!;
  room.pile = old.pile;
  room.pileRent = old.pileRent;
  room.drops = old.drops;
  count(sim, 'built');
  count(sim, `built.${id}`);
  emit(sim, { t: 'build', floor, cell, what: 'build' });
  return { ok: true };
}

export function upgradeRoom(sim: Sim, floor: number, cell: number): Result {
  const room = sim.s.run.floors[floor]?.rooms[cell];
  if (!room?.fix) return no('There’s nothing there to upgrade.');
  if (fixtureDef(room.fix).kind === 'shop' && room.lvl >= 3) return no('It’s as nice as a counter gets.');
  if (room.lvl >= maxRoomLevel(sim)) return no('That needs a better renovation permit.');
  const cost = upgradeCost(sim, floor, cell);
  if (!spend(sim, 'Renovation', cost)) return no('You can’t afford the builders.');
  room.lvl++;
  room.spent += cost;
  count(sim, 'renovated');
  best(sim, 'best.room', room.lvl);
  emit(sim, { t: 'build', floor, cell, what: 'upgrade' });
  return { ok: true };
}

export function sellRoom(sim: Sim, floor: number, cell: number): Result {
  const f = sim.s.run.floors[floor];
  const room = f?.rooms[cell];
  if (!f || !room?.fix) return no('There’s nothing there to sell.');
  if (room.tenant > 0) {
    const t = sim.tenants.get(room.tenant);
    if (t) return no(`${t.name} lives there. Evict them or move them first.`);
  }
  const back = sellValue(room);
  const { pile, pileRent, drops } = room;
  f.rooms[cell] = { ...emptyRoom(true), pile, pileRent, drops };
  f.rev++;
  earn(sim, 'Refunds', back, true);
  emit(sim, { t: 'build', floor, cell, what: 'sell' });
  return { ok: true, note: 'Sold.' };
}

/** Moves a fixture, and whoever lives in it, to an empty room on the same floor. */
export function moveRoom(sim: Sim, floor: number, from: number, to: number): Result {
  const f = sim.s.run.floors[floor];
  const room = f?.rooms[from];
  const dest = f?.rooms[to];
  if (!f || !room?.fix || !dest) return no('There’s nothing there to move.');
  if (!dest.dug || dest.fix || to === entranceOf(f.zone) || to === exitOf(f.zone)) return no('Pick an empty room.');
  const t = room.tenant > 0 ? sim.tenants.get(room.tenant) : undefined;
  if (t && t.fight > 0) return no(`${t.name} is busy with a customer.`);
  const cost = moveCost(sim, floor, from);
  if (!spend(sim, 'Renovation', cost)) return no('You can’t afford the movers.');
  f.rooms[to] = { ...room, pile: dest.pile, pileRent: dest.pileRent, drops: dest.drops, flood: dest.flood };
  f.rooms[from] = { ...emptyRoom(true), pile: room.pile, pileRent: room.pileRent, drops: room.drops, flood: room.flood };
  if (t) t.cell = to;
  f.rev++;
  emit(sim, { t: 'build', floor, cell: to, what: 'build' });
  return { ok: true };
}

export function moveCost(sim: Sim, floor: number, cell: number): number {
  const f = floorAt(sim, floor);
  const room = f.rooms[cell]!;
  return room.fix ? fixtureDef(room.fix).cost * zoneAt(f.zone).price * B.moveCost : 0;
}

export function rearm(sim: Sim, floor: number, cell: number): Result {
  const room = sim.s.run.floors[floor]?.rooms[cell];
  if (!room?.fix || !fixtureDef(room.fix).trap) return no('That isn’t a trap.');
  const cost = rearmCost(sim, floor, cell);
  if (cost <= 0) return no('It’s already set.');
  if (!spend(sim, 'Re-arming', cost)) return no('You can’t afford the springs.');
  room.charges = maxCharges(sim, room);
  emit(sim, { t: 'build', floor, cell, what: 'rearm' });
  return { ok: true };
}

export function refill(sim: Sim, floor: number, cell: number): Result {
  const room = sim.s.run.floors[floor]?.rooms[cell];
  if (!room?.fix || fixtureDef(room.fix).bait === undefined) return no('That doesn’t hold treasure.');
  if (room.full) return no('It’s already full.');
  if (!spend(sim, 'Treasure', baitCost(sim, floor, cell))) return no('You can’t afford the treasure.');
  room.full = true;
  emit(sim, { t: 'build', floor, cell, what: 'stock' });
  return { ok: true };
}

/** Takes the gold and gear lying in a room. Returns the gold. */
export function collect(sim: Sim, floor: number, cell: number): number {
  const run = sim.s.run;
  const room = run.floors[floor]?.rooms[cell];
  if (!room || (room.pile <= 0 && room.pileRent <= 0 && room.drops.length === 0)) return 0;
  const gold = earn(sim, 'Trap takings', room.pile) + earn(sim, 'Rent', room.pileRent);
  room.pile = 0;
  room.pileRent = 0;
  if (room.drops.length > 0) {
    run.shop.rack.push(...room.drops);
    room.drops = [];
    trimRack(sim);
  }
  emit(sim, { t: 'gold', n: gold, floor, cell, why: 'pile' });
  return gold;
}

export const hasPile = (room: Room): boolean => room.pile > 0 || room.pileRent > 0 || room.drops.length > 0;

/** Fixtures that can go somewhere on this floor, for the Build panel. */
export const buildableOn = (sim: Sim, floor: number): FixtureDef[] =>
  FIXTURES.filter((def) => fixtureAvailable(sim, def) && def.zone <= floorAt(sim, floor).zone);

/** Evicts whoever lives there. The fixture stays. */
export function clearLair(sim: Sim, floor: number, cell: number): void {
  const t = sim.tenants.get(floorAt(sim, floor).rooms[cell]!.tenant);
  if (t) removeTenant(sim, t);
}
