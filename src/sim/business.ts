/**
 * Businesses: what they cost, how fast they go, what they pay. Production is worked out from the
 * number of ticks passed, never cycle by cycle, so a second and a night away cost the same to compute.
 */
import { B, BUSINESSES, bizDef, bountyDef, layerDef } from '../data';
import type { BusinessDef, LayerId } from '../data/types';
import { emit } from './core';
import { earn, spend } from './economy';
import { mod } from './mods';
import type { Line, Sim } from './types';

export const owned = (sim: Sim, id: string): number => sim.s.run.owned[id] ?? 0;
/** Runs by itself: it has a manager, or it's a floor with a quest up and a clerk to repost it. */
export const managed = (sim: Sim, id: string): boolean => sim.s.run.managers.includes(id) || (sim.s.run.clerk && sim.s.run.quests[id] !== undefined);
export const isOpen = (sim: Sim, id: string): boolean => sim.s.run.unlocked[`biz.${id}`] !== undefined;
/** Whether this business exists for you at all: some only join with a perk. */
export const available = (sim: Sim, b: BusinessDef): boolean => !b.perk || sim.s.meta.perks.includes(b.perk);
/** A district opens with its first business. */
export const layerOpen = (sim: Sim, layer: LayerId): boolean => BUSINESSES.some((b) => b.layer === layer && isOpen(sim, b.id));

// ---------------------------------------------------------------------------------------------
// Milestones
// ---------------------------------------------------------------------------------------------

/** The `i`th owned-count milestone, from 0. */
export function milestoneAt(i: number): number {
  const list = B.milestones;
  return i < list.length ? list[i]! : list[list.length - 1]! + B.milestoneEvery * (i - list.length + 1);
}

/** How many milestones a count has passed. */
export function milestonesPassed(n: number): number {
  const list = B.milestones;
  const last = list[list.length - 1]!;
  if (n >= last) return list.length + Math.floor((n - last) / B.milestoneEvery);
  let i = 0;
  while (i < list.length && n >= list[i]!) i++;
  return i;
}

/** Even milestones speed a business up, odd ones pay more. */
export const milestoneKind = (i: number): 'speed' | 'profit' => (i % 2 === 0 ? 'speed' : 'profit');
export const milestoneText = (i: number): string => (milestoneKind(i) === 'speed' ? `${B.milestoneSpeed}× speed` : `${B.milestoneProfit}× profit`);

export const nextMilestone = (n: number): number => milestoneAt(milestonesPassed(n));

/** How many milestones every business in the layer has passed. */
export function layerMarks(sim: Sim, layer: LayerId): number {
  let low = Infinity;
  for (const b of BUSINESSES) if (b.layer === layer && available(sim, b)) low = Math.min(low, milestonesPassed(owned(sim, b.id)));
  return low === Infinity ? 0 : low;
}

// ---------------------------------------------------------------------------------------------
// Speed and pay
// ---------------------------------------------------------------------------------------------

export function cycleSeconds(sim: Sim, b: BusinessDef): number {
  const marks = milestonesPassed(owned(sim, b.id));
  const boosts = Math.ceil(marks / 2);
  return b.seconds / mod(sim, `speed.${b.id}`, B.milestoneSpeed ** boosts);
}

export const cycleTicks = (sim: Sim, b: BusinessDef): number => cycleSeconds(sim, b) * B.TPS;

/** Gold one finished cycle pays. */
export function payout(sim: Sim, b: BusinessDef, lines?: Line[]): number {
  const n = owned(sim, b.id);
  const marks = milestonesPassed(n);
  lines?.push({ label: `${n} × ${b.revenue}`, op: '=', value: b.revenue * n });
  let total = b.revenue * n;
  const fromMarks = B.milestoneProfit ** Math.floor(marks / 2);
  if (fromMarks > 1) {
    lines?.push({ label: 'Milestones', op: 'x', value: fromMarks });
    total *= fromMarks;
  }
  const fromLayer = B.layerProfit ** layerMarks(sim, b.layer);
  if (fromLayer > 1) {
    lines?.push({ label: `The whole ${layerDef(b.layer).name.toLowerCase()}`, op: 'x', value: fromLayer });
    total *= fromLayer;
  }
  // Town businesses help out: the market feeds the stew, the bank backs the whole inn.
  for (const other of BUSINESSES) {
    if (!other.boost || (other.boost.target !== b.id && other.boost.target !== b.layer)) continue;
    const count = owned(sim, other.id);
    if (count === 0) continue;
    const value = 1 + other.boost.per * count;
    lines?.push({ label: `${count} × ${other.name}`, op: 'x', value });
    total *= value;
  }
  const run = sim.s.run;
  if (b.floor) {
    const traps = run.traps[b.id] ?? 0;
    if (traps > 0) {
      const value = 1 + B.trapBonus * traps;
      lines?.push({ label: `Traps (level ${traps})`, op: 'x', value });
      total *= value;
    }
    const quest = run.quests[b.id];
    if (quest) {
      const value = quest.kind === 'contract' ? B.contractPay : bountyDef(quest.bounty).gold;
      if (value !== 1) lines?.push({ label: quest.kind === 'contract' ? 'Guild contract' : 'The bounty', op: 'x', value });
      total *= value;
    }
  }
  // Public quests bring a crowd through the inn.
  if (b.layer === 'inn') {
    let draw = 0;
    for (const quest of Object.values(run.quests)) if (quest.kind === 'public') draw += B.publicDraw * bountyDef(quest.bounty).draw;
    if (draw > 0) {
      lines?.push({ label: 'Questing crowds', op: 'x', value: 1 + draw });
      total *= 1 + draw;
    }
  }
  if (b.salvage && run.gear > 0) {
    const value = 1 + B.gearPay * Math.min(run.gear, B.gearMax);
    lines?.push({ label: 'Salvaged gear', op: 'x', value });
    total *= value;
  }
  total = mod(sim, `profit.${b.id}`, total, lines);
  total = mod(sim, `layer.${b.layer}`, total, lines);
  return mod(sim, 'profit', total, lines);
}

