/** Settlers: what they're paid, what they buy, how they feel about it, and whether they stay. */
import { B, BUILDINGS, CHARTERS, FIRST_NAMES, FOODS, LAST_NAMES, type GoodId } from '../data';
import { DUST, clamp, dayOf, going, now, pay, take, tally } from './core';
import { plus, times } from './force';
import { num } from './format';
import { comfort, freeBeds, homeless, house, served } from './homes';
import { buyCost, buyable, canGive, carry, priceOf } from './market';
import { chance, pick, rnd } from './rng';
import type { GameState, Line, Settler, Sim } from './types';
import { bentOf, jobless, shareOut, vacancies, wearOut } from './work';

// ---------------------------------------------------------------------------------------------
// Coming and going
// ---------------------------------------------------------------------------------------------

/** Somebody new, with everything they own. */
export function stranger(s: GameState, today: number): Settler {
  let name = '';
  do name = `${pick(s, 'people', FIRST_NAMES)} ${pick(s, 'people', LAST_NAMES)}`;
  while (s.settlers.some((p) => p.name === name));
  return {
    id: s.next++, name, look: Math.floor(rnd(s, 'people') * 1000),
    home: null, job: null, site: null, trade: null, skill: 0, told: false, coin: B.PURSE, slate: 0,
    food: B.ARRIVES.food, warmth: B.ARRIVES.warmth, mood: B.ARRIVES.mood, coat: B.COAT * (B.ARRIVES.coat + rnd(s, 'people') * B.ARRIVES.luck), sick: 0,
    low: 0, hungry: 0, cold: 0, paid: true, supper: null, ale: false, since: today,
  };
}

/** Takes people in. */
export function join(sim: Sim, n: number, today: number): void {
  for (let i = 0; i < n; i++) {
    const p = stranger(sim.s, today);
    sim.s.settlers.push(p);
    if (i === 0) sim.out.push({ t: 'joined', name: p.name, n, bent: bentOf(p) });
  }
  tally(sim, 'joined', n);
  house(sim);
  shareOut(sim);
}

function lose(sim: Sim, p: Settler): void {
  sim.s.settlers = sim.s.settlers.filter((q) => q !== p);
}

const average = (list: readonly Settler[], of: (p: Settler) => number): number =>
  list.length ? list.reduce((n, p) => n + of(p), 0) / list.length : 0;
export const mood = (sim: Sim): number => average(sim.s.settlers, (p) => p.mood);

/** What people here expect to be paid. The bigger the place, the more they've heard about what other places pay, and they can see your carts. */
export function goingWage(sim: Sim, lines?: Line[]): number {
  const { name, wage } = CHARTERS[sim.s.rank]!;
  const rich = Math.floor(Math.max(0, sim.s.ledger.past.at(-1)?.worth ?? 0) / B.WAGE_WORTH) * B.WAGE.step;
  lines?.push({ text: name, base: wage });
  if (rich > 0) lines?.push({ text: `Worth over ${num((rich / B.WAGE.step) * B.WAGE_WORTH)} marks last season`, add: rich });
  return clamp(wage + rich + plus(sim, 'wages', lines), B.WAGE.min, B.WAGE.max);
}

/** How many new settlers a day would come, if there's somewhere for them to sleep. */
export function arrivals(sim: Sim, lines?: Line[]): number {
  const { s } = sim;
  const { PULL } = B;
  const say = (text: string, n: number): number => {
    if (Math.abs(n) >= 0.005) lines?.push({ text, add: n * PULL.rate });
    return n * PULL.rate;
  };
  const m = mood(sim);
  let sum = say(`People here are ${Math.round(m)}% content`, (m - PULL.mood) / PULL.span);
  const jobs = vacancies(sim);
  sum += say(jobs === 1 ? '1 job going' : `${jobs} jobs going`, Math.min(PULL.jobsMax, PULL.jobs * jobs));
  // It gets about when there isn't any.
  const spare = s.settlers.filter(jobless).length;
  sum += say(`${spare} with nothing to do`, -PULL.idle * spare);
  sum += say('Your charter', PULL.rank * s.rank);
  if (going(sim, 'quarantine')) {
    lines?.push({ text: 'The gates are closed', mul: 0 });
    return 0;
  }
  const free = freeBeds(sim) - homeless(sim).length;
  const room = clamp(free / PULL.beds, 0, 1);
  if (room < 1) lines?.push({ text: free <= 0 ? 'No free beds' : `Only ${free} free ${free === 1 ? 'bed' : 'beds'}`, mul: room });
  return Math.max(0, sum) * room * times(sim, 'arrivals', lines);
}

