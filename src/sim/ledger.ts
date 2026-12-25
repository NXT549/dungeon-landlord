/** The books: what came in, what went out, and what it's all worth. */
import { B, BUILDINGS, GOODS, GOOD_LIST, TERRAINS, type BuildingId, type GoodId } from '../data';
import { entries } from './core';
import { spentOn, upkeepOf } from './build';
import { times } from './force';
import { percent, plural } from './format';
import { canTake, priceOf, saleValue } from './market';
import { mood } from './people';
import type { Book, Building, Flow, Heading, Line, Sim } from './types';
import { atWork, forecast, output, recipeOf, starter } from './work';

/** What it's called in the accounts, and which half of them it belongs in. */
export const HEADINGS: Record<Heading, { name: string; kind: 'in' | 'out' | 'invest'; text: string }> = {
  shop: { name: 'Your store', kind: 'in', text: 'What settlers paid you for food, firewood, cloth and ale.' },
  market: { name: 'Merchants', kind: 'in', text: 'Goods sold at your own market.' },
  caravans: { name: 'Caravans', kind: 'in', text: 'What caravans brought home, less the money they set out with.' },
  contracts: { name: 'Contracts', kind: 'in', text: 'Rewards for contracts kept.' },
  rent: { name: 'Rent', kind: 'in', text: 'From everybody with a home.' },
  toll: { name: 'Market toll', kind: 'in', text: 'Your share of whatever the merchants sell, to your people or to anybody’s caravan.' },
  stalls: { name: 'Stalls', kind: 'in', text: 'Rent from the guilds.' },
  rewards: { name: 'Your steward', kind: 'in', text: 'Small payments for doing as you were told, or as you said you would.' },
  wages: { name: 'Wages', kind: 'out', text: 'For everybody who worked that day.' },
  hall: { name: 'The Hall', kind: 'out', text: 'For whoever has a seat at it.' },
  upkeep: { name: 'Upkeep', kind: 'out', text: 'Buildings cost this whether or not anybody turns up.' },
  goods: { name: 'Goods bought', kind: 'out', text: 'From merchants and visiting caravans.' },
  haulage: { name: 'Haulage', kind: 'out', text: 'Drivers, the mule, and guards.' },
  interest: { name: 'Interest', kind: 'out', text: 'On loans and overdrafts.' },
  dues: { name: 'Crown dues and taxes', kind: 'out', text: 'Rent on the island, and whatever the King is doing.' },
  losses: { name: 'Penalties', kind: 'out', text: 'For contracts broken.' },
  building: { name: 'Building', kind: 'invest', text: 'Putting things up, improving them and mending them.' },
  land: { name: 'Land', kind: 'invest', text: 'Deeds and clearing.' },
  charters: { name: 'Charters and gifts', kind: 'invest', text: 'Money spent at court.' },
  callers: { name: 'People at the door', kind: 'invest', text: 'What they gave you, less what you gave them.' },
  loans: { name: 'Loans', kind: 'invest', text: 'Money borrowed, less money paid back.' },
  accrued: { name: 'Interest added to loans', kind: 'invest', text: 'You owe this interest but haven’t handed it over yet, so it comes back in here.' },
};
export const HEADING_IDS = Object.keys(HEADINGS) as Heading[];

export const total = (book: Book, kinds: readonly ('in' | 'out' | 'invest')[]): number =>
  HEADING_IDS.reduce((n, h) => (kinds.includes(HEADINGS[h].kind) ? n + (book[h] ?? 0) : n), 0);
/** What the colony made by being a colony, before you built, bought or borrowed anything. */
export const profit = (book: Book): number => total(book, ['in', 'out']);

/** Profit a day lately: this season so far, and the whole of the last one. Nothing can be said of the first few days. */
export function lately(sim: Sim): number {
  const { tick, ledger } = sim.s;
  const last = ledger.past.at(-1);
  const days = (tick % (B.DAYS * B.HOURS)) / B.HOURS + (last ? B.DAYS : 0);
  return days < B.DAYS / 2 ? 0 : (profit(ledger.season) + (last ? profit(last.book) : 0)) / days;
}

/**
 * What a workplace clears in a day at the prices on your own market: what it makes, less what goes into it, the wages and
 * the upkeep. One that isn't built yet is judged with every place filled. Null for anything that doesn't make anything.
 */
