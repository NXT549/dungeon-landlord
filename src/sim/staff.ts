import { B, ITEMS, fixtureDef } from '../data';
import type { AutoId } from '../data/types';
import { acceptContract, claimContract, contractSlots } from './contracts';
import { mod } from './mods';
import { hasPile, collect, rearm, rearmCost, refill, upgradeCost, upgradeRoom } from './rooms';
import { isPaper, itemAvailable, restock } from './shop';
import { admit } from './spawn';
import { asTenant, hire, moodTarget } from './tenants';
import type { Room, Sim } from './types';

/** Every room in the building, with where it is. */
export function eachRoom(sim: Sim, fn: (room: Room, floor: number, cell: number) => void): void {
  const floors = sim.s.run.floors;
  for (let f = 0; f < floors.length; f++) {
    const rooms = floors[f]!.rooms;
    for (let c = 0; c < rooms.length; c++) fn(rooms[c]!, f, c);
  }
}

export function collectAll(sim: Sim): number {
  let total = 0;
  eachRoom(sim, (room, f, c) => {
    if (hasPile(room)) total += collect(sim, f, c);
  });
  return total;
}

/** Re-arms the emptiest traps first. Returns how many. */
export function rearmSome(sim: Sim, limit: number): number {
  const jobs: { f: number; c: number; left: number }[] = [];
  eachRoom(sim, (room, f, c) => {
    if (room.fix && room.on && fixtureDef(room.fix).trap && rearmCost(sim, f, c) > 0) jobs.push({ f, c, left: room.charges });
  });
  jobs.sort((a, b) => a.left - b.left || b.f - a.f);
  let n = 0;
  for (const j of jobs) {
    if (n >= limit) break;
    if (rearm(sim, j.f, j.c).ok) n++;
  }
  return n;
}

export function refillSome(sim: Sim, limit: number): number {
  let n = 0;
  eachRoom(sim, (room, f, c) => {
    if (n < limit && room.fix && room.on && !room.full && fixtureDef(room.fix).kind === 'bait' && refill(sim, f, c).ok) n++;
  });
  return n;
}

/** Tops shelves up to the level the player asked for. */
export function restockSome(sim: Sim, limit: number): number {
  const shop = sim.s.run.shop;
  let n = 0;
  for (const item of ITEMS) {
    if (n >= limit) break;
    if (isPaper(item) || !itemAvailable(sim, item)) continue;
    const want = shop.target[item.id] ?? 0;
    const have = shop.stock[item.id] ?? 0;
    if (have < want && restock(sim, item.id, want - have).ok) n++;
  }
  return n;
}

/** Puts the best-matched applicant in the first empty lair. */
export function letRoom(sim: Sim): boolean {
  const run = sim.s.run;
  if (run.applicants.length === 0) return false;
  let best: { id: number; f: number; c: number; score: number } | null = null;
  eachRoom(sim, (room, f, c) => {
    if (room.fix !== 'lair' || room.tenant > 0) return;
    for (const a of run.applicants) {
      const t = asTenant(sim, a, f, c);
      const score = moodTarget(sim, t) + t.level * 2 + t.rent * 30;
      if (moodTarget(sim, t) >= 45 && (!best || score > best.score)) best = { id: a.id, f, c, score };
    }
  });
  const pick = best as { id: number; f: number; c: number } | null;
  return pick !== null && hire(sim, pick.id, pick.f, pick.c).ok;
}

function fileContracts(sim: Sim): void {
  const run = sim.s.run;
  for (const c of [...run.contracts]) {
    if (c.state === 'done') claimContract(sim, c.id);
    else if (c.state === 'offer' && run.contracts.filter((x) => x.state === 'active').length < contractSlots(sim)) acceptContract(sim, c.id);
  }
}

/** Renovates the cheapest room, if it's small change. */
export function renovateCheapest(sim: Sim): boolean {
  let best = { cost: sim.s.run.gold * B.foremanShare, f: -1, c: -1 };
  eachRoom(sim, (room, f, c) => {
    if (!room.fix) return;
    const cost = upgradeCost(sim, f, c);
    if (cost < best.cost && !(fixtureDef(room.fix).kind === 'shop' && room.lvl >= 3) && room.lvl < Math.round(mod(sim, 'roomLevel', B.baseRoomLevel))) {
      best = { cost, f, c };
    }
  });
  return best.f >= 0 && upgradeRoom(sim, best.f, best.c).ok;
}

/** Seconds between one staff member's rounds. */
export function roundSeconds(sim: Sim, job: AutoId, level: number): number {
  const list: readonly number[] = B.rounds[job];
  return list[Math.min(level, list.length) - 1]! / mod(sim, 'staffSpeed', 1);
}

export const onDuty = (sim: Sim, job: AutoId): boolean =>
  (sim.mods.auto[job] ?? 0) > 0 && !sim.s.run.staffOff.includes(job) && (job !== 'gates' || sim.s.run.autoGates);

const JOBS: Record<AutoId, (sim: Sim) => void> = {
  gates: (sim) => void admit(sim),
  collect: (sim) => void collectAll(sim),
  rearm: (sim) => void rearmSome(sim, 2),
  restock: (sim) => void restockSome(sim, 3),
  bait: (sim) => void refillSome(sim, 2),
  letting: (sim) => void letRoom(sim),
  contracts: fileContracts,
  foreman: (sim) => void renovateCheapest(sim),
};

const NAMES = Object.keys(JOBS) as AutoId[];

/** Runs each job when its round comes up. Called once a second. */
export function staffTick(sim: Sim, second: number): void {
  for (const job of NAMES) {
    const level = sim.mods.auto[job] ?? 0;
    if (level === 0 || !onDuty(sim, job)) continue;
    if (second % Math.max(1, Math.round(roundSeconds(sim, job, level))) === 0) JOBS[job](sim);
  }
}

/** While you're out, the intern gets round to whatever nobody is paid to do. */
export function internTick(sim: Sim): void {
  for (const job of ['gates', 'collect', 'rearm', 'restock', 'bait'] as const) if (!onDuty(sim, job)) JOBS[job](sim);
}
