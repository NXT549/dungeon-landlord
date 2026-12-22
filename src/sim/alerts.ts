/** What needs seeing to, worked out from the state every time and never stored. The worst comes first. */
import { B, BUILDINGS, FOODS, GOODS, GOOD_LIST, LENDERS, PATRONS, type GoodId } from '../data';
import { at, dayOf, going, now, seasonOf } from './core';
import { canPetition, daysLeft, inDays, signed } from './crown';
import { lower, num, plural } from './format';
import { freeBeds, homeless } from './homes';
import { fuelNeed } from './people';
import type { Sim } from './types';
import { crewOf, snag, wanted } from './work';

export type Page = 'build' | 'people' | 'trade' | 'crown' | 'accounts';

export interface Alert {
  id: string;
  /** 3 is ruin, 2 is trouble, 1 is worth knowing. */
  how: 1 | 2 | 3;
  text: string;
  page: Page;
  /** The building it's about. */
  building?: number;
}

/** Days of supper in the stores, gruel included. */
export function foodDays(sim: Sim): number {
  const { stock, settlers } = sim.s;
  return settlers.length ? (FOODS.reduce((n, g) => n + stock[g], 0) + stock.grain / B.GRUEL) / settlers.length : Infinity;
}

/** Nights of firewood in the stores, looking ahead through whatever season comes next. */
export function fuelDays(sim: Sim): number {
  const { s } = sim;
  if (!s.settlers.length) return Infinity;
  const tonight = s.settlers.reduce((n, p) => n + fuelNeed(sim, p), 0) / B.FUEL[now(sim)];
  let left = s.stock.firewood;
  for (let day = 0; day < 60; day++) {
    left -= tonight * B.FUEL[seasonOf(at(s.tick, day, 0))];
    if (left < 0) return day;
  }
  return 60;
}

export function alerts(sim: Sim): Alert[] {
  const { s } = sim;
  const list: Alert[] = [];
  const add = (how: Alert['how'], id: string, text: string, page: Page, building?: number): void =>
    void list.push({ id, how, text, page, ...(building === undefined ? {} : { building }) });

  if (s.coin < 0) add(3, 'broke', `The treasury is empty. The Crown takes the island back in ${plural(B.GRACE - s.broke, 'day')}.`, 'accounts');
  if (s.question) add(3, 'question', `Somebody’s waiting for an answer, for another ${inDays(sim, s.question.until)}.`, 'crown');

  const food = foodDays(sim);
  if (food < 1) add(3, 'food', 'There’s no supper in the stores tonight.', 'trade');
  else if (food < 5) add(2, 'food', `${plural(Math.floor(food), 'day')} of food left.`, 'trade');
  const fuel = fuelDays(sim);
  if (fuel < 1 && now(sim) !== 1) add(3, 'fuel', 'There’s no firewood in the stores tonight.', 'trade');
  else if (fuel < 6) add(2, 'fuel', `Firewood for ${plural(fuel, 'more night')}.`, 'trade');

  for (const c of signed(sim)) {
    const days = daysLeft(sim, c.until);
    if (days <= 5) add(2, `contract${c.id}`, `${PATRONS[c.patron].name} wants ${num(c.qty - c.done)} more ${lower(GOODS[c.good].name)} in ${plural(days, 'day')}.`, 'crown');
  }
  for (const l of s.loans) {
    const days = daysLeft(sim, l.due);
    if (days <= 12) add(s.coin < l.owed ? 3 : 2, `loan${l.id}`, `${LENDERS[l.lender].name} want ${num(Math.ceil(l.owed))} marks back in ${plural(days, 'day')}.`, 'accounts');
  }

  const skint = s.settlers.filter((p) => p.supper === null && p.since < dayOf(s.tick)).length;
  if (skint > 0 && food >= 1) add(2, 'skint', `${plural(skint, 'settler', 'settlers')} went to bed hungry. They can’t pay for supper.`, 'people');

  const out = homeless(sim).length;
  if (out > 0) add(2, 'homeless', `${plural(out, 'settler has', 'settlers have')} nowhere to live.`, 'build');

  // One line for each kind of trouble in each kind of place, however many there are.
  const seen = new Set<string>();
  for (const b of s.buildings) {
    const k = snag(sim, b);
    if (!k || k.k === 'site') continue;
    const id = `${k.k}${b.what}`;
    if (seen.has(id)) continue;
    const name = lower(BUILDINGS[b.what].name);
    if (k.k === 'hurt' && b.todo === 0) add(2, id, `The ${name} is shut until it’s mended.`, 'build', b.id);
    else if (k.k === 'without') add(2, id, `The ${name} is out of ${lower(GOODS[k.good].name)}.`, 'trade', b.id);
    else if (k.k === 'full') add(1, id, `No room for more ${lower(GOODS[k.good].name)}, so the ${name} has stopped.`, 'trade', b.id);
    else if (k.k === 'nobody' && wanted(b) > 0) add(1, id, `Nobody to work in the ${name}.`, 'people', b.id);
    else continue;
    seen.add(id);
  }

  if (s.stock.tools < 1) add(1, 'tools', 'There are no tools in the store, so everyone’s slower.', 'trade');
  const idle = s.settlers.filter((p) => p.job === null && p.site === null && p.sick === 0).length;
  const jobs = s.buildings.reduce((n, b) => n + Math.max(0, wanted(b) - crewOf(sim, b.id).length), 0);
  if (idle > 0 && jobs === 0) add(1, 'idle', `${plural(idle, 'settler has', 'settlers have')} nothing to do.`, 'build');
  if (freeBeds(sim) === 0 && out === 0 && !going(sim, 'quarantine')) add(1, 'beds', 'Every bed is taken, so nobody new will come.', 'build');
  if (canPetition(sim).ok) add(1, 'charter', 'The Crown would grant you your next charter.', 'crown');
  return list.sort((a, b) => b.how - a.how);
}

/** Goods worth worrying about, for the shortage list on the Trade page. */
export const short = (sim: Sim): GoodId[] => GOOD_LIST.filter((g) => sim.s.stock[g.id] < 1 && sim.s.pace[g.id].used > 0.2).map((g) => g.id);
