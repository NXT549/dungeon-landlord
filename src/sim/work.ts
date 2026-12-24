/** Who works where, how fast, and what comes of it. */
import { B, BUILDINGS, SEASONS, type BuildingId, type Bundle, type GoodId, type NearDef, type RecipeDef } from '../data';
import { DUST, entries, now, open, put, space, take, tally } from './core';
import { times } from './force';
import { NEXT } from './hex';
import type { Building, Line, Settler, Sim } from './types';

// ---------------------------------------------------------------------------------------------
// Hands
// ---------------------------------------------------------------------------------------------

/** Jobs in a building once it's open. An improvement makes room for one more. */
export function places(b: Building): number {
  const { hands, recipes } = BUILDINGS[b.what];
  return open(b) && hands > 0 ? hands + (recipes ? b.level - 1 : 0) : 0;
}
export const wanted = (b: Building): number => Math.min(b.want, places(b));
export const crewOf = (sim: Sim, id: number): Settler[] => sim.s.settlers.filter((p) => p.job === id);
/** The ones who are up to it today. */
export const atWork = (sim: Sim, id: number): Settler[] => crewOf(sim, id).filter((p) => p.sick === 0);
export const vacancies = (sim: Sim): number => sim.s.buildings.reduce((n, b) => n + Math.max(0, wanted(b) - crewOf(sim, b.id).length), 0);
export const idle = (sim: Sim): Settler[] => sim.s.settlers.filter((p) => p.job === null);
/** Fit to work, with no job and no building site to help on, so no wages either. */
export const jobless = (p: Settler): boolean => p.job === null && p.site === null && p.sick === 0;
/** Open, and with somebody in it if it needs somebody. */
export const staffed = (sim: Sim, b: Building): boolean => open(b) && (places(b) === 0 || atWork(sim, b.id).length > 0);

const knack = (p: Settler, what: BuildingId): number => (p.trade === what ? 1 + p.skill : -p.skill);

/**
 * Fills the places. Surplus hands are let go first. Then every workplace gets one hand before any gets a second, with
 * "first pick" workplaces served before the rest, and whoever is left lends a hand on a building site.
 */
export function shareOut(sim: Sim): void {
  const { s, plan } = sim;
  for (const p of s.settlers) if (p.job !== null && !plan.byId.has(p.job)) p.job = null;

  const left = new Map<number, number>();
  for (const b of s.buildings) {
    if (BUILDINGS[b.what].hands === 0) continue;
    const crew = crewOf(sim, b.id).sort((x, y) => knack(x, b.what) - knack(y, b.what));
    while (crew.length > wanted(b)) crew.shift()!.job = null;
    left.set(b.id, wanted(b) - crew.length);
  }

  const free = idle(sim).filter((p) => p.sick === 0);
  const fill = (works: Building[]): void => {
    for (let round = 1; free.length > 0; round++) {
      const short = works.filter((b) => left.get(b.id)! > 0);
      if (short.length === 0) return;
      for (const b of short) {
        if (free.length === 0) return;
        // Whoever already has a hand there waits for the others to catch up.
        if (wanted(b) - left.get(b.id)! >= round) continue;
        free.sort((x, y) => knack(y, b.what) - knack(x, b.what) || x.id - y.id);
        free.shift()!.job = b.id;
        left.set(b.id, left.get(b.id)! - 1);
      }
    }
  };
  const works = s.buildings.filter((b) => left.has(b.id));
  fill(works.filter((b) => b.first));
  fill(works.filter((b) => !b.first));

  for (const p of s.settlers) p.site = null;
  for (const b of s.buildings) {
    if (b.todo <= 0) continue;
    for (const p of free.splice(0, B.HELPERS)) p.site = b.id;
  }
}

// ---------------------------------------------------------------------------------------------
// Pace
// ---------------------------------------------------------------------------------------------

/** What one person gets through in an hour, against somebody ordinary. */
export const paceOf = (p: Settler, what: BuildingId): number =>
  (B.PACE + (B.PACE_MOOD * p.mood) / 100) * (1 + (p.trade === what ? B.SKILL * p.skill : 0));

