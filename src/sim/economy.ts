import { B, UPGRADES, zoneAt } from '../data';
import { best, clamp, count, emit, gauge, lerp, now, stat } from './core';
import { mod } from './mods';
import type { Line, Sim } from './types';

export type InKey =
  | 'Tickets' | 'Shop' | 'Second-hand' | 'Trap takings' | 'Rent' | 'Amenities' | 'Souvenirs' | 'Insurance' | 'Scrap' | 'Lunch money' | 'Goals' | 'Contracts' | 'Letters' | 'Refunds';
export type OutKey =
  | 'Digging' | 'Building' | 'Renovation' | 'Stock' | 'Re-arming' | 'Treasure' | 'Upkeep' | 'Wages' | 'Upgrades' | 'New floors' | 'Tenants' | 'Letters' | 'Legal fees';

/** How much of normal income arrives while the player is away. */
export function offlineRate(sim: Sim, lines?: Line[]): number {
  lines?.push({ label: 'Without you there', op: '=', value: B.offlineRate, as: '%' });
  return Math.min(1, mod(sim, 'offlineRate', B.offlineRate, lines));
}

/**
 * Every coin that comes in goes through here, so the Ledger always balances.
 * `raw` skips income bonuses: refunds and rewards aren't income.
 */
export function earn(sim: Sim, key: InKey, amount: number, raw = false): number {
  if (!(amount > 0)) return 0;
  const n = raw ? amount : amount * (sim.mods.mul.goldGain ?? 1) * (sim.offline ? offlineRate(sim) : 1);
  const run = sim.s.run;
  run.gold += n;
  const l = run.ledger;
  l.inn[key] = (l.inn[key] ?? 0) + n;
  l.minIn[key] = (l.minIn[key] ?? 0) + n;
  if (key !== 'Refunds') count(sim, 'goldEarned', n);
  return n;
}

export function book(sim: Sim, key: OutKey, amount: number): void {
  const l = sim.s.run.ledger;
  l.out[key] = (l.out[key] ?? 0) + amount;
  l.minOut[key] = (l.minOut[key] ?? 0) + amount;
}

export function spend(sim: Sim, key: OutKey, amount: number): boolean {
  if (sim.s.run.gold < amount) return false;
  sim.s.run.gold -= amount;
  book(sim, key, amount);
  count(sim, 'goldSpent', amount);
  return true;
}

export function addFame(sim: Sim, amount: number, raw = false): number {
  const run = sim.s.run;
  let n = amount;
  if (n > 0 && !raw) n *= (sim.mods.mul.fameGain ?? 1) * (sim.offline ? offlineRate(sim) : 1);
  n = Math.max(n, -run.fame);
  run.fame += n;
  run.ledger.minFame += n;
  if (run.fame > run.peakFame) run.peakFame = run.fame;
  return n;
}

/** Smoothed income per minute. Rewards and event costs are priced in minutes of this. */
export const incomeRate = (sim: Sim): number => Math.max(20, sim.s.run.ledger.rate);

// ---------------------------------------------------------------------------------------------
// Buzz
// ---------------------------------------------------------------------------------------------

export interface Buzz {
  /** Share of recent heroes who died. */
  share: number;
  value: number;
  label: string;
  advice: string;
  lo: number;
  hi: number;
  /** -1 too safe, 0 in the sweet spot, 1 too deadly. */
  side: -1 | 0 | 1;
  known: boolean;
}

export function sweetSpot(sim: Sim): [number, number] {
  const shift = mod(sim, 'buzzShift', 0);
  const width = mod(sim, 'buzzWidth', 0);
  return [clamp(B.sweetSpot[0] + shift - width, 0.02, 0.9), clamp(B.sweetSpot[1] + shift + width, 0.1, 0.97)];
}

export function buzz(sim: Sim, lines?: Line[]): Buzz {
  const list = sim.s.run.outcomes;
  const [lo, hi] = sweetSpot(sim);
  let dead = 0;
  for (const o of list) dead += o;
  const known = list.length >= 12;
  const share = list.length > 0 ? dead / list.length : 0;
  if (!known) {
    lines?.push({ label: 'Too early to say', op: '=', value: 1 });
    return { share, value: 1, label: 'New Opening', advice: 'Nobody knows you yet.', lo, hi, side: 0, known };
  }
  let value: number;
  let side: -1 | 0 | 1 = 0;
  if (share < lo) {
    value = lerp(B.buzzLow, B.buzzPeak, share / lo);
    side = -1;
  } else if (share > hi) {
    value = lerp(B.buzzPeak, B.buzzHigh, (share - hi) / (1 - hi));
    side = 1;
  } else value = B.buzzPeak;
  const label =
    side === 0 ? 'Thrilling' : side < 0 ? (share < lo * 0.5 ? 'Petting Zoo' : 'Mild Peril') : share > (hi + 1) / 2 ? 'Abattoir' : 'Harrowing';
  const advice =
    side === 0
      ? 'Right in the sweet spot.'
      : side < 0
        ? 'Too safe. Upgrade traps, or find a meaner tenant.'
        : 'Too deadly. Sell potions, add a fountain, or switch a trap off.';
  lines?.push({ label: `${label}: ${Math.round(share * 100)}% of recent heroes died`, op: '=', value });
  return { share, value, label, advice, lo, hi, side, known };
}

// ---------------------------------------------------------------------------------------------
// Customers
// ---------------------------------------------------------------------------------------------