/** Gold a second, if it keeps running. */
export const rateOf = (sim: Sim, b: BusinessDef): number => (owned(sim, b.id) === 0 ? 0 : payout(sim, b) / cycleSeconds(sim, b));

/** Gold a second that arrives with nobody touching anything. */
export function passiveRate(sim: Sim): number {
  let total = 0;
  for (const b of BUSINESSES) if (managed(sim, b.id)) total += rateOf(sim, b);
  return total;
}

/** Floors go first, so a quest that ends while you're away doesn't keep helping the inn. */
const PRODUCTION_ORDER = [...BUSINESSES].sort((a, b) => Number(!!b.floor) - Number(!!a.floor));

/** Moves every filling bar on by `ticks` and pays out whatever finished. */
export function produce(sim: Sim, ticks: number): void {
  const run = sim.s.run;
  for (const b of PRODUCTION_ORDER) {
    const quest = b.floor ? run.quests[b.id] : undefined;
    if (owned(sim, b.id) === 0 || (b.floor && !quest)) continue;
    const auto = managed(sim, b.id);
    let t = run.timers[b.id];
    if (t === undefined) {
      if (!auto) continue;
      t = 0;
    }
    t += ticks;
    const length = cycleTicks(sim, b);
    const done = Math.floor(t / length + 1e-9);
    if (done >= 1) {
      // Without a manager the bar stops when it's full, however long it's left.
      const times = auto ? done : 1;
      const paid = earn(sim, payout(sim, b) * times);
      emit(sim, { t: 'paid', biz: b.id, n: paid });
      if (quest?.kind === 'public') {
        run.renown += b.floor!.tier * bountyDef(quest.bounty).renown * times;
        run.gear += times;
      }
      if (!auto) {
        delete run.timers[b.id];
        if (quest) {
          delete run.quests[b.id];
          emit(sim, { t: 'quest', floor: b.id, kind: quest.kind });
        }
        continue;
      }
      t = Math.max(0, t - done * length);
    }
    run.timers[b.id] = t;
  }
}

// ---------------------------------------------------------------------------------------------
// Might
// ---------------------------------------------------------------------------------------------

/** Everyone in the guild, counted as soldiers. Profit milestones count for Might too. */
export function might(sim: Sim): number {
  let total = 0;
  for (const b of BUSINESSES) {
    if (!b.might) continue;
    const n = owned(sim, b.id);
    total += b.might * n * B.milestoneProfit ** Math.floor(milestonesPassed(n) / 2);
  }
  return mod(sim, 'might', total);
}

/** Might that isn't away on a contract or a campaign, or laid up hurt. */
export function freeMight(sim: Sim): number {
  let used = 0;
  for (const [id, quest] of Object.entries(sim.s.run.quests)) if (quest.kind === 'contract') used += bizDef(id).floor!.might;
  const run = sim.s.run;
  return Math.max(0, Math.floor(might(sim) - used - (run.war?.might ?? 0) - run.wounded));
}

// ---------------------------------------------------------------------------------------------
// Buying
// ---------------------------------------------------------------------------------------------

export type BuyMode = 1 | 10 | 'next' | 'max';

const priceScale = (sim: Sim): number => mod(sim, 'cost', 1);

/** Price of the next `n`, bought together. */
export function costOf(sim: Sim, id: string, n: number): number {
  const b = bizDef(id);
  const have = owned(sim, id);
  return (priceScale(sim) * b.cost * b.growth ** have * (b.growth ** n - 1)) / (b.growth - 1);
}

/** The most that can be bought right now. */
export function affordable(sim: Sim, id: string): number {
  const b = bizDef(id);
  const first = priceScale(sim) * b.cost * b.growth ** owned(sim, id);
  const n = Math.floor(Math.log((sim.s.run.gold * (b.growth - 1)) / first + 1) / Math.log(b.growth) + 1e-9);
  return Math.max(0, n);
}

/** Buys `n` levels if the gold is there, and announces whatever that reaches. */
export function buyLevels(sim: Sim, id: string, n: number, auto = false): boolean {
  if (!spend(sim, costOf(sim, id, n))) return false;
  const b = bizDef(id);
  const before = owned(sim, id);
  const layerBefore = layerMarks(sim, b.layer);
  sim.s.run.owned[id] = before + n;
  emit(sim, { t: 'bought', biz: id, n, ...(auto ? { auto } : {}) });
  // Only the last milestone passed gets announced: "max" can leap over several.
  const passed = milestonesPassed(before + n);
  if (passed > milestonesPassed(before)) emit(sim, { t: 'milestone', biz: id, at: milestoneAt(passed - 1), what: milestoneText(passed - 1) });
  const layer = layerMarks(sim, b.layer);
  if (layer > layerBefore) emit(sim, { t: 'layer', layer: b.layer, at: milestoneAt(layer - 1) });
  return true;
}

/** How many a buy button would buy. "Max" shows 1 when you can't afford any, so it has a price. */
export function buyCount(sim: Sim, id: string, mode: BuyMode): number {
  if (mode === 'max') return Math.max(1, affordable(sim, id));
  if (mode === 'next') return nextMilestone(owned(sim, id)) - owned(sim, id);
  return mode;
}