function counts(sim: Sim, near: NearDef, at: number): number {
  const { land } = sim.s;
  return NEXT[at]!.filter((hex) => {
    const on = sim.plan.at[hex];
    if (near.building) return on?.what === near.building && on.level > 0;
    if (near.open) return !on && land[hex]!.t !== 'water' && land[hex]!.t !== 'forest' && land[hex]!.t !== 'mountain';
    return land[hex]!.t === near.terrain;
  }).length;
}

/** What the ground and the neighbours do for a workplace here. */
export function siting(sim: Sim, what: BuildingId, at: number, lines?: Line[]): number {
  const def = BUILDINGS[what];
  let mul = 1;
  if (def.poor && sim.s.land[at]!.t === def.poor.on) {
    mul *= def.poor.mul;
    lines?.push({ text: def.poor.text, mul: def.poor.mul });
  }
  for (const near of def.near ?? []) {
    const n = Math.max(0, counts(sim, near, at) - (near.free ?? 0));
    const gain = 1 + Math.min(near.max, near.per * n);
    if (gain === 1) continue;
    mul *= gain;
    lines?.push({ text: `${n} × ${near.text}`, mul: gain });
  }
  return mul;
}

/** What the walk to the nearest store costs. */
export function haul(sim: Sim, at: number, lines?: Line[]): number {
  const far = sim.plan.walk[at]!;
  const mul = Math.max(B.HAUL_MIN, 1 - B.HAUL * Math.max(0, far - 1));
  if (mul < 1) lines?.push({ text: far === Infinity ? 'No way to a store' : `${far} hexes to the nearest store`, mul });
  return mul;
}

/** Which recipe it's on, or would start next. */
function recipeNo(sim: Sim, b: Building): number {
  if (b.batch !== null) return b.using;
  const { recipes = [], pick } = BUILDINGS[b.what];
  return pick ? b.recipe : Math.max(0, recipes.findIndex((r) => (r.season?.[now(sim)] ?? 1) > 0));
}
export const recipeOf = (sim: Sim, b: Building): RecipeDef | undefined => BUILDINGS[b.what].recipes?.[recipeNo(sim, b)];

/** Everything but the people: worker-hours done for each hour worked. */
function conditions(sim: Sim, b: { what: BuildingId; at: number | null; level: number }, r: RecipeDef, lines?: Line[]): number {
  let mul = 1;
  const add = (text: string, by: number): void => {
    if (by === 1) return;
    mul *= by;
    lines?.push({ text, mul: by });
  };
  const season = now(sim);
  add(SEASONS[season], r.season?.[season] ?? 1);
  if (b.at !== null) {
    mul *= siting(sim, b.what, b.at, lines);
    mul *= haul(sim, b.at, lines);
  }
  add(b.level === 2 ? 'Improved' : 'Improved twice', 1 + B.IMPROVE * (b.level - 1));
  add('No tools in the store', sim.s.stock.tools < 1 ? B.NO_TOOLS : 1);
  mul *= times(sim, 'work', lines);
  mul *= times(sim, `work.${b.what}`, lines);
  return mul;
}

/** Worker-hours it gets through in an hour of daylight. */
export function rate(sim: Sim, b: Building, lines?: Line[]): number {
  const r = recipeOf(sim, b);
  if (!r || !open(b)) return 0;
  const crew = atWork(sim, b.id);
  const base = crew.reduce((n, p) => n + paceOf(p, b.what), 0);
  lines?.push({ text: crew.length === 1 ? 'One hand, at their own pace' : `${crew.length} hands, at their own pace`, base });
  return base * conditions(sim, b, r, lines);
}

/** What it would make in a day, if nothing ran out. */
export function output(sim: Sim, b: Building): Bundle {
  const r = recipeOf(sim, b);
  return r ? scale(r.makes, (rate(sim, b) * B.DAYLIGHT[now(sim)]) / r.hours) : {};
}

/** What a new one would start on at this time of year. */
export function starter(sim: Sim, what: BuildingId): RecipeDef | undefined {
  const { recipes, pick } = BUILDINGS[what];
  return (pick ? undefined : recipes?.find((r) => (r.season?.[now(sim)] ?? 1) > 0)) ?? recipes?.[0];
}

