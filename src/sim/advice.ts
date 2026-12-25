/**
 * What would put something right, and where it's done. It walks back from whatever's short to the first place that isn't keeping up, so
 * that nobody's told to build a bakery when it's the mill that's slow. Worked out from the state every time, and never stored.
 */
import { B, BUILDABLE, BUILDINGS, FOODS, GOODS, GOOD_LIST, type BuildingDef, type BuildingId, type GoodId, type RecipeDef } from '../data';
import { allowed, canImprove, fits, priceToBuild, toward } from './build';
import { afford, entries, now } from './core';
import { an, lower, num, plural, upper } from './format';
import { freeBeds } from './homes';
import { clears } from './ledger';
import { canGive, canTake, priceOf, saleValue, usualPrice } from './market';
import type { Sim } from './types';
import { crewOf, forecast, places, recipeOf, starter, wanted } from './work';

export type Fix =
  /** Put up one of these. Sometimes it's a bed for somebody to work somewhere else. */
  | { k: 'build'; what: BuildingId; for?: number }
  /** Make this one better, which makes room in it for somebody else. */
  | { k: 'improve'; id: number }
  /** Mend it. */
  | { k: 'mend'; id: number }
  /** Ask for more people there. See that it's first in the queue for them. Let some of them go, or let one go somewhere they're wanted. */
  | { k: 'hands' | 'short' | 'fewer' | 'spare'; id: number }
  /** Have it make the other thing. */
  | { k: 'recipe'; id: number; recipe: number }
  /** It's on its way already. */
  | { k: 'wait'; id: number }
  /** Trade for it. */
  | { k: 'buy' | 'sell'; good: GoodId };

// ---------------------------------------------------------------------------------------------
// More of something
// ---------------------------------------------------------------------------------------------

const inSeason = (sim: Sim, r: RecipeDef): boolean => (r.season?.[now(sim)] ?? 1) > 0;
/** Whatever makes something at this time of year, on purpose. A farm cuts hedges in winter, but nobody builds one for that. */
const makers = (sim: Sim, good: GoodId): BuildingDef[] =>
  BUILDABLE.filter((d) => d.recipes && (d.pick ? d.recipes : d.recipes.slice(0, 1)).some((r) => r.makes[good] && inSeason(sim, r)));

const count = (sim: Sim, what: BuildingId): number => sim.s.buildings.filter((b) => b.what === what).length;
const onLand = (sim: Sim, what: BuildingId): boolean => sim.s.land.some((_, at) => fits(sim, what, at).ok);
/** Whether there could be another of them, if you bought the ground for it. */
const could = (sim: Sim, what: BuildingId): boolean => allowed(sim, what).ok && (onLand(sim, what) || toward(sim, what) !== null);

/** What a new one would get through in a day, of each good it needs. */
function needs(sim: Sim, what: BuildingId): [good: GoodId, n: number][] {
  const r = starter(sim, what)!;
  const [good, each] = entries(r.makes)[0]!;
  const batches = (forecast(sim, what, null)[good] ?? 0) / each;
  return entries(r.uses ?? {}).map(([g, n]) => [g, n * batches]);
}

/** Whether enough of something's left over at the moment to keep a new one going for this much of a season. */
function over(sim: Sim, [g, n]: readonly [GoodId, number], share: number): boolean {
  const { made, used } = sim.s.pace[g];
  return made - used + sim.s.stock[g] / B.DAYS >= n * share;
}