/** Dawn: whoever made up their mind overnight turns up. */
export function arrive(sim: Sim, today: number): void {
  const { s } = sim;
  s.gate += arrivals(sim);
  const n = Math.min(Math.floor(s.gate), Math.max(0, freeBeds(sim)));
  s.gate = Math.min(1, s.gate - n);
  if (n > 0) join(sim, n, today);
}

// ---------------------------------------------------------------------------------------------
// How they feel
// ---------------------------------------------------------------------------------------------

const homeOf = (sim: Sim, p: Settler) => (p.home === null ? undefined : sim.plan.byId.get(p.home));

/** Two kinds of supper in the store is a choice, and people like one. */
const variety = (sim: Sim): boolean => FOODS.every((g) => sim.s.stock[g] >= 1);

/** Where their mood is heading, out of 100, and why. */
export function feeling(sim: Sim, p: Settler, lines?: Line[]): number {
  const { MOOD } = B;
  const { policy } = sim.s;
  let sum = 0;
  const add = (text: string, n: number): void => {
    if (n === 0) return;
    sum += n;
    lines?.push({ text, add: n });
  };
  add(`${Math.round(p.food)}% fed`, (MOOD.food * p.food) / 100);
  add(`${Math.round(p.warmth)}% warm`, (MOOD.warmth * p.warmth) / 100);
  const home = homeOf(sim, p);
  if (home) add(`${BUILDINGS[home.what].name}, ${Math.round(comfort(sim, home.what, home.at))}% comfortable`, (MOOD.shelter * comfort(sim, home.what, home.at)) / 100);
  else lines?.push({ text: 'Nowhere to live', add: 0 });
  const going = goingWage(sim);
  add(`Wages of ${policy.wage}, where ${going} is usual`, clamp(MOOD.wage * (policy.wage - going), -MOOD.wageMax, MOOD.wageMax));
  if (home) add(`Rent of ${policy.rent}`, -MOOD.rent * (policy.rent - B.RENT.start));
  if (policy.provisions !== 'full') add(policy.provisions === 'half' ? 'Provisions at half price' : 'Free provisions', MOOD.provisions[policy.provisions]);
  if (p.ale) add('A drink at the tavern', MOOD.ale);
  if (home && served(sim, home.at, 'chapel')) add('A chapel nearby', MOOD.chapel);
  if (p.supper === 'grain') add('Gruel for supper', -MOOD.gruel);
  else if (variety(sim)) add('Bread or fish', MOOD.variety);
  if (!p.paid) add('Not paid', -MOOD.unpaid);
  if (p.job === null && p.site === null && p.sick === 0) add('Nothing to do', -MOOD.idle);
  if (p.slate > B.SLATE / 2) add(`Owes you ${Math.round(p.slate)} marks`, -MOOD.slate);
  if (p.coat <= 0) add('No coat', -MOOD.coat);
  if (p.sick > 0) add('Ill', -MOOD.sick);
  const events: Line[] = [];
  sum += plus(sim, 'mood', events);
  lines?.push(...events);
  return clamp(sum, 0, 100);
}

// ---------------------------------------------------------------------------------------------
// The evening
// ---------------------------------------------------------------------------------------------

/** What the company store charges. Provisions are the one thing you can choose to lose money on. */
export const shopPrice = (sim: Sim, g: GoodId): number =>
  priceOf(sim, 'home', g) * (g === 'cloth' || g === 'ale' ? 1 : B.PROVISIONS[sim.s.policy.provisions]);

/** How much more firewood somebody gets through than they would with a roof and a coat. */
const shivers = (p: Pick<Settler, 'home' | 'coat'>): number => (p.home === null ? B.FUEL_HOMELESS : 1) * (p.coat <= 0 ? B.FUEL_NO_COAT : 1);
/** Firewood somebody needs to get through the night. */
export const fuelNeed = (sim: Sim, p: Pick<Settler, 'home' | 'coat'>): number => B.FUEL[now(sim)] * times(sim, 'fuel') * shivers(p);
/** What everybody needs between them, to be multiplied by what one of them needs at whatever time of year. */
export const hearths = (sim: Sim): number => times(sim, 'fuel') * sim.s.settlers.reduce((n, p) => n + shivers(p), 0);

/** Sells them something over the counter, at so many times the price, on the slate if it has to be. Returns how much they got. */
function shop(sim: Sim, p: Settler, g: GoodId, n: number, slate: boolean, dear = 1): number {
  const price = shopPrice(sim, g) * dear;
  const can = price > 0 ? (p.coin + (slate ? Math.max(0, B.SLATE - p.slate) : 0)) / price : n;
  const got = Math.min(n, sim.s.stock[g], can);
  if (got <= DUST) return 0;
  take(sim, g, got, 'used');
  const bill = got * price;
  const cash = Math.min(bill, p.coin);
  p.coin -= cash;
  p.slate += bill - cash;
  pay(sim, 'shop', cash);
  return got;
}