/** The same for one that isn't built yet, with every place filled by somebody ordinary. No hex means nowhere special. */
export function forecast(sim: Sim, what: BuildingId, at: number | null, lines?: Line[]): Bundle {
  const { hands } = BUILDINGS[what];
  const r = starter(sim, what);
  if (!r) return {};
  const base = hands * (B.PACE + B.PACE_MOOD * 0.65);
  lines?.push({ text: `${hands} hands`, base });
  return scale(r.makes, (base * conditions(sim, { what, at, level: 1 }, r, lines) * B.DAYLIGHT[now(sim)]) / r.hours);
}

const scale = (b: Bundle, by: number): Bundle => Object.fromEntries(entries(b).map(([g, n]) => [g, n * by]));

// ---------------------------------------------------------------------------------------------
// An hour's work
// ---------------------------------------------------------------------------------------------

/** What's stopping a workplace, if anything is. */
export type Snag = { k: 'site' } | { k: 'hurt' } | { k: 'nobody' } | { k: 'sick' } | { k: 'without'; good: GoodId } | { k: 'full'; good: GoodId };

const missing = (sim: Sim, r: RecipeDef): GoodId | undefined => entries(r.uses ?? {}).find(([g, n]) => sim.s.stock[g] + DUST < n)?.[0];
const overfull = (sim: Sim, r: RecipeDef): GoodId | undefined => entries(r.makes).find(([g, n]) => space(sim, g) + DUST < n)?.[0];

export function snag(sim: Sim, b: Building): Snag | null {
  if (b.hurt) return { k: 'hurt' };
  if (b.level === 0) return { k: 'site' };
  if (BUILDINGS[b.what].hands === 0) return null;
  const crew = crewOf(sim, b.id);
  if (crew.length === 0) return { k: 'nobody' };
  if (crew.every((p) => p.sick > 0)) return { k: 'sick' };
  const r = recipeOf(sim, b);
  if (!r) return null;
  const full = overfull(sim, r);
  if (full && (b.batch === null || b.batch >= r.hours)) return { k: 'full', good: full };
  const without = b.batch === null ? missing(sim, r) : undefined;
  return without ? { k: 'without', good: without } : null;
}

/** One hour in one workplace. A batch takes what it needs when it starts and gives what it makes when it's done. */
export function workHour(sim: Sim, b: Building): void {
  const recipes = BUILDINGS[b.what].recipes;
  if (!recipes || !open(b)) return;
  // Nothing grows in winter, and what was half grown is ploughed in.
  if (b.batch !== null && (recipes[b.using]!.season?.[now(sim)] ?? 1) === 0) b.batch = null;
  let hours = rate(sim, b);
  while (hours > 0) {
    if (b.batch === null) {
      const next = recipeNo(sim, b);
      const r = recipes[next]!;
      if (missing(sim, r) || overfull(sim, r)) return;
      for (const [g, n] of entries(r.uses ?? {})) take(sim, g, n, 'used');
      b.batch = 0;
      b.using = next;
    }
    const r = recipes[b.using]!;
    const need = r.hours - b.batch;
    if (hours < need) {
      b.batch += hours;
      return;
    }
    // Done, but a finished batch waits on the bench until there's room for it.
    b.batch = r.hours;
    if (overfull(sim, r)) return;
    hours -= need;
    b.batch = null;
    for (const [g, n] of entries(r.makes)) {
      const kept = put(sim, g, n, 'made');
      b.today += kept;
      tally(sim, `made.${g}`, kept);
    }
  }
}

/** Evening: hands get better at it, and tools get worse. */
export function wearOut(sim: Sim): void {
  const { s, plan } = sim;
  const quick = times(sim, 'learning') / B.SKILL_DAYS;
  let working = 0;
  for (const p of s.settlers) {
    if (p.job === null || p.sick > 0) continue;
    const what = plan.byId.get(p.job)!.what;
    if (p.trade !== what) {
      p.trade = what;
      p.skill = 0;
    }
    p.skill = Math.min(1, p.skill + quick);
    if (BUILDINGS[what].recipes) working++;
  }
  s.wear += working / B.TOOL_DAYS;
  while (s.wear >= 1 && s.stock.tools >= 1) {
    take(sim, 'tools', 1, 'used');
    s.wear--;
  }
  s.wear = Math.min(1, s.wear);
}
