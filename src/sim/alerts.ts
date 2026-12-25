/** What needs seeing to, worked out from the state every time and never stored. The worst comes first. */
import { B, BUILDINGS, CALLERS, CHARTERS, EVENTS, FOODS, GOODS, GOOD_LIST, LENDERS, PATRONS, type GoodId } from '../data';
import { waiting } from './callers';
import { at, going, now, seasonOf } from './core';
import { canPetition, daysLeft, inDays, owed, signed } from './crown';
import { lower, num, plural } from './format';
import { freeBeds, homeless } from './homes';
import { lately } from './ledger';
import { fuelNeed, goingWage, portion, unfed } from './people';
import type { Sim } from './types';
import { jobless, snag, vacancies, wanted } from './work';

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
  return settlers.length ? (FOODS.reduce((n, g) => n + stock[g], 0) + stock.grain / B.GRUEL) / (settlers.length * portion(sim)) : Infinity;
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
  const loss = -lately(sim);
  if (s.coin >= 0 && loss > 0.5 && s.coin < loss * B.DAYS) {
    const days = Math.floor(s.coin / loss);
    add(2, 'losing', `${days < 1 ? 'No money for tomorrow' : `${plural(days, 'day')} of money left`}, and you’re losing ${plural(Math.round(loss), 'mark')} a day.`, 'accounts');
  }
  for (const c of s.callers) add(CALLERS[c.id].urgent ? 3 : 1, `caller-${c.id}`, waiting(sim, c), 'crown');
  if (owed(sim) !== null) add(1, 'liberty', `Your ${lower(CHARTERS[owed(sim)!]!.name)} came with a liberty, and you haven’t claimed it.`, 'crown');
  if (s.coming?.told) add(1, 'omen', `${EVENTS[s.coming.id].name}, by the look of it, in ${inDays(sim, s.coming.at)}.`, 'trade');

  const food = foodDays(sim);
  if (food < 1) add(3, 'food', 'There’s no supper in the stores tonight.', 'trade');
  else if (food < 5) {
    // Buying some gets through the week. Making it gets through the year.
    const short = FOODS.reduce((n, g) => n + s.pace[g].made, 0) < s.settlers.length;
    add(2, 'food', `${plural(Math.floor(food), 'day')} of food left${short ? ', and you’re eating more than you make' : ''}.`, short && food >= 2 ? 'build' : 'trade');
  }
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

  const skint = food >= 1 ? s.settlers.filter((p) => unfed(sim, p)) : [];
  const spare = s.settlers.filter(jobless);
  const jobs = vacancies(sim);
  // Two ways to be hungry beside a full store, and they aren't put right in the same place.
  const [broke, dear] = [skint.filter(jobless).length, skint.filter((p) => !jobless(p)).length];
  if (broke > 0) add(2, 'idle', `${plural(broke, 'settler has', 'settlers have')} no work, no credit and no supper, and will be leaving.`, 'build');
  if (dear > 0) add(2, 'skint', `${plural(dear, 'settler', 'settlers')} went to bed hungry. They can’t pay for supper at these prices.`, 'people');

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
    // A mill is quicker than a farm, so on any day something's waiting for something. It's trouble when supper is.
    else if (k.k === 'without') add(1, id, `The ${name} is short of ${lower(GOODS[k.good].name)}.`, 'trade', b.id);
    else if (k.k === 'full') add(1, id, `No room for more ${lower(GOODS[k.good].name)}, so the ${name} has stopped.`, 'trade', b.id);
    else if (k.k === 'nobody' && wanted(b) > 0) add(1, id, `Nobody to work at the ${name}.`, 'people', b.id);
    else continue;
    seen.add(id);
  }

  // Some people do it on purpose, so it never gets in front of anything.
  const usual = goingWage(sim);
  if (s.policy.wage < usual && s.settlers.length > 0) add(1, 'wages', `People expect ${usual} marks a day in a place like this. You pay ${s.policy.wage}, and they’re getting better offers.`, 'people');
  if (s.stock.tools < 1) add(1, 'tools', 'There are no tools in the store, so everyone’s slower.', 'trade');
  if (spare.length > 0 && broke === 0 && jobs === 0) add(1, 'idle', `${plural(spare.length, 'settler has', 'settlers have')} nothing to do. Another workplace would fix that.`, 'build');
  // There's no sense in making up beds for people there's no work for.
  if (freeBeds(sim) === 0 && out === 0 && spare.length === 0 && !going(sim, 'quarantine')) add(1, 'beds', 'Every bed is taken, so nobody new will come.', 'build');
  if (canPetition(sim).ok) add(1, 'charter', 'The Crown would grant you your next charter.', 'crown');
  return list.sort((a, b) => b.how - a.how);
}

/** Goods worth worrying about, for the shortage list on the Trade page. */
export const short = (sim: Sim): GoodId[] => GOOD_LIST.filter((g) => sim.s.stock[g.id] < 1 && sim.s.pace[g.id].used > 0.2).map((g) => g.id);
