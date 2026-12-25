/** Who works where, how fast, and what comes of it. */
import { B, BUILDINGS, SEASONS, TRADES, type BuildingId, type Bundle, type GoodId, type NearDef, type RecipeDef } from '../data';
import { DUST, clamp, dayOf, entries, now, open, put, space, take, tally } from './core';
import { times } from './force';
import { NEXT } from './hex';
import type { Building, Line, Settler, Sim, Wait } from './types';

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
/** The same for everywhere at once, for whoever's about to ask about all of it. */
export function shifts(sim: Sim): Map<number, Settler[]> {
  const all = new Map<number, Settler[]>();
  for (const p of sim.s.settlers) {
    if (p.job === null || p.sick > 0) continue;
    const crew = all.get(p.job);
    if (crew) crew.push(p);
    else all.set(p.job, [p]);
  }
  return all;
}
export const vacancies = (sim: Sim): number => sim.s.buildings.reduce((n, b) => n + Math.max(0, wanted(b) - crewOf(sim, b.id).length), 0);
export const idle = (sim: Sim): Settler[] => sim.s.settlers.filter((p) => p.job === null);
/** Fit to work, with no job and no building site to help on, so no wages either. */
export const jobless = (p: Settler): boolean => p.job === null && p.site === null && p.sick === 0;
/** Open, and with somebody in it if it needs somebody. */
export const staffed = (sim: Sim, b: Building): boolean => open(b) && (places(b) === 0 || atWork(sim, b.id).length > 0);

/** Faces come in this many, so the rest of a look is free to say something else about whoever has it. */
const FACES = 48;
/** The trade somebody was born to. Nobody chooses it, and most of them only find out by doing it. */
export const bentOf = (p: Pick<Settler, 'look'>): BuildingId => TRADES[Math.floor(p.look / FACES) % TRADES.length]!;
/** Whether they're doing it. */
export const atHome = (sim: Sim, p: Settler): boolean => p.job !== null && sim.plan.byId.get(p.job)?.what === bentOf(p);
/** Whether there's nothing left for them to learn about what they do. */
export const mastered = (p: Settler): boolean => p.trade !== null && p.skill >= 1;

/** How good a claim somebody has to a place: what they know, and then what they'd pick up quickest. */
const knack = (p: Settler, what: BuildingId): number => (p.trade === what ? 1 + p.skill : -p.skill) + (bentOf(p) === what ? B.BENT.first : 0);
/** A crew, with whoever has the least claim to their place first. Anybody you put there yourself comes last. */
export const byClaim = (sim: Sim, b: Building): Settler[] =>
  crewOf(sim, b.id).sort((x, y) => Number(x.told) - Number(y.told) || knack(x, b.what) - knack(y, b.what));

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
    const crew = byClaim(sim, b);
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

  for (const p of s.settlers) {
    p.site = null;
    if (p.job === null) p.told = false;
  }
  for (const b of s.buildings) {
    if (b.todo <= 0) continue;
    for (const p of free.splice(0, B.HELPERS)) p.site = b.id;
  }
}

/**
 * Morning: somebody who's in the wrong trade changes places with somebody who's in theirs. One pair a day, neither of them a
 * master or anybody you've put there yourself, and never if they'd be throwing away more than they'd gain.
 */
export function changePlaces(sim: Sim): void {
  const { s, plan } = sim;
  const at = (p: Settler): BuildingId => plan.byId.get(p.job!)!.what;
  const free = s.settlers.filter((p) => p.job !== null && !p.told && p.sick === 0 && !mastered(p) && at(p) !== bentOf(p));
  const learnt = (p: Settler): number => (p.trade === at(p) ? p.skill : 0);
  let best: [Settler, Settler] | null = null;
  let least = 1;
  for (const p of free) {
    for (const q of free) {
      if (at(q) !== bentOf(p)) continue;
      const cost = learnt(p) + learnt(q);
      if (cost >= least) continue;
      least = cost;
      best = [p, q];
    }
  }
  if (best) [best[0].job, best[1].job] = [best[1].job, best[0].job];
}

// ---------------------------------------------------------------------------------------------
// Pace
// ---------------------------------------------------------------------------------------------

