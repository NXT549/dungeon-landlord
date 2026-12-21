import { B, PERKS, charterDef, perkDef } from '../data';
import { DUNGEON_NAMES } from '../data/flavour';
import { count, emit, now, stat } from './core';
import { startRun } from './create';
import { mod } from './mods';
import { checkAchievements } from './progress';
import { pick } from './rng';
import type { Line, Result, Sim } from './types';

const no = (why: string): Result => ({ ok: false, why });

/** What the run is worth if it ends now. */
export function deedsFor(sim: Sim, evicted: boolean, lines?: Line[]): number {
  const run = sim.s.run;
  const gold = (stat(sim.s, 'goldEarned') / B.deedGold) ** B.deedGoldPow;
  const fame = (run.peakFame / B.deedFame) ** B.deedFamePow;
  const floors = B.deedFloor * (run.floors.length - 1);
  lines?.push({ label: 'Gold earned this run', op: '=', value: gold });
  lines?.push({ label: 'Highest fame', op: '+', value: fame });
  lines?.push({ label: `${run.floors.length} floors`, op: '+', value: floors });
  let total = gold + fame + floors;
  if (evicted) {
    lines?.push({ label: 'Went down with the ship', op: 'x', value: B.deedEvicted });
    total *= B.deedEvicted;
  }
  return Math.max(1, Math.floor(mod(sim, 'deeds', total, lines)));
}

export function whyNotSellUp(sim: Sim): string {
  if (sim.s.meta.between) return 'You’ve already handed over the keys.';
  if (sim.s.run.legend.atDoor) return 'It’s a bit late to call it a choice.';
  if (sim.s.run.floors.length < B.sellUpFloors) return `Nobody’s buying until you have ${B.sellUpFloors} floors.`;
  return '';
}

/** Ends the run and pays out. The next one starts when the player has signed a Charter. */
export function endRun(sim: Sim, evicted: boolean): Result {
  const { run, meta } = sim.s;
  const why = evicted ? (run.legend.atDoor ? '' : 'Nobody is evicting you. Yet.') : whyNotSellUp(sim);
  if (why) return no(why);
  const deeds = deedsFor(sim, evicted);
  meta.deeds += deeds;
  meta.deedsEarned += deeds;
  meta.runs.push({
    n: run.n, name: run.name, charter: run.charter, ticks: now(sim) - run.startedAt, deeds, gold: stat(sim.s, 'goldEarned'),
    fame: run.peakFame, floors: run.floors.length, how: evicted ? 'evicted' : 'sold',
  });
  count(sim, 'prestiges');
  if (evicted) count(sim, 'evictions');
  // Worth keeping, whether or not the perk is bought yet.
  const oldest = [...run.tenants].sort((a, b) => a.since - b.since)[0];
  meta.keepsake = {
    tenant: oldest ? { ...oldest } : null,
    gear: [...run.shop.rack].sort((a, b) => b.owners - a.owners || b.earned - a.earned).slice(0, 5),
  };
  run.legend.atDoor = false;
  meta.between = true;
  checkAchievements(sim);
  emit(sim, { t: 'prestige' });
  return { ok: true };
}

export const perkLevel = (sim: Sim, id: string): number => sim.s.meta.perks[id] ?? 0;
export const perkCost = (sim: Sim, id: string): number => Math.round(perkDef(id).cost * perkDef(id).growth ** perkLevel(sim, id));

export function whyNotPerk(sim: Sim, id: string): string {
  const p = perkDef(id);
  if (perkLevel(sim, id) >= p.max) return 'You have all of it.';
  const missing = p.needs?.find((n) => perkLevel(sim, n) === 0);
  if (missing) return `Needs ${perkDef(missing).name}.`;
  if (sim.s.meta.deeds < perkCost(sim, id)) return 'Not enough Deeds.';
  return '';
}

export function buyPerk(sim: Sim, id: string): Result {
  if (!sim.s.meta.between) return no('Perks are sorted out between buildings.');
  const why = whyNotPerk(sim, id);
  if (why) return no(why);
  sim.s.meta.deeds -= perkCost(sim, id);
  sim.s.meta.perks[id] = perkLevel(sim, id) + 1;
  return { ok: true };
}

export const affordablePerks = (sim: Sim): number => PERKS.filter((p) => whyNotPerk(sim, p.id) === '').length;

export const charterOpen = (sim: Sim, id: string): boolean => {
  const perk = charterDef(id).perk;
  return !perk || perkLevel(sim, perk) > 0;
};

export function signCharter(sim: Sim, id: string, name: string): Result {
  if (!sim.s.meta.between) return no('You already have a lease.');
  if (!charterOpen(sim, id)) return no('The Charter Office is closed.');
  startRun(sim, id, name.trim().slice(0, 32) || pick(sim.s, 'text', DUNGEON_NAMES));
  return { ok: true };
}
