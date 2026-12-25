/** What needs seeing to, worked out from the state every time and never stored. The worst comes first. */
import { B, BUILDINGS, CALLERS, CHARTERS, EVENTS, FOODS, GOALS, GOODS, GOOD_LIST, LENDERS, PATRONS, SEASONS, type BuildingId, type GoodId, type Season } from '../data';
import { cheapest, feed, more, nestEgg, opening, prospects, remedy, room, staff, type Fix } from './advice';
import { waiting } from './callers';
import { at, going, now, seasonOf } from './core';
import { canPetition, daysLeft, inDays, owed, signed } from './crown';
import { listed, lower, num, plural, the } from './format';
import { freeBeds, homeless } from './homes';
import { lately } from './ledger';
import { goingWage, hearths, portion, unfed } from './people';
import type { Building, Sim } from './types';
import { jobless, snag, vacancies, wanted, type Snag } from './work';

export type Page = 'build' | 'people' | 'trade' | 'crown' | 'accounts';

export interface Alert {
  id: string;
  /** 3 is ruin, 2 is trouble, 1 is worth knowing. */
  how: 1 | 2 | 3;
  text: string;
  page: Page;
  /** The building, the letter or the good that it's about. */
  building?: number;
  letter?: number;
  good?: GoodId;
  /** What would put it right, which is where to go for it. */
  fix?: Fix;
}

/** Days of supper in the stores, gruel included. */
export function foodDays(sim: Sim): number {
  const { stock, settlers } = sim.s;
  return settlers.length ? (FOODS.reduce((n, g) => n + stock[g], 0) + stock.grain / B.GRUEL) / (settlers.length * portion(sim)) : Infinity;
}

/** Suppers eaten in a day, made in a day, and how many days it'll be before there aren't any. */
export function table(sim: Sim): { eaten: number; made: number; lasts: number } {
  const { stock, pace, settlers } = sim.s;
  const sum = (of: (g: GoodId) => number): number => FOODS.reduce((n, g) => n + of(g), 0);
  const eaten = settlers.length * portion(sim);
  const made = sum((g) => pace[g].made);
  const net = eaten - made - sum((g) => pace[g].bought);
  return { eaten, made, lasts: net > 0.05 ? (sum((g) => stock[g]) + stock.grain / B.GRUEL) / net : Infinity };
}

/** Nights of firewood in the stores, looking ahead through whatever season comes next, with so much more coming in each day. */
export function fuelDays(sim: Sim, more = 0): number {
  const { s } = sim;
  if (!s.settlers.length) return Infinity;
  const each = hearths(sim);
  let left = s.stock.firewood;
  for (let day = 0; day < 60; day++) {
    left += more - each * B.FUEL[seasonOf(at(s.tick, day, 0))];
    if (left < 0) return day;
  }
  return 60;
}

/** Firewood cut in a day, how many nights it'll be before there isn't any, and what's burnt in a day by then, ovens and all. */
export function woodpile(sim: Sim): { burnt: number; made: number; lasts: number; season: Season } {
  const { made, bought, used } = sim.s.pace.firewood;
  const each = hearths(sim);
  const works = Math.max(0, used - each * B.FUEL[now(sim)]);
  const lasts = fuelDays(sim, made + bought - works);
  const season = seasonOf(at(sim.s.tick, Math.min(lasts, 60), 0));
  return { burnt: each * B.FUEL[season] + works, made, lasts, season };
}

/** "You make 4 suppers a day and eat 12", or what's wrong if it isn't that. */
const falls = (make: string, made: number, of: string, use: string): string =>
  made < 1 ? `You ${make} no ${of}, and ${use}.` : `You ${make} ${num(Math.floor(made))} ${of} a day, and ${use}.`;