/** They buy it from the merchants instead, and the money goes with it. */
function elsewhere(sim: Sim, p: Settler, g: GoodId, n: number): number {
  const got = Math.min(n, canGive(sim, 'home', g), buyable(sim, 'home', g, p.coin));
  if (got <= DUST) return 0;
  p.coin = Math.max(0, p.coin - buyCost(sim, 'home', g, got));
  carry(sim, 'home', g, got);
  return got;
}

/** Wages, less whatever they owe you, and then the rent. */
function payday(sim: Sim): void {
  const { s } = sim;
  const { wage, rent } = s.policy;
  const worth = times(sim, 'rent');
  // Wages go out in full while there's anything in the treasury, even if it ends the day under.
  const solvent = s.coin >= 0;
  for (const p of s.settlers) {
    const earned = (p.job !== null || p.site !== null) && p.sick === 0;
    p.paid = !earned || solvent;
    if (earned && solvent) {
      const back = Math.min(p.slate, wage * B.SLATE_SHARE);
      p.slate -= back;
      p.coin += wage - back;
      pay(sim, 'wages', -wage);
      pay(sim, 'shop', back);
    }
    if (p.home !== null) {
      const due = Math.min(rent, p.coin);
      p.coin -= due;
      pay(sim, 'rent', due * worth);
    }
  }
}

/** How much of anything goes into a supper. A good cook makes it go further, and nobody pays any less for it. */
export const portion = (sim: Sim): number => times(sim, 'supper');

/** A whole supper of something, or nothing. `one` is what goes into it. */
function eat(sim: Sim, p: Settler, one: number): GoodId | null {
  const { stock } = sim.s;
  const fresh = [...FOODS].sort((a, b) => stock[b] - stock[a]);
  const served = (g: GoodId, n: number, from: typeof shop | typeof elsewhere): boolean => {
    if (from === shop) {
      const price = (shopPrice(sim, g) * n) / one;
      return stock[g] + DUST >= n && price <= p.coin + B.SLATE - p.slate + DUST && shop(sim, p, g, n, true, 1 / one) > 0;
    }
    return canGive(sim, 'home', g) >= n && buyCost(sim, 'home', g, n) <= p.coin && elsewhere(sim, p, g, n) > 0;
  };
  for (const g of fresh) if (served(g, one, shop)) return g;
  const cheap = [...FOODS].sort((a, b) => priceOf(sim, 'home', a) - priceOf(sim, 'home', b));
  for (const g of cheap) if (served(g, one, elsewhere)) return g;
  if (served('grain', B.GRUEL * one, shop) || served('grain', B.GRUEL * one, elsewhere)) return 'grain';
  return null;
}

function supper(sim: Sim, p: Settler, one: number): void {
  p.supper = eat(sim, p, one);
  p.food = clamp(p.food + (p.supper ? B.FED : -B.HUNGER), 0, 100);
}

function hearth(sim: Sim, p: Settler): void {
  const need = fuelNeed(sim, p);
  let got = shop(sim, p, 'firewood', need, true);
  if (got < need - DUST) got += elsewhere(sim, p, 'firewood', need - got);
  const f = clamp(got / need, 0, 1);
  p.warmth = clamp(p.warmth + B.WARMED * f - B.CHILL[now(sim)] * (1 - f), 0, 100);
}

/** A coat when the old one's in holes, then a drink if there's anywhere to have one. */
function treats(sim: Sim, p: Settler): void {
  p.coat -= now(sim) === 3 ? B.COAT / B.COAT_WINTER : 1;
  if (p.coat <= 0) {
    const [ours, theirs] = [shopPrice(sim, 'cloth'), buyCost(sim, 'home', 'cloth', 1)];
    if (sim.s.stock.cloth >= 1 && p.coin >= ours) shop(sim, p, 'cloth', 1, false);
    else if (canGive(sim, 'home', 'cloth') >= 1 && p.coin >= theirs) elsewhere(sim, p, 'cloth', 1);
    else return void (p.ale = false);
    p.coat = B.COAT;
  }
  const home = homeOf(sim, p);
  const local = home !== undefined && p.sick === 0 && served(sim, home.at, 'tavern');
  p.ale = local && sim.s.stock.ale >= B.ALE && p.coin >= B.ALE * shopPrice(sim, 'ale') && shop(sim, p, 'ale', B.ALE, false) > 0;
}

