/** Putting things up, making them better, mending them, pulling them down, and buying the ground they stand on. */
import { B, BUILDINGS, CHARTERS, TERRAINS, type BuildingId, type Bundle } from '../data';
import { DUST, OK, afford, entries, no, pay, put, refresh, take, tally } from './core';
import { an, listed, lower, upper } from './format';
import { NEXT, flood } from './hex';
import { house } from './homes';
import type { Building, Result, Sim } from './types';
import { places, shareOut } from './work';

export interface Price {
  marks: number;
  goods: Bundle;
}

const share = (what: BuildingId, by: number): Price => ({
  marks: Math.round(BUILDINGS[what].marks * by),
  goods: Object.fromEntries(entries(BUILDINGS[what].goods).map(([g, n]) => [g, Math.ceil(n * by)])),
});

export const priceToBuild = (what: BuildingId): Price => share(what, 1);
export const priceToImprove = (what: BuildingId): Price => share(what, B.IMPROVE_COST);
export const priceToMend = (what: BuildingId): Price => share(what, B.REPAIR);
/** What pulling it down brings back. A site that never opened gives back everything. */
export function salvage(b: Building): Price {
  if (b.level === 0) return priceToBuild(b.what);
  const { marks, goods } = BUILDINGS[b.what];
  return { marks: Math.round(marks * B.SALVAGE_MARKS), goods: Object.fromEntries(entries(goods).map(([g, n]) => [g, Math.floor(n * B.SALVAGE)])) };
}

/** What it has cost so far, improvements included. */
export const spentOn = (b: Building): number => BUILDINGS[b.what].marks * (1 + B.IMPROVE_COST * Math.max(0, b.level - 1));
/** Crew-days in whatever is being done to it. `todo` counts down from this. */
export const jobOf = (b: Building): number => BUILDINGS[b.what].crew * (b.hurt ? B.REPAIR : b.level > 0 ? B.IMPROVE_CREW : 1);
/** Marks a day just for standing there. */
export const upkeepOf = (b: Building): number => (b.level === 0 ? 0 : BUILDINGS[b.what].upkeep * (1 + B.IMPROVE_UPKEEP * (b.level - 1)));

function spend(sim: Sim, { marks, goods }: Price): void {
  pay(sim, 'building', -marks);
  for (const [g, n] of entries(goods)) take(sim, g, n, 'used');
}

/** Whether you may have one at all, wherever it goes. */
export function allowed(sim: Sim, what: BuildingId): Result {
  const def = BUILDINGS[what];
  if (what === 'hall') return no('One Hall is plenty.');
  if (def.rank > sim.s.rank) return no(`That takes a ${lower(CHARTERS[def.rank]!.name)}.`);
  if (def.single && sim.s.buildings.some((b) => b.what === what)) return no(`You already have a ${lower(def.name)}.`);
  return OK;
}

/** Whether it's the right sort of ground, whoever holds it. */
export function suits(sim: Sim, what: BuildingId, at: number): Result {
  const def = BUILDINGS[what];
  const tile = sim.s.land[at];
  if (!tile || tile.t === 'water') return no('That’s water.');
  if (!def.terrain.includes(tile.t)) {
    if (tile.own && tile.t === 'forest') return no('There’s a forest in the way. You could clear it.');
    const on = def.terrain.map((t) => lower(TERRAINS[t].name));
    return no(`${upper(an(lower(def.name)))} goes on ${listed(on, 'or')}.`);
  }
  if (def.beside && !NEXT[at]!.some((n) => sim.s.land[n]!.t === def.beside)) return no(`${upper(an(lower(def.name)))} has to be beside ${lower(TERRAINS[def.beside].name)}.`);
  return OK;
}

/** Whether it would stand up here. Money aside. */
export function fits(sim: Sim, what: BuildingId, at: number): Result {
  if (sim.plan.at[at]) return no('Something’s already there.');
  const can = suits(sim, what, at);
  return can.ok && !sim.s.land[at]!.own ? no('It would do, but it isn’t in your lease.') : can;
}

export function canPlace(sim: Sim, what: BuildingId, at: number): Result {
  for (const test of [allowed(sim, what), fits(sim, what, at)]) if (!test.ok) return test;
  const { marks, goods } = priceToBuild(what);
  return afford(sim, marks, goods);
}

/** Marks out a site. The crew starts next daylight. */
export function place(sim: Sim, what: BuildingId, at: number): Result {
  const can = canPlace(sim, what, at);
  if (!can.ok) return can;
  spend(sim, priceToBuild(what));
  raise(sim, what, at, BUILDINGS[what].crew);
  tally(sim, 'placed');
  sim.out.push({ t: 'placed', what });
  shareOut(sim);
  return OK;
}

/** Adds a building to the board, finished if there's no work left in it. */
export function raise(sim: Sim, what: BuildingId, at: number, todo: number): Building {
  const b: Building = {
    id: sim.s.next++, what, at, level: todo > 0 ? 0 : 1, todo, hurt: false,
    want: BUILDINGS[what].hands, first: false, recipe: 0, batch: null, using: 0, today: 0, yesterday: 0,
  };
  sim.s.buildings.push(b);
  refresh(sim);
  return b;
}