export function clears(sim: Sim, it: Building | BuildingId, lines?: Line[]): number | null {
  const [b, what] = typeof it === 'string' ? [null, it] : [it, it.what];
  const r = b ? recipeOf(sim, b) : starter(sim, what);
  if (!r) return null;
  const hands = b ? atWork(sim, b.id).length : BUILDINGS[what].hands;
  const made = entries(b ? output(sim, b) : forecast(sim, what, null))[0]![1] / entries(r.makes)[0]![1];
  let sum = 0;
  const add = (text: string, n: number): void => {
    sum += n;
    if (Math.abs(n) >= 0.05) lines?.push({ text, add: n });
  };
  for (const [g, n] of entries(r.makes)) add(`${GOODS[g].name}, made`, made * n * priceOf(sim, 'home', g));
  for (const [g, n] of entries(r.uses ?? {})) add(`${GOODS[g].name}, used`, -made * n * priceOf(sim, 'home', g));
  add(`Wages for ${plural(hands, 'hand')}`, -hands * sim.s.policy.wage);
  add('Upkeep', -(b ? upkeepOf(sim, b) : BUILDINGS[what].upkeep * times(sim, 'upkeep')));
  return sum;
}

/** Everything you own, at a price somebody would pay, less everything you owe. */
export function netWorth(sim: Sim, lines?: Line[]): number {
  const { s } = sim;
  let sum = 0;
  const add = (text: string, n: number): void => {
    sum += n;
    if (Math.abs(n) >= 0.5) lines?.push({ text, add: n });
  };
  const worth = (g: GoodId, n: number): number => n * priceOf(sim, 'home', g);
  add(s.coin < 0 ? 'The overdraft' : 'Treasury', s.coin);
  // A mountain of anything isn't worth its price, because nobody could sell it at that.
  add('Goods in the stores, for what they’d fetch today', GOOD_LIST.reduce((n, { id }) => n + saleValue(sim, 'home', id, Math.min(s.stock[id], canTake(sim, 'home', id))), 0));
  add('Caravans, and what’s on them', s.caravans.reduce((n, c) => n + c.coin + entries(c.load).reduce((m, [g, q]) => m + worth(g, q), 0), 0));
  add(`Buildings, at ${percent(B.BUILDING_WORTH)} of cost`, s.buildings.reduce((n, b) => n + spentOn(b), 0) * B.BUILDING_WORTH);
  const deeds = s.land.reduce((n, tile) => n + (tile.own ? B.DEED * TERRAINS[tile.t].deed : 0), 0);
  add(`Deeds, at ${percent(B.LAND_WORTH)} of cost`, deeds * B.LAND_WORTH);
  add('Loans, with the interest so far', -s.loans.reduce((n, l) => n + l.owed, 0));
  return sum;
}

const push = (list: number[], n: number): void => {
  list.push(Math.round(n * 100) / 100);
  if (list.length > B.HISTORY) list.shift();
};

/** Midnight: rules off today and starts a clean page. */
export function closeDay(sim: Sim): void {
  const { s } = sim;
  const { ledger } = s;
  push(ledger.coin, s.coin);
  push(ledger.worth, netWorth(sim));
  push(ledger.people, s.settlers.length);
  push(ledger.mood, mood(sim));
  ledger.yesterday = ledger.today;
  ledger.today = {};
  for (const { id: g } of GOOD_LIST) {
    for (const k of ['made', 'used', 'bought', 'sold'] as (keyof Flow)[]) {
      s.pace[g][k] += (s.flows[g][k] - s.pace[g][k]) * B.PACE_KEEP;
      s.flows[g][k] = 0;
    }
  }
  for (const b of s.buildings) {
    b.yesterday = b.today;
    b.today = 0;
  }
}

/** The end of a season, once its dues are paid. */
export function closeSeason(sim: Sim, n: number, value: number): void {
  const { ledger, coin, settlers } = sim.s;
  ledger.past.push({ n, book: ledger.season, coin, worth: netWorth(sim), people: settlers.length, value });
  if (ledger.past.length > B.PAST) ledger.past.shift();
  ledger.season = {};
}

/** Days a good will last at the rate it's going. Infinity if it isn't going anywhere. */
export function lasts(sim: Sim, g: GoodId): number {
  const p = sim.s.pace[g];
  const net = p.used + p.sold - p.made - p.bought;
  return net > 0.05 ? sim.s.stock[g] / net : Infinity;
}
