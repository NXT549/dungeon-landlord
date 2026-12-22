/**
 * Abdication. You hand the lot over and start again, keeping Crowns: a permanent income bonus for every
 * one ever earned, and something to spend on perks.
 */
import { B, PERKS, perkDef } from '../data';
import type { PerkDef } from '../data/types';
import { count, emit } from './core';
import { blankRun } from './create';
import { refreshMods } from './mods';
import { checkProgress } from './progress';
import type { Result, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });
const YES: Result = { ok: true };

/** Crowns for a reign that earned this much. */
export const crownsFor = (earned: number): number => Math.floor(B.crownScale * (earned / B.crownBase) ** B.crownExp);
/** How much a reign has to have earned before it's worth abdicating at all. */
export const earnedToAbdicate = (): number => B.crownBase * (B.crownsToAbdicate / B.crownScale) ** (1 / B.crownExp);
export const canAbdicate = (sim: Sim): boolean => crownsFor(sim.s.run.earned) >= B.crownsToAbdicate;
/** Crowns not yet spent. */
export const unspent = (sim: Sim): number => sim.s.meta.crowns - sim.s.meta.spent;
export const hasPerk = (sim: Sim, id: string): boolean => sim.s.meta.perks.includes(id);

/** Regions a perk hands you. They don't push up the price of the next one. */
export const giftedRegions = (sim: Sim): string[] => PERKS.filter((p) => hasPerk(sim, p.id)).flatMap((p) => p.regions ?? []);

/** Gives whatever a perk hands out. Safe to repeat: nothing is given twice. */
function grant(sim: Sim, p: PerkDef): void {
  const run = sim.s.run;
  for (const id of p.managers ?? []) if (!run.managers.includes(id)) run.managers.push(id);
  for (const id of p.regions ?? []) if (!run.regions.includes(id)) run.regions.push(id);
  if (p.clerk) run.clerk = true;
}

/** Why a perk can't be bought yet, or null if it can. */
export function perkBlocked(sim: Sim, id: string): string | null {
  const p = perkDef(id);
  if (hasPerk(sim, id)) return 'You already have that.';
  if (p.needs && !hasPerk(sim, p.needs)) return `Needs ${perkDef(p.needs).name} first.`;
  if (unspent(sim) < p.cost) return 'Not enough Crowns.';
  return null;
}

export function buyPerk(sim: Sim, id: string): Result {
  const why = perkBlocked(sim, id);
  if (why) return no(why);
  const p = perkDef(id);
  sim.s.meta.spent += p.cost;
  sim.s.meta.perks.push(id);
  grant(sim, p);
  refreshMods(sim);
  emit(sim, { t: 'perk', id });
  checkProgress(sim);
  return YES;
}

export function abdicate(sim: Sim): Result {
  const run = sim.s.run;
  if (!canAbdicate(sim)) return no(`Nobody would take it off you yet. Earn ${B.crownsToAbdicate} Crowns’ worth first.`);
  const gain = crownsFor(run.earned);
  const meta = sim.s.meta;
  meta.crowns += gain;
  meta.reigns.push({ n: run.n, ticks: sim.s.tick - run.startedAt, earned: run.earned, regions: run.regions.length, crowns: gain });
  if (meta.reigns.length > 50) meta.reigns.shift();
  count(sim, 'abdications');
  sim.s.run = blankRun(run.n + 1, sim.s.tick);
  for (const p of PERKS) {
    if (!hasPerk(sim, p.id)) continue;
    grant(sim, p);
    sim.s.run.gold += p.gold ?? 0;
  }
  refreshMods(sim);
  emit(sim, { t: 'abdicate', crowns: gain });
  checkProgress(sim);
  return YES;
}
