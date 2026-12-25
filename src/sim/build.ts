/** Putting things up, making them better, mending them, pulling them down, and buying the ground they stand on. */
import { B, BUILDINGS, CHARTERS, CLAUSES, TERRAINS, type BuildingId, type Bundle, type Price, type StageDef } from '../data';
import { DUST, OK, afford, entries, no, pay, put, refresh, space, spill, take, tally, wake } from './core';
import { times } from './force';
import { an, listed, lower, upper } from './format';
import { NEXT, flood } from './hex';
import { house } from './homes';
import { shortfall } from './market';
import type { Building, Line, Result, Sim } from './types';
import { places, shareOut, strength } from './work';

/** So much of a price. Marks can be argued down. Stone can't. */
const share = (sim: Sim, { marks, goods }: Price, by: number): Price => ({
  marks: Math.round(marks * by * times(sim, 'building')),
  goods: Object.fromEntries(entries(goods).map(([g, n]) => [g, Math.ceil(n * by)])),
});

/** What's left to do to a great work, or nothing if it isn't one or there isn't anything. */
export const stageOf = (b: Pick<Building, 'what' | 'level'>): StageDef | undefined => (b.level > 0 ? BUILDINGS[b.what].stages?.[b.level - 1] : undefined);

export const priceToBuild = (sim: Sim, what: BuildingId): Price => share(sim, BUILDINGS[what], 1);
export function priceToImprove(sim: Sim, b: Pick<Building, 'what' | 'level'>): Price {
  const stage = stageOf(b);
  return stage ? share(sim, stage, 1) : share(sim, BUILDINGS[b.what], B.IMPROVE_COST);
}
export const priceToMend = (sim: Sim, what: BuildingId): Price => share(sim, BUILDINGS[what], B.REPAIR);
/** What pulling it down brings back. A site that never opened gives back everything that was paid for it. */
export function salvage(b: Building): Price {
  const { marks, goods } = BUILDINGS[b.what];
  if (b.level === 0) return { marks: b.paid ?? marks, goods };
  return { marks: Math.round(marks * B.SALVAGE_MARKS), goods: Object.fromEntries(entries(goods).map(([g, n]) => [g, Math.floor(n * B.SALVAGE)])) };
}

/** What it has cost so far at the usual price, improvements included. */
export function spentOn(b: Building): number {
  const { marks, stages } = BUILDINGS[b.what];
  const better = Math.max(0, b.level - 1);
  return stages ? stages.slice(0, better).reduce((n, x) => n + x.marks, marks) : marks * (1 + B.IMPROVE_COST * better);
}
/** Crew-days in whatever is being done to it. `todo` counts down from this. */
export function jobOf(b: Building): number {
  const { crew } = BUILDINGS[b.what];
  return b.hurt ? crew * B.REPAIR : (stageOf(b)?.crew ?? crew * (b.level > 0 ? B.IMPROVE_CREW : 1));
}
/** Marks a day just for standing there. */
export function upkeepOf(sim: Sim, b: Building, lines?: Line[]): number {
  const { upkeep, stages } = BUILDINGS[b.what];
  // Nobody dusts a great work until it's finished.
  if (b.level === 0 || (stages && stageOf(b))) return 0;
  const each = upkeep * (stages ? 1 : 1 + B.IMPROVE_UPKEEP * (b.level - 1));
  lines?.push({ text: BUILDINGS[b.what].name, base: each });
  return each * times(sim, 'upkeep', lines);
}
/** Crew-days a site gets through in a day: one for the crew, one for each of your people helping, and more if somebody's watching. */
export const crewPace = (sim: Sim, b: Building): number =>
  (1 + sim.s.settlers.filter((p) => p.site === b.id && p.sick === 0).length) * times(sim, 'crews');
/** Every great work, begun or finished, the first first. Only a freeholder can have more than one. */
export const greatWorks = (sim: Sim): Building[] => sim.s.buildings.filter((b) => BUILDINGS[b.what].stages);
export const greatWork = (sim: Sim): Building | undefined => greatWorks(sim)[0];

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
  if (def.stages && greatWork(sim) && sim.s.rank < CHARTERS.length - 1) return no('One great work is as many as the King can stand. When it’s your island, please yourself.');
  const clause = sim.s.clauses.find((id) => CLAUSES[id].bans?.includes(what));
  if (clause) return no(`The lease doesn’t allow it. That’ll be ${lower(CLAUSES[clause].name)}.`);
  return OK;
}

/** Whether there could be another straight after this one, if somebody fetched what it takes. */
export function another(sim: Sim, what: BuildingId): boolean {
  const price = priceToBuild(sim, what);
  return allowed(sim, what).ok && sim.s.land.some((_, at) => fits(sim, what, at).ok) && (afford(sim, price.marks, price.goods).ok || shortfall(sim, price) !== null);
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
  const { marks, goods } = priceToBuild(sim, what);
  return afford(sim, marks, goods);
}