export function canImprove(sim: Sim, b: Building): Result {
  const def = BUILDINGS[b.what];
  if (!def.improves) return no('There’s nothing to improve on.');
  if (b.level >= B.LEVELS) return no('It doesn’t get any better than this.');
  if (b.hurt) return no('Mend it first.');
  if (b.todo > 0) return no('There’s a crew in there already.');
  if (b.level > sim.s.rank) return no(`That takes a ${lower(CHARTERS[b.level]!.name)}.`);
  const { marks, goods } = priceToImprove(b.what);
  return afford(sim, marks, goods);
}

export function improve(sim: Sim, b: Building): Result {
  const can = canImprove(sim, b);
  if (!can.ok) return can;
  spend(sim, priceToImprove(b.what));
  b.todo = jobOf(b);
  sim.out.push({ t: 'placed', what: b.what });
  shareOut(sim);
  return OK;
}

export function canMend(sim: Sim, b: Building): Result {
  if (!b.hurt) return no('There’s nothing wrong with it.');
  if (b.todo > 0) return no('They’re on it.');
  const { marks, goods } = priceToMend(b.what);
  return afford(sim, marks, goods);
}

export function mend(sim: Sim, b: Building): Result {
  const can = canMend(sim, b);
  if (!can.ok) return can;
  spend(sim, priceToMend(b.what));
  b.todo = jobOf(b);
  shareOut(sim);
  return OK;
}

export function demolish(sim: Sim, b: Building): Result {
  if (b.what === 'hall') return no('That’s where you work.');
  if (sim.s.caravans.some((c) => c.yard === b.id)) return no('Its caravan is out. Wait until it’s back.');
  const { marks, goods } = salvage(b);
  sim.s.buildings = sim.s.buildings.filter((x) => x !== b);
  refresh(sim);
  pay(sim, 'building', marks);
  for (const [g, n] of entries(goods)) put(sim, g, n);
  for (const g of Object.keys(sim.s.stock) as (keyof typeof sim.s.stock)[]) sim.s.stock[g] = Math.min(sim.s.stock[g], sim.plan.room);
  house(sim);
  shareOut(sim);
  return OK;
}

/** An hour on every site. */
export function buildHour(sim: Sim, daylight: number): void {
  for (const b of [...sim.s.buildings]) {
    if (b.todo <= 0) continue;
    const helpers = sim.s.settlers.filter((p) => p.site === b.id && p.sick === 0).length;
    b.todo -= (1 + helpers) / daylight;
    if (b.todo <= DUST) finish(sim, b);
  }
}

function finish(sim: Sim, b: Building): void {
  b.todo = 0;
  if (b.hurt) {
    b.hurt = false;
    sim.out.push({ t: 'mended', what: b.what });
  } else {
    const full = b.level === 0 || b.want >= places(b);
    b.level++;
    if (full) b.want = places(b);
    tally(sim, b.level > 1 ? 'improved' : `built.${b.what}`);
    sim.out.push({ t: 'built', what: b.what, level: b.level });
  }
  refresh(sim);
  house(sim);
  shareOut(sim);
}

// ---------------------------------------------------------------------------------------------
// Land
// ---------------------------------------------------------------------------------------------

export const deedPrice = (sim: Sim, at: number): number =>
  Math.round(B.DEED * TERRAINS[sim.s.land[at]!.t].deed * B.DEED_GROWTH ** (sim.plan.parcels - B.LEASED));

export function canBuyDeed(sim: Sim, at: number): Result {
  const tile = sim.s.land[at];
  if (!tile || tile.t === 'water') return no('The Crown is keeping the water.');
  if (tile.own) return no('That’s already in your lease.');
  if (!NEXT[at]!.some((n) => sim.s.land[n]!.own)) return no('It has to touch land you hold.');
  return afford(sim, deedPrice(sim, at));
}

/** The next deed to buy on the way to ground that would take one of these, and how many that'll be in all. Null if there's no such ground. */
export function toward(sim: Sim, what: BuildingId): { at: number; deeds: number } | null {
  const { land } = sim.s;
  const far = flood(land.flatMap((tile, at) => (!tile.own && suits(sim, what, at).ok ? [at] : [])), (at) => land[at]!.t !== 'water');
  const next = land
    .flatMap((tile, at) => (!tile.own && Number.isFinite(far[at]) && NEXT[at]!.some((n) => land[n]!.own) ? [at] : []))
    .sort((a, b) => far[a]! - far[b]! || deedPrice(sim, a) - deedPrice(sim, b))[0];
  return next === undefined ? null : { at: next, deeds: far[next]! + 1 };
}

export function buyDeed(sim: Sim, at: number): Result {
  const can = canBuyDeed(sim, at);
  if (!can.ok) return can;
  pay(sim, 'land', -deedPrice(sim, at));
  sim.s.land[at]!.own = true;
  refresh(sim);
  tally(sim, 'deeds');
  sim.out.push({ t: 'spent', on: 'land' });
  return OK;
}

/** Forest into meadow and a little timber. It doesn't go back. */
export function clear(sim: Sim, at: number): Result {
  const tile = sim.s.land[at];
  if (!tile?.own) return no('That isn’t in your lease.');
  if (tile.t !== 'forest') return no('There’s nothing to clear.');
  if (sim.plan.at[at]) return no('Something’s already there.');
  const can = afford(sim, B.CLEAR_COST);
  if (!can.ok) return can;
  pay(sim, 'land', -B.CLEAR_COST);
  tile.t = 'meadow';
  put(sim, 'timber', B.CLEAR_TIMBER, 'made');
  refresh(sim);
  sim.out.push({ t: 'spent', on: 'land' });
  return OK;
}