export function alerts(sim: Sim): Alert[] {
  const { s } = sim;
  const list: Alert[] = [];
  const add = (how: Alert['how'], id: string, text: string, page: Page, about: Pick<Alert, 'building' | 'letter' | 'good' | 'fix'> = {}): void =>
    void list.push({ id, how, text, page, ...about });
  /** One that comes with what to do about it, if there's anything, and sends you there. */
  const mend = (how: Alert['how'], id: string, text: string, page: Page, fix: Fix | null, about: Pick<Alert, 'building' | 'good'> = {}, says = remedy(sim, fix)): void => {
    if (!fix || !says) return add(how, id, text, page, about);
    const there: Page = fix.k === 'build' ? 'build' : fix.k === 'buy' || fix.k === 'sell' ? 'trade' : 'people';
    add(how, id, `${text} ${says}`, there, { ...about, fix });
  };

  if (s.coin < 0) add(3, 'broke', `The treasury is empty. The Crown takes the island back in ${plural(B.GRACE - s.broke, 'day')}.`, 'accounts');
  const loss = -lately(sim);
  if (s.coin >= 0 && loss > 0.5 && s.coin < loss * B.DAYS) {
    const days = Math.floor(s.coin / loss);
    const left = days < 1 ? 'No money for tomorrow' : `${plural(days, 'day')} of money left`;
    const egg = nestEgg(sim);
    if (egg && egg.marks >= loss * B.WARN.egg) mend(2, 'losing', `${left}, at this rate.`, 'accounts', egg.fix, {}, `The ${lower(GOODS[egg.good].name)} would fetch ${num(Math.floor(egg.marks))}.`);
    else add(2, 'losing', `${left}, and you’re losing ${plural(Math.round(loss), 'mark')} a day.`, 'accounts');
  }
  for (const c of s.callers) add(CALLERS[c.id].urgent ? 3 : 1, `caller-${c.id}`, waiting(sim, c), 'crown');
  if (owed(sim) !== null) add(1, 'liberty', `Your ${lower(CHARTERS[owed(sim)!]!.name)} came with a liberty, and you haven’t claimed it.`, 'crown');
  if (s.coming?.told) add(1, 'omen', `${EVENTS[s.coming.id].name}, by the look of it, in ${inDays(sim, s.coming.at)}.`, 'trade');

  // Buying some gets through the week. Making it gets through the year.
  const food = foodDays(sim);
  const { eaten, made, lasts } = table(sim);
  if (food < 1 && lasts < 2) mend(3, 'food', 'There’s no supper in the stores tonight.', 'trade', cheapest(sim, FOODS), { good: 'bread' });
  else if (lasts < B.WARN.food) mend(2, 'food', falls('make', made, 'suppers', `eat ${num(Math.ceil(eaten))}${made < 1 ? ' a day' : ''}`), 'trade', feed(sim), { good: 'bread' });
  const wood = woodpile(sim);
  if (fuelDays(sim) < 1 && wood.lasts < 2 && now(sim) !== 1) mend(3, 'fuel', 'There’s no firewood in the stores tonight.', 'trade', cheapest(sim, ['firewood']), { good: 'firewood' });
  else if (wood.lasts < B.WARN.fuel) {
    const burn = wood.season === now(sim) ? 'burn' : `${SEASONS[wood.season].toLowerCase()} takes`;
    mend(2, 'fuel', falls('cut', wood.made, 'firewood', `${burn} ${num(Math.ceil(wood.burnt))}${wood.made < 1 ? ' a day' : ''}`), 'trade', more(sim, 'firewood'), { good: 'firewood' });
  }

  for (const c of signed(sim)) {
    const days = daysLeft(sim, c.until);
    const [who, what] = [PATRONS[c.patron].name, lower(GOODS[c.good].name)];
    const ready = s.stock[c.good] >= c.qty - c.done;
    if (ready) add(days <= 5 ? 2 : 1, `ready${c.id}`, `You have all the ${what} that ${the(who)} wants.`, 'crown', { letter: c.id });
    else if (days <= 5) add(2, `contract${c.id}`, `${who} wants ${num(c.qty - c.done)} more ${what} in ${plural(days, 'day')}.`, 'crown', { letter: c.id });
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
  const idle = jobs === 0 && spare.length >= Math.ceil(s.settlers.length / B.WARN.idle) ? spare.length : 0;
  const work = broke > 0 || idle > 0 ? opening(sim) : null;
  if (broke > 0) mend(2, 'idle', `${plural(broke, 'settler has', 'settlers have')} no work and no supper, and will be leaving.`, 'build', work, {}, prospects(sim, work));
  if (dear > 0) add(2, 'skint', `${plural(dear, 'settler', 'settlers')} went to bed hungry. They can’t pay for supper at these prices.`, 'people');

  const out = homeless(sim).length;
  if (out > 0) mend(2, 'homeless', `${plural(out, 'settler has', 'settlers have')} nowhere to live.`, 'build', room(sim));

  // One line for each kind of trouble in each kind of place, however many there are.
  const seen = new Set<string>();
  const empty: Building[] = [];
  const snags = new Map(s.buildings.map((b) => [b, snag(sim, b)]));
  /** Whether there's something the matter further along, which has a line of its own: whoever uses what's piling up, or makes what's run out. */
  const further = (side: 'uses' | 'makes', good: GoodId, ks: readonly Snag['k'][]): boolean =>
    s.buildings.some((b) => ks.includes(snags.get(b)?.k ?? 'site') && BUILDINGS[b.what].recipes?.some((r) => r[side]?.[good]));
  for (const [b, k] of snags) {
    if (!k || k.k === 'site') continue;
    const id = `${k.k}${b.what}`;
    if (seen.has(id)) continue;
    const name = lower(BUILDINGS[b.what].name);
    if (k.k === 'hurt' && b.todo === 0) add(2, id, `The ${name} is shut until it’s mended.`, 'build', { building: b.id });
    // A mill is quicker than a farm, so on any day something's waiting for something. It's trouble when supper is.
    else if (k.k === 'without' && !further('makes', k.good, ['without'])) mend(1, id, `The ${name} is short of ${lower(GOODS[k.good].name)}.`, 'trade', more(sim, k.good), { building: b.id });
    else if (k.k === 'full' && !further('uses', k.good, ['full', 'nobody', 'hurt'])) mend(1, id, `No room for more ${lower(GOODS[k.good].name)}, so the ${name} has stopped.`, 'trade', s.orders[k.good]?.sell ? { k: 'fewer', id: b.id } : { k: 'sell', good: k.good }, { building: b.id });
    else if (k.k === 'nobody' && wanted(b) > 0) empty.push(b);
    else continue;
    seen.add(id);
  }
  if (empty.length > 0) {
    const names = empty.slice(0, 2).map((b) => `the ${lower(BUILDINGS[b.what].name)}`);
    if (empty.length > 2) names.push(plural(empty.length - 2, 'other place'));
    const [first] = empty;
    const fix = staff(sim, first!.id);
    mend(1, 'nobody', `Nobody to work at ${listed(names, 'or')}.`, 'people', fix, empty.length === 1 ? { building: first!.id } : {}, fix?.k === 'build' ? remedy(sim, { k: 'build', what: fix.what }) : undefined);
  }

  // Some people do it on purpose, so it never gets in front of anything.
  const usual = goingWage(sim);
  if (s.policy.wage < usual && s.settlers.length > 0) add(1, 'wages', `You pay ${s.policy.wage} a day, and people here expect ${usual}. They’re getting better offers.`, 'people');
  if (s.stock.tools < 1) mend(1, 'tools', 'No tools in the stores, so everybody’s slower.', 'trade', more(sim, 'tools'), { good: 'tools' });
  if (idle > 0 && broke === 0) mend(1, 'idle', `${plural(idle, 'settler has', 'settlers have')} nothing to do.`, 'build', work, {}, prospects(sim, work));
  // There's no sense in making up beds for people there's no work for.
  if (freeBeds(sim) === 0 && out === 0 && spare.length === 0 && !going(sim, 'quarantine')) mend(1, 'beds', 'Every bed is taken, so nobody new will come.', 'build', room(sim));
  if (canPetition(sim).ok) add(1, 'charter', 'The Crown would grant you your next charter.', 'crown');
  // Nobody needs telling the same thing twice, or about something that's only a nuisance and has been seen to.
  const told = new Set<string>();
  return list
    .sort((a, b) => b.how - a.how)
    .filter(({ how, fix }) => {
      if (!fix) return true;
      const same = fix.k === 'build' ? fix.what : JSON.stringify(fix);
      const again = told.has(same);
      told.add(same);
      return how > 1 || !(again || fix.k === 'wait');
    });
}

/** Whether your steward's waiting for one of these to be begun. */
export function ordered(sim: Sim, what: BuildingId): boolean {
  const done = GOALS[sim.s.goal]?.done;
  return done !== undefined && 'built' in done && done.built === what && sim.s.buildings.filter((b) => b.what === what).length < (done.n ?? 1);
}

/** Whether anybody is: your steward, or whoever's short of what comes out of it. */
export const asked = (sim: Sim, what: BuildingId): boolean => ordered(sim, what) || alerts(sim).some(({ fix }) => fix?.k === 'build' && fix.what === what);

/** Goods worth worrying about, for the shortage list on the Trade page. */
export const short = (sim: Sim): GoodId[] => GOOD_LIST.filter((g) => sim.s.stock[g.id] < 1 && sim.s.pace[g.id].used > 0.2).map((g) => g.id);