/** What one person gets through in an hour, against somebody ordinary. */
export function paceOf(p: Settler, what: BuildingId, lines?: Line[]): number {
  let pace = 1;
  const add = (text: string, by: number): void => {
    if (by === 1) return;
    pace *= by;
    lines?.push({ text, mul: by });
  };
  add(`${Math.round(p.mood)}% content`, B.PACE + (B.PACE_MOOD * p.mood) / 100);
  if (p.trade === what) add(mastered(p) ? 'A master of it' : `${Math.round(p.skill * 100)}% learnt`, 1 + B.SKILL * p.skill);
  if (bentOf(p) === what) add('Born to it', B.BENT.pace);
  return pace;
}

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

/** How much gets done there by anybody who works there, against anywhere else in the trade. */
export function strength(sim: Sim, b: Building): number {
  const r = recipeOf(sim, b);
  return r ? conditions(sim, b, r) : 1;
}

/** Which of several should have one more pair of hands: the best of them with a place going. Or which would miss one least. */
export function nextHand(sim: Sim, works: readonly Building[], more: boolean): Building | undefined {
  const list = works.filter((b) => (more ? wanted(b) < places(b) : wanted(b) > 0)).sort((a, b) => strength(sim, b) - strength(sim, a) || a.id - b.id);
  return more ? list[0] : list.at(-1);
}

/** Worker-hours it gets through in an hour of daylight. */
export function rate(sim: Sim, b: Building, lines?: Line[], crew: readonly Settler[] = atWork(sim, b.id)): number {
  const r = recipeOf(sim, b);
  if (!r || !open(b) || (crew.length === 0 && !lines)) return 0;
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
  const base = hands * (B.PACE + (B.PACE_MOOD * B.ORDINARY) / 100);
  lines?.push({ text: `${hands} hands`, base });
  return scale(r.makes, (base * conditions(sim, { what, at, level: 1 }, r, lines) * B.DAYLIGHT[now(sim)]) / r.hours);
}

const scale = (b: Bundle, by: number): Bundle => Object.fromEntries(entries(b).map(([g, n]) => [g, n * by]));

// ---------------------------------------------------------------------------------------------
// An hour's work
// ---------------------------------------------------------------------------------------------

/** What's stopping a workplace, if anything is. */
export type Snag = { k: 'site' } | { k: 'hurt' } | { k: 'nobody' } | { k: 'sick' } | Wait;

const missing = (sim: Sim, r: RecipeDef): GoodId | undefined => entries(r.uses ?? {}).find(([g, n]) => sim.s.stock[g] + DUST < n)?.[0];
const overfull = (sim: Sim, r: RecipeDef): GoodId | undefined => entries(r.makes).find(([g, n]) => space(sim, g) + DUST < n)?.[0];

/** Whether there's enough now of whatever it was waiting for that it needn't be mentioned. */
function eased(sim: Sim, r: RecipeDef, { k, good }: Wait): boolean {
  const n = (k === 'without' ? r.uses : r.makes)?.[good] ?? 0;
  return (k === 'without' ? sim.s.stock[good] : space(sim, good)) + DUST >= n * B.USE.plenty;
}

/**
 * Somewhere that lives from hand to mouth is working one hour and waiting the next. So it isn't said to be short of anything until
 * that's how it's spent most of its time.
 */
export function snag(sim: Sim, b: Building): Snag | null {
  if (b.hurt) return { k: 'hurt' };
  if (b.level === 0) return { k: 'site' };
  if (BUILDINGS[b.what].hands === 0) return null;
  const crew = crewOf(sim, b.id);
  if (crew.length === 0) return { k: 'nobody' };
  if (crew.every((p) => p.sick > 0)) return { k: 'sick' };
  const r = recipeOf(sim, b);
  return r && b.idle && b.waits && !eased(sim, r, b.waits) ? b.waits : null;
}