export function ticket(sim: Sim, zone: number, lines?: Line[]): number {
  const z = zoneAt(zone);
  const fee = sim.s.run.fee;
  lines?.push({ label: `${z.code} ticket`, op: '=', value: z.ticket, as: 'g' });
  if (fee !== 1) lines?.push({ label: 'Your price setting', op: 'x', value: fee });
  const b = buzz(sim).value;
  // Half as sensitive as the queue: a thrilling place can charge a bit more.
  const pull = 1 + (b - 1) * 0.5;
  lines?.push({ label: 'Buzz', op: 'x', value: pull });
  return mod(sim, 'fee', z.ticket * fee * pull, lines);
}

/** Parties arriving per minute. */
export function demand(sim: Sim, lines?: Line[]): number {
  const run = sim.s.run;
  const floors = 1 + 0.5 * (run.floors.length - 1);
  lines?.push({ label: 'Passing trade', op: '=', value: B.baseDemand });
  if (floors > 1) lines?.push({ label: `${run.floors.length} floors open`, op: 'x', value: floors });
  const b = buzz(sim);
  lines?.push({ label: `Buzz: ${b.label}`, op: 'x', value: b.value });
  const price = run.fee ** -B.feeElasticity;
  if (run.fee !== 1) lines?.push({ label: run.fee > 1 ? 'High prices' : 'Low prices', op: 'x', value: price });
  const total = mod(sim, 'demand', B.baseDemand * floors * b.value * price, lines);
  if (total < B.minDemand) {
    lines?.push({ label: 'There’s always someone', op: '=', value: B.minDemand });
    return B.minDemand;
  }
  return total;
}

export const queueCap = (sim: Sim): number => Math.round(mod(sim, 'queueCap', B.queueCap));
export const occupancy = (sim: Sim): number => Math.round(mod(sim, 'occupancy', B.occupancy));

// ---------------------------------------------------------------------------------------------
// Running costs
// ---------------------------------------------------------------------------------------------

export function upkeep(sim: Sim, lines?: Line[]): number {
  let rooms = 0;
  let total = 0;
  for (const floor of sim.s.run.floors) {
    const price = zoneAt(floor.zone).price;
    let cost = 0;
    let used = 0;
    for (const room of floor.rooms) {
      if (!room.fix) continue;
      rooms++;
      if (rooms <= B.freeRooms) continue;
      used++;
      cost += B.upkeepPerRoom * price * (1 + 0.3 * (room.lvl - 1));
    }
    if (used > 0) lines?.push({ label: `${zoneAt(floor.zone).code}: ${used} rooms`, op: '+', value: cost, as: 'g' });
    total += cost;
  }
  if (total === 0) lines?.push({ label: `First ${B.freeRooms} rooms are free`, op: '=', value: 0, as: 'g' });
  return mod(sim, 'upkeep', total, lines);
}

/** Staff are paid a share of your dearest ticket, every minute. */
export function wages(sim: Sim, lines?: Line[]): number {
  const deepest = zoneAt(sim.s.run.floors.length - 1).ticket;
  let total = 0;
  for (const u of UPGRADES) {
    const lvl = u.auto ? (sim.mods.auto[u.auto] ?? 0) : 0;
    if (lvl === 0) continue;
    const pay = (u.wage ?? 1) * (0.75 + 0.25 * lvl) * deepest * B.wageShare;
    lines?.push({ label: u.name, op: '+', value: pay, as: 'g' });
    total += pay;
  }
  return total;
}

/** Runs once a minute: bills, the ledger's history, and how long Buzz has been right. */
export function minuteTick(sim: Sim): void {
  const run = sim.s.run;
  const l = run.ledger;
  // Bills take what's there and no more, so nobody can be bankrupted.
  const rent = Math.min(run.gold, upkeep(sim));
  if (rent > 0) spend(sim, 'Upkeep', rent);
  const pay = Math.min(run.gold, wages(sim));
  if (pay > 0) spend(sim, 'Wages', pay);

  let income = 0;
  for (const [key, n] of Object.entries(l.minIn)) if (key !== 'Refunds' && key !== 'Goals' && key !== 'Contracts' && key !== 'Letters') income += n;
  l.rate = l.rate === 0 ? income : l.rate * 0.7 + income * 0.3;
  l.fameRate = l.fameRate * 0.7 + l.minFame * 0.3;
  best(sim, 'best.rate', Math.round(l.rate));
  l.history.push({ inn: l.minIn, out: l.minOut, fame: l.minFame });
  if (l.history.length > 30) l.history.shift();
  l.minIn = {};
  l.minOut = {};
  l.minFame = 0;

  const b = buzz(sim);
  if (b.known && b.side === 0) count(sim, 'thrillMinutes');
  if (b.known && b.side > 0 && b.share > (b.hi + 1) / 2) count(sim, 'tooDeadly');
  if (b.known && b.side < 0 && b.share < b.lo * 0.5) count(sim, 'tooSafe');
  gauge(sim, 'gauge.happy', run.tenants.filter((t) => t.mood >= 70).length);
}

export function showGold(sim: Sim, n: number, floor: number, cell: number, why: string): void {
  if (n > 0) emit(sim, { t: 'gold', n, floor, cell, why });
}

export const runMinutes = (sim: Sim): number => (now(sim) - sim.s.run.startedAt) / (60 * B.TPS);
export const raids = (sim: Sim): number => stat(sim.s, 'raids');
