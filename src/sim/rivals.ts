/**
 * Rivals and buyouts. You buy regions outwards from home. Most rivals won't sell until you've run a
 * price war on the region first: a fee, then a wait. Every region you hold is a permanent bonus, and
 * taking all of a rival's regions is another (both are applied in mods.ts).
 */
import { B, REGIONS, regionDef, rivalDef } from '../data';
import type { RegionDef, RivalId } from '../data/types';
import { might } from './business';
import { count, emit } from './core';
import { spend } from './economy';
import { mod, refreshMods } from './mods';
import { giftedRegions } from './prestige';
import type { Result, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });
const YES: Result = { ok: true };

export const rivalsOpen = (sim: Sim): boolean => sim.s.run.unlocked.rivals !== undefined;
export const holds = (sim: Sim, id: string): boolean => regionDef(id).owner === 'you' || sim.s.run.regions.includes(id);
/** Borders something of yours, so it can be bought. */
export const reachable = (sim: Sim, id: string): boolean => regionDef(id).next.some((n) => holds(sim, n));
export const regionsOf = (rival: RivalId): RegionDef[] => REGIONS.filter((r) => r.owner === rival);

/** Each region taken puts the next one's price up, whoever is selling. */
export const priceOf = (sim: Sim, id: string): number =>
  mod(sim, 'deal', 1) * B.buyoutBase * steepening(sim, B.buyoutGrowth, B.lateGrowth) * (rivalDef(regionDef(id).owner).markup ?? 1);

/** Growth per region held: `early` for each of the first ones, `late` for each after that. */
export const steepening = (sim: Sim, early: number, late: number): number => {
  const n = taken(sim);
  return early ** Math.min(n, B.lateAfter) * late ** Math.max(0, n - B.lateAfter);
};

/** Regions you've had to pay or fight for. Ones a perk gave you don't count against you. */
export const taken = (sim: Sim): number => sim.s.run.regions.length - giftedRegions(sim).filter((id) => sim.s.run.regions.includes(id)).length;

/** What a price war on a region costs to start. Zero for rivals who sell on the spot. */
export const feeOf = (sim: Sim, id: string): number => priceOf(sim, id) * (rivalDef(regionDef(id).owner).war?.fee ?? 0);

/** Whether a price war is still needed before this region's owner will sell. */
export const holdingOut = (sim: Sim, id: string): boolean => rivalDef(regionDef(id).owner).war !== undefined && !sim.s.run.willing.includes(id);

/** Why a rival won't even talk to you yet, or null if they will. */
export function snub(sim: Sim, rival: RivalId): string | null {
  const needs = rivalDef(rival).needs;
  if (!needs) return null;
  if ('renown' in needs) return sim.s.run.renown >= needs.renown ? null : `Won’t talk until you have ${needs.renown} Renown.`;
  return might(sim) >= needs.might ? null : `Won’t talk until you have ${needs.might.toLocaleString('en-US')} Might.`;
}

/** The checks a price war and a buyout share. */
function approach(sim: Sim, id: string): string | null {
  const r = regionDef(id);
  if (!rivalsOpen(sim)) return 'Nobody is selling to you yet.';
  if (holds(sim, id)) return `${r.name} is already yours.`;
  if (!reachable(sim, id)) return `${r.name} doesn’t border anything of yours.`;
  return snub(sim, r.owner);
}

export function startPriceWar(sim: Sim, id: string): Result {
  const why = approach(sim, id);
  if (why) return no(why);
  const run = sim.s.run;
  const war = rivalDef(regionDef(id).owner).war;
  if (!war || !holdingOut(sim, id)) return no('They’ll sell without one.');
  if (run.priceWar) return no('One price war at a time.');
  if (!spend(sim, feeOf(sim, id))) return no('Not enough gold.');
  run.priceWar = { region: id, left: war.seconds * B.TPS };
  count(sim, 'pricewars');
  emit(sim, { t: 'pricewar', region: id });
  return YES;
}

export function buyOut(sim: Sim, id: string): Result {
  const why = approach(sim, id);
  if (why) return no(why);
  if (holdingOut(sim, id)) return no('They won’t sell until you’ve undercut them.');
  if (sim.s.run.war?.region === id) return no('Your people are already marching there.');
  if (!spend(sim, priceOf(sim, id))) return no('Not enough gold.');
  const run = sim.s.run;
  run.regions.push(id);
  run.willing = run.willing.filter((x) => x !== id);
  refreshMods(sim);
  emit(sim, { t: 'buyout', region: id });
  const rival = regionDef(id).owner;
  if (regionsOf(rival).every((r) => holds(sim, r.id))) emit(sim, { t: 'province', rival });
  return YES;
}

/** Counts a price war down. When it ends, the rival is willing to sell that region. */
export function runPriceWar(sim: Sim, ticks: number): void {
  const war = sim.s.run.priceWar;
  if (!war) return;
  war.left -= ticks;
  if (war.left > 0) return;
  sim.s.run.willing.push(war.region);
  sim.s.run.priceWar = null;
  emit(sim, { t: 'willing', region: war.region });
}