/** What would get more of something made here. Null if it's only a matter of time. */
export function more(sim: Sim, good: GoodId, asked: readonly GoodId[] = []): Fix | null {
  const { s } = sim;
  const buy: Fix = { k: 'buy', good };
  if (asked.includes(good)) return buy;
  const kinds = makers(sim, good);
  const works = s.buildings.filter((b) => kinds.some((d) => d.id === b.what));

  const shut = works.find((b) => b.hurt);
  if (shut) return { k: shut.todo > 0 ? 'wait' : 'mend', id: shut.id };
  const site = works.find((b) => b.level === 0);
  if (site) return { k: 'wait', id: site.id };

  const on = works.filter((b) => recipeOf(sim, b)!.makes[good]);
  // It could change over, if there's plenty of what it's making now.
  const off = works.find((b) => !on.includes(b) && entries(recipeOf(sim, b)!.makes).every(([g]) => s.stock[g] > B.WARN.plenty));
  if (off) return { k: 'recipe', id: off.id, recipe: BUILDINGS[off.what].recipes!.findIndex((r) => r.makes[good]) };
  // Somewhere that's waiting for something can't be hurried, and nor could another of them be.
  const stuck = on.find((b) => b.idle && b.waits?.k === 'without');
  if (stuck) return more(sim, stuck.waits!.good, [...asked, good]);
  const held = on.find((b) => wanted(b) < places(b));
  if (held) return { k: 'hands', id: held.id };
  const short = on.find((b) => crewOf(sim, b.id).length < wanted(b));
  if (short) return staff(sim, short.id) ?? { k: 'short', id: short.id };

  const next = kinds.find((d) => could(sim, d.id));
  if (!next) return buy;
  const lacks = needs(sim, next.id).find((n) => !over(sim, n, B.WARN.fed));
  return lacks ? more(sim, lacks[0], [...asked, good]) : { k: 'build', what: next.id };
}

/** The same for supper, which can come out of the water while there's nobody baking. */
export const feed = (sim: Sim): Fix | null =>
  count(sim, 'bakery') === 0 && count(sim, 'fishery') < B.WARN.boats && could(sim, 'fishery') ? more(sim, 'fish') : more(sim, 'bread');

/** Whichever of these could be bought in for least. */
export const cheapest = (sim: Sim, goods: readonly GoodId[]): Fix | null => {
  const good = goods.filter((g) => canGive(sim, 'home', g) >= 1).sort((a, b) => priceOf(sim, 'home', a) - priceOf(sim, 'home', b))[0];
  return good ? { k: 'buy', good } : null;
};

/** Whatever's in the stores that nobody needs and would fetch the most, and how much that is. */
export function nestEgg(sim: Sim): { good: GoodId; fix: Fix; marks: number } | null {
  const { stock, pace } = sim.s;
  const list = GOOD_LIST.map(({ id }) => {
    const idle = FOODS.includes(id) ? 0 : Math.floor(stock[id] - pace[id].used * B.RESERVE);
    return { good: id, fix: { k: 'sell', good: id } as Fix, marks: idle > 0 ? saleValue(sim, 'home', id, Math.min(idle, canTake(sim, 'home', id))) : 0 };
  });
  return list.filter((x) => x.marks >= 1).sort((a, b) => b.marks - a.marks)[0] ?? null;
}

// ---------------------------------------------------------------------------------------------
// Beds and work
// ---------------------------------------------------------------------------------------------

/** Somewhere for somebody new to sleep. Null if there's somewhere already. */
export function room(sim: Sim): Fix | null {
  const site = sim.s.buildings.find((b) => b.level === 0 && BUILDINGS[b.what].beds);
  if (site) return { k: 'wait', id: site.id };
  if (freeBeds(sim) > 0) return null;
  const [cheap, dear] = [could(sim, 'cottage'), could(sim, 'townhouse')];
  if (dear && (!cheap || afford(sim, priceToBuild(sim, 'townhouse').marks).ok)) return { k: 'build', what: 'townhouse' };
  return cheap ? { k: 'build', what: 'cottage' } : null;
}

/** What would get somebody into a place that's empty: a bed for them, or somebody who's standing about somewhere else. */
export function staff(sim: Sim, id: number): Fix | null {
  const bed = room(sim);
  if (bed) return bed.k === 'build' ? { ...bed, for: id } : bed;
  const stopped = sim.s.buildings.filter((b) => b.idle && b.waits?.k === 'full' && b.id !== id && crewOf(sim, b.id).length > 0);
  const most = stopped.sort((a, b) => crewOf(sim, b.id).length - crewOf(sim, a.id).length || a.id - b.id)[0];
  return most ? { k: 'spare', id: most.id } : null;
}