/** Marks out a site. The crew starts next daylight. */
export function place(sim: Sim, what: BuildingId, at: number): Result {
  const can = canPlace(sim, what, at);
  if (!can.ok) return can;
  const price = priceToBuild(sim, what);
  spend(sim, price);
  const b = raise(sim, what, at, BUILDINGS[what].crew);
  if (price.marks !== BUILDINGS[what].marks) b.paid = price.marks;
  tally(sim, 'placed');
  sim.out.push({ t: 'placed', what });
  shareOut(sim);
  return OK;
}

/** Adds a building to the board, finished if there's no work left in it. */
export function raise(sim: Sim, what: BuildingId, at: number, todo: number): Building {
  const b: Building = {
    id: sim.s.next++, what, at, level: todo > 0 ? 0 : 1, todo, hurt: false,
    want: BUILDINGS[what].hands, first: false, recipe: 0, batch: null, using: 0, use: B.USE.start, waits: null, idle: false, today: 0, yesterday: 0,
  };
  sim.s.buildings.push(b);
  refresh(sim);
  return b;
}

/** Whether it could be made better. Money aside. */
function betters(sim: Sim, b: Building): Result {
  const def = BUILDINGS[b.what];
  if (!def.improves && !def.stages) return no('There’s nothing to improve on.');
  if (def.stages ? b.level > 0 && !stageOf(b) : b.level >= B.LEVELS) return no('It doesn’t get any better than this.');
  if (b.hurt) return no('Mend it first.');
  if (b.todo > 0) return no('There’s a crew in there already.');
  return b.level > sim.s.rank ? no(`That takes a ${lower(CHARTERS[b.level]!.name)}.`) : OK;
}

export function canImprove(sim: Sim, b: Building): Result {
  const can = betters(sim, b);
  if (!can.ok) return can;
  const { marks, goods } = priceToImprove(sim, b);
  return afford(sim, marks, goods);
}

/** Which of several to make better next: whichever's had least done to it, and is best placed. */
export const nextToImprove = (sim: Sim, works: readonly Building[]): Building | undefined =>
  works.filter((b) => betters(sim, b).ok).sort((a, b) => a.level - b.level || strength(sim, b) - strength(sim, a) || a.id - b.id)[0];

export function improve(sim: Sim, b: Building): Result {
  const can = canImprove(sim, b);
  if (!can.ok) return can;
  spend(sim, priceToImprove(sim, b));
  b.todo = jobOf(b);
  sim.out.push({ t: 'placed', what: b.what });
  shareOut(sim);
  return OK;
}

export function canMend(sim: Sim, b: Building): Result {
  if (!b.hurt) return no('There’s nothing wrong with it.');
  if (b.todo > 0) return no('They’re on it.');
  const { marks, goods } = priceToMend(sim, b.what);
  return afford(sim, marks, goods);
}

export function mend(sim: Sim, b: Building): Result {
  const can = canMend(sim, b);
  if (!can.ok) return can;
  spend(sim, priceToMend(sim, b.what));
  b.todo = jobOf(b);
  shareOut(sim);
  return OK;
}

/** What pulling it down would really come to. The stores may be full, and they may be what's coming down, so `lost` is what there'd be nowhere to keep. */
export function remains(sim: Sim, b: Building): { marks: number; goods: Bundle; lost: Bundle } {
  const { marks, goods } = salvage(b);
  const { room } = wake({ ...sim.s, buildings: sim.s.buildings.filter((x) => x !== b) }).plan;
  const [back, lost]: Bundle[] = [{}, {}];
  for (const [g, has] of entries(sim.s.stock)) {
    const more = Math.min(room, has + (goods[g] ?? 0)) - has;
    if (more > 0) back![g] = more;
    else if (more < 0) lost![g] = -more;
  }
  return { marks, goods: back!, lost: lost! };
}

export function demolish(sim: Sim, b: Building): Result {
  if (b.what === 'hall') return no('That’s where you work.');
  if (sim.s.caravans.some((c) => c.yard === b.id)) return no('Its caravan is out. Wait until it’s back.');
  const { marks, goods } = salvage(b);
  sim.s.buildings = sim.s.buildings.filter((x) => x !== b);
  refresh(sim);
  pay(sim, 'building', marks);
  for (const [g, n] of entries(goods)) put(sim, g, n);
  spill(sim);
  house(sim);
  shareOut(sim);
  return OK;
}

/** An hour on every site. */
export function buildHour(sim: Sim, daylight: number): void {
  for (const b of [...sim.s.buildings]) {
    if (b.todo <= 0) continue;
    b.todo -= crewPace(sim, b) / daylight;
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
    delete b.paid;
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

/** How much timber there'd be room for, if a wood came down now. */
export const felled = (sim: Sim): number => Math.min(B.CLEAR_TIMBER, space(sim, 'timber'));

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