/** One hour in one workplace, and how that leaves it. */
export function workHour(sim: Sim, b: Building, crew?: readonly Settler[]): void {
  const recipes = BUILDINGS[b.what].recipes;
  if (!recipes || !open(b)) return;
  // Nothing grows in winter, and what was half grown is ploughed in.
  if (b.batch !== null && (recipes[b.using]!.season?.[now(sim)] ?? 1) === 0) b.batch = null;
  const hours = rate(sim, b, undefined, crew);
  if (hours <= 0) return;
  if (b.waits && eased(sim, recipeOf(sim, b)!, b.waits)) b.idle = false;
  const { left, waits } = work(sim, b, recipes, hours);
  b.use = clamp(b.use + (1 - left / hours - b.use) / B.USE.hours, 0, 1);
  if (b.use > B.USE.working) b.idle = false;
  if (!waits) return;
  b.waits = waits;
  if (b.use < B.USE.waiting) b.idle = true;
}

/** A batch takes what it needs when it starts and gives what it makes when it's done. Says how much time was left over, and what for. */
function work(sim: Sim, b: Building, recipes: readonly RecipeDef[], hours: number): { left: number; waits: Wait | null } {
  const stop = (k: Wait['k'], good: GoodId) => ({ left: hours, waits: { k, good } });
  while (hours > 0) {
    if (b.batch === null) {
      const next = recipeNo(sim, b);
      const r = recipes[next]!;
      const [without, full] = [missing(sim, r), overfull(sim, r)];
      if (full) return stop('full', full);
      if (without) return stop('without', without);
      for (const [g, n] of entries(r.uses ?? {})) take(sim, g, n, 'used');
      b.batch = 0;
      b.using = next;
    }
    const r = recipes[b.using]!;
    const need = r.hours - b.batch;
    if (hours < need) {
      b.batch += hours;
      break;
    }
    // Done, but a finished batch waits on the bench until there's room for it.
    b.batch = r.hours;
    const full = overfull(sim, r);
    if (full) return stop('full', full);
    hours -= need;
    b.batch = null;
    for (const [g, n] of entries(r.makes)) {
      const kept = put(sim, g, n, 'made');
      b.today += kept;
      tally(sim, `made.${g}`, kept);
    }
  }
  return { left: 0, waits: null };
}

/** How much of a trade somebody picks up in a day at it: more if they were born to it, and more beside a master. */
export function learns(sim: Sim, p: Settler, lines?: Line[]): number {
  const b = sim.plan.byId.get(p.job ?? -1);
  if (!b) return 0;
  let by = times(sim, 'learning', lines);
  const add = (text: string, mul: number): void => {
    by *= mul;
    lines?.push({ text, mul });
  };
  if (bentOf(p) === b.what) add('Born to it', B.BENT.learns);
  if (atWork(sim, b.id).some((q) => q !== p && q.trade === b.what && mastered(q))) add('Beside a master', B.MASTER.teaches);
  return by / B.SKILL_DAYS;
}

/** Evening: hands get better at it, and tools get worse. */
export function wearOut(sim: Sim): void {
  const { s, plan } = sim;
  let working = 0;
  for (const p of s.settlers) {
    if (p.job === null || p.sick > 0) continue;
    const { what } = plan.byId.get(p.job)!;
    if (p.trade !== what) {
      p.trade = what;
      p.skill = 0;
    }
    const learnt = mastered(p);
    p.skill = clamp(p.skill + learns(sim, p), 0, 1);
    if (mastered(p) && !learnt) tally(sim, 'masters');
    if (BUILDINGS[what].recipes) working++;
  }
  prove(sim);
  s.wear += working / B.TOOL_DAYS;
  while (s.wear >= 1 && s.stock.tools >= 1) {
    take(sim, 'tools', 1, 'used');
    s.wear--;
  }
  s.wear = Math.min(1, s.wear);
}

/**
 * Whoever's the first to master a trade makes something to show for it, and word gets to court. One an evening, so that nobody has
 * to share theirs.
 */
function prove(sim: Sim): void {
  const { s } = sim;
  const p = s.settlers.find((q) => mastered(q) && BUILDINGS[q.trade!].masterpiece && !s.shown.some((m) => m.of === q.trade));
  if (!p) return;
  s.shown.push({ of: p.trade!, by: p.name, day: dayOf(s.tick) });
  s.standing = clamp(s.standing + B.MASTER.standing, 0, 100);
  sim.out.push({ t: 'master', name: p.name, what: p.trade! });
}