/** Whatever would pay best for work that nobody's doing, out of what there's something to make from and somewhere to put. */
export function opening(sim: Sim): Fix | null {
  const { s } = sim;
  const site = s.buildings.find((b) => b.level === 0 && BUILDINGS[b.what].hands > 0);
  if (site) return { k: 'wait', id: site.id };
  const makes = (d: BuildingDef): GoodId => entries(starter(sim, d.id)!.makes)[0]![0];
  const list = BUILDABLE.filter((d) => d.recipes && allowed(sim, d.id).ok)
    .map((d) => ({ d, each: (clears(sim, d.id) ?? 0) / d.hands }))
    .filter(({ d, each }) => each > 1 && s.stock[makes(d)] < sim.plan.room * B.WARN.full && needs(sim, d.id).every((n) => over(sim, n, B.WARN.busy)))
    .sort((a, b) => b.each - a.each);
  for (const { d } of list) {
    if (onLand(sim, d.id)) return { k: 'build', what: d.id };
    const best = s.buildings.find((b) => b.what === d.id && canImprove(sim, b).ok);
    if (best) return { k: 'improve', id: best.id };
    if (toward(sim, d.id)) return { k: 'build', what: d.id };
  }
  return null;
}

// ---------------------------------------------------------------------------------------------
// In words
// ---------------------------------------------------------------------------------------------

/** "Another mill", or "A mill" if it'd be the first. */
const oneMore = (sim: Sim, what: BuildingId): string => (count(sim, what) > 0 ? `Another ${lower(BUILDINGS[what].name)}` : upper(an(lower(BUILDINGS[what].name))));

/** What to say about it, after whatever's wrong. Nothing, if there's nothing to be done. */
export function remedy(sim: Sim, f: Fix | null): string {
  if (!f) return '';
  if (f.k === 'build') {
    const at = f.for === undefined ? undefined : sim.plan.byId.get(f.for);
    return at ? `The ${lower(BUILDINGS[at.what].name)} needs hands, and they’d need a ${lower(BUILDINGS[f.what].name)}.` : `${oneMore(sim, f.what)} would help.`;
  }
  if ('good' in f) {
    if (f.k === 'sell') return 'The storekeeper would sell some, if you asked.';
    const dear = priceOf(sim, 'home', f.good) > usualPrice('home', f.good) * B.ORDER_BUY;
    return canGive(sim, 'home', f.good) < 1 ? '' : `The merchants have ${lower(GOODS[f.good].name)}${dear ? ', at a price' : ''}.`;
  }
  const b = sim.plan.byId.get(f.id)!;
  const name = lower(BUILDINGS[b.what].name);
  switch (f.k) {
    case 'improve':
      return `If you improved the ${name}, there’d be room for one more.`;
    case 'mend':
      return `The ${name} wants mending.`;
    case 'hands':
      return `There’s room for another hand at the ${name}.`;
    case 'short':
      return `The ${name} is short of hands.`;
    case 'fewer':
      return `${plural(crewOf(sim, b.id).length, 'hand is', 'hands are')} being paid to look at it.`;
    case 'spare':
      return `The ${name} could spare somebody.`;
    case 'recipe':
      return `The ${name} could make ${lower(GOODS[entries(BUILDINGS[b.what].recipes![f.recipe]!.makes)[0]![0]].name)} instead.`;
    case 'wait':
      return b.hurt ? `The ${name} is being mended.` : `There’s ${an(name)} on the way.`;
  }
}

/** The same for somewhere to work, which is judged by what it would clear. */
export function prospects(sim: Sim, f: Fix | null): string {
  const n = f?.k === 'build' ? Math.round(clears(sim, f.what) ?? 0) : 0;
  return f?.k === 'build' && n > 0 ? `${oneMore(sim, f.what)} would clear ${num(n)} a day.` : remedy(sim, f);
}
