/** The books: what came in, what went out, and what it's all worth. */
import { B, GOOD_LIST, TERRAINS, type GoodId } from '../data';
import { entries } from './core';
import { spentOn } from './build';
import { percent } from './format';
import { priceOf } from './market';
import { mood } from './people';
import type { Book, Flow, Heading, Line, Sim } from './types';

/** What it's called in the accounts, and which half of them it belongs in. */
export const HEADINGS: Record<Heading, { name: string; kind: 'in' | 'out' | 'invest'; text: string }> = {
  shop: { name: 'Your store', kind: 'in', text: 'What settlers paid you for food, firewood, cloth and ale.' },
  market: { name: 'Merchants', kind: 'in', text: 'Goods sold at your own market.' },
  caravans: { name: 'Caravans', kind: 'in', text: 'What caravans brought home, less the money they set out with.' },
  contracts: { name: 'Contracts', kind: 'in', text: 'Rewards for contracts kept.' },
  rent: { name: 'Rent', kind: 'in', text: 'From everybody with a home.' },
  toll: { name: 'Market toll', kind: 'in', text: 'Your share of what the merchants sell.' },
  tariff: { name: 'Tariffs', kind: 'in', text: 'Your share of what visiting caravans trade.' },
  stalls: { name: 'Stalls', kind: 'in', text: 'Rent from the guilds.' },
  rewards: { name: 'Your steward', kind: 'in', text: 'Small payments for doing as you were told.' },
  wages: { name: 'Wages', kind: 'out', text: 'For everybody who worked that day.' },
  upkeep: { name: 'Upkeep', kind: 'out', text: 'Buildings cost this whether or not anybody turns up.' },
  goods: { name: 'Goods bought', kind: 'out', text: 'From merchants and visiting caravans.' },
  haulage: { name: 'Haulage', kind: 'out', text: 'Drivers, the mule, and guards.' },
  interest: { name: 'Interest', kind: 'out', text: 'On loans and overdrafts.' },
  dues: { name: 'Crown dues and taxes', kind: 'out', text: 'Rent on the island, and whatever the King is doing.' },
  losses: { name: 'Penalties', kind: 'out', text: 'For contracts broken.' },
  building: { name: 'Building', kind: 'invest', text: 'Putting things up, improving them and mending them.' },
  land: { name: 'Land', kind: 'invest', text: 'Deeds and clearing.' },
  charters: { name: 'Charters and gifts', kind: 'invest', text: 'Money spent at court.' },
  loans: { name: 'Loans', kind: 'invest', text: 'Money borrowed, less money paid back.' },
  accrued: { name: 'Interest added to loans', kind: 'invest', text: 'You owe this interest but haven’t handed it over yet, so it comes back in here.' },
};
export const HEADING_IDS = Object.keys(HEADINGS) as Heading[];

export const total = (book: Book, kinds: readonly ('in' | 'out' | 'invest')[]): number =>
  HEADING_IDS.reduce((n, h) => (kinds.includes(HEADINGS[h].kind) ? n + (book[h] ?? 0) : n), 0);
/** What the colony made by being a colony, before you built, bought or borrowed anything. */
export const profit = (book: Book): number => total(book, ['in', 'out']);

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
  add('Goods in the stores, at today’s prices', GOOD_LIST.reduce((n, g) => n + worth(g.id, s.stock[g.id]), 0));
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
export function closeSeason(sim: Sim, n: number): void {
  const { ledger, coin, settlers } = sim.s;
  ledger.past.push({ n, book: ledger.season, coin, worth: netWorth(sim), people: settlers.length });
  if (ledger.past.length > B.PAST) ledger.past.shift();
  ledger.season = {};
}

/** Days a good will last at the rate it's going. Infinity if it isn't going anywhere. */
export function lasts(sim: Sim, g: GoodId): number {
  const p = sim.s.pace[g];
  const net = p.used + p.sold - p.made - p.bought;
  return net > 0.05 ? sim.s.stock[g] / net : Infinity;
}