/** Who falls ill, who gets better and who doesn't. */
function health(sim: Sim): void {
  const { s } = sim;
  const plague = going(sim, 'plague');
  const worse = times(sim, 'illness');
  const ill = s.settlers.filter((p) => p.sick > 0).length / Math.max(1, s.settlers.length);
  for (const p of [...s.settlers]) {
    if (p.sick > 0) {
      p.sick--;
      if (plague && chance(s, 'people', B.PLAGUE.death)) die(sim, p, 'the plague');
      continue;
    }
    const weak = p.food < B.WEAK || p.warmth < B.WEAK;
    const home = homeOf(sim, p);
    const clean = home !== undefined && served(sim, home.at, 'well');
    let odds = (B.SICK + (weak ? B.SICK_WEAK : 0)) * (clean ? B.SICK_WELL : 1);
    if (plague) odds += B.PLAGUE.spread * ill * (going(sim, 'quarantine') ? B.PLAGUE.shut : 1);
    if (chance(s, 'people', odds * worse)) p.sick = B.SICK_DAYS;
  }
}

function die(sim: Sim, p: Settler, why: string): void {
  lose(sim, p);
  tally(sim, 'died');
  sim.out.push({ t: 'died', name: p.name, why });
  // Everybody hears about it.
  const news = sim.s.events.find((h) => h.id === 'mourning');
  const until = sim.s.tick + B.MOURNING * B.HOURS;
  if (news) news.until = until;
  else sim.s.events.push({ id: 'mourning', until });
}

/** Who has had enough, one way or the other. */
function partings(sim: Sim): void {
  const { s } = sim;
  const shut = going(sim, 'quarantine');
  const leave = (p: Settler, why = grievance(sim, p)): void => {
    lose(sim, p);
    tally(sim, 'left');
    sim.out.push({ t: 'left', name: p.name, why });
  };
  for (const p of [...s.settlers]) {
    p.hungry = p.food <= 0 ? p.hungry + 1 : 0;
    p.cold = p.warmth <= 0 ? p.cold + 1 : 0;
    p.low = p.mood < B.LEAVE_MOOD ? p.low + 1 : 0;
    const worst = Math.max(p.hungry, p.cold);
    if (worst >= B.DEATH_DAYS) die(sim, p, p.hungry >= p.cold ? 'hunger' : 'cold');
    // Most people see it coming.
    else if (worst >= 2 && !shut && chance(s, 'people', B.FLEE)) leave(p);
  }
  if (shut) return;
  // No work is no wages, and in the end no supper. Two nights of that and they try somewhere else.
  const stuck = (p: Settler): boolean => jobless(p) && unfed(sim, p) && p.food <= 100 - 2 * B.HUNGER;
  // They don't all go at once. Somebody has to carry the furniture.
  const off = s.settlers.filter((p) => p.low >= B.LEAVE_DAYS || stuck(p)).sort((a, b) => a.mood - b.mood || a.id - b.id);
  for (const p of off.slice(0, Math.ceil(s.settlers.length / 10))) leave(p);
  // Word of what you pay gets about, and it's the good ones who hear from somebody.
  const under = goingWage(sim) - s.policy.wage;
  if (under > 0) for (const p of [...s.settlers]) if (chance(s, 'people', B.POACHED * under * (1 + p.skill))) leave(p, 'a better offer');
}

/** Went to bed without supper last night. Nobody who came today has been to bed here yet. */
export const unfed = (sim: Sim, p: Settler): boolean => p.supper === null && p.since < dayOf(sim.s.tick);

/** The worst thing about living here, in their own words. */
export function grievance(sim: Sim, p: Settler): string {
  if (jobless(p) && unfed(sim, p)) return 'no work and no supper';
  if (p.food < 35) return 'hungry';
  if (p.warmth < 35) return 'cold';
  if (!p.paid) return 'not paid';
  if (p.home === null) return 'nowhere to live';
  if (p.job === null) return 'nothing to do';
  const { wage, rent } = sim.s.policy;
  if (wage < goingWage(sim)) return 'badly paid';
  return rent > B.RENT.start ? 'the rent' : 'bored';
}

/** Eight in the evening, when everything that matters to people happens. */
export function evening(sim: Sim): void {
  wearOut(sim);
  payday(sim);
  // Whoever needs it most is served first.
  const queue = (by: (p: Settler) => number): Settler[] => [...sim.s.settlers].sort((a, b) => by(a) - by(b) || a.id - b.id);
  const one = portion(sim);
  for (const p of queue((p) => p.food)) supper(sim, p, one);
  for (const p of queue((p) => p.warmth)) hearth(sim, p);
  for (const p of queue((p) => p.coat)) treats(sim, p);
  for (const p of sim.s.settlers) p.mood = clamp(p.mood + (feeling(sim, p) - p.mood) * B.MOOD_STEP, 0, 100);
  health(sim);
  partings(sim);
  shareOut(sim);
}

/** The Hall's one-line opinion of the colony. */
export const spirits = (m: number): string =>
  m >= 80 ? 'Delighted' : m >= 65 ? 'Content' : m >= 50 ? 'Getting by' : m >= 35 ? 'Grumbling' : m >= B.LEAVE_MOOD ? 'Miserable' : 'Packing';
